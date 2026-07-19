interface PasswordStrengthMeterProps {
  password: string;
}

const LABELS = ["Weak password", "Fair password", "Good password", "Strong password"];
const BAR_COLORS = ["bg-[#DC2626]", "bg-[#F59E0B]", "bg-[#C5A572]", "bg-[#C5A572]"];
const LABEL_COLORS = ["text-[#DC2626]", "text-[#F59E0B]", "text-[#C5A572]", "text-[#C5A572]"];

function getStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  return score;
}

export default function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const score = getStrength(password);
  const filled = password ? Math.max(score, 1) : 0;

  return (
    <div className="mt-3">
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < filled ? BAR_COLORS[score] : "bg-[#EDEBE6]"
            }`}
          />
        ))}
      </div>
      {password && (
        <p className={`text-[11px] font-medium mt-1.5 ${LABEL_COLORS[score]}`}>{LABELS[score]}</p>
      )}
    </div>
  );
}
