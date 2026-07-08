interface DetailRow {
  label: string;
  value: string;
  bold?: boolean;
}

interface RequestDetailInfoProps {
  rows: DetailRow[];
}

export function RequestDetailInfo({ rows }: RequestDetailInfoProps) {
  return (
    <div className="mt-6  rounded-2xl border border-[#EDEBE6] bg-white px-4 py-3 sm:px-5 sm:py-4">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between py-2.5 text-sm"
        >
          <span className="text-[#5E6470]">{row.label}</span>
          <span
            className={
              row.bold
                ? "font-bold text-[#1B2A41]"
                : "font-medium text-[#1A1A1A]"
            }
          >
            {row.value}
          </span>
        </div>
      ))}
    </div>
  );
}
