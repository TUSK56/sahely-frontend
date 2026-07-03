import { Wifi } from "lucide-react";

interface CardPreviewProps {
  cardNumber: string;
  holderName: string;
  expiry: string;
}

export default function CardPreview({
  cardNumber,
  holderName,
  expiry,
}: CardPreviewProps) {
  const displayNumber = cardNumber || "0000 0000 0000 0000";

  return (
    <div
      className="relative w-full max-w-sm mx-auto rounded-2xl p-5 aspect-[1.6/1] flex flex-col justify-between shadow-lg overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #1B2A41 0%, #263C5C 100%)",
      }}
    >
      <div className="flex items-start justify-between">
        <div className="w-9 h-7 rounded-md bg-gradient-to-br from-[#E9CD8F] to-[#C5A572]" />
        <Wifi className="w-5 h-5 text-white/50 rotate-90" />
      </div>

      <p className="text-white text-xl sm:text-2xl font-medium tracking-[0.15em] font-mono">
        {displayNumber}
      </p>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-white/40 text-[9px] font-semibold uppercase tracking-widest mb-1">
            Card Holder
          </p>
          <p className="text-white text-sm font-semibold uppercase">
            {holderName || "Toka Yaser"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-white/40 text-[9px] font-semibold uppercase tracking-widest mb-1">
            Valid Date
          </p>
          <p className="text-white text-sm font-semibold">{expiry || "04/28"}</p>
        </div>
      </div>
    </div>
  );
}
