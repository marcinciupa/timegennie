import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { devSignIn, getMe, loadToken, setToken, type Me } from './api';

// Guests use the timeline as on the web; signing in (Profile) adds the account and its Moments.
type Account = { me: Me | null; refresh: () => Promise<void>; signIn: (email: string) => Promise<void>; signOut: () => Promise<void> };
const Ctx = createContext<Account>({ me: null, refresh: async () => {}, signIn: async () => {}, signOut: async () => {} });

export function AccountProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const refresh = useCallback(async () => {
    try {
      setMe(await getMe());
    } catch {
      setMe({ guest: true });
    }
  }, []);
  useEffect(() => {
    loadToken().then(refresh);
  }, [refresh]);
  const signIn = async (email: string) => {
    await devSignIn(email);
    await refresh();
  };
  const signOut = async () => {
    await setToken(null);
    await refresh();
  };
  return <Ctx.Provider value={{ me, refresh, signIn, signOut }}>{children}</Ctx.Provider>;
}
export const useAccount = () => useContext(Ctx);
export const signedIn = (me: Me | null) => !!me && !me.guest && !!me.email;
