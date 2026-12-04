import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Qrew كرو",
    short_name: "Qrew",
    description: "فريقك كامل… في تطبيق واحد",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F1EA",
    theme_color: "#8A1538",
    lang: "ar",
    dir: "rtl",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
