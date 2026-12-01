import { createFileRoute } from "@tanstack/react-router";
import { StudioPage } from "@/components/pix/settings";
export const Route = createFileRoute("/_authenticated/studio")({
  head: () => ({
    meta: [
      { title: "My studio · PODDAR PIX" },
      {
        name: "description",
        content: "Manage your photography studio identity and contact details.",
      },
      { property: "og:title", content: "My studio · PODDAR PIX" },
      {
        property: "og:description",
        content: "Manage your photography studio identity and contact details.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudioPage,
});
