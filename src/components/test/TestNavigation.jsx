import { ArrowLeft, ArrowRight } from "lucide-react";

function TestNavigation({ current, total, onBack, onNext, selected }) {
  const buttonText = current === total - 1
    ? "Zakończ test"
    : "Następne pytanie";

  return (
    <div className="flex flex-wrap justify-between gap-3 mt-8 pt-6 border-t border-slate-200">
      <button
        onClick={onBack}
        disabled={current === 0}
        className="flex items-center gap-2 px-5 py-3 border border-slate-300 rounded-xl hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        <ArrowLeft size={18} />
        Poprzednie pytanie
      </button>

      <button
        onClick={onNext}
        disabled={selected === undefined}
        className="flex items-center gap-2 px-5 py-3 bg-indigo-700 text-white rounded-xl hover:bg-indigo-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        {buttonText}
        <ArrowRight size={18} />
      </button>
    </div>
  );
}

export default TestNavigation;