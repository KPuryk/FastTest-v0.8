import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import Question from "./Question";
import TestTimer from "./TestTimer";
import TestProgress from "./TestProgress";
import TestNavigation from "./TestNavigation";
import TestResult from "./TestResult";

import { saveResult } from "../../data/results";

// Losowanie kolejności pytań
function shuffleQuestions(questions) {
  const order = questions.map((question, index) => index);

  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    const temp = order[i];
    order[i] = order[j];
    order[j] = temp;
  }

  return order;
}

// Obliczanie pozostałego czasu
function getRemainingTime(deadline) {
  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}

function TestCard({ test, participant }) {
  const questions = test.questions;
  const TEST_TIME = test.duration;

  const [order] = useState(() => shuffleQuestions(questions));
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [confirmedAnswers, setConfirmedAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TEST_TIME);

  const [deadline] = useState(() => Date.now() + TEST_TIME * 1000);
  const [submissionId] = useState(() => crypto.randomUUID());

  const [result, setResult] = useState(null);
  const [savingError, setSavingError] = useState("");
  const [retry, setRetry] = useState(0);

  const questionIndex = order[current];
  const question = questions[questionIndex];
  const selected = answers[questionIndex];

  // Odliczanie czasu
  useEffect(() => {
    if (finished) return;

    function updateTimer() {
      const remaining = getRemainingTime(deadline);

      setTimeLeft(remaining);

      if (remaining === 0) setFinished(true);
    }

    updateTimer();

    const timer = setInterval(updateTimer, 250);

    return () => clearInterval(timer);
  }, [finished, deadline]);

  // Zapisywanie wyniku w bazie danych
  useEffect(() => {
    if (!finished || result) return;

    let active = true;

    async function submitResult() {
      try {
        const data = await saveResult({
          testId: test.id,
          name: participant,
          answers: confirmedAnswers,
          timeSpent: TEST_TIME - timeLeft,
          submissionId,
        });

        if (active) {
          setResult(data);
          setSavingError("");
        }
      } catch (error) {
        if (active) setSavingError(error.message);
      }
    }

    submitResult();

    return () => {
      active = false;
    };
  }, [
    finished,
    result,
    test.id,
    participant,
    confirmedAnswers,
    timeLeft,
    TEST_TIME,
    submissionId,
    retry,
  ]);

  // Wybieranie odpowiedzi
  function handleSelect(index) {
    if (finished) return;

    setAnswers((previous) => ({
      ...previous,
      [questionIndex]: index,
    }));
  }

  // Zatwierdzanie odpowiedzi
  function handleNext() {
    if (finished || selected === undefined) return;

    setConfirmedAnswers((previous) => ({
      ...previous,
      [questionIndex]: selected,
    }));

    if (current === questions.length - 1) {
      setTimeLeft(getRemainingTime(deadline));
      setFinished(true);
    } else {
      setCurrent((previous) => previous + 1);
    }
  }

  // Powrót do poprzedniego pytania
  function handleBack() {
    if (current > 0) {
      setCurrent((previous) => previous - 1);
    }
  }

  // Ponowna próba zapisania wyniku
  function handleRetry() {
    setSavingError("");
    setRetry((previous) => previous + 1);
  }

  // Zakończenie testu
  if (finished) {
    if (savingError) {
      return (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <h2 className="text-xl font-bold text-red-600 mb-3">
            Nie udało się zapisać wyniku
          </h2>

          <p className="text-slate-500 mb-6">{savingError}</p>

          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="border border-slate-200 rounded-xl px-5 py-3"
            >
              Wróć do testów
            </Link>

            {savingError !== "Ten test został już przez Ciebie rozwiązany." && (
              <button
                onClick={handleRetry}
                className="bg-indigo-600 text-white rounded-xl px-6 py-3"
              >
                Ponów zapis
              </button>
            )}
          </div>
        </div>
      );
    }

    if (!result) {
      return (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <div className="w-10 h-10 mx-auto border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-5" />

          <p className="text-slate-500">
            Sprawdzanie odpowiedzi i zapisywanie wyniku...
          </p>
        </div>
      );
    }

    // Zachowanie kolejności pytań i odpowiedzi
    const orderedQuestions = [];
    const orderedAnswers = {};

    for (let i = 0; i < order.length; i++) {
      const index = order[i];

      orderedQuestions.push(result.questions[index]);

      if (result.answers[index] !== undefined) {
        orderedAnswers[i] = result.answers[index];
      }
    }

    return (
      <TestResult
        questions={orderedQuestions}
        answers={orderedAnswers}
      />
    );
  }

  if (!questions.length) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center">
        Ten test nie zawiera pytań.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">

      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {test.title}
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Uczestnik: {participant}
          </p>

          <p className="text-sm text-slate-500 mt-2">
            Pytanie {current + 1} z {questions.length}
          </p>
        </div>

        <TestTimer seconds={timeLeft} />
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-indigo-600 font-medium mb-3">
            Punkty za pytanie: {question.weight ?? 1}
          </p>

          <Question
            question={question}
            selected={selected}
            onSelect={handleSelect}
          />
        </div>

        <div className="flex justify-center items-start">
          <TestProgress
            current={Object.keys(confirmedAnswers).length}
            total={questions.length}
          />
        </div>
      </div>

      <div className="mt-8">
        <TestNavigation
          current={current}
          total={questions.length}
          selected={selected}
          onBack={handleBack}
          onNext={handleNext}
        />
      </div>

    </div>
  );
}

export default TestCard;