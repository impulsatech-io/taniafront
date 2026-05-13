import { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { isAuthenticated, signIn as cognitoSignIn, signOut as cognitoSignOut, getTokens } from '../auth/authService';
import { AuthContextType } from '../types';

export const AuthContext = createContext<AuthContextType>({
  isLogged: false,
  user: null,
  login: async () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isLogged, setIsLogged] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const logged = await isAuthenticated();
    setIsLogged(logged);
    if (logged) {
      const tokens = await getTokens();
      setUser({ email: tokens?.idToken });
    }
  };

  const login = useCallback(async (email: string, password: string) => {
    await cognitoSignIn(email, password);
    setIsLogged(true);
    setUser({ email });
  }, []);

  const logout = useCallback(() => {
    cognitoSignOut();
    setIsLogged(false);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ isLogged, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};