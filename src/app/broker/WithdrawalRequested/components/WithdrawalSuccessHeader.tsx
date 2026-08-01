interface WithdrawalSuccessHeaderProps {
  amount: number;
  currency: string;
}

export function WithdrawalSuccessHeader({ amount, currency }: WithdrawalSuccessHeaderProps) {
  return (
    <div className="flex flex-col items-center text-center mb-8">
      <div className="w-16 h-16 bg-[#2F8B4A] shadow-[#2F8B4A] 
       rounded-full flex items-center justify-center shadow-md mb-5">
        <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-[#1B2A4E] text-3xl font-bold">Withdrawal requested</h1>
      <p className="text-[#717171] text-sm mt-2 max-w-[350px]">
        Your withdrawal request for <span className="font-bold text-[#1B2A41]">{currency} {amount.toLocaleString()}</span> has been received and is being processed. We'll notify you once it's completed.
      </p>
    </div>
  );
}
