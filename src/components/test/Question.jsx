function Question({ question, selected, onSelect }) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">
        {question.text}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {question.options.map((option, index) => {
          const isSelected = selected === index;

          const buttonColor = isSelected
            ? "border-indigo-600 bg-indigo-50"
            : "border-slate-200 hover:bg-slate-50";

          const circleColor = isSelected
            ? "border-indigo-600"
            : "border-slate-300";

          return (
            <button
              key={index}
              onClick={() => onSelect(index)}
              className={`flex items-center gap-3 p-4 border-2 rounded-xl text-left cursor-pointer transition-all ${buttonColor}`}
            >
              <span className={`w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center ${circleColor}`}>
                {isSelected && (
                  <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full" />
                )}
              </span>

              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default Question;