import { createContext, useContext, ReactNode } from "react";
import { User } from "@workspace/api-client-react";
import { useGetMe, useLogout } from "@workspace/api-client-react";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, isLoading, isPending, isError, refetch } = useGetMe({
    query: { retry: false, retryOnMount: false, staleTime: 30_000 },
  });
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    localStorage.removeItem("komekini_token");
    await logoutMutation.mutateAsync({});
    refetch();
    window.location.href = "/";
  };

  const effectiveLoading = isLoading && !isError;

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading: effectiveLoading, logout: handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
