"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Fait apparaître doucement son contenu quand il entre à l'écran. */
export function Apparition({ children, delai = 0, className = "" }: { children: ReactNode; delai?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={`apparition ${visible ? "visible" : ""} ${className}`} style={{ transitionDelay: `${delai}ms` }}>
      {children}
    </div>
  );
}
