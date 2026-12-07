"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

interface User {
  id: number;
  username: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  loading: boolean;

  login: (
    user: User,
    access: string,
    refresh: string,
    remember: boolean
  ) => void;

  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {

  const [user, setUser] = useState<User | null>(null);

  const [accessToken, setAccessToken] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const access =
      localStorage.getItem("access") ||
      sessionStorage.getItem("access");

    const userData =
      localStorage.getItem("user") ||
      sessionStorage.getItem("user");

    if (access && userData) {

      setAccessToken(access);

      setUser(JSON.parse(userData));

    }

    setLoading(false);

  }, []);

  const login = (
    user: User,
    access: string,
    refresh: string,
    remember: boolean
  ) => {

    const storage = remember
      ? localStorage
      : sessionStorage;

    storage.setItem("access", access);

    storage.setItem("refresh", refresh);

    storage.setItem("user", JSON.stringify(user));

    setUser(user);

    setAccessToken(access);

  };

  const logout = () => {

    localStorage.clear();

    sessionStorage.clear();

    setUser(null);

    setAccessToken(null);

  };

  return (

    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        login,
        logout,
      }}
    >

      {children}

    </AuthContext.Provider>

  );

}

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {

    throw new Error(
      "useAuth must be used inside AuthProvider"
    );

  }

  return context;

}