"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

type MotionContextValue = {
  /** true cuando conviene desactivar animaciones continuas. */
  reduced: boolean;
  /** Preferencia manual elegida desde el interruptor del pie de página. */
  userReduced: boolean;
  setUserReduced: (value: boolean) => void;
};

const MotionContext = createContext<MotionContextValue>({
  reduced: false,
  userReduced: false,
  setUserReduced: () => {},
});

const QUERY = "(prefers-reduced-motion: reduce)";
const STORAGE_KEY = "pontealpedo:movimiento";

function subscribeSystemMotion(callback: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const systemReduced = useSyncExternalStore(
    subscribeSystemMotion,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  const [userReduced, setUserReducedState] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "reducido") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUserReducedState(true);
      }
    } catch {
      /* almacenamiento bloqueado */
    }
  }, []);

  const setUserReduced = (value: boolean) => {
    setUserReducedState(value);
    try {
      if (value) window.localStorage.setItem(STORAGE_KEY, "reducido");
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* almacenamiento bloqueado */
    }
  };

  const reduced = systemReduced || userReduced;

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  }, [reduced]);

  return (
    <MotionContext.Provider value={{ reduced, userReduced, setUserReduced }}>
      {children}
    </MotionContext.Provider>
  );
}

export const useMotionPref = () => useContext(MotionContext);
