import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, configured, ApiError, type User } from "@/lib/api/client";
const AuthContext = createContext<{
  user: User | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
}>({ user: null, loading: false, error: "", refresh: async () => {} });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState("");
  const refresh = async () => {
    if (!configured) return;
    setLoading(true);
    try {
      setUser(await api.me());
      setError("");
    } catch (err) {
      setUser(null);
      if (!(err instanceof ApiError && err.status === 401))
        setError(err instanceof Error ? err.message : "Unable to connect.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void refresh();
  }, []);
  return (
    <AuthContext.Provider value={{ user, loading, error, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
