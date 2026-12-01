import { createFileRoute } from "@tanstack/react-router";
import { OverviewPage } from "@/components/pix/overview";
export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Workspace overview · PODDAR PIX" },
      { name: "description", content: "Your studio's events, photographs and guest connections at a glance." },
      { property: "og:title", content: "Workspace overview · PODDAR PIX" },
      { property: "og:description", content: "Your studio's events, photographs and guest connections at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OverviewPage,
});
