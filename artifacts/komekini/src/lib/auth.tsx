import { createContext, useContext, ReactNode } from "react";
import { User } from "@workspace/api-client-react";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  refetch: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const {
    data: user,
    isLoading,
    isError,
    refetch,
  } = useGetMe({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    query: { retry: false, retryOnMount: false, staleTime: 60_000 } as any,
  });
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    localStorage.removeItem("komekini_token");
    try { await logoutMutation.mutateAsync(); } catch {}
    queryClient.clear();
    window.location.href = "/login";
  };

  const handleRefetch = async () => {
    await refetch();
  };

  // If the query errored (e.g., 401) we are NOT loading
  const effectiveLoading = isLoading && !isError;

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading: effectiveLoading,
        refetch: handleRefetch,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
