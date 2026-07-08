interface RequestGuestNoteProps {
  note: string;
}

export function RequestGuestNote({ note }: RequestGuestNoteProps) {
  return (
    <div className="mt-6 rounded-xl bg-[#FED16E1A] px-4 py-3 border border-[#FED16E33]">
      <p className="text-xs font-bold text-[#775800]">Note from guest</p>
      <p className="mt-1 text-sm  text-[#1B1C1C]">&quot;{note}&quot;</p>
    </div>
  );
}
