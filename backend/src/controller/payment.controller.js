import PaymentCampaign from "../model/paymentCampaign.model.js";
import Transaction from "../model/transaction.model.js";
import mongoose from "mongoose";
import Wallet from "../model/wallet.model.js";


export const approveProofAndProcessPayout = async (req, res) => {
    const { campaignId, driverId, weekNumber } = req.body;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // 1. डेटा फेच करें
        const campaign = await PaymentCampaign.findById(campaignId);
        const transitAdminWallet = await Wallet.findOne({ role: 'transit_admin' });
        const driverWallet = await Wallet.findOne({ ownerId: driverId });

        if (!campaign || !transitAdminWallet || !driverWallet) {
            throw new Error("Missing data: Campaign or Wallet not found");
        }

        const totalWeekly = parseFloat(paymentCampaign.weeklyBudget.toString());
        const transitShare = totalWeekly * 0.10;
        const driverShare = totalWeekly * 0.90;

        // 2. ट्रांजैक्शन रिकॉर्ड करें
        const newTransaction = new Transaction({
            campaignId,
            driverId,
            amountTransferred: totalWeekly,
            transitShare,
            driverShare,
            weekNumber,
            proofApproved: true,
            processedAt: new Date()
        });
        await newTransaction.save({ session });

        // 3. वॉलेट अपडेट करें (Atomic Updates)
        await Wallet.findByIdAndUpdate(transitAdminWallet._id, { 
            $inc: { balance: transitShare } 
        }, { session });

        await Wallet.findByIdAndUpdate(driverWallet._id, { 
            $inc: { balance: driverShare } 
        }, { session });

        await session.commitTransaction();
        res.status(200).json({ message: "Payout & Wallet updated successfully", newTransaction });

    } catch (error) {
        await session.abortTransaction();
        res.status(500).json({ error: error.message });
    } finally {
        session.endSession();
    }
};