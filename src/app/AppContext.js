import { createContext, useContext } from 'react';
export const AppContext = createContext(null);
export function useAppState() {
  const state = useContext(AppContext);
  if (!state) throw new Error('App provider missing');
  return state;
}
