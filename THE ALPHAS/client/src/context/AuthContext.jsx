import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedUser = localStorage.getItem('smart_farmer_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('smart_farmer_mock_users') || '[]');
        const existingUser = users.find(u => u.email === email && u.password === password);
        
        if (existingUser) {
          const userData = { email: existingUser.email, name: existingUser.name, role: existingUser.role || 'user' };
          localStorage.setItem('smart_farmer_user', JSON.stringify(userData));
          setUser(userData);
          resolve(userData);
        } else {
          reject(new Error('Invalid email or password'));
        }
      }, 500);
    });
  };

  const register = (name, email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('smart_farmer_mock_users') || '[]');
        
        if (users.find(u => u.email === email)) {
          reject(new Error('User already exists with this email'));
          return;
        }

        // Grant admin privileges if this is the designated admin email
        const role = email === 'admin@agro.com' ? 'admin' : 'user';
        const newUser = { name, email, password, role };
        users.push(newUser);
        localStorage.setItem('smart_farmer_mock_users', JSON.stringify(users));
        
        const userData = { email, name, role };
        localStorage.setItem('smart_farmer_user', JSON.stringify(userData));
        setUser(userData);
        resolve(userData);
      }, 500);
    });
  };

  const logout = () => {
    localStorage.removeItem('smart_farmer_user');
    setUser(null);
  };

  // --- Admin Functions ---
  const getAllUsers = () => {
    const users = JSON.parse(localStorage.getItem('smart_farmer_mock_users') || '[]');
    // Omit passwords when returning to UI and ensure old users have a role
    return users.map(({ password, ...userWithoutPassword }) => ({
      ...userWithoutPassword,
      role: userWithoutPassword.role || 'user'
    }));
  };

  const deleteUser = (targetEmail) => {
    let users = JSON.parse(localStorage.getItem('smart_farmer_mock_users') || '[]');
    users = users.filter(u => u.email !== targetEmail);
    localStorage.setItem('smart_farmer_mock_users', JSON.stringify(users));
  };

  const updateUserRole = (targetEmail, newRole) => {
    const users = JSON.parse(localStorage.getItem('smart_farmer_mock_users') || '[]');
    const userIndex = users.findIndex(u => u.email === targetEmail);
    if (userIndex !== -1) {
      users[userIndex].role = newRole;
      localStorage.setItem('smart_farmer_mock_users', JSON.stringify(users));
      
      // If the admin is updating their own role, update the current session too
      if (user && user.email === targetEmail) {
        const updatedUserData = { ...user, role: newRole };
        localStorage.setItem('smart_farmer_user', JSON.stringify(updatedUserData));
        setUser(updatedUserData);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, getAllUsers, deleteUser, updateUserRole }}>
      {children}
    </AuthContext.Provider>
  );
};
