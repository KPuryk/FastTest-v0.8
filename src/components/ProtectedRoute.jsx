import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { isAdmin, loading } = useAuth();

  // Oczekiwanie na sprawdzenie uprawnień
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />

          <p className="text-slate-500">Ładowanie...</p>
        </div>
      </div>
    );
  }

  // Przekierowanie do logowania
  if (!isAdmin) return <Navigate to="/admin" replace />;

  return children;
}

export default ProtectedRoute;