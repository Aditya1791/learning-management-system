import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { db } from '../services/db';

interface AuthContextType {
  currentUser: User;
  allUsers: User[];
  switchUser: (userId: string) => void;
  setRole: (role: UserRole) => void;
  token: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const users = db.getUsers();
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const savedId = localStorage.getItem('mern_lms_current_user_id');
    const found = users.find(u => u._id === savedId);
    return found || users[0];
  });

  const [token, setToken] = useState<string>(() => `jwt_mock_${currentUser._id}_session`);

  useEffect(() => {
    localStorage.setItem('mern_lms_current_user_id', currentUser._id);
    setToken(`jwt_mock_${currentUser._id}_session`);
  }, [currentUser]);

  const switchUser = (userId: string) => {
    const found = users.find(u => u._id === userId);
    if (found) {
      setCurrentUser(found);
    }
  };

  const setRole = (role: UserRole) => {
    const found = users.find(u => u.role === role);
    if (found) {
      setCurrentUser(found);
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, allUsers: users, switchUser, setRole, token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
