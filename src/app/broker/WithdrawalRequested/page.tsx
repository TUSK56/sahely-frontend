"use client";

import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { ProfileProvider } from "@/src/features/hooks/useProfile";
import { useWithdrawalRequest } from "@/src/features/hooks/useWithdrawalRequest";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import { WithdrawalSuccessHeader } from "./components/WithdrawalSuccessHeader";
import { WithdrawalReceiptCard } from "./components/WithdrawalReceiptCard";

export default function WithdrawalRequestedPage() {
  const router = useRouter();
  const { request, isLoading, error, refetch } = useWithdrawalRequest();

  const handleDownloadReceipt = () => {
    if (!request) return;
    alert(`Receipt downloaded successfully! Reference: ${request.referenceNumber}`);
  };

  const handleDone = () => {
    router.push("/broker/wallet");
  };

  return (
    <ProfileProvider>
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <BrokerSidebar />

        <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]">
          <Navbar />

          <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5
           max-w-full w-full flex justify-center">
            <div className="w-full max-w-full flex flex-col items-center pt-6">
              {isLoading ? (
                <div className="flex justify-center py-20">
                  <Loader size="lg" />
                </div>
              ) : error || !request ? (
                <ErrorState
                  message={error || "We couldn't find any withdrawal request."}
                  onRetry={refetch}
                />
              ) : (
                <>
                  <WithdrawalSuccessHeader amount={request.amount} currency={request.currency} />

                  <WithdrawalReceiptCard request={request} />

                <div
  className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-[#F3E6A3] bg-[#FCF6E3] px-5 py-4"
>
  <Clock className="h-5 w-5 shrink-0 text-[#846D32]" />

  <p className="text-xs leading-5 text-[#846D32]">
    We&apos;ll notify you when the transfer is sent to your bank.
  </p>
</div>

                  <div className="flex flex-col gap-3 w-full mt-6">
                    <button
                      type="button"
                      onClick={handleDownloadReceipt}
                      className="w-full bg-[#F6F1E9] border border-[#1A2138] 
                      text-[#1A2138] font-bold py-4 rounded-xl hover:bg-gray-50 
                      active:scale-[0.99] transition-all shadow-sm cursor-pointer"
                    >
                      Download receipt
                    </button>
                    <button
                      type="button"
                      onClick={handleDone}
                      className="w-full bg-[#1B2A41] text-white font-bold py-4
                       rounded-xl hover:bg-[#243652] active:scale-[0.99] transition-all
                        shadow-md cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </ProfileProvider>
  );
}
