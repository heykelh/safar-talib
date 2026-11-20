import type { NextConfig } from "next";

// Export statique : le site entier est un dossier de fichiers (web/out),
// hébergeable gratuitement, sans serveur ni base de données.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
