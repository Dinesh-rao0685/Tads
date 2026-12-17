import React, { useState, useEffect, useContext, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  IndianRupee,
  RefreshCw,
  Layers,
  Building2,
  Gauge,
  Send,
  X,
  ShieldCheck,
  Receipt,
} from "lucide-react";
import API from "../../api/axios";
import { AppContext } from "../../context/appContext";

const TXN_FILTERS = [
  { id: "all", label: "All Activity" },
  { id: "credit", label: "Credits" },
  { id: "withdrawal", label: "Withdrawals" },
];

const formatINR = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const DriverWallet = ({ searchQuery = "", onNavigateTab }) => {
  const { driverJobs = [], user, socket } = useContext(AppContext);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [walletData, setWalletData] = useState(null);
  const [wrapBreakdown, setWrapBreakdown] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [txnFilter, setTxnFilter] = useState("all");
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [upiId, setUpiId] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  const containerRef = useRef(null);

  const buildFallbackFromContext = useCallback(() => {
    const jobs = Array.isArray(driverJobs) ? driverJobs : [];
    const breakdown = jobs.map((job) => {
      const proofs = Array.isArray(job.proofs) ? job.proofs : [];
      const approvedProofs = proofs.filter((p) => p.status === "approved").length;
      const pendingProofs = proofs.filter((p) => p.status === "pending").length;
      const milestonesPaid = job.totalMilestonesPaid || 0;
      const earnedAmount = milestonesPaid * 2000;
      const distanceKm =
        proofs.length > 1
          ? Math.max(
              0,
              (proofs[proofs.length - 1]?.odometerValue || 0) -
                (proofs[0]?.odometerValue || 0),
            )
          : 0;

      return {
        assignmentId: job._id,
        campaignTitle: job.campaignDetails?.title || "Transit Wrap Campaign",
        companyName: job.campaignDetails?.companyName || "Brand Partner",
        status: job.status,
        budget: job.campaignDetails?.budget || 0,
        milestonesPaid,
        earnedAmount,
        approvedProofs,
        pendingProofs,
        distanceKm,
        lastVerifiedAt: job.lastVerifiedAt,
      };
    });

    const totalEarned = breakdown.reduce((s, i) => s + i.earnedAmount, 0);
    const pendingPayout = breakdown.reduce((s, i) => s + i.pendingProofs * 2000, 0);

    return {
      wallet: {
        availableBalance: Number(user?.walletBalance || totalEarned),
        totalEarned,
        totalWithdrawn: 0,
        pendingPayout,
        driverSharePercent: 90,
        activeWrapsCount: breakdown.filter(
          (w) => w.status === "running" || w.status === "approved",
        ).length,
      },
      wrapBreakdown: breakdown,
      transactions: breakdown
        .filter((w) => w.earnedAmount > 0)
        .map((w) => ({
          id: `ms-${w.assignmentId}`,
          type: "credit",
          title: `${w.campaignTitle} (${w.milestonesPaid} milestone${w.milestonesPaid === 1 ? "" : "s"})`,
          amount: w.earnedAmount,
          status: "processed",
          date: w.lastVerifiedAt || new Date().toISOString(),
          referenceId: `MS-${String(w.assignmentId).slice(-6).toUpperCase()}`,
        })),
    };
  }, [driverJobs, user?.walletBalance]);

  const fetchWallet = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      else setLoading(true);

      try {
        const res = await API.get("/auth/driver/wallet");
        if (res.data?.success) {
          setWalletData(res.data.wallet);
          setWrapBreakdown(res.data.wrapBreakdown || []);
          setTransactions(res.data.transactions || []);
        }
      } catch (error) {
        console.error("Wallet fetch error:", error);
        const fallback = buildFallbackFromContext();
        setWalletData(fallback.wallet);
        setWrapBreakdown(fallback.wrapBreakdown);
        setTransactions(fallback.transactions);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [buildFallbackFromContext],
  );

  useEffect(() => {
    fetchWallet(false);
  }, [fetchWallet]);

  useEffect(() => {
    if (!socket) return;
    const handleWalletSync = () => {
      fetchWallet(true);
    };
    socket.on("wallet_updated", handleWalletSync);
    socket.on("proof_status_updated", handleWalletSync);
    return () => {
      socket.off("wallet_updated", handleWalletSync);
      socket.off("proof_status_updated", handleWalletSync);
    };
  }, [socket, fetchWallet]);

  useEffect(() => {
    if (loading || !containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current.children,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: "power3.out" },
      );
    });
    return () => ctx.revert();
  }, [loading]);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    const numericAmount = Number(withdrawAmount);
    const available = walletData?.availableBalance || 0;

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      toast.error("Enter a valid withdrawal amount.");
      return;
    }
    if (numericAmount > available) {
      toast.error("Amount exceeds your available balance.");
      return;
    }
    if (!upiId.trim() || !upiId.includes("@")) {
      toast.error("Enter a valid UPI ID (e.g. name@upi).");
      return;
    }

    setWithdrawing(true);
    try {
      const res = await API.post("/auth/driver/wallet/withdraw", {
        amount: numericAmount,
        upiId: upiId.trim(),
      });
      if (res.data?.success) {
        toast.success(res.data.message || "Withdrawal processed!");
        setWithdrawAmount("");
        setWithdrawOpen(false);
        await fetchWallet(true);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to process withdrawal.",
      );
    } finally {
      setWithdrawing(false);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTransactions = transactions.filter((txn) => {
    const matchesType = txnFilter === "all" || txn.type === txnFilter;
    const matchesQuery =
      !normalizedQuery ||
      txn.title?.toLowerCase().includes(normalizedQuery) ||
      txn.referenceId?.toLowerCase().includes(normalizedQuery) ||
      txn.status?.toLowerCase().includes(normalizedQuery);
    return matchesType && matchesQuery;
  });

  const filteredWraps = wrapBreakdown.filter((w) => {
    if (!normalizedQuery) return true;
    return (
      w.campaignTitle?.toLowerCase().includes(normalizedQuery) ||
      w.companyName?.toLowerCase().includes(normalizedQuery) ||
      w.status?.toLowerCase().includes(normalizedQuery)
    );
  });

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col items-center justify-center py-24 space-y-3">
        <div className="w-8 h-8 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          Loading wallet and payout records...
        </p>
      </div>
    );
  }

  const availableBalance = walletData?.availableBalance || 0;
  const totalEarned = walletData?.totalEarned || 0;
  const totalWithdrawn = walletData?.totalWithdrawn || 0;
  const pendingPayout = walletData?.pendingPayout || 0;
  const activeWrapsCount = walletData?.activeWrapsCount || 0;

  return (
    <div ref={containerRef} className="space-y-4 sm:space-y-6">
      {/* Row 1: Current Wallet Balance Card (Matching White Card System) */}
      <section className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start justify-between gap-3 min-w-0 flex-1">
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Current Wallet Balance
                </p>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  {walletData?.driverSharePercent || 90}% Driver Share
                </span>
              </div>
              <p className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mt-1">
                {formatINR(availableBalance)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchWallet(true)}
            disabled={refreshing}
            aria-label="Refresh wallet"
            className="md:hidden inline-flex items-center justify-center p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200 transition-colors shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0">
          <button
            type="button"
            onClick={() => setWithdrawOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all active:scale-95"
          >
            <Send className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {withdrawOpen ? "Close Withdraw" : "Withdraw Funds"}
            </span>
          </button>

          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab("proofs")}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-xs sm:text-sm font-semibold transition-colors"
            >
              <span className="truncate">Submit Proof</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fetchWallet(true)}
            disabled={refreshing}
            aria-label="Refresh wallet"
            className="hidden md:inline-flex items-center justify-center p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </section>

      {/* Row 2: Uniform 4-Column Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:border-blue-200 transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500">
              Total Earned
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl sm:text-2xl font-bold text-slate-900">
              {formatINR(totalEarned)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Lifetime milestone payouts
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:border-blue-200 transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500">
              Pending Payout
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl sm:text-2xl font-bold text-slate-900">
              {formatINR(pendingPayout)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Awaiting proof review
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:border-blue-200 transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500">
              Total Withdrawn
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl sm:text-2xl font-bold text-slate-900">
              {formatINR(totalWithdrawn)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Settled via UPI
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:border-blue-200 transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-500">
              Active Wraps
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl sm:text-2xl font-bold text-slate-900">
              {activeWrapsCount}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              ₹2,000 per verified milestone
            </p>
          </div>
        </div>
      </section>

      {/* Expandable Withdraw Panel */}
      {withdrawOpen && (
        <section className="bg-white rounded-2xl p-4 sm:p-6 border border-blue-200 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Withdraw Earnings to UPI
                </h3>
                <p className="text-xs text-slate-500">
                  Available to withdraw: {formatINR(availableBalance)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setWithdrawOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Close withdraw panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form
            onSubmit={handleWithdraw}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end"
          >
            <div className="sm:col-span-4 space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Amount (₹)
              </label>
              <input
                type="number"
                min={1}
                max={availableBalance || undefined}
                required
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="e.g., 1000"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-900 outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <div className="sm:col-span-5 space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                UPI ID
              </label>
              <input
                type="text"
                required
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="drivername@okaxis"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-900 outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={withdrawing || availableBalance <= 0}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold transition-colors"
              >
                {withdrawing ? "Processing..." : "Confirm Payout"}
              </button>
            </div>
          </form>

          {availableBalance > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {[500, 1000, 2000]
                .filter((preset) => preset <= availableBalance)
                .map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setWithdrawAmount(String(preset))}
                    className="px-3 py-1 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-xs font-semibold transition-colors"
                  >
                    {formatINR(preset)}
                  </button>
                ))}
              <button
                type="button"
                onClick={() => setWithdrawAmount(String(availableBalance))}
                className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold"
              >
                Max ({formatINR(availableBalance)})
              </button>
            </div>
          )}
        </section>
      )}

      {/* Bottom 2-Column Layout: Earnings by Wrap + Transaction Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Earnings by Wrap */}
        <section className="lg:col-span-5 h-full bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Earnings by Wrap
              </h3>
              <p className="text-xs text-slate-500">
                Revenue breakdown per campaign
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
              {filteredWraps.length}
            </span>
          </div>

          {filteredWraps.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 rounded-xl bg-slate-50 border border-slate-100 text-center space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-slate-700">
                No wrap earnings yet
              </p>
              <p className="text-xs text-slate-500">
                Apply to an ad campaign and submit proofs to earn milestones.
              </p>
            </div>
          ) : (
            <div className="flex-1 space-y-3">
              {filteredWraps.map((wrap) => (
                <div
                  key={wrap.assignmentId}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {wrap.campaignTitle}
                      </h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                        <Building2 className="w-3 h-3 text-blue-700 shrink-0" />
                        <span>{wrap.companyName}</span>
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-emerald-600 shrink-0">
                      {formatINR(wrap.earnedAmount)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500">
                    <span>
                      {wrap.milestonesPaid} paid • {wrap.approvedProofs} approved{" "}
                      {wrap.approvedProofs === 1 ? "proof" : "proofs"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <Gauge className="w-3 h-3 text-blue-700" />
                      {wrap.distanceKm.toLocaleString("en-IN")} km
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Transaction & Payout Ledger */}
        <section className="lg:col-span-7 h-full bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Payout &amp; Transaction History
              </h3>
              <p className="text-xs text-slate-500">
                Credits from verified wraps and UPI withdrawals
              </p>
            </div>

            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {TXN_FILTERS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTxnFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                    txnFilter === tab.id
                      ? "bg-blue-700 text-white"
                      : "bg-slate-50 border border-slate-200/80 text-slate-600 hover:border-blue-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 rounded-xl bg-slate-50 border border-slate-100 text-center space-y-2">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
                <Receipt className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                No transactions recorded yet
              </p>
              <p className="text-xs text-slate-500">
                Verified milestone credits and withdrawals will appear here.
              </p>
            </div>
          ) : (
            <div className="flex-1 divide-y divide-slate-100">
              {filteredTransactions.map((txn) => {
                const isCredit = txn.type === "credit";
                return (
                  <div
                    key={txn.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isCredit
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {txn.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500 mt-0.5">
                          <span>
                            {txn.date
                              ? new Date(txn.date).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "Recent"}
                          </span>
                          {txn.referenceId && (
                            <span className="font-mono text-slate-400">
                              {txn.referenceId}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase">
                        <CheckCircle2 className="w-3 h-3" />
                        {txn.status || "processed"}
                      </span>
                      <span
                        className={`text-sm font-extrabold ${
                          isCredit ? "text-emerald-600" : "text-slate-900"
                        }`}
                      >
                        {isCredit ? "+" : "-"}
                        {formatINR(txn.amount)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DriverWallet;
