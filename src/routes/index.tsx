import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PODDAR PIX · Event photography that finds every guest" },
      { name: "description", content: "Private event galleries where guests find their own photographs with a selfie." },
      { property: "og:title", content: "PODDAR PIX · Event photography that finds every guest" },
      { property: "og:description", content: "Private event galleries where guests find their own photographs with a selfie." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
