import Wallet from '../model/wallet.model.js';
import Assignment from '../model/assignment.model.js';
import Transaction from '../model/transaction.model.js';
import User from '../model/user.model.js';

const MILESTONE_RATE = 2000;

const parseDecimal = (val) => {
  if (val === null || val === undefined) return 0;
  const num = Number(val.toString());
  return Number.isFinite(num) ? num : 0;
};

// @desc    Get driver wallet balance, earnings breakdown, and transaction history
// @route   GET /auth/driver/wallet
export const getDriverWallet = async (req, res) => {
  try {
    const driverId = req.user._id;

    let wallet = await Wallet.findOne({ ownerId: driverId });
    if (!wallet) {
      wallet = await Wallet.create({
        ownerId: driverId,
        balance: 0,
        totalWithdrawn: 0,
        role: 'driver',
      });
    }

    const [assignments, dbTransactions] = await Promise.all([
      Assignment.find({ driverId })
        .populate({
          path: 'campaignId',
          select: 'title budget duration vehicleTypeRequired targetArea companyId',
          populate: {
            path: 'companyId',
            select: 'companyName',
          },
        })
        .sort({ createdAt: -1 }),
      Transaction.find({ driverId })
        .populate('campaignId', 'title')
        .sort({ processedAt: -1 }),
    ]);

    const wrapBreakdown = assignments.map((job) => {
      const proofs = Array.isArray(job.proofs) ? job.proofs : [];
      const approvedProofs = proofs.filter((p) => p.status === 'approved').length;
      const pendingProofs = proofs.filter((p) => p.status === 'pending').length;
      const milestonesPaid = job.totalMilestonesPaid || 0;
      const earnedAmount = milestonesPaid * MILESTONE_RATE;

      const distanceKm =
        proofs.length > 1
          ? Math.max(
              0,
              (proofs[proofs.length - 1]?.odometerValue || 0) -
                (proofs[0]?.odometerValue || 0)
            )
          : 0;

      return {
        assignmentId: job._id,
        campaignTitle: job.campaignId?.title || 'Transit Wrap Campaign',
        companyName: job.campaignId?.companyId?.companyName || 'Brand Partner',
        vehicleType: job.campaignId?.vehicleTypeRequired || req.user.vehicleType,
        status: job.status,
        budget: job.campaignId?.budget || 0,
        milestonesPaid,
        earnedAmount,
        approvedProofs,
        pendingProofs,
        distanceKm,
        lastVerifiedAt: job.lastVerifiedAt,
      };
    });

    const totalMilestoneEarnings = wrapBreakdown.reduce(
      (sum, item) => sum + item.earnedAmount,
      0
    );
    const pendingPayout = wrapBreakdown.reduce(
      (sum, item) => sum + item.pendingProofs * MILESTONE_RATE,
      0
    );

    const totalWithdrawn = Number(wallet.totalWithdrawn || 0);
    let availableBalance = parseDecimal(wallet.balance);

    // Sync wallet balance with milestone earnings if wallet hasn't been credited yet
    if (availableBalance === 0 && totalWithdrawn === 0 && totalMilestoneEarnings > 0) {
      availableBalance = totalMilestoneEarnings;
      wallet.balance = totalMilestoneEarnings;
      await wallet.save();
    }

    const totalEarned = Math.max(
      totalMilestoneEarnings,
      availableBalance + totalWithdrawn
    );

    const formattedDbTxns = dbTransactions.map((t) => ({
      id: t._id,
      type: 'credit',
      title: t.campaignId?.title
        ? `${t.campaignId.title} • Week ${t.weekNumber}`
        : `Campaign Payout • Week ${t.weekNumber}`,
      amount: parseDecimal(t.driverShare),
      grossAmount: parseDecimal(t.amountTransferred),
      platformFee: parseDecimal(t.transitShare),
      status: t.proofApproved ? 'processed' : 'pending',
      date: t.processedAt || t._id.getTimestamp(),
      referenceId: `PAY-${String(t._id).slice(-6).toUpperCase()}`,
    }));

    const formattedWithdrawals = (wallet.withdrawals || []).map((w) => ({
      id: w._id,
      type: 'withdrawal',
      title: `UPI Withdrawal (${w.upiId})`,
      amount: Number(w.amount || 0),
      status: w.status || 'processed',
      date: w.requestedAt,
      referenceId: w.referenceId,
    }));

    // Include synthetic milestone credit rows when Transaction docs haven't been logged separately
    const milestoneFallbackCredits =
      formattedDbTxns.length === 0
        ? wrapBreakdown
            .filter((w) => w.earnedAmount > 0)
            .map((w) => ({
              id: `ms-${w.assignmentId}`,
              type: 'credit',
              title: `${w.campaignTitle} (${w.milestonesPaid} milestone${w.milestonesPaid === 1 ? '' : 's'})`,
              amount: w.earnedAmount,
              status: 'processed',
              date: w.lastVerifiedAt || new Date(),
              referenceId: `MS-${String(w.assignmentId).slice(-6).toUpperCase()}`,
            }))
        : [];

    const transactions = [
      ...formattedDbTxns,
      ...milestoneFallbackCredits,
      ...formattedWithdrawals,
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    return res.status(200).json({
      success: true,
      wallet: {
        availableBalance,
        totalEarned,
        totalWithdrawn,
        pendingPayout,
        driverSharePercent: 90,
        activeWrapsCount: wrapBreakdown.filter(
          (w) => w.status === 'running' || w.status === 'approved'
        ).length,
        vehicleType: req.user.vehicleType,
        vehicleNumber: req.user.vehicleNumber,
      },
      wrapBreakdown,
      transactions,
    });
  } catch (error) {
    console.error('Get Driver Wallet Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load driver wallet details.',
      error: error.message,
    });
  }
};

