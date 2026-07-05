import { Sparkles } from "lucide-react";
import {useRouter} from "next/navigation";
interface MembershipBannerProps {
  tier: string;
  extraInfo?: string;
}

export default function MembershipBanner({ tier, extraInfo }: MembershipBannerProps) {
  const router = useRouter();
  return (
    <button onClick={() => router.push("/renter/mawsem")}>
      <div className="bg-[#1B2A41] rounded-2xl px-5 py-6.5 flex items-center gap-3 cursor-pointer hover:bg-[#1B2A41]/95 transition-colors">
        <div className="w-9 h-9 rounded-full bg-[#C5A572]/20 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-[#C5A572]" />
      </div>
      <div className="flex flex-col gap-0.5">
      <p className="text-white text-sm font-semibold">{tier}</p>
      <span className=" text-gray-300 text-xs font-medium">
        {extraInfo || "Enjoy your exclusive benefits!"}
      </span>
    </div>
    </div>
    </button>
  );
}