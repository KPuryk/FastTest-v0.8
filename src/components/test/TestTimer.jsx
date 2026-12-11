function TestTimer({ seconds }) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  // Zmiana koloru, gdy pozostało 30 sekund
  const color = seconds <= 30
    ? "bg-red-100 text-red-600"
    : "bg-violet-100 text-violet-700";

  return (
    <div className={`px-4 py-2 rounded-xl font-semibold ${color}`}>
      {String(minutes).padStart(2, "0")}:
      {String(remainingSeconds).padStart(2, "0")}
    </div>
  );
}

export default TestTimer;