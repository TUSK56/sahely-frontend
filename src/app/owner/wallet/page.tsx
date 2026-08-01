"use client";

import { useEffect, useState } from "react";
import {
  ChevronRight,
  ChevronLeft,
  Building2,
  Clock,
  AlertTriangle,
  FileText,
} from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useRouter } from "next/navigation";
import { useProfile } from "@/src/features/hooks/useProfile";
import { formatCurrency, formatShortDate } from "@/src/lib/utils";
import { useOwnerWallet } from "@/src/features/hooks/useOwnerWallet";
import { useBookingPriceCalculation } from "@/src/features/hooks/useBookingPriceCalculation";
import { getOwnerRequestDetail } from "@/src/services/ownerBookingsService";
import type { RequestDetail } from "@/src/app/owner/requests/data/types";
import {
  resolveBookingStatusBadge,
  BOOKING_STATUS_BADGE_STYLES,
} from "@/src/features/bookings/classifyBookings";
import type {
  OwnerWalletDashboard,
  OwnerWalletTransaction as Transaction,
  OwnerWithdrawalResult,
} from "@/src/types/ownerWallet";

const MIN_WITHDRAWAL_AMOUNT = 100;

/* ───────── types ───────── */
type Period = "This Month" | "Last 6 Months" | "This Year";

const PERIOD_EGP_KEY: Record<Period, keyof OwnerWalletDashboard> = {
  "This Month": "thisMonthEgp",
  "Last 6 Months": "last6MonthsEgp",
  "This Year": "thisYearEgp",
};

// TODO(backend): GET /wallets/me/dashboard has no season-over-season change
// percentage and no violations count/endpoint. These stay as placeholder values
// (unchanged from the previous mock) until the backend exposes them.
const CHANGE_PCT  = 12;
const VIOLATIONS  = 1;

/* ───────── helpers ───────── */
// The `*Egp` fields are decimal strings returned by the backend for direct display —
// this only adds the currency label, it never parses or recomputes the value itself.
function displayEgp(value: string): string {
  return `EGP ${value}`;
}

function formatRequestedAt(iso: string): string {
  const date = new Date(iso);
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  return `${day}, ${time}`;
}

/* ───────── sub-components ───────── */

