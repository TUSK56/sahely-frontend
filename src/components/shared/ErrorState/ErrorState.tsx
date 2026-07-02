import { AlertCircle } from "lucide-react";
import Button from "@/src/components/ui/Button";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm flex flex-col items-center justify-center py-14 px-6 text-center">
      <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <AlertCircle className="w-7 h-7 text-red-500" />
      </div>
      <h3 className="text-lg font-bold text-[#1A1A1A] mb-1.5">{title}</h3>
      <p className="text-[#5E6470] text-sm max-w-xs leading-relaxed mb-5">{message}</p>
      {onRetry && (
        <Button variant="dark" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
