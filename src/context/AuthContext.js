import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token      = localStorage.getItem('logitwin_token');
    const storedUser = localStorage.getItem('logitwin_user');
    if (token && storedUser) {
      try { setUser(JSON.parse(storedUser)); } catch(e) { localStorage.clear(); }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const data = await apiLogin(email, password);
    const userData = {
      email:        email,
      role:         data.role,
      company_id:   data.company_id,
      company_name: data.company_name,
      full_name:    data.full_name,
    };
    localStorage.setItem('logitwin_token', data.access_token);
    localStorage.setItem('logitwin_user',  JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
