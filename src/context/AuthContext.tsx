import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, DecodedJwt, UserRole } from '../types';
import { INITIAL_USERS } from '../services/mockData';
import { BACKEND_ENABLED, backendRequest } from '../services/backend';

interface AuthContextType {
  user: User | null;
  token: string | null;
  decodedToken: DecodedJwt | null;
  login: (email: string, role?: UserRole) => boolean;
  switchUser: (userId: string) => void;
  logout: () => void;
  register: (name: string, email: string, role: UserRole, restaurantId?: string) => Promise<void>;
  allUsers: User[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to decode JWT without external library
function decodeJwt(token: string): DecodedJwt | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.warn('Could not decode JWT payload:', e);
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('quickbite_users_v1');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('quickbite_current_user_v1');
    return saved ? JSON.parse(saved) : INITIAL_USERS[0]; // Default to Alex Johnson
  });

  const [decodedToken, setDecodedToken] = useState<DecodedJwt | null>(() => {
    const defaultUser = INITIAL_USERS[0];
    return defaultUser ? decodeJwt(defaultUser.token) : null;
  });

  useEffect(() => {
    if (currentUser?.token) {
      const decoded = decodeJwt(currentUser.token);
      setDecodedToken(decoded);
      localStorage.setItem('quickbite_current_user_v1', JSON.stringify(currentUser));
    } else {
      setDecodedToken(null);
      localStorage.removeItem('quickbite_current_user_v1');
    }
  }, [currentUser]);

  const login = (email: string, role?: UserRole): boolean => {
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      if (role && found.role !== role) {
        // Update user role if requested
        const updated = { ...found, role };
        setCurrentUser(updated);
        return true;
      }
      setCurrentUser(found);
      return true;
    }
    // Auto-create user if not found for seamless testing
    const newId = `usr-${Date.now().toString(36)}`;
    const userRole = role || 'CUSTOMER';
    const fakeTokenHeader = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const fakeTokenPayload = btoa(JSON.stringify({
      sub: newId,
      email,
      name: email.split('@')[0],
      role: userRole,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400,
      iss: 'quickbite-auth-service'
    }));
    const fakeToken = `${fakeTokenHeader}.${fakeTokenPayload}.signature_${Date.now()}`;
    
    const newUser: User = {
      user_id: newId,
      name: email.split('@')[0],
      email,
      role: userRole,
      token: fakeToken
    };

    const nextUsers = [...users, newUser];
    setUsers(nextUsers);
    localStorage.setItem('quickbite_users_v1', JSON.stringify(nextUsers));
    setCurrentUser(newUser);
    return true;
  };

  const switchUser = (userId: string) => {
    const found = users.find(u => u.user_id === userId);
    if (found) {
      setCurrentUser(found);
    }
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const register = async (name: string, email: string, role: UserRole, restaurantId?: string) => {
    if (BACKEND_ENABLED) {
      const newUser = await backendRequest<User>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, role, restaurantId }),
      });
      const nextUsers = [...users, newUser];
      setUsers(nextUsers);
      localStorage.setItem('quickbite_users_v1', JSON.stringify(nextUsers));
      setCurrentUser(newUser);
      return;
    }

    const newId = `usr-${Date.now().toString(36)}`;
    const fakeTokenHeader = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const fakePayloadObj: any = {
      sub: newId,
      email,
      name,
      role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400,
      iss: 'quickbite-auth-service'
    };
    if (restaurantId) fakePayloadObj.restaurant_id = restaurantId;
    
    const fakeTokenPayload = btoa(JSON.stringify(fakePayloadObj));
    const fakeToken = `${fakeTokenHeader}.${fakeTokenPayload}.sign_${newId}`;

    const newUser: User = {
      user_id: newId,
      name,
      email,
      role,
      restaurant_id: restaurantId,
      token: fakeToken
    };

    const nextUsers = [...users, newUser];
    setUsers(nextUsers);
    localStorage.setItem('quickbite_users_v1', JSON.stringify(nextUsers));
    setCurrentUser(newUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        token: currentUser?.token || null,
        decodedToken,
        login,
        switchUser,
        logout,
        register,
        allUsers: users,
      }}
    >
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
