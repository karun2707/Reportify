import React, { createContext, useContext, useState } from 'react';
import { clearAuthToken, setAuthToken } from '../services/apiService';

// 1. Create the Context
const AuthContext = createContext();

// 2. Create the AuthProvider component
export default function AuthProvider({ children }) {
  // 3. Manage auth state with user data
  const [auth, setAuth] = useState({
    isLoggedIn: false,
    role: null,
    userId: null, // Added userId to track logged-in user
    userData: null, // Added userData for quick access
  });

  // 4. Create login function with userId
  const login = (role, userId, userData = null, token = null) => {
    // Set the auth token if provided
    if (token) {
      setAuthToken(token);
    }
    
    setAuth({
      isLoggedIn: true,
      role: role,
      userId: userId,
      userData: userData,
    });
  };

  // 5. Create logout function
  const logout = () => {
    // Clear the auth token
    clearAuthToken();
    
    setAuth({
      isLoggedIn: false,
      role: null,
      userId: null,
      userData: null,
    });
  };

  // 6. Update user data
  const updateUserData = (userData) => {
    setAuth({
      ...auth,
      userData: userData,
    });
  };

  // 7. Pass state and functions to the provider
  return (
    <AuthContext.Provider value={{ auth, login, logout, updateUserData }}>
      {children}
    </AuthContext.Provider>
  );
}

// 8. Create and export the custom hook
export const useAuth = () => {
  return useContext(AuthContext);
};