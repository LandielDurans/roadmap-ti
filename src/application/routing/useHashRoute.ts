"use client";
// Roteador por hash com useSyncExternalStore (02 §3.1): snapshot do servidor = início.
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { DEFAULT_ROUTE, parseHash, type Route, type RouteLookup } from "./hashRoute";

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
function getSnapshot(): string {
  try {
    return window.location.hash;
  } catch {
    return "";
  }
}
const getServerSnapshot = () => "";

export function useHashRoute(lookup: RouteLookup): {
  route: Route;
  hash: string;
  navigate: (hash: string) => void;
} {
  const live = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // Espelho interno se a escrita em location.hash falhar (ambiente restrito).
  const [mirror, setMirror] = useState<string | null>(null);
  const hash = mirror ?? live;
  const route = useMemo(() => (hash ? parseHash(hash, lookup) : DEFAULT_ROUTE), [hash, lookup]);
  const navigate = useCallback((next: string) => {
    const h = next.startsWith("#") ? next : `#${next}`;
    try {
      if (window.location.hash !== h) window.location.hash = h;
      setMirror(null);
    } catch {
      setMirror(h);
    }
  }, []);
  return { route, hash, navigate };
}
