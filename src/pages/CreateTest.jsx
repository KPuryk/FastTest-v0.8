import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import * as XLSX from "xlsx";

import { ArrowLeft, Plus, Upload, Trash2, CheckCircle2 } from "lucide-react";

import Background from "../components/Background";
import Header from "../components/Header";
import AddQuestionModal from "../components/test/AddQuestionModal";
import { saveTest } from "../data/tests";

function CreateTest() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(15);
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [creationKey] = useState(() => `created-${crypto.randomUUID()}`);

  // Obliczanie maksymalnej liczby punktów
  let totalPoints = 0;
  for (const question of questions) {
    totalPoints += Number(question.weight ?? 1) || 0;
  }

  function decodeText(value) {
    return String(value)
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }

  // Import pytań z pliku Excel
  async function importExcel(event) {
    const file = event.target.files[0];
    if (!file) return;

    setError("");

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: "",
      });

      const imported = [];
      const invalidRows = [];

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];

        if (!/^\d+$/.test(String(row[0]).trim())) continue;

        const text = decodeText(row[1]).trim();
        const answer = String(row[2]);
        const isTrue = /\[x\]\s*Prawda/i.test(answer);
        const isFalse = /\[x\]\s*Fałsz/i.test(answer);

        const rawWeight = String(row[3] ?? "").trim();
        const weight = rawWeight === "" ? 1 : Number(rawWeight.replace(",", "."));

        if (!text || isTrue === isFalse || !Number.isFinite(weight) || weight <= 0) {
          invalidRows.push(i + 1);
          continue;
        }

        imported.push({
          id: crypto.randomUUID(),
          text,
          options: ["Prawda", "Fałsz"],
          correctAnswer: isTrue ? 0 : 1,
          weight,
        });
      }

      if (invalidRows.length) {
        setError(`Sprawdź wiersze w pliku Excel: ${invalidRows.join(", ")}`);
        return;
      }

      if (!imported.length) {
        setError("Nie znaleziono pytań w pliku.");
        return;
      }

      setQuestions((previous) => [...previous, ...imported]);
      setFileName(file.name);

      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, ""));
      }
    } catch {
      setError("Nie udało się odczytać pliku Excel.");
    } finally {
      event.target.value = "";
    }
  }

  // Dodawanie, edycja i usuwanie pytań
  function addQuestion(question) {
    setQuestions((previous) => [...previous, question]);
    setShowQuestionModal(false);
    setError("");
  }

  function updateQuestion(id, field, value) {
    setQuestions((previous) =>
      previous.map((question) =>
        question.id === id ? { ...question, [field]: value } : question
      )
    );
  }

  function updateOption(id, index, value) {
    setQuestions((previous) =>
      previous.map((question) => {
        if (question.id !== id) return question;

        const options = [...question.options];
        options[index] = value;

        return { ...question, options };
      })
    );
  }

  function removeQuestion(id) {
    setQuestions((previous) =>
      previous.filter((question) => question.id !== id)
    );
  }

  // Sprawdzanie danych przed zapisem
  function validateTest() {
    if (!title.trim()) return "Wprowadź nazwę testu.";

    if (!Number.isFinite(Number(duration)) || Number(duration) < 1) {
      return "Podaj prawidłowy czas trwania testu.";
    }

    if (!questions.length) return "Dodaj co najmniej jedno pytanie.";

    for (const question of questions) {
      const options = question.options.map((option) => option.trim());
      const weight = Number(question.weight ?? 1);

      if (!question.text.trim()) {
        return "Uzupełnij treść wszystkich pytań.";
      }

      if (options.length < 2 || options.includes("")) {
        return "Uzupełnij wszystkie warianty odpowiedzi.";
      }

      if (new Set(options).size !== options.length) {
        return "Warianty odpowiedzi nie mogą się powtarzać.";
      }

      if (!Number.isFinite(weight) || weight <= 0) {
        return "Liczba punktów za pytanie musi być większa niż 0.";
      }

      if (!Number.isInteger(question.correctAnswer) ||
          question.correctAnswer < 0 ||
          question.correctAnswer >= options.length) {
        return "Zaznacz poprawne odpowiedzi.";
      }
    }

    return "";
  }

  // Zapisywanie testu w bazie danych
  async function handleSave() {
    if (saving) return;

    const validationError = validateTest();
    setError(validationError);

    if (validationError) return;

    const newTest = {
      title: title.trim(),
      duration: Math.round(Number(duration) * 60),
      questions: questions.map((question) => ({
        ...question,
        text: question.text.trim(),
        options: question.options.map((option) => option.trim()),
        weight: Number(question.weight ?? 1),
      })),
    };

    setSaving(true);

    try {
      await saveTest(newTest, creationKey);
      navigate("/");
    } catch (err) {
      setError(`Nie udało się zapisać testu: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Background>
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6"
        >
          <ArrowLeft size={18} />
          Wróć do wszystkich testów
        </Link>
        <fieldset
          disabled={saving}
          className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 space-y-6"
        >
          <h1 className="text-2xl font-bold text-slate-800">
            Tworzenie testu
          </h1>
          <div>
            <label className="block mb-2 font-medium text-slate-700">
              Nazwa testu
            </label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Wprowadź nazwę testu"
              className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block mb-2 font-medium text-slate-700">
              Czas trwania testu (minuty)
            </label>
            <input
              type="number"
              min="1"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:border-indigo-500"
            />
          </div>
          <label className="cursor-pointer border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center gap-3 hover:bg-indigo-50 hover:border-indigo-400 transition">
            <Upload size={32} className="text-indigo-600" />
            <span className="font-semibold text-slate-700">
              Prześlij plik Excel
            </span>
            <span className="text-sm text-slate-400">
              Format .xlsx lub .xls
            </span>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={importExcel}
              className="hidden"
            />
          </label>
          {fileName && (
            <div className="flex items-center gap-3 bg-green-50 text-green-700 rounded-xl p-4">
              <CheckCircle2 size={20} />
              <span className="text-sm">
                Przesłano: {fileName}
              </span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-sm text-slate-500">
                Liczba pytań
              </p>
              <p className="text-2xl font-bold mt-1">
                {questions.length}
              </p>
            </div>
            <div className="bg-indigo-50 rounded-xl p-4">
              <p className="text-sm text-indigo-500">
                Maksymalna liczba punktów
              </p>
              <p className="text-2xl font-bold text-indigo-700 mt-1">
                {Number(totalPoints.toFixed(4))}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              Pytania ({questions.length})
            </h2>
            <button
              onClick={() => setShowQuestionModal(true)}
              className="flex items-center gap-2 text-indigo-600 font-medium"
            >
              <Plus size={18} />
              Dodaj pytanie
            </button>
          </div>
          {questions.length === 0 && (
            <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl text-slate-400">
              Nie ma jeszcze żadnych pytań.
              Dodaj je ręcznie lub zaimportuj plik Excel.
            </div>
          )}
          {questions.map((question, index) => (
            <div
              key={question.id}
              className="border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-700">
                  Pytanie {index + 1}
                </h3>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-slate-500">
                    Punkty:
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      value={question.weight ?? 1}
                      onChange={(event) =>
                        updateQuestion(question.id, "weight", event.target.value)
                      }
                      className="w-20 border border-slate-200 rounded-lg p-2 text-indigo-600 font-medium"
                    />
                  </label>
                  <button
                    onClick={() => removeQuestion(question.id)}
                    aria-label="Usuń pytanie"
                    className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <textarea
                value={question.text}
                onChange={(event) =>
                  updateQuestion(question.id, "text", event.target.value)
                }
                rows={3}
                className="w-full border border-slate-300 rounded-lg p-3"
              />
              <p className="text-sm text-slate-500">
                Poprawna odpowiedź:
              </p>
              <div className="space-y-2">
                {question.options.map((option, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-3 border rounded-xl p-3 ${
                      question.correctAnswer === i
                        ? "bg-green-50 border-green-500"
                        : "border-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`correct-${question.id}`}
                      checked={question.correctAnswer === i}
                      onChange={() =>
                        updateQuestion(question.id, "correctAnswer", i)
                      }
                      className="w-5 h-5 accent-green-600"
                    />
                    <input
                      value={option}
                      onChange={(event) =>
                        updateOption(question.id, i, event.target.value)
                      }
                      className="flex-1 min-w-0 bg-transparent outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          {error && (
            <p className="bg-red-50 text-red-600 rounded-lg p-3">
              {error}
            </p>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl disabled:opacity-50"
          >
            {saving ? "Zapisywanie..." : "Utwórz test"}
          </button>
        </fieldset>
      </main>
      {showQuestionModal && (
        <AddQuestionModal
          onClose={() => setShowQuestionModal(false)}
          onAdd={addQuestion}
        />
      )}
    </Background>
  );
}
export default CreateTest;
