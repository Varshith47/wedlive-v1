import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WedLive Studio",
    short_name: "WedLive",
    start_url: "/",
    display: "standalone",
    theme_color: "#273f35",
    background_color: "#fcfbf8",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
