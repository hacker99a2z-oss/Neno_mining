import { createFileRoute } from "@tanstack/react-router";
import greenBackground from "@/assets/green_grass_background.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Neno Mining" },
      { name: "description", content: "Neno Mining Telegram mini app" },
      { property: "og:title", content: "Neno Mining" },
      { property: "og:description", content: "Neno Mining Telegram mini app" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div
      className="min-h-screen w-full bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${greenBackground.url})` }}
    />
  );
}
