"use client";

export function Confettis({ nombre = 36 }: { nombre?: number }) {
  const couleurs = ["#f2d489", "#14b8a6", "#e2725b", "#c9962b", "#ffffff", "#0f766e"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: nombre }, (_, i) => {
        const angle = (i / nombre) * Math.PI * 2 + (i % 3) * 0.3;
        const distance = 140 + (i % 5) * 45;
        return (
          <span
            key={i}
            className="confetti"
            style={{
              background: couleurs[i % couleurs.length],
              ["--dx" as string]: `${Math.cos(angle) * distance}px`,
              ["--dy" as string]: `${Math.sin(angle) * distance * 0.8 + 60}px`,
              ["--r" as string]: `${(i % 2 ? 1 : -1) * (200 + i * 17)}deg`,
              animationDelay: `${(i % 6) * 30}ms`,
            }}
          />
        );
      })}
    </div>
  );
}

