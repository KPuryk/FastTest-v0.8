import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Users, Trophy, BarChart3 } from "lucide-react";

import Background from "../components/Background";
import Header from "../components/Header";
import { getTest } from "../data/tests";
import { getResults } from "../data/results";

function Results() {
  const { id } = useParams();

  const [test, setTest] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Pobieranie danych
  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const [testData, resultsData] = await Promise.all([
          getTest(id),
          getResults(id),
        ]);

        if (active) {
          setTest(testData);
          setResults(resultsData ?? []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [id]);

  // Obliczanie średniego i najlepszego wyniku
  let sum = 0;
  let best = 0;

  for (const result of results) {
    const percent = Number(result.percent);

    sum += percent;

    if (percent > best) {
      best = percent;
    }
  }

  const average = results.length > 0
    ? Math.round(sum / results.length)
    : 0;

  // Formatowanie czasu
  function formatTime(seconds) {
    if (seconds == null) return "—";

    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;

    return `${minutes}:${String(rest).padStart(2, "0")}`;
  }

  const showResults = !loading && !error && test;

  return (
    <Background>
      <Header />

      <main className="w-full max-w-[1400px] mx-auto px-6 lg:px-10 py-10">

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6"
        >
          <ArrowLeft size={18} />
          Wróć do testów
        </Link>

        {loading && (
          <div className="flex flex-col items-center py-16 gap-4">
            <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
            <p className="text-slate-500">Ładowanie wyników...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-50 text-red-600 rounded-xl p-5">
            {error}
          </div>
        )}

        {!loading && !error && !test && (
          <div className="bg-white rounded-2xl p-10 text-center">
            Nie znaleziono testu.
          </div>
        )}

        {showResults && (
          <>
            <h1 className="text-3xl font-bold text-slate-800 mb-8">
              Wyniki — {test.title}
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">

              <StatCard
                icon={<Users size={24} />}
                title="Liczba podejść"
                value={results.length}
              />

              <StatCard
                icon={<BarChart3 size={24} />}
                title="Średni wynik"
                value={`${average}%`}
              />

              <StatCard
                icon={<Trophy size={24} />}
                title="Najlepszy wynik"
                value={`${best}%`}
              />

            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

              <h2 className="text-xl font-semibold text-slate-800 p-6 border-b border-slate-200">
                Wyniki uczestników
              </h2>

              {results.length === 0 && (
                <div className="py-16 px-6 text-center">
                  <Users size={48} className="mx-auto text-slate-300 mb-4" />

                  <h3 className="text-lg font-semibold text-slate-700">
                    Brak wyników
                  </h3>

                  <p className="text-slate-400 mt-2">
                    Wyniki pojawią się po rozwiązaniu testu.
                  </p>
                </div>
              )}

              {results.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">

                    <thead className="bg-slate-50 text-slate-500 text-sm">
                      <tr>
                        <th className="p-5">Lp.</th>
                        <th className="p-5">Uczestnik</th>
                        <th className="p-5">Punkty</th>
                        <th className="p-5">Wynik</th>
                        <th className="p-5">Czas</th>
                        <th className="p-5">Data</th>
                      </tr>
                    </thead>

                    <tbody>
                      {results.map((result, index) => (
                        <tr
                          key={result.id}
                          className="border-t border-slate-100 hover:bg-slate-50"
                        >
                          <td className="p-5 text-slate-500">
                            {index + 1}
                          </td>

                          <td className="p-5 font-medium text-slate-800">
                            {result.name}
                          </td>

                          <td className="p-5 text-slate-600">
                            {result.score}/{result.total}
                          </td>

                          <td className="p-5">
                            <div className="w-24">
                              <span className="font-semibold text-indigo-600">
                                {result.percent}%
                              </span>

                              <div className="h-1.5 bg-slate-100 rounded-full mt-2">
                                <div
                                  className="h-full bg-indigo-500 rounded-full"
                                  style={{ width: `${result.percent}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          <td className="p-5 text-slate-600">
                            {formatTime(result.timeSpent)}
                          </td>

                          <td className="p-5 text-sm text-slate-500">
                            {new Date(result.date).toLocaleString("pl-PL")}
                          </td>
                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>
              )}

            </div>
          </>
        )}

      </main>
    </Background>
  );
}

// Karta statystyk
function StatCard({ icon, title, value }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
        {icon}
      </div>

      <p className="text-slate-500 text-sm mb-2">{title}</p>

      <h2 className="text-3xl font-bold text-slate-800">
        {value}
      </h2>

    </div>
  );
}

export default Results;