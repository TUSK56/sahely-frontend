import { RiErrorWarningFill } from "react-icons/ri";

interface IssueChecklistProps {
  items: string[];
}

export function IssueChecklist({ items }: IssueChecklistProps) {
  return (
    <div className="mt-5">
      <h3 className="text-md font-semibold text-[#1B2A4E]">What the team needs</h3>
      <div className="mt-3 flex flex-col gap-4 rounded-2xl border border-[#EDEBE6] bg-white p-4 ">
        {items.map((item) => (
          <div key={item} className="flex items-center gap-3 p-2">
            <RiErrorWarningFill className="h-7 w-7 text-[#D97706]"/>
            <span className="text-sm text-[#1B2A4E] font-medium">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
