import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, FileText } from "lucide-react";

import Background from "../components/Background";
import Header from "../components/Header";
import TestCard from "../components/test/TestCard";
import { getTest } from "../data/tests";
import { supabase } from "../lib/supabase";

function PageTest() {
  const { id } = useParams();

  return <TestPage key={id} id={id} />;
}

function TestPage({ id }) {
  const [test, setTest] = useState(null);
  const [name, setName] = useState("");
  const [participant, setParticipant] = useState("");
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [startError, setStartError] = useState("");

  // Pobieranie testu
  useEffect(() => {
    let active = true;

    async function loadTest() {
      try {
        const data = await getTest(id);

        if (active) setTest(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTest();

    return () => {
      active = false;
    };
  }, [id]);

  // Rozpoczęcie testu
  async function handleStart(event) {
    event.preventDefault();

    const playerName = name.trim();

    if (!playerName || checking) return;

    setChecking(true);
    setStartError("");

    try {
      const { data, error } = await supabase.rpc("quiz_can_start", {
        p_test_id: Number(id),
        p_name: playerName,
      });

      if (error) throw error;

      if (data) {
        setParticipant(playerName);
      } else {
        setStartError("Ten test został już przez Ciebie rozwiązany.");
      }
    } catch (err) {
      setStartError("Nie udało się rozpocząć testu: " + err.message);
    } finally {
      setChecking(false);
    }
  }

  // Zmiana imienia uczestnika
  function handleNameChange(event) {
    setName(event.target.value);
    setStartError("");
  }

  const testLoaded = !loading && !error && test;
  const hasQuestions = testLoaded && test.questions.length > 0;

  return (
    <Background>
      <Header />

      <main className="max-w-5xl mx-auto px-6 py-8">

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6"
        >
          <ArrowLeft size={18} />
          Wróć do testów
        </Link>

        {loading && (
          <p className="text-slate-500 text-center">
            Ładowanie testu...
          </p>
        )}

        {!loading && error && (
          <div className="bg-red-50 text-red-600 rounded-xl p-6">
            {error}
          </div>
        )}

        {!loading && !error && !test && (
          <div className="bg-white rounded-xl p-8 text-center">
            Nie znaleziono testu.
          </div>
        )}

        {testLoaded && !hasQuestions && (
          <div className="bg-white rounded-xl p-8 text-center">
            Ten test nie zawiera pytań.
          </div>
        )}

        {hasQuestions && participant && (
          <TestCard test={test} participant={participant} />
        )}

        {hasQuestions && !participant && (
          <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">

            <h1 className="text-2xl font-bold text-center mb-5">
              {test.title}
            </h1>

            <div className="flex flex-wrap justify-center gap-5 text-slate-500 text-sm mb-8">

              <span className="flex items-center gap-2">
                <FileText size={18} />
                Liczba pytań: {test.questions.length}
              </span>

              <span className="flex items-center gap-2">
                <Clock size={18} />
                {Math.ceil(test.duration / 60)} min
              </span>

            </div>

            <form onSubmit={handleStart} className="space-y-5">

              <label className="block">
                <span className="block font-medium mb-2">
                  Twoje imię lub pseudonim
                </span>

                <input
                  value={name}
                  onChange={handleNameChange}
                  placeholder="Wprowadź imię"
                  required
                  maxLength={100}
                  disabled={checking}
                  className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:border-indigo-600"
                />
              </label>

              <p className="text-sm text-slate-500">
                Test można rozwiązać tylko jeden raz.
                Twoje imię i wynik będą dostępne dla administratora.
              </p>

              {startError && (
                <div className="bg-red-50 text-red-600 rounded-xl p-3 text-sm">
                  {startError}
                </div>
              )}

              <button
                type="submit"
                disabled={!name.trim() || checking}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 font-medium disabled:opacity-50"
              >
                {checking ? "Sprawdzanie..." : "Rozpocznij test"}
              </button>

            </form>

          </div>
        )}

      </main>
    </Background>
  );
}

export default PageTest;