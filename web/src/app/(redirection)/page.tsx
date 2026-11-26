"use client";

import { useEffect } from "react";

export default function Redirection() {
  useEffect(() => {
    const langue = navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en";
    window.location.replace(`/${langue}/`);
  }, []);

  return (
    <main className="ciel-etoile flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center text-white">
      <p lang="ar" dir="rtl" className="font-arabe text-4xl text-or-clair">
        سَفَرُ الطَّالِب
      </p>
      <p className="font-pixel text-3xl">Safar at-Talib</p>
      <div className="flex gap-3">
        <a href="/fr/" className="bouton bouton-or">
          Français
        </a>
        <a href="/en/" className="bouton bouton-clair">
          English
        </a>
      </div>
    </main>
  );
}
