interface AuthProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export function AuthProgressBar({ currentStep, totalSteps }: AuthProgressBarProps) {
  const progress = Math.round((currentStep / totalSteps) * 100);

  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-400 font-medium tracking-widest uppercase">
          Step {currentStep} of {totalSteps}
        </span>
        <span className="text-xs font-semibold text-[#c89f4a]">
          {progress}% Complete
        </span>
      </div>
      <div className="h-1 bg-gray-200 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-[#c89f4a] rounded-full transition-all duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>
    </>
  );
}
