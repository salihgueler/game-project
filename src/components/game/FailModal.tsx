import { XCircle } from "lucide-react";

interface FailModalProps {
  explanation: string;
  correctAnswer: string;
  onClose: () => void;
}

export function FailModal({
  explanation,
  correctAnswer,
  onClose,
}: FailModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-red-500 rounded-lg border-4 border-red-700 max-w-md w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 text-center">
          {/* Icon */}
          <XCircle className="w-16 h-16 text-white mx-auto mb-4" />

          {/* Title */}
          <h2 className="text-2xl font-bold text-white mb-2">
            Incorrect Answer!
          </h2>

          {/* Correct Answer */}
          <div className="bg-red-600/50 rounded-lg p-3 mb-4">
            <p className="text-red-100 text-sm mb-1">Correct Answer:</p>
            <p className="text-white font-bold">{correctAnswer}</p>
          </div>

          {/* Explanation */}
          <p className="text-red-100 text-sm mb-6">{explanation}</p>

          {/* Return Button */}
          <button
            onClick={onClose}
            className="bg-white text-red-600 hover:bg-red-50 px-6 py-3 rounded-lg font-bold transition-colors"
          >
            Return to Game Board
          </button>
        </div>
      </div>
    </div>
  );
}

export default FailModal;
