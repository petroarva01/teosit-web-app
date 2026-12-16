import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TEOS IT",
    short_name: "TEOS IT",
    description:
      "React Native apps, web platforms and AI features for companies in Europe and the US.",
    start_url: "/",
    display: "browser",
    background_color: "#0a0813",
    theme_color: "#0a0813",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  }
}
