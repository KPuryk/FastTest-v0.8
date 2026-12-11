import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, FileText, Link2, Check, BarChart3, Trash2 } from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function QuizCard({ test, onDelete }) {
  const [copied, setCopied] = useState(false);
  const { isAdmin, loading } = useAuth();

  const canManage = !loading && isAdmin;
  const testPath = `/test/${test.id}`;

  // Kopiowanie linku do testu
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin + testPath);

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Nie udało się skopiować linku");
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col gap-5">

      <div className="flex items-start justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-800 break-words min-w-0">
          {test.title}
        </h2>

        {canManage && (
          <button
            onClick={() => onDelete(test.id)}
            title="Usuń test"
            aria-label="Usuń test"
            className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
          >
            <Trash2 size={19} />
          </button>
        )}
      </div>

      <div className="space-y-3 text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <FileText size={17} />
          {test.questionCount} pytań
        </div>

        <div className="flex items-center gap-2">
          <Clock size={17} />
          {Math.ceil(test.duration / 60)} min
        </div>
      </div>

      <div className="mt-auto space-y-3">
        <Link
          to={testPath}
          className="block text-center bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 font-medium"
        >
          Rozwiąż test
        </Link>

        {canManage && (
          <div className="flex gap-2">
            <Link
              to={`/results/${test.id}`}
              className="flex-1 flex items-center justify-center gap-2 border border-slate-200 rounded-xl py-2.5 text-slate-600 hover:bg-slate-50"
            >
              <BarChart3 size={17} />
              Wyniki
            </Link>

            <button
              onClick={copyLink}
              title="Kopiuj link"
              aria-label="Kopiuj link"
              className="border border-slate-200 rounded-xl px-4 text-indigo-600 hover:bg-indigo-50"
            >
              {copied ? <Check size={19} /> : <Link2 size={19} />}
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

export default QuizCard;