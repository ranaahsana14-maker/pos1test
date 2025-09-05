import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { User, AuthState } from "@shared/pos-types";

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Demo users for the POS system
const DEMO_USERS: User[] = [
  {
    id: "1",
    username: "admin",
    name: "System Administrator",
    role: "admin",
    email: "admin@pos.com",
    createdAt: new Date(),
    isActive: true,
  },
  {
    id: "2",
    username: "manager",
    name: "Store Manager",
    role: "manager",
    email: "manager@pos.com",
    createdAt: new Date(),
    isActive: true,
  },
  {
    id: "3",
    username: "cashier",
    name: "John Cashier",
    role: "cashier",
    email: "cashier@pos.com",
    createdAt: new Date(),
    isActive: true,
  },
];

// Demo credentials (password is same as username for demo)
const DEMO_CREDENTIALS = {
  admin: "admin",
  manager: "manager",
  cashier: "cashier",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    // Check for saved session on app start
    const savedUser = localStorage.getItem("pos_user");
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setAuthState({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        localStorage.removeItem("pos_user");
        setAuthState((prev) => ({ ...prev, isLoading: false }));
      }
    } else {
      setAuthState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  const login = async (
    username: string,
    password: string,
  ): Promise<boolean> => {
    setAuthState((prev) => ({ ...prev, isLoading: true }));

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Check demo credentials
    if (
      DEMO_CREDENTIALS[username as keyof typeof DEMO_CREDENTIALS] === password
    ) {
      const user = DEMO_USERS.find((u) => u.username === username);
      if (user) {
        localStorage.setItem("pos_user", JSON.stringify(user));
        setAuthState({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
        return true;
      }
    }

    setAuthState((prev) => ({ ...prev, isLoading: false }));
    return false;
  };

  const logout = () => {
    localStorage.removeItem("pos_user");
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  };

  const updateUser = (user: User) => {
    localStorage.setItem("pos_user", JSON.stringify(user));
    setAuthState((prev) => ({
      ...prev,
      user,
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