function PeriodTabs({
  active,
  onChange,
}: {
  active: Period;
  onChange: (p: Period) => void;
}) {
  const items: Period[] = ["This Month", "Last 6 Months", "This Year"];
  return (
    <div className="flex gap-2">
      {items.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
            active === p
              ? "bg-[#1B2A41] text-white"
              : "bg-transparent border border-[#D5CFC5] text-[#5E6470] hover:border-[#1B2A41] hover:text-[#1B2A41]"
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
}

function BalanceCard({ label, revenueEgp }: { label: string; revenueEgp: string }) {
  return (
    <div className="bg-[#1B2A41] rounded-2xl px-7 py-6">
      <p className="text-white/60 text-xs font-medium mb-1 tracking-wide">{label}</p>
      <div className="flex items-baseline gap-3">
        <span className="text-white text-3xl font-bold tracking-tight">
          {displayEgp(revenueEgp)}
        </span>
        <span className="text-[#34D399] text-sm font-semibold">+{CHANGE_PCT}%</span>
      </div>
    </div>
  );
}

function StatsRow({
  upcomingEgp,
  paidEgp,
  pendingEgp,
}: {
  upcomingEgp: string;
  paidEgp: string;
  pendingEgp: string;
}) {
  const stats = [
    { label: "UPCOMING", value: displayEgp(upcomingEgp), color: "text-[#1B2A41]" },
    { label: "PAID",     value: displayEgp(paidEgp),     color: "text-[#059669]" },
    { label: "PENDING",  value: displayEgp(pendingEgp),  color: "text-[#D97706]" },
  ];

  return (
    <div className="grid grid-cols-3 gap-4 bg-transparent py-2">
      {stats.map((s) => (
        <div
          key={s.label}
          className="bg-white border border-[#EDE8E0] rounded-2xl p-5 shadow-sm text-left flex flex-col justify-center"
        >
          <p className="text-[10px] font-bold tracking-wider text-[#9AA1AC] uppercase mb-1">
            {s.label}
          </p>
          <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
        </div>
      ))}
    </div>
  );
}

function TransactionRow({ tx, onClick }: { tx: Transaction; onClick: () => void }) {
  // Badge color only — never invents a text label. The raw `tx.status` (including
  // null) is rendered verbatim below, exactly as returned by the backend.
  const isPaid = tx.status?.toLowerCase() === "paid";
  // Debit transactions (amount < 0, e.g. a withdrawal hold) have no booking behind them,
  // so they aren't clickable — same as before, now driven by the real signed amount
  // instead of matching the word "Withdrawal" inside the description text.
  const isWithdrawal = tx.amount < 0;
  return (
    <div
      onClick={isWithdrawal ? undefined : onClick}
      className={`flex items-center justify-between py-4 border-b border-[#EDE8E0] last:border-b-0 ${
        isWithdrawal ? "" : "cursor-pointer hover:bg-black/[0.01] px-2 -mx-2 rounded-xl transition-all"
      }`}
    >
      <div>
        <p className="text-[#1B2A41] text-sm font-semibold">{tx.property}</p>
        <p className="text-[#9AA1AC] text-xs mt-0.5">{formatShortDate(new Date(tx.date))}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[#1B2A41] text-sm font-bold">
          {isWithdrawal ? "-" : "+"}{formatCurrency(Math.abs(tx.amount))}
        </span>
        {tx.status && (
          <span
            className="text-[10px] font-bold px-2.5 py-1 rounded-full"
            style={{
              backgroundColor: isPaid ? "#E8F8F0" : "#FDF6E2",
              color: isPaid ? "#059669" : "#B48406"
            }}
          >
            {tx.status}
          </span>
        )}
      </div>
    </div>
  );
}

function PayoutNotice() {
  return (
    <div className="flex items-start gap-3 bg-[#FEFCE8] border border-[#EDE8E0] rounded-xl px-5 py-4">
      <Clock className="w-5 h-5 text-[#C5A572] mt-0.5 shrink-0" />
      <div>
        <p className="text-[#1B2A41] text-sm font-semibold">
          Payouts are released 48h after guest check-in.
        </p>
        <p className="text-[#9AA1AC] text-xs mt-0.5">
          Pending funds appear here until cleared
        </p>
      </div>
    </div>
  );
}

function ViolationsCard() {
  return (
    <button className="w-full flex items-center gap-4 bg-white border border-[#EDE8E0] rounded-xl px-5 py-4 hover:border-[#C5A572] transition-colors group">
      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: '#FEF2F2' }}>
        <AlertTriangle className="w-5 h-5" style={{ color: '#B91C1C' }} />
      </div>
      <div className="text-left flex-1">
        <p className="text-[#1B2A41] text-sm font-bold">Violations</p>
        <p className="text-[#9AA1AC] text-xs mt-0.5">
          {VIOLATIONS} active · review details
        </p>
      </div>
      <ChevronRight className="w-5 h-5 text-[#D5CFC5] group-hover:text-[#C5A572] transition-colors" />
    </button>
  );
}

/* ───────── main page ───────── */

export default function OwnerWalletPage() {
  const router = useRouter();
  const { profile } = useProfile();
  const isKycApproved = profile?.kycStatus === "APPROVED" || profile?.kycStatus === "VERIFIED";
  const [kycError, setKycError] = useState<string | null>(null);

  const {
    summary,
    dashboard,
    transactions,
    isLoading,
    error,
    isSubmittingWithdrawal,
    withdrawalError,
    submitWithdrawal,
    refetch,
  } = useOwnerWallet();

 // "Available to withdraw" (withdraw flow) uses the backend's computed
  // `withdrawable` figure — NOT the raw `balance`, which can include held
  // amounts (e.g. active security deposits) that aren't actually withdrawable
  // yet. A separate concern from the dashboard summary cards below, which
  // come entirely from GET /wallets/me/dashboard.
  const availableBalance = summary?.withdrawable ?? 0;
  const pendingAmount = summary?.pendingBalance ?? 0;

  const [period, setPeriod] = useState<Period>("This Month");

  const [view, setView] = useState<"dashboard" | "withdraw" | "success" | "txDetail">("dashboard");
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);
  const [selectedPercent, setSelectedPercent] = useState<string | null>("50%");
  const [showBankModal, setShowBankModal] = useState(false);
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [lastWithdrawal, setLastWithdrawal] = useState<OwnerWithdrawalResult | null>(null);

  // The real booking behind the selected transaction (looked up via the
  // transaction's own referenceId — see mapTransaction in ownerWalletService)
  // through the same getOwnerRequestDetail already used by the Requests
  // detail page, which already checks every owner booking bucket
  // (pending/active/past/approved/declined) for a matching id.
  const [txDetail, setTxDetail] = useState<RequestDetail | null>(null);
  const [isTxDetailLoading, setIsTxDetailLoading] = useState(false);
  const [txDetailError, setTxDetailError] = useState<string | null>(null);

  useEffect(() => {
    if (view !== "txDetail" || !selectedTxId) return;
    const selectedTx = transactions.find((t) => t.id === selectedTxId);
    if (!selectedTx?.referenceId) {
      setTxDetail(null);
      setTxDetailError("No booking is linked to this transaction.");
      return;
    }

    let cancelled = false;
    setIsTxDetailLoading(true);
    setTxDetailError(null);
    getOwnerRequestDetail(selectedTx.referenceId)
      .then((data) => {
        if (cancelled) return;
        setTxDetail(data);
        if (!data) setTxDetailError("Booking details are no longer available.");
      })
      .catch((err) => {
        if (cancelled) return;
        setTxDetail(null);
        setTxDetailError(err instanceof Error ? err.message : "Failed to load booking details.");
      })
      .finally(() => {
        if (!cancelled) setIsTxDetailLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [view, selectedTxId, transactions]);

  // Same live price-breakdown source as the Requests detail page (POST
  // /bookings/calculate) — never a client-side-derived commission/fee split,
  // since this endpoint's own response has no such breakdown fields.
  const {
    priceBreakdown: txPriceBreakdown,
    isLoading: isTxPriceLoading,
  } = useBookingPriceCalculation({
    propertyId: txDetail?.propertyId,
    checkIn: txDetail?.checkInDate,
    checkOut: txDetail?.checkOutDate,
    guests: txDetail?.numberOfGuests,
  });

  // TODO(backend): no endpoint for listing/saving payout bank accounts exists in the
  // given contract — this stays a hardcoded local list until one is available.
  const mockBanks = [
    { name: "CIB Bank", accNum: "EG**4821", owner: "Layla Mansour" },
    { name: "QNB Alahli", accNum: "EG**9932", owner: "Layla Mansour" },
    { name: "HSBC Egypt", accNum: "EG**1074", owner: "Layla Mansour" },
  ];
  const [selectedBank, setSelectedBank] = useState(mockBanks[0]);

  console.log("[wallet-debug][owner/wallet/page] render", {
    view,
    summary,
    transactionsCount: transactions.length,
    isLoading,
    error,
  });

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/,/g, "");
    if (rawVal === "") {
      setWithdrawAmount(0);
      setSelectedPercent(null);
      return;
    }

    const val = parseInt(rawVal, 10);
    if (isNaN(val)) return;

    setWithdrawAmount(val);

    // Update active percentage button if it matches
    const pct25 = Math.round(availableBalance * 0.25);
    const pct50 = Math.round(availableBalance * 0.50);
    const pct75 = Math.round(availableBalance * 0.75);
    const pctAll = availableBalance;

    if (val === pct25) setSelectedPercent("25%");
    else if (val === pct50) setSelectedPercent("50%");
    else if (val === pct75) setSelectedPercent("75%");
    else if (val === pctAll) setSelectedPercent("All");
    else setSelectedPercent(null);
  };

  const handlePercentClick = (pct: string) => {
    setSelectedPercent(pct);
    if (pct === "25%") {
      setWithdrawAmount(Math.round(availableBalance * 0.25));
    } else if (pct === "50%") {
      setWithdrawAmount(Math.round(availableBalance * 0.50));
    } else if (pct === "75%") {
      setWithdrawAmount(Math.round(availableBalance * 0.75));
    } else if (pct === "All") {
      setWithdrawAmount(availableBalance);
    }
  };

  // TODO(backend/product): the confirmed request body is { amount, bank_name,
  // account_number_encrypted } — `account_number_encrypted` implies a pre-encrypted
  // value, but there is no client-side encryption step or a real full-account-number
  // entry form anywhere in the app. `selectedBank.accNum` (a masked mock string like
  // "EG**4821") is passed through until a real encryption mechanism / bank-account
  // capture flow exists.
  const handleWithdrawSubmit = async () => {
    if (
      !isKycApproved ||
      withdrawAmount < MIN_WITHDRAWAL_AMOUNT ||
      withdrawAmount > availableBalance ||
      isSubmittingWithdrawal
    ) return;

    const result = await submitWithdrawal(withdrawAmount, selectedBank.name, selectedBank.accNum);
    if (result) {
      setLastWithdrawal(result);
      setView("success");
    }
  };

  const handleDownloadReceipt = () => {
    if (!lastWithdrawal) return;
    alert(`Receipt downloaded successfully! Reference: ${lastWithdrawal.id}`);
  };

  const handleDone = () => {
    setLastWithdrawal(null);
    setView("dashboard");
  };

  if (view === "withdraw") {
    return (
      <div className="min-h-screen flex bg-[#F4EBE1] owner-wallet-page w-full">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
          .owner-wallet-page { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        `}</style>

        <div className="flex-1 flex flex-col min-w-0">
          <Navbar bgColor="bg-[#F4EBE1]" />

          <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
            {/* Header row */}
            <div className="flex items-center gap-4 mb-6">
              <button 
                onClick={() => setView("dashboard")}
                className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-[#EDE8E0] shadow-sm hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-[#1B2A41]" />
              </button>
              <h1 className="text-[#1B2A41] font-bold text-2xl">Withdraw to Bank</h1>
            </div>

{/* Available to withdraw card */}
            <div className="bg-[#1B2A4E] rounded-2xl px-8 py-6 mb-6 text-left relative overflow-hidden">
              <p className="text-white/60 text-xs font-semibold tracking-wider mb-2">Available to withdraw</p>
              <p className="text-[#C5A35D] text-3xl font-extrabold mb-2">
                {formatCurrency(availableBalance)}
              </p>
              <p className="text-white/40 text-xs">
                {formatCurrency(pendingAmount)} still pending (clears 48h after check-in)
              </p>
              {summary && summary.held > 0 && (
                <p className="text-white/40 text-xs mt-1">
                  {formatCurrency(summary.held)} on hold (e.g. active security deposits)
                </p>
              )}
            </div>

            {/* Amount to withdraw section */}
            <div className="mb-6">
              <label className="block text-[#1B2A41] text-sm font-semibold mb-2 text-left">
                Amount to withdraw
              </label>
              
              <div className="bg-white border border-[#EDE8E0] rounded-2xl py-6 flex items-center justify-center gap-2 shadow-sm focus-within:border-[#C5A572] transition-colors">
                <span className="text-[#9AA1AC] text-xl font-medium">EGP</span>
                <input
                  type="text"
                  value={withdrawAmount === 0 ? "" : withdrawAmount.toLocaleString()}
                  onChange={handleAmountChange}
                  className="text-[#1B2A41] text-3xl font-bold bg-transparent outline-none border-none text-left w-[130px]"
                  placeholder="0"
                />
              </div>

              {/* Percent buttons */}
              <div className="flex justify-center gap-3 mt-4">
                {["25%", "50%", "75%", "All"].map((pct) => {
                  const isSelected = selectedPercent === pct;
                  return (
                    <button
                      key={pct}
                      onClick={() => handlePercentClick(pct)}
                      className={`px-6 py-2.5 rounded-xl text-sm font-bold border transition-all ${
                        isSelected
                          ? "bg-[#1B2A41] border-[#1B2A41] text-white"
                          : "bg-white border-[#EDE8E0] text-[#1B2A41] hover:border-[#1B2A41] hover:bg-gray-50"
                      }`}
                    >
                      {pct}
                    </button>
                  );
                })}
              </div>

              {withdrawAmount > 0 && withdrawAmount < MIN_WITHDRAWAL_AMOUNT && (
                <p className="text-xs font-semibold text-red-500 mt-3 text-center">
                  Minimum withdrawal amount is {formatCurrency(MIN_WITHDRAWAL_AMOUNT)}.
                </p>
              )}
            </div>

            {/* To account section */}
            <div className="mb-6">
              <label className="block text-[#1B2A41] text-sm font-semibold mb-2 text-left">
                To account
              </label>
              <div className="bg-white border border-[#EDE8E0] rounded-2xl px-6 py-5 flex items-center justify-between shadow-sm">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-[#F9F6F1] rounded-full flex items-center justify-center shrink-0 mr-4 border border-[#EDE8E0]/40">
                    <Building2 className="w-5 h-5 text-[#C5A572]" />
                  </div>
                  <div className="text-left">
                    <p className="text-[#1B2A41] font-bold text-sm">
                      {selectedBank.name} · {selectedBank.accNum}
                    </p>
                    <p className="text-[#9AA1AC] text-xs mt-0.5">{selectedBank.owner}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowBankModal(true)}
                  className="text-[#C5A572] hover:text-[#B49667] font-bold text-sm transition-colors cursor-pointer"
                >
                  Change
                </button>
              </div>
            </div>

            {/* Notice card */}
            <div className="flex items-start gap-3 bg-[#F6F1E9] border border-[#EDE8E0]/60 rounded-xl px-5 py-4 mb-8 text-left">
              <Clock className="w-5 h-5 text-[#C5A572] mt-0.5 shrink-0" />
              <p className="text-[#A88B58] text-xs font-semibold leading-relaxed">
                Withdrawal requests are processed manually by our team. No fee for transfers over EGP 5,000.
              </p>
            </div>

            {withdrawalError && (
              <p className="text-xs font-semibold text-red-500 mb-3 text-left">{withdrawalError}</p>
            )}

            {/* Final action button */}
            <button
              onClick={handleWithdrawSubmit}
              disabled={withdrawAmount < MIN_WITHDRAWAL_AMOUNT || withdrawAmount > availableBalance || isSubmittingWithdrawal || !isKycApproved}
              className={`w-full text-sm font-bold px-6 py-4 rounded-xl transition-all ${
                withdrawAmount < MIN_WITHDRAWAL_AMOUNT || withdrawAmount > availableBalance || isSubmittingWithdrawal || !isKycApproved
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-[#1B2A41] text-white hover:bg-[#243652] active:scale-[0.99] shadow-md cursor-pointer"
              }`}
            >
              {isSubmittingWithdrawal ? "Processing…" : `Withdraw ${formatCurrency(withdrawAmount)}`}
            </button>
          </div>
        </div>

        {/* Change Bank Account Slide-up Modal */}
        {showBankModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-opacity">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              <div className="px-6 py-5 border-b border-[#EDE8E0] flex justify-between items-center">
                <h3 className="text-[#1B2A41] font-bold text-lg">Select Bank Account</h3>
                <button 
                  onClick={() => setShowBankModal(false)}
                  className="text-[#9AA1AC] hover:text-[#1B2A41] font-bold text-lg"
                >
                  ✕
                </button>
              </div>
              <div className="p-6 flex flex-col gap-3">
                {mockBanks.map((bank, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedBank(bank);
                      setShowBankModal(false);
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all ${
                      selectedBank.accNum === bank.accNum
                        ? "border-[#C5A572] bg-[#FDFBF7]"
                        : "border-[#EDE8E0] hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-[#F9F6F1] rounded-full flex items-center justify-center shrink-0 mr-3">
                        <Building2 className="w-4 h-4 text-[#C5A572]" />
                      </div>
                      <div>
                        <p className="text-[#1B2A41] font-bold text-sm">{bank.name}</p>
                        <p className="text-[#9AA1AC] text-xs mt-0.5">{bank.accNum}</p>
                      </div>
                    </div>
                    {selectedBank.accNum === bank.accNum && (
                      <span className="text-[#C5A572] font-bold text-sm">Active</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  if (view === "success") {
    return (
      <div className="min-h-screen flex bg-[#F4EBE1] owner-wallet-page w-full">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
          .owner-wallet-page { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        `}</style>

        <div className="flex-1 flex flex-col min-w-0">
          <Navbar bgColor="bg-[#F4EBE1]" />

          <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
            {/* Header row */}
            <div className="flex items-center gap-4 mb-6">
              <button 
                onClick={() => setView("withdraw")}
                className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-[#EDE8E0] shadow-sm hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-[#1B2A41]" />
              </button>
              <h1 className="text-[#1B2A41] font-bold text-2xl">Withdraw to Bank</h1>
            </div>

            {/* Checkmark animation header */}
            <div className="flex flex-col items-center mt-6 mb-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="w-25 h-25 bg-[#C5A572]/15 text-[#C5A572] rounded-full flex items-center justify-center relative mb-4">
                <div className="w-22 h-22 bg-[#C5A572] rounded-full flex items-center justify-center text-white shadow-inner animate-bounce">
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <h2 className="text-[#1B2A41] text-2xl font-bold">Withdrawal requested</h2>
              <p className="text-[#5E6470] text-sm mt-2 max-w-md">
                Your withdrawal request for <span className="font-bold text-[#1B2A41]">{formatCurrency(lastWithdrawal?.amount ?? withdrawAmount)}</span> has been received and is being processed. We'll notify you once it's completed.
              </p>
            </div>

            {/* Receipt card */}
            <div className="bg-white border border-[#EDE8E0] rounded-2xl p-6 shadow-sm mb-6 w-full text-left animate-in fade-in slide-in-from-bottom-6 duration-400">
              <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                <span className="text-[#9AA1AC] text-sm font-semibold">Amount</span>
                <span className="text-[#1B2A41] text-sm font-bold">{formatCurrency(lastWithdrawal?.amount ?? withdrawAmount)}</span>
              </div>
              <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                <span className="text-[#9AA1AC] text-sm font-semibold">To</span>
                {/* bankName is real (echoed back by POST /wallets/me/withdrawals); the account
                    number is still the client-side mock value — the backend only ever returns
                    an encrypted `accountNumberEncrypted`, not a display-safe masked number. */}
                <span className="text-[#1B2A41] text-sm font-bold">{lastWithdrawal?.bankName ?? selectedBank.name} · {selectedBank.accNum}</span>
              </div>
              <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                <span className="text-[#9AA1AC] text-sm font-semibold">Reference</span>
                <span className="text-[#1B2A41] text-sm font-bold">{lastWithdrawal?.id ?? "—"}</span>
              </div>
              <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                <span className="text-[#9AA1AC] text-sm font-semibold">Requested</span>
                <span className="text-[#1B2A41] text-sm font-bold">
                  {lastWithdrawal ? formatRequestedAt(lastWithdrawal.createdAt) : "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-3.5">
                {/* TODO(backend): POST /wallets/me/withdrawals has no ETA/expected-arrival
                    field — `processedAt` is null until an admin processes the request, so
                    there is nothing to compute a real arrival date from. Showing the
                    current status instead of fabricating a date. */}
                <span className="text-[#9AA1AC] text-sm font-semibold">Est. arrival</span>
                <span className="text-[#059669] text-sm font-bold">
                  {lastWithdrawal?.processedAt
                    ? formatRequestedAt(lastWithdrawal.processedAt)
                    : lastWithdrawal?.status ?? "Processing"}
                </span>
              </div>

              {/* Muted yellow warning inside card */}
              <div className="flex items-start gap-3 bg-[#FDFBF7] border border-[#EDE8E0]/40 rounded-xl px-5 py-4 mt-6">
                <Clock className="w-5 h-5 text-[#C5A572] mt-0.5 shrink-0" />
                <p className="text-[#A88B58] text-xs font-semibold leading-relaxed">
                  We'll notify you once your withdrawal request has been processed and completed.
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3 w-full animate-in fade-in slide-in-from-bottom-8 duration-500">
              <button 
                onClick={handleDownloadReceipt}
                className="w-full bg-[#F6F1E9] border border-[#1A2138] text-[#1A2138] font-bold py-4 rounded-xl hover:bg-[gray-50] active:scale-[0.99] transition-all shadow-sm cursor-pointer"
              >
                Download receipt
              </button>
              <button 
                onClick={handleDone}
                className="w-full bg-[#1B2A41] text-white font-bold py-4 rounded-xl hover:bg-[#243652] active:scale-[0.99] transition-all shadow-md cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "txDetail") {
    const statusBadge = txDetail ? resolveBookingStatusBadge(txDetail.status) : null;
    const statusBadgeStyle = statusBadge
      ? (BOOKING_STATUS_BADGE_STYLES[statusBadge] ?? "bg-gray-100 text-[#5E6470]")
      : "";
    const coverImage = txDetail?.images?.[0];
    const guestSubtitle = txDetail
      ? txDetail.rating
        ? `${txDetail.guestsBreakdown} · ★ ${txDetail.rating.toFixed(1)}`
        : txDetail.guestsBreakdown
      : "";

    return (
      <div className="min-h-screen flex bg-[#F4EBE1] owner-wallet-page w-full">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
          .owner-wallet-page { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        `}</style>

        <div className="flex-1 flex flex-col min-w-0">
          <Navbar bgColor="bg-[#F4EBE1]" />

          <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
            {isTxDetailLoading ? (
              <div className="flex justify-center py-20">
                <Loader size="lg" />
              </div>
            ) : !txDetail ? (
              <div className="flex flex-col items-center gap-4 py-20 text-center">
                <button
                  onClick={() => setView("dashboard")}
                  className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-[#EDE8E0] shadow-sm hover:bg-gray-50 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-[#1B2A41]" />
                </button>
                <p className="text-[#9AA1AC] text-sm">
                  {txDetailError ?? "Booking details are not available for this transaction."}
                </p>
              </div>
            ) : (
              <>
                {/* Cover Image card */}
                <div className="relative w-full h-80 rounded-3xl overflow-hidden mb-6 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                  <img
                    src={coverImage}
                    alt={txDetail.propertyName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/property.png";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Back button */}
                  <button
                    onClick={() => setView("dashboard")}
                    className="absolute top-5 left-5 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-100 transition-colors cursor-pointer z-10 border-none outline-none"
                  >
                    <ChevronLeft className="w-5 h-5 text-[#1B2A41]" />
                  </button>

                  {/* Title overlay */}
                  <div className="absolute bottom-6 left-6 text-left">
                    <h1 className="text-white text-2xl font-bold">{txDetail.propertyName}</h1>
                    <p className="text-white/80 text-sm mt-1">
                      {txDetail.location}
                      {txDetail.orderNo ? ` • Booking ${txDetail.orderNo}` : ""}
                    </p>
                  </div>
                </div>

                {/* Guest details card */}
                <div className="bg-white border border-[#EDE8E0] rounded-2xl px-6 py-4 flex items-center justify-between shadow-sm mb-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <div className="flex items-center">
                    <img
                      src={txDetail.guestAvatar}
                      alt={txDetail.guestName}
                      className="w-12 h-12 rounded-full object-cover mr-4 border border-gray-100"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/profileInfo.jpg";
                      }}
                    />
                    <div className="text-left">
                      <p className="text-[#1B2A41] font-bold text-base">{txDetail.guestName}</p>
                      <p className="text-[#9AA1AC] text-xs mt-0.5">{guestSubtitle}</p>
                    </div>
                  </div>
                  {statusBadge && (
                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider ${statusBadgeStyle}`}
                    >
                      {statusBadge}
                    </span>
                  )}
                </div>

                {/* Stay details card */}
                <div className="bg-white border border-[#EDE8E0] rounded-2xl p-6 shadow-sm mb-6 text-left animate-in fade-in slide-in-from-bottom-5 duration-400">
                  <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                    <span className="text-[#9AA1AC] text-sm font-semibold">Check-in</span>
                    <span className="text-[#1B2A41] text-sm font-bold">{txDetail.checkIn}</span>
                  </div>
                  <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                    <span className="text-[#9AA1AC] text-sm font-semibold">Check-out</span>
                    <span className="text-[#1B2A41] text-sm font-bold">{txDetail.checkOut}</span>
                  </div>
                  <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                    <span className="text-[#9AA1AC] text-sm font-semibold">Nights</span>
                    <span className="text-[#1B2A41] text-sm font-bold">{txDetail.nights}</span>
                  </div>
                  <div className="flex justify-between items-center py-3.5">
                    <span className="text-[#9AA1AC] text-sm font-semibold">Guests</span>
                    <span className="text-[#1B2A41] text-sm font-bold">{txDetail.guestsBreakdown}</span>
                  </div>
                </div>

                {/* Price breakdown card — base/VAT/deposit come live from the
                    same POST /bookings/calculate the Requests detail page
                    uses; there is no cleaning-fee or platform-commission
                    field on any endpoint, so those rows are omitted rather
                    than shown with an invented number. */}
                <div className="bg-white border border-[#EDE8E0] rounded-2xl p-6 shadow-sm mb-6 text-left animate-in fade-in slide-in-from-bottom-6 duration-500">
                  {txPriceBreakdown && (
                    <>
                      <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                        <span className="text-[#9AA1AC] text-sm font-semibold">
                          {formatCurrency(txPriceBreakdown.pricePerNight)} × {txPriceBreakdown.nights} night
                          {txPriceBreakdown.nights === 1 ? "" : "s"}
                        </span>
                        <span className="text-[#1B2A41] text-sm font-bold">
                          {formatCurrency(txPriceBreakdown.baseAmount)}
                        </span>
                      </div>
                      {txPriceBreakdown.vat > 0 && (
                        <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                          <span className="text-[#9AA1AC] text-sm font-semibold">VAT</span>
                          <span className="text-[#1B2A41] text-sm font-bold">
                            {formatCurrency(txPriceBreakdown.vat)}
                          </span>
                        </div>
                      )}
                      {txPriceBreakdown.securityDeposit > 0 && (
                        <div className="flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60">
                          <span className="text-[#9AA1AC] text-sm font-semibold">Security Deposit</span>
                          <span className="text-[#1B2A41] text-sm font-bold">
                            {formatCurrency(txPriceBreakdown.securityDeposit)}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  <div className="flex justify-between items-center pt-5 pb-1">
                    <span className="text-[#1B2A41] text-base font-bold">Your payout</span>
                    <span className="text-[#059669] text-lg font-bold">
                      {isTxPriceLoading
                        ? "Calculating…"
                        : txPriceBreakdown
                          ? formatCurrency(txPriceBreakdown.ownerPayout)
                          : "Unavailable"}
                    </span>
                  </div>

                  {/* Yellow release notice banner */}
                  <div className="flex items-start gap-3 bg-[#FDFBF7] border border-[#EDE8E0]/40 rounded-xl px-5 py-4 mt-6">
                    <Clock className="w-5 h-5 text-[#C5A572] mt-0.5 shrink-0" />
                    <p className="text-[#A88B58] text-xs font-semibold leading-relaxed">
                      {txDetail.payoutExpectedDate
                        ? `Payout released 48h after check-in - expected ${txDetail.payoutExpectedDate}.`
                        : "Payout released 48h after check-in."}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-wallet-page w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-wallet-page { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-[#F4EBE1]" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
          {/* Header row */}
          <div className="flex items-center justify-between mb-5">
            <h1 className="text-[#1A1A1A] font-bold text-2xl">Wallet</h1>
            <button className="flex items-center gap-1.5 text-[#C5A572] hover:text-[#B49667] text-sm font-semibold transition-colors">
              <FileText className="w-4 h-4" />
              Export PDF
            </button>
          </div>

          {/* Period tabs */}
          <div className="mb-5">
            <PeriodTabs active={period} onChange={setPeriod} />
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader size="lg" />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : summary && dashboard ? (
            <>
              {/* Balance */}
              <div className="mb-5">
                <BalanceCard label={period} revenueEgp={dashboard[PERIOD_EGP_KEY[period]]} />
              </div>

{/* Stats */}
              <div className="mb-5">
                <StatsRow
                  upcomingEgp={dashboard.upcomingEgp}
                  paidEgp={dashboard.paidEgp}
                  pendingEgp={dashboard.pendingEgp}
                />
              </div>

              {/* Balance breakdown: the wallet's total balance can include amounts
                  on hold (e.g. active security deposits) that aren't actually free
                  to spend or withdraw — these clarify what's really available. */}
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div className="bg-white border border-[#EDE8E0] rounded-2xl p-4 text-left">
                  <p className="text-[10px] font-bold tracking-wider text-[#9AA1AC] uppercase mb-1">
                    On Hold
                  </p>
                  <p className="text-lg font-bold text-[#1B2A41]">
                    {formatCurrency(summary.held)}
                  </p>
                </div>
                <div className="bg-white border border-[#EDE8E0] rounded-2xl p-4 text-left">
                  <p className="text-[10px] font-bold tracking-wider text-[#9AA1AC] uppercase mb-1">
                    Spendable
                  </p>
                  <p className="text-lg font-bold text-[#1B2A41]">
                    {formatCurrency(summary.spendable)}
                  </p>
                </div>
                <div className="bg-white border border-[#EDE8E0] rounded-2xl p-4 text-left">
                  <p className="text-[10px] font-bold tracking-wider text-[#9AA1AC] uppercase mb-1">
                    Withdrawable
                  </p>
                  <p className="text-lg font-bold text-[#1B2A41]">
                    {formatCurrency(summary.withdrawable)}
                  </p>
                </div>
              </div>

              {/* Recent transactions container card */}
              <div className="bg-white border border-[#EDE8E0] rounded-2xl px-6 py-4 shadow-sm mb-4">
                {transactions.length === 0 ? (
                  <p className="text-[#9AA1AC] text-sm py-6 text-center">No activity yet.</p>
                ) : (
                  <div className="flex flex-col">
                    {transactions.map((tx) => (
                      <TransactionRow
                        key={tx.id}
                        tx={tx}
                        onClick={() => {
                          setSelectedTxId(tx.id);
                          setView("txDetail");
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* View Full History link */}
              <div className="flex justify-center mb-6">
                <button className="text-[#C5A572] hover:text-[#B49667] text-sm font-semibold transition-colors flex items-center gap-1 cursor-pointer">
                  View Full History
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Payout notice */}
              <div className="mb-4">
                <PayoutNotice />
              </div>

              {/* Violations */}
              <div className="mb-6">
                <ViolationsCard />
              </div>

              {/* Withdraw button */}
              {kycError && (
                <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-left">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-amber-900">{kycError}</p>
                    <button
                      onClick={() => router.push("/owner/profile")}
                      className="mt-2 text-xs font-bold text-[#1B2A41] underline hover:text-[#C5A572] cursor-pointer"
                    >
                      Complete Identity Verification →
                    </button>
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  if (!isKycApproved) {
                    setKycError("Identity verification (KYC) is required before requesting withdrawals. Please complete verification in your profile.");
                    return;
                  }
                  setKycError(null);
                  setWithdrawAmount(Math.round(availableBalance * 0.5));
                  setSelectedPercent("50%");
                  setView("withdraw");
                }}
                className={`w-full text-sm font-bold px-6 py-4 rounded-xl transition-colors cursor-pointer ${
                  !isKycApproved
                    ? "bg-gray-300 text-gray-600 hover:bg-gray-400"
                    : "bg-[#C5A572] text-[#1B2A41] hover:bg-[#B49667]"
                }`}
              >
                {!isKycApproved ? "Withdraw to Bank (KYC Required)" : "Withdraw to Bank"}
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
