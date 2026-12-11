import { GraduationCap, ShieldCheck, LogOut, LockKeyhole } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Header() {
  const { isAdmin, loading, logout } = useAuth();
  const navigate = useNavigate();

  // Wylogowanie administratora
  async function handleLogout() {
    try {
      await logout();
      navigate("/");
    } catch {
      alert("Nie udało się wylogować.");
    }
  }

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-5">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">

        <Link to="/" className="flex items-center gap-3 text-indigo-800">
          <GraduationCap size={32} />
          <h1 className="text-2xl font-bold">FastTest</h1>
        </Link>

        {!loading && (
          <div className="flex items-center gap-4">
            {isAdmin ? (
              <>
                <div className="hidden sm:flex items-center gap-2 text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2">
                  <ShieldCheck size={18} />
                  <span className="text-sm font-medium">Administrator</span>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-slate-500 hover:text-red-600 transition"
                >
                  <LogOut size={18} />
                  <span className="text-sm">Wyloguj się</span>
                </button>
              </>
            ) : (
              <Link
                to="/admin"
                className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition"
              >
                <LockKeyhole size={17} />
                <span className="text-sm">Admin</span>
              </Link>
            )}
          </div>
        )}

      </div>
    </header>
  );
}

export default Header;