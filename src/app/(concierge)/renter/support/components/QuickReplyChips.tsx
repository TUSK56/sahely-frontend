"use client";

interface QuickReplyChipsProps {
  chips: string[];
  onChipClick: (text: string) => void;
}

export default function QuickReplyChips({
  chips,
  onChipClick,
}: QuickReplyChipsProps) {
  if (!chips || chips.length === 0) return null;

  return (
    <div className="flex gap-2 flex-wrap mt-2 overflow-x-auto pb-1 max-w-full select-none">
      {chips.map((chip, idx) => (
        <button
          key={idx}
          onClick={() => onChipClick(chip)}
          className="px-4 py-2.5 rounded-full border border-[#C5A572]/20 hover:border-[#C5A572]/60 bg-white hover:bg-[#C5A572]/5 text-[#1B2A41] text-[12px] font-bold transition-all duration-200 cursor-pointer shadow-sm shadow-[#1B2A41]/2 whitespace-nowrap active:scale-[0.97]"
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
