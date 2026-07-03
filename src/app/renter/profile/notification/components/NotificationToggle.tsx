interface NotificationToggleProps {
  checked: boolean;
  onChange: () => void;
  label: string;
}

export default function NotificationToggle({ checked, onChange, label }: NotificationToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`inline-flex h-4 w-9 shrink-0 items-center rounded-full border-2 border-transparent
        transition-colors duration-200 ease-in-out cursor-pointer outline-none
        focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
        checked ? "bg-[#C5A572] hover:bg-[#B8935A]" : "bg-gray-200 hover:bg-gray-300"
      }`}
    >
      <span
        className={`pointer-events-none block h-3.5 w-3.5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.3)]
          transition-transform duration-200 ease-in-out ${checked ? "translate-x-5" : "translate-x-0"}`}
      />
    </button>
  );
}
