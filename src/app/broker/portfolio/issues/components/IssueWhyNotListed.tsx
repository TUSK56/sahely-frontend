interface IssueWhyNotListedProps {
  title: string;
  text: string;
}

export function IssueWhyNotListed({ title, text }: IssueWhyNotListedProps) {
  return (
    <div className="mt-5">
      <h3 className="text-sm font-bold text-[#1B2A4E]">{title}</h3>
      <div className="mt-3 rounded-2xl border border-[#EDEBE6] bg-white p-5">
        <p className="text-sm leading-relaxed text-[#45464E] ">{text}</p>
      </div>
    </div>
  );
}
