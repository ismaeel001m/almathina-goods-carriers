import { createContext, useContext, type ReactNode } from 'react';
import { useBusiness } from './useBusiness';
import type { BusinessPayload } from './types';

interface State {
  data: BusinessPayload;
  loading: boolean;
  live: boolean;
}

const BusinessContext = createContext<State | null>(null);

export function BusinessProvider({ children }: { children: ReactNode }) {
  const state = useBusiness();
  return <BusinessContext.Provider value={state}>{children}</BusinessContext.Provider>;
}

export function useBusinessData(): State {
  const value = useContext(BusinessContext);
  if (!value) throw new Error('useBusinessData must be used inside BusinessProvider');
  return value;
}
