import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi, usersApi } from '../api/endpoints';
import { setAccessToken, setUnauthorizedHandler } from '../api/axiosClient';

const AuthContext = createContext(null);

const ROLE_RANK = { FARMER: 1, VET_EXPERT: 2, ADMIN: 3 };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    const { data } = await usersApi.me();
    setUser(data);
    return data;
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    (async () => {
      try {
        const { data } = await authApi.refresh();
        setAccessToken(data.access_token);
        await loadProfile();
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [loadProfile]);

  const applySession = useCallback(
    async (data) => {
      setAccessToken(data.access_token);
      await loadProfile();
    },
    [loadProfile]
  );

  const login = useCallback(
    async (mobile_number, password) => {
      const { data } = await authApi.login({ mobile_number, password });
      await applySession(data);
      return data;
    },
    [applySession]
  );

  const googleDemoLogin = useCallback(
    async (name, email) => {
      const { data } = await authApi.googleDemo({ name, email });
      await applySession(data);
      return data;
    },
    [applySession]
  );

  const verifyRegisterOtp = useCallback(
    async (mobile_number, otp) => {
      const { data } = await authApi.verifyRegister({ mobile_number, otp });
      await applySession(data);
      return data;
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* ignore */
    }
    setAccessToken(null);
    setUser(null);
  }, []);

  const hasRole = useCallback(
    (minRole) => {
      if (!user) return false;
      return ROLE_RANK[user.role] >= ROLE_RANK[minRole];
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, googleDemoLogin, verifyRegisterOtp, logout, hasRole, reloadProfile: loadProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
