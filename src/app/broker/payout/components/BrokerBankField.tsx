"use client";

interface BrokerBankFieldProps {
  id: string;
  label: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function BrokerBankField({
  id,
  label,
  value,
  onChange,
  placeholder,
}: BrokerBankFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="text-xs font-semibold text-[#1B2A4E] mb-1.5 block">
        {label}
      </label>
      <input
        id={id}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 bg-white rounded-lg border
         border-[#D4AF37] text-sm text-[#1A1A1A] placeholder-[#9CA3AF]
          outline-none focus:border-[#D4AF37] transition-colors"
      />
    </div>
  );
}
