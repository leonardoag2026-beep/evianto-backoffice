import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface HermesBubbleContextType {
  hidden: boolean;
  setBubbleHidden: (hidden: boolean) => void;
}

const HermesBubbleContext = createContext<HermesBubbleContextType>({
  hidden: false,
  setBubbleHidden: () => {},
});

export function HermesBubbleProvider({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  const setBubbleHidden = useCallback((h: boolean) => setHidden(h), []);
  return (
    <HermesBubbleContext.Provider value={{ hidden, setBubbleHidden }}>
      {children}
    </HermesBubbleContext.Provider>
  );
}

export function useHermesBubble() {
  return useContext(HermesBubbleContext);
}
