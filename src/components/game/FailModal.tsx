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
        className="rounded-lg max-w-md w-full shadow-2xl"
        style={{ backgroundColor: "#8b1a1a", border: "4px solid #5c1010" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 text-center">
          <XCircle className="w-16 h-16 text-red-200 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-100 mb-2">
            Incorrect Answer!
          </h2>
          <div
            className="rounded-md p-3 mb-4"
            style={{ backgroundColor: "rgba(0,0,0,0.3)" }}
          >
            <p className="text-red-300 text-sm mb-1">Correct Answer:</p>
            <p className="text-white font-bold">{correctAnswer}</p>
          </div>
          <p className="text-red-200 text-sm mb-6">{explanation}</p>
          <button
            onClick={onClose}
            className="medieval-btn px-6 py-3 rounded-md font-bold transition-colors"
          >
            Return to Game Board
          </button>
        </div>
      </div>
    </div>
  );
}

export default FailModal;
