import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";

import { supabase } from "../lib/supabase";
import Background from "../components/Background";
import Header from "../components/Header";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Logowanie administratora
  async function handleLogin(event) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (loginError) {
        setError("Nieprawidłowy adres e-mail lub hasło.");
        return;
      }

      // Sprawdzanie uprawnień administratora
      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_admin");

      if (adminError || !isAdmin) {
        await supabase.auth.signOut();
        setError("Nie masz uprawnień administratora.");
        return;
      }

      navigate("/", { replace: true });
    } catch {
      setError("Nie udało się połączyć z serwerem.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Background>
      <Header />

      <main className="flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">

          <div className="flex flex-col items-center text-center mb-8">

            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-5">
              <ShieldCheck size={32} />
            </div>

            <h1 className="text-2xl font-bold text-slate-800">
              Logowanie administratora
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Zaloguj się, aby zarządzać testami
            </p>

          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Adres e-mail
              </label>

              <div className="flex items-center gap-3 border border-slate-300 rounded-xl px-4 py-3 focus-within:border-indigo-500">
                <Mail size={20} className="text-slate-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  autoComplete="email"
                  required
                  className="w-full outline-none bg-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Hasło
              </label>

              <div className="flex items-center gap-3 border border-slate-300 rounded-xl px-4 py-3 focus-within:border-indigo-500">
                <Lock size={20} className="text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Hasło"
                  autoComplete="current-password"
                  required
                  className="w-full min-w-0 outline-none bg-transparent"
                />

                <button
                  type="button"
                  aria-label="Pokaż lub ukryj hasło"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-indigo-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm rounded-xl p-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-xl py-3 transition"
            >
              {loading ? "Logowanie..." : "Zaloguj się"}
            </button>

          </form>

          <Link
            to="/"
            className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-indigo-600 mt-6"
          >
            <ArrowLeft size={17} />
            Wróć do wszystkich testów
          </Link>

        </div>
      </main>
    </Background>
  );
}

export default Login;