import { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";

function AddQuestionModal({ onClose, onAdd }) {
  const [type, setType] = useState("multiple");
  const [text, setText] = useState("");
  const [weight, setWeight] = useState("1");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(null);
  const [error, setError] = useState("");

  const isBoolean = type === "boolean";
  const visibleOptions = isBoolean ? ["Prawda", "Fałsz"] : options;

  // Zamykanie okna klawiszem Escape
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Zmiana typu pytania
  function changeType(newType) {
    setType(newType);
    setCorrectAnswer(null);
    setError("");
  }

  // Edycja wariantu odpowiedzi
  function updateOption(index, value) {
    setOptions((previous) =>
      previous.map((option, i) => i === index ? value : option)
    );
  }

  // Usuwanie wariantu odpowiedzi
  function removeOption(index) {
    if (options.length <= 2) return;

    setOptions((previous) =>
      previous.filter((option, i) => i !== index)
    );

    if (correctAnswer === index) {
      setCorrectAnswer(null);
    } else if (correctAnswer !== null && correctAnswer > index) {
      setCorrectAnswer(correctAnswer - 1);
    }
  }

  // Sprawdzanie danych i dodawanie pytania
  function handleAdd() {
    const finalOptions = visibleOptions.map((option) => option.trim());
    const points = Number(weight.replace(",", "."));

    let message = "";

    if (!text.trim()) {
      message = "Wprowadź treść pytania.";
    } else if (!Number.isFinite(points) || points <= 0) {
      message = "Liczba punktów musi być większa niż 0.";
    } else if (finalOptions.includes("")) {
      message = "Uzupełnij wszystkie warianty odpowiedzi.";
    } else if (new Set(finalOptions).size !== finalOptions.length) {
      message = "Warianty odpowiedzi muszą się różnić.";
    } else if (correctAnswer === null) {
      message = "Zaznacz poprawną odpowiedź.";
    }

    setError(message);

    if (message) return;

    onAdd({
      id: crypto.randomUUID(),
      text: text.trim(),
      options: finalOptions,
      correctAnswer,
      weight: points,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6"
        onClick={(event) => event.stopPropagation()}
      >

        <div className="flex items-center justify-between">
          <h2 id="modal-title" className="text-2xl font-bold text-slate-800">
            Dodaj pytanie
          </h2>

          <button
            onClick={onClose}
            aria-label="Zamknij"
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <X size={24} />
          </button>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-2">
            Typ pytania
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => changeType("multiple")}
              className={`border rounded-xl p-3 transition ${
                !isBoolean
                  ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              Jednokrotny wybór
            </button>

            <button
              onClick={() => changeType("boolean")}
              className={`border rounded-xl p-3 transition ${
                isBoolean
                  ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              Prawda / Fałsz
            </button>
          </div>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-2">
            Liczba punktów za pytanie
          </label>

          <div className="flex items-center gap-3">
            <input
              type="number"
              min="0.01"
              step="any"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              className="w-28 border border-slate-300 rounded-xl p-3 outline-none focus:border-indigo-500"
            />

            <span className="text-sm text-slate-400">
              Domyślnie: 1 punkt
            </span>
          </div>

          <div className="flex flex-wrap gap-2 mt-3">
            {[0.5, 1, 2, 3, 5].map((points) => (
              <button
                key={points}
                onClick={() => setWeight(String(points))}
                className={`px-4 py-2 rounded-lg border text-sm transition ${
                  Number(weight) === points
                    ? "bg-indigo-50 border-indigo-500 text-indigo-600"
                    : "border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                {points}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-2">
            Treść pytania
          </label>

          <textarea
            autoFocus
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Wprowadź treść pytania..."
            rows={4}
            className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:border-indigo-500 resize-y"
          />
        </div>

        <div className="space-y-3">
          <h3 className="font-medium text-slate-700">
            Warianty odpowiedzi
          </h3>

          <p className="text-sm text-slate-400">
            Zaznacz poprawną odpowiedź
          </p>

          {visibleOptions.map((option, index) => (
            <div
              key={index}
              className={`flex items-center gap-3 border rounded-xl p-3 ${
                correctAnswer === index
                  ? "border-green-500 bg-green-50"
                  : "border-slate-200"
              }`}
            >
              <input
                type="radio"
                name="correctAnswer"
                checked={correctAnswer === index}
                onChange={() => setCorrectAnswer(index)}
                aria-label={`Poprawna odpowiedź ${index + 1}`}
                className="w-5 h-5 accent-green-600 cursor-pointer"
              />

              {isBoolean ? (
                <span className="flex-1 text-slate-700">
                  {option}
                </span>
              ) : (
                <>
                  <input
                    value={option}
                    onChange={(event) =>
                      updateOption(index, event.target.value)
                    }
                    placeholder={`Wariant ${index + 1}`}
                    className="flex-1 min-w-0 bg-transparent outline-none text-slate-700"
                  />

                  <button
                    onClick={() => removeOption(index)}
                    disabled={options.length <= 2}
                    aria-label="Usuń wariant"
                    className="text-slate-400 hover:text-red-500 disabled:opacity-30"
                  >
                    <Trash2 size={17} />
                  </button>
                </>
              )}
            </div>
          ))}

          {!isBoolean && (
            <button
              onClick={() => setOptions((previous) => [...previous, ""])}
              className="w-full border border-dashed border-slate-300 rounded-xl py-3 flex items-center justify-center gap-2 text-indigo-600 hover:bg-indigo-50"
            >
              <Plus size={18} />
              Dodaj wariant
            </button>
          )}
        </div>

        {error && (
          <p className="bg-red-50 text-red-600 rounded-xl p-3">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            onClick={onClose}
            className="border border-slate-200 rounded-xl px-5 py-3 text-slate-600 hover:bg-slate-50"
          >
            Anuluj
          </button>

          <button
            onClick={handleAdd}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8 py-3 font-medium"
          >
            Dodaj
          </button>
        </div>

      </div>
    </div>
  );
}

export default AddQuestionModal;