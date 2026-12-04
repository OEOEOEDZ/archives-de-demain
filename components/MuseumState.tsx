"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  basculerSouvenir,
  CLE_CARNET,
  DELAI_AVANT_OUBLI,
  DELAI_ENTRE_OUBLIS,
  lireCarnet,
  MEMOIRE_INITIALE,
  MEMOIRE_PLEINE,
  oublier,
} from "@/lib/carnet";

type State = {
  memory: number;
  restore: () => void;
  saved: string[];
  toggleSave: (id: string) => void;
  storageOk: boolean;
};

const Ctx = createContext<State | null>(null);

export const useMuseum = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useMuseum hors de MuseumState");
  return v;
};

/**
 * Mémoire 2046 (reprise du site de Rayane) : commence à 84 %, baisse doucement quand le visiteur est inactif,
 * revient à 100 % quand il ouvre une vitrine, garde un souvenir ou ravive une création.
 */
export default function MuseumState({ children }: { children: React.ReactNode }) {
  const [memory, setMemory] = useState(MEMOIRE_INITIALE);
  const [saved, setSaved] = useState<string[]>([]);
  const [storageOk, setStorageOk] = useState(true);
  const nextFade = useRef(0);

  const delay = useCallback(() => {
    nextFade.current = performance.now() + DELAI_AVANT_OUBLI;
  }, []);

  const restore = useCallback(() => {
    setMemory(MEMOIRE_PLEINE);
    delay();
  }, [delay]);

  useEffect(() => {
    delay();
    let carnet: string[] | null = null;
    try {
      carnet = lireCarnet(localStorage.getItem(CLE_CARNET));
    } catch {
      // Stockage bloqué par le navigateur : traité comme illisible.
    }
    if (carnet) setSaved(carnet);
    else setStorageOk(false);
    const events = ["pointerdown", "keydown", "wheel"] as const;
    events.forEach((e) => document.addEventListener(e, delay, { passive: true }));
    document.addEventListener("visibilitychange", delay);
    const t = setInterval(() => {
      if (document.hidden || performance.now() < nextFade.current) return;
      setMemory(oublier);
      nextFade.current = performance.now() + DELAI_ENTRE_OUBLIS;
    }, 1000);
    return () => {
      events.forEach((e) => document.removeEventListener(e, delay));
      document.removeEventListener("visibilitychange", delay);
      clearInterval(t);
    };
  }, [delay]);

  const toggleSave = useCallback(
    (id: string) => {
      setSaved((prev) => {
        const { carnet: next, ajoute } = basculerSouvenir(prev, id);
        if (ajoute) restore();
        try {
          localStorage.setItem(CLE_CARNET, JSON.stringify(next));
        } catch {
          setStorageOk(false);
        }
        return next;
      });
    },
    [restore],
  );

  return <Ctx.Provider value={{ memory, restore, saved, toggleSave, storageOk }}>{children}</Ctx.Provider>;
}

export function MemoryMeter() {
  const { memory } = useMuseum();
  return (
    <span
      className="memory"
      role="meter"
      aria-label="Mémoire 2046"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={memory}
      data-restored={memory === 100}
      style={{ ["--memory" as string]: `${memory}%` }}
    >
      MÉMOIRE 2046 : <b>{memory}%</b>
    </span>
  );
}
