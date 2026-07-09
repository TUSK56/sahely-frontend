import { Phone } from "lucide-react";

interface IssueContactBannerProps {
  ownerName: string;
}

export function IssueContactBanner({ ownerName }: IssueContactBannerProps) {
  return (
    <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#F9F3E6] border border-[#C0A06033] p-4">
      <div className="flex h-9 w-9 shrink-0 items-center 
      justify-center rounded-xl bg-[#C0A060]">
        <Phone size={15} className="text-white" />
      </div>
      <p className="text-xs text-[#1B2A4EE5]">
        Reach out to the owner, {ownerName}, and help them add what&apos;s needed — a quick
        morning re-shoot usually clears this within a day so you both start earning.
      </p>
    </div>
  );
}