// @desc    Request a withdrawal from driver wallet
// @route   POST /auth/driver/wallet/withdraw
export const requestDriverWithdrawal = async (req, res) => {
  try {
    const driverId = req.user._id;
    const numericAmount = Number(req.body?.amount);
    const upiId = String(req.body?.upiId || '').trim();

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid withdrawal amount greater than ₹0.',
      });
    }

    if (!upiId || !upiId.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid UPI ID (e.g. name@upi).',
      });
    }

    const wallet = await Wallet.findOne({ ownerId: driverId });
    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Driver wallet not found.',
      });
    }

    const currentBalance = parseDecimal(wallet.balance);
    if (numericAmount > currentBalance) {
      return res.status(400).json({
        success: false,
        message: `Insufficient balance. Available balance is ₹${currentBalance.toLocaleString('en-IN')}.`,
      });
    }

    const newBalance = Number((currentBalance - numericAmount).toFixed(2));
    const referenceId = `WD-${Date.now().toString().slice(-8)}`;

    wallet.balance = newBalance;
    wallet.totalWithdrawn = Number(wallet.totalWithdrawn || 0) + numericAmount;
    wallet.withdrawals.push({
      amount: numericAmount,
      upiId,
      status: 'processed',
      referenceId,
      requestedAt: new Date(),
    });
    await wallet.save();

    await User.findByIdAndUpdate(driverId, { walletBalance: newBalance });

    const io = req.app.get('io');
    if (io) {
      io.to(String(driverId)).emit('wallet_updated', {
        availableBalance: newBalance,
        totalWithdrawn: wallet.totalWithdrawn,
        referenceId,
      });
    }

    return res.status(200).json({
      success: true,
      message: `₹${numericAmount.toLocaleString('en-IN')} withdrawn to ${upiId}.`,
      availableBalance: newBalance,
      totalWithdrawn: wallet.totalWithdrawn,
      referenceId,
    });
  } catch (error) {
    console.error('Driver Withdrawal Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to process withdrawal request.',
      error: error.message,
    });
  }
};
