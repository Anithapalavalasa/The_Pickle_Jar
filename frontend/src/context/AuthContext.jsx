import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  api,
  getCustomerToken,
  setCustomerToken,
  getAdminToken,
  setAdminToken,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const loadCustomer = useCallback(async () => {
    const token = getCustomerToken();
    if (!token) {
      setCustomer(null);
      return null;
    }
    try {
      const data = await api.getCustomerProfile();
      setCustomer(data.user);
      return data.user;
    } catch {
      setCustomerToken(null);
      setCustomer(null);
      return null;
    }
  }, []);

  const loadAdmin = useCallback(async () => {
    const token = getAdminToken();
    if (!token) {
      setAdmin(null);
      return null;
    }
    try {
      const data = await api.adminMe();
      setAdmin(data.admin);
      return data.admin;
    } catch {
      setAdminToken(null);
      setAdmin(null);
      return null;
    }
  }, []);

  useEffect(() => {
    Promise.all([loadCustomer(), loadAdmin()]).finally(() => setAuthReady(true));
  }, [loadCustomer, loadAdmin]);

  const loginCustomer = async (email, password) => {
    const data = await api.loginCustomer({ email, password });
    setCustomerToken(data.token);
    setCustomer(data.user);
    return data;
  };

  const registerCustomer = async (payload) => {
    const data = await api.registerCustomer(payload);
    setCustomerToken(data.token);
    setCustomer(data.user);
    return data;
  };

  const logoutCustomer = () => {
    setCustomerToken(null);
    setCustomer(null);
  };

  const loginAdmin = async (email, password) => {
    const data = await api.adminLogin({ email, password });
    setAdminToken(data.token);
    setAdmin(data.admin);
    return data;
  };

  const logoutAdmin = () => {
    setAdminToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        setCustomer,
        admin,
        authReady,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        loginAdmin,
        logoutAdmin,
        reloadCustomer: loadCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
