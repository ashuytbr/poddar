import { createFileRoute } from "@tanstack/react-router";
import { EventsPage } from "@/components/pix/events";
export const Route = createFileRoute("/_authenticated/events")({
  head: () => ({
    meta: [
      { title: "Your events · PODDAR PIX" },
      { name: "description", content: "Manage private event galleries and guest access." },
      { property: "og:title", content: "Your events · PODDAR PIX" },
      { property: "og:description", content: "Manage private event galleries and guest access." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EventsPage,
});
