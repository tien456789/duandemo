import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logout as logoutApi } from "../api/auth";

function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const navigate = useNavigate();

  // Check login status on initial load based on token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
    setAuthLoading(false);
  }, []);

  // Hide modal when user is logged in
  useEffect(() => {
    if (isLoggedIn) {
      setShowModal(false);
    }
  }, [isLoggedIn]);

  // This function should be called after a successful API login (when token is set)
  const login = useCallback(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.error(
        "Login function in useAuth called, but no token was found."
      );
      setShowModal(true);
      return;
    }

    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsLoggedIn(false);
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("username");
      setShowModal(true);
    }
  }, []);

  // Handle clicks on routes/links that require authentication
  const handleProtectedClick = useCallback(
    (e: React.MouseEvent, path: string) => {
      const token = localStorage.getItem("token");
      if (!token) {
        e.preventDefault();
        setShowModal(true);
      } else {
        navigate(path);
      }
    },
    [navigate]
  );

  const closeModal = useCallback(() => {
    setShowModal(false);
  }, []);

  return {
    isLoggedIn,
    showModal,
    login,
    logout,
    handleProtectedClick,
    closeModal,
    setShowModal,
    authLoading,
  };
}

export default useAuth;
