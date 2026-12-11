import { CheckCircle2, XCircle, ArrowLeft, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

function TestResult({ questions, answers }) {
  // Pobieranie wagi pytania
  function getWeight(question) {
    const weight = Number(question.weight ?? 1);
    return Number.isFinite(weight) && weight > 0 ? weight : 1;
  }

  function formatPoints(value) {
    return Number(value.toFixed(4));
  }

  // Obliczanie wyników
  let totalPoints = 0;
  let earnedPoints = 0;
  let correctCount = 0;

  for (let i = 0; i < questions.length; i++) {
    const question = questions[i];
    const weight = getWeight(question);

    totalPoints += weight;

    if (answers[i] === question.correctAnswer) {
      earnedPoints += weight;
      correctCount++;
    }
  }

  const percent = totalPoints > 0
    ? Math.round((earnedPoints / totalPoints) * 100)
    : 0;

  // Okrąg przedstawiający wynik
  const radius = 65;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="space-y-6">

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">

        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
            <Trophy size={28} />
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Test zakończony!
          </h1>

          <p className="text-slate-500 mt-2">Twój wynik</p>

          <div className="relative w-44 h-44 my-8">
            <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#e0e7ff"
                strokeWidth="12"
              />

              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - percent / 100)}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-indigo-700">
                {percent}%
              </span>

              <span className="text-sm text-slate-500">Wynik</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          <div className="bg-indigo-50 rounded-xl p-5 text-center">
            <p className="text-sm text-indigo-500">Zdobyte punkty</p>
            <p className="text-2xl font-bold text-indigo-700 mt-2">
              {formatPoints(earnedPoints)} / {formatPoints(totalPoints)}
            </p>
          </div>

          <div className="bg-green-50 rounded-xl p-5 text-center">
            <p className="text-sm text-green-600">Poprawne odpowiedzi</p>
            <p className="text-2xl font-bold text-green-700 mt-2">
              {correctCount} / {questions.length}
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-5 text-center">
            <p className="text-sm text-slate-500">Błędne lub pominięte</p>
            <p className="text-2xl font-bold text-slate-700 mt-2">
              {questions.length - correctCount}
            </p>
          </div>

        </div>

        <div className="flex justify-center mt-8">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-3 font-medium"
          >
            <ArrowLeft size={18} />
            Wróć do testów
          </Link>
        </div>

      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">

        <h2 className="text-xl font-bold text-slate-800 mb-6">
          Analiza odpowiedzi
        </h2>

        <div className="space-y-4">

          {questions.map((question, index) => {
            const selected = answers[index];
            const isCorrect = selected === question.correctAnswer;
            const weight = getWeight(question);

            const color = isCorrect
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-600";

            return (
              <div
                key={question.id ?? index}
                className="border border-slate-200 rounded-xl p-5 space-y-4"
              >

                <div className="flex items-center justify-between gap-3">

                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 size={21} className="text-green-600" />
                    ) : (
                      <XCircle size={21} className="text-red-500" />
                    )}

                    <span className="font-medium text-slate-700">
                      Pytanie {index + 1}
                    </span>
                  </div>

                  <span className={`rounded-lg px-3 py-1 text-sm font-medium ${color}`}>
                    {isCorrect ? formatPoints(weight) : 0} / {formatPoints(weight)} pkt
                  </span>

                </div>

                <p className="font-medium text-slate-800 whitespace-pre-wrap break-words">
                  {question.text}
                </p>

                <div className="space-y-2">

                  {question.options.map((option, i) => {
                    const isRight = i === question.correctAnswer;
                    const isSelected = i === selected;

                    // Kolor odpowiedzi
                    let optionColor = "border-slate-200 text-slate-500";

                    if (isRight) {
                      optionColor = "bg-green-50 border-green-300 text-green-700";
                    } else if (isSelected) {
                      optionColor = "bg-red-50 border-red-300 text-red-700";
                    }

                    return (
                      <div
                        key={i}
                        className={`flex items-center justify-between gap-3 border rounded-lg p-3 ${optionColor}`}
                      >
                        <span className="whitespace-pre-wrap break-words min-w-0">
                          {option}
                        </span>

                        {isRight && (
                          <CheckCircle2 size={18} className="shrink-0" />
                        )}

                        {!isRight && isSelected && (
                          <XCircle size={18} className="shrink-0" />
                        )}
                      </div>
                    );
                  })}

                </div>

                {selected === undefined && (
                  <p className="text-sm text-slate-400">
                    Nie zatwierdzono odpowiedzi.
                  </p>
                )}

              </div>
            );
          })}

        </div>
      </div>
    </div>
  );
}

export default TestResult;