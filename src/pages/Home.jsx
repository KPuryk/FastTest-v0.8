import { useState, useEffect } from "react";
import { Trash2, X } from "lucide-react";

import Background from "../components/Background";
import Header from "../components/Header";
import QuizCard from "../components/test/QuizCard";
import AddTestCard from "../components/test/AddTestCard";
import { getTests, deleteTest } from "../data/tests";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { isAdmin, loading: authLoading } = useAuth();

  const [tests, setTests] = useState([]);
  const [selectedTest, setSelectedTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const canManage = !authLoading && isAdmin;

  // Pobieranie testów
  useEffect(() => {
    let active = true;

    async function loadTests() {
      try {
        const data = await getTests();

        if (active) setTests(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTests();

    return () => {
      active = false;
    };
  }, []);

  // Otwieranie okna usuwania testu
  function handleDelete(id) {
    if (!canManage || busy) return;

    const test = tests.find((test) => test.id === id);
    setSelectedTest(test);
  }

  // Zamykanie okna
  function closeModal() {
    if (!busy) {
      setSelectedTest(null);
    }
  }

  // Usuwanie testu
  async function confirmDelete() {
    if (!canManage || busy || !selectedTest) return;

    const id = selectedTest.id;

    setBusy(true);
    setError("");

    try {
      await deleteTest(id);

      setTests((previous) =>
        previous.filter((test) => test.id !== id)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSelectedTest(null);
      setBusy(false);
    }
  }

  return (
    <Background>
      <Header />

      <main className="w-full max-w-[1600px] mx-auto px-6 lg:px-10 py-10">

        <h1 className="text-3xl font-bold text-slate-800 mb-8">
          Dostępne testy
        </h1>

        {error && (
          <p className="bg-red-50 text-red-600 rounded-xl p-4 mb-6">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-slate-500">Ładowanie testów...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {tests.map((test) => (
              <QuizCard
                key={test.id}
                test={test}
                onDelete={handleDelete}
              />
            ))}

            {canManage && <AddTestCard />}

            {tests.length === 0 && !canManage && (
              <p className="text-slate-500">
                Brak dostępnych testów.
              </p>
            )}

          </div>
        )}

      </main>

      {canManage && selectedTest && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex items-start justify-between mb-5">

              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Trash2 size={24} className="text-red-600" />
              </div>

              <button
                disabled={busy}
                onClick={closeModal}
                aria-label="Zamknij"
              >
                <X size={22} />
              </button>

            </div>

            <h2 id="delete-title" className="text-xl font-bold mb-2">
              Usunąć test?
            </h2>

            <p className="text-slate-500 mb-6">
              Czy na pewno chcesz usunąć test „{selectedTest.title}”?
              Jego pytania i wyniki również zostaną usunięte.
            </p>

            <div className="flex gap-3">

              <button
                disabled={busy}
                onClick={closeModal}
                className="flex-1 border border-slate-200 rounded-xl py-3"
              >
                Anuluj
              </button>

              <button
                disabled={busy}
                onClick={confirmDelete}
                className="flex-1 bg-red-600 text-white rounded-xl py-3 disabled:opacity-50"
              >
                {busy ? "Usuwanie..." : "Usuń"}
              </button>

            </div>

          </div>
        </div>
      )}

    </Background>
  );
}

export default Home;