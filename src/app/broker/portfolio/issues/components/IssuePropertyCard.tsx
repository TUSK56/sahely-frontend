interface IssuePropertyCardProps {
  title: string;
  image: string;
  propertyType: string;
  location: string;
  referralCode: string;
}

export function IssuePropertyCard({
  title,
  image,
  propertyType,
  location,
  referralCode,
}: IssuePropertyCardProps) {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[#EDEBE6] bg-white p-3 shadow-sm">
      <img
        src={image}
        alt={title}
        className="h-12 w-12 shrink-0 rounded-lg object-cover"
      />
      <div className="min-w-0">
        <p className="truncate text-md font-semibold text-[#1B2A4E]">{title}</p>
        <p className="mt-0.5 truncate text-xs text-[#6B7280]">
          {propertyType} · {location} · {referralCode}
        </p>
      </div>
    </div>
  );
}
