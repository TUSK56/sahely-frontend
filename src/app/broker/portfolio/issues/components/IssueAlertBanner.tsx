import { TbAlertTriangleOff } from "react-icons/tb";

interface IssueAlertBannerProps {
  title: string;
  flaggedBy: string;
  flaggedDate: string;
}

export function IssueAlertBanner({ title, flaggedBy, flaggedDate }: IssueAlertBannerProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-[#FDF2F2] border border-[#FEE2E2] p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B91C1C]">
        <TbAlertTriangleOff size={16} className="text-white" fill="white" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-[#B91C1C]">{title}</p>
        <p className="mt-0.5 text-xs text-[#B91C1CB2]">
          {flaggedBy} · {flaggedDate}
        </p>
      </div>
    </div>
  );
}
