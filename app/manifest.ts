import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dastarkhwan — Recipe Diary",
    short_name: "Dastarkhwan",
    start_url: "/recipes",
    display: "standalone",
    background_color: "#fffaf7",
    theme_color: "#fbb0c6",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
