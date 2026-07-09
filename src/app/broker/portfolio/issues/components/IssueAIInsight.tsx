import { Sparkles } from "lucide-react";

interface IssueAIInsightProps {
  text: string;
}

export function IssueAIInsight({ text }: IssueAIInsightProps) {
  return (
 <div className="mt-4 flex items-center  gap-2 rounded-2xl border border-[#C0A06033] bg-[#F9F3E6] p-4">
  <div className="flex h-8 w-8 shrink-0 items-center justify-center
   rounded-lg bg-[#C0A060] text-base  text-white">
    +
  </div>

  <p className="text-sm leading-6 text-[#1B2A4E] font-bold">
    <span className=" text-[#D97706]">Sahely AI: </span>
    {text}
  </p>
</div>
  );
}
