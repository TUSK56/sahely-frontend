import { FiInstagram } from "react-icons/fi";

interface HostBioCardProps {
  bio: string;
  handle: string;
}

export default function HostBioCard({ bio, handle }: HostBioCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] p-5 max-w-lg ">
      <p className="text-[#5E6470] text-xs leading-relaxed">{bio}</p>
      <div className="inline-flex items-center gap-1.5 mt-3 bg-[#FAF3E0] px-2.5 py-1 rounded-full">
        <FiInstagram className="w-3 h-3 text-[#DB2777]" />
        <span className="text-[11px] font-medium text-[#374151]">{handle}</span>
      </div>
    </div>
  );
}
