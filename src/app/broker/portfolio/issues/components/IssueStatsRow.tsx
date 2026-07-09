interface IssueStatsRowProps {
  status: string;
  flaggedDate: string;
  reReviewEta: string;
}

export function IssueStatsRow({ status, flaggedDate, reReviewEta }: IssueStatsRowProps) {
  const stats = [
    { label: "Status", value: status, valueColor: "text-[#B91C1C]" },
    { label: "Flagged", value: flaggedDate, valueColor: "text-[#1B2A4E]" },
    { label: "Re-review", value: reReviewEta, valueColor: "text-[#1B2A4E]" },
  ];

  return (
    <div className="mt-5 flex flex-col sm:flex-row items-stretch justify-center gap-3.5">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="w-full sm:flex-1 sm:max-w-xl rounded-xl border border-[#EDEBE6]
           bg-white py-3.5 px-6 sm:px-10 lg:px-18 text-center"
        >
          <p className="text-[10px] font-semibold uppercase 
           text-[#9CA3AF]">
            {stat.label}
          </p>
          <p className={`mt-1 text-md font-semibold ${stat.valueColor}`}>{stat.value}</p>
        </div>
      ))}
    </div>
  );
}
