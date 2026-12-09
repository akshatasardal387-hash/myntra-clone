
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getUserData,
  saveUserData,
  clearUserData,
  getGuestSessionId,
} from "@/utils/storage";
import axios from "axios";

const API_URL = "https://myntra-clone-z6o1.onrender.com";

type AuthContextType = {
  isAuthenticated: boolean;
  user: { _id: string; name: string; email: string } | null;
  Signup: (fullName: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [user, setUser] = useState<{
    _id: string;
    name: string;
    email: string;
  } | null>(null);

  // Merge guest history into logged-in user's account
  const mergeGuestHistory = async (userId: string) => {
    try {
      const sessionId = await getGuestSessionId();

      const response = await axios.post(`${API_URL}/activity/merge`, {
        userId,
        sessionId,
      });

      console.log("Guest history merge:", response.data.message);
    } catch (error) {
      console.error("Guest history merge error:", error);
    }
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getUserData();

        if (data?._id && data?.name && data?.email) {
          setUser({
            _id: data._id,
            name: data.name,
            email: data.email,
          });

          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error("Load user error:", error);
      }
    };

    loadUser();
  }, []);

  // LOGIN FUNCTION
  const login = async (email: string, password: string) => {
    try {
      const res = await axios.post(`${API_URL}/user/login`, {
        email: email.trim().toLowerCase(),
        password,
      });

      const data = res.data.user;

      if (data && data._id && data.fullName && data.email) {
        await saveUserData(data._id, data.fullName, data.email);

        setUser({
          _id: data._id,
          name: data.fullName,
          email: data.email,
        });

        setIsAuthenticated(true);

        await mergeGuestHistory(data._id);
      } else {
        throw new Error("Invalid user data received");
      }
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  // SIGNUP FUNCTION
  const Signup = async (
    fullName: string,
    email: string,
    password: string
  ) => {
    try {
      const res = await axios.post(`${API_URL}/user/signup`, {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      const data = res.data.user;

      if (data && data._id && data.fullName && data.email) {
        await saveUserData(data._id, data.fullName, data.email);

        setUser({
          _id: data._id,
          name: data.fullName,
          email: data.email,
        });

        setIsAuthenticated(true);

        await mergeGuestHistory(data._id);
      } else {
        throw new Error("Invalid user data received");
      }
    } catch (error) {
      console.error("Signup error:", error);
      throw error;
    }
  };

  // LOGOUT FUNCTION
  const logout = async () => {
    try {
      await clearUserData();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, Signup, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
