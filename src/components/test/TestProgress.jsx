function TestProgress({ current, total }) {
  // Obliczanie postępu w procentach
  const progress = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="relative w-32 h-32 shrink-0">
      <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
        <circle
          cx="55"
          cy="55"
          r="44"
          fill="none"
          stroke="#e0e7ff"
          strokeWidth="9"
        />

        <circle
          cx="55"
          cy="55"
          r="44"
          fill="none"
          stroke="#4338ca"
          strokeWidth="9"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - progress}
          className="transition-all duration-300"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-indigo-900">
          {current}/{total}
        </span>

        <span className="text-xs text-slate-500">Odpowiedzi</span>
      </div>
    </div>
  );
}

export default TestProgress;