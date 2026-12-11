import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

function AddTestCard() {
  return (
    <Link
      to="/create"
      className="min-h-[270px] border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center gap-4 text-slate-500 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-600 transition"
    >
      <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
        <Plus size={32} />
      </div>

      <span className="font-semibold text-lg">Utwórz test</span>
      <span className="text-sm">Dodaj nowy test</span>
    </Link>
  );
}

export default AddTestCard;