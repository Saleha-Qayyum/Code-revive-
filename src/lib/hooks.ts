import { useEffect, useMemo, useState } from "react";

/**
 * Reveals a list of already-known lines progressively, so a long log still
 * "arrives" the way a live run would, without inventing content.
 * Callers must memoise `lines` (stable identity) to avoid restarting the timer.
 */
export function useRevealedLines(lines: string[], active: boolean, msPerLine = 42): string[] {
  const [count, setCount] = useState(active ? 0 : lines.length);

  useEffect(() => {
    if (!active) {
      setCount(lines.length);
      return;
    }
    setCount(0);
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setCount(index);
      if (index >= lines.length) window.clearInterval(timer);
    }, msPerLine);
    return () => window.clearInterval(timer);
  }, [active, lines, msPerLine]);

  return useMemo(() => lines.slice(0, count), [lines, count]);
}

/** Reports whether a media query currently matches (SSR-safe). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false,
  );

  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}
