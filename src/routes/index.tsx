import { createFileRoute } from "@tanstack/react-router";
import { OverviewPage } from "@/components/pix/overview";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Workspace overview · PODDAR PIX" },
      {
        name: "description",
        content: "Your private photography workspace for studios, events and guest connections.",
      },
      { property: "og:title", content: "Workspace overview · PODDAR PIX" },
      {
        property: "og:description",
        content: "Your private photography workspace for studios, events and guest connections.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OverviewPage,
});
