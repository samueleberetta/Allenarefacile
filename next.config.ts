import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /* Gli schemi sono gia' webp, ritagliati e ridimensionati in fase di
       estrazione (lavorazione/immagini.mjs): rioptimizzarli a runtime non
       aggiunge nulla e la cache dell'optimizer serviva versioni vecchie. */
    unoptimized: true,
  },
};

export default nextConfig;
