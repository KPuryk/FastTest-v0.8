import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let requestId = 0;
    let timer;

    // Sprawdzanie sesji i uprawnień administratora
    async function checkSession(session, id) {
      if (!active || id !== requestId) return;

      setUser(session?.user ?? null);

      let admin = false;

      try {
        if (session?.user) {
          const { data, error } = await supabase.rpc("is_admin");
          admin = !error && data === true;
        }
      } catch {
        admin = false;
      }

      if (active && id === requestId) {
        setIsAdmin(admin);
        setLoading(false);
      }
    }

    // Nasłuchiwanie zmian sesji
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;

        clearTimeout(timer);

        const id = ++requestId;

        setLoading(true);
        setIsAdmin(false);

        timer = setTimeout(() => checkSession(session, id), 0);
      });

    // Zakończenie nasłuchiwania
    return () => {
      active = false;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  // Wylogowanie użytkownika
  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    setUser(null);
    setIsAdmin(false);
  }

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}