import { CheckCircle } from "lucide-react";

interface SuccessModalProps {
  points: number;
  streak: number;
  onClose: () => void;
}

export function SuccessModal({ points, streak, onClose }: SuccessModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-emerald-500 rounded-lg border-4 border-emerald-700 max-w-md w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 text-center">
          <CheckCircle className="w-16 h-16 text-white mx-auto mb-4" />

          <h2 className="text-2xl font-bold text-white mb-2">
            Correct Answer!
          </h2>

          <div className="bg-emerald-600/50 rounded-lg p-3 mb-4">
            <p className="text-emerald-100 text-sm mb-1">Points Earned</p>
            <p className="text-white font-bold text-2xl">+{points}</p>
          </div>

          {streak >= 3 && (
            <p className="text-emerald-100 text-sm mb-4">
              🔥 Streak x{streak} — 2x multiplier active!
            </p>
          )}

          <button
            onClick={onClose}
            className="bg-white text-emerald-600 hover:bg-emerald-50 px-6 py-3 rounded-lg font-bold transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

export default SuccessModal;
