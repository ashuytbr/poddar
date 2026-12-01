import { createFileRoute } from "@tanstack/react-router";
import { ManagementPage } from "@/components/pix/management";
export const Route = createFileRoute("/_authenticated/guests")({
  head: () => ({
    meta: [
      { title: "Guest activity · PODDAR PIX" },
      {
        name: "description",
        content: "Guest activity for your private event photography workspace.",
      },
      { property: "og:title", content: "Guest activity · PODDAR PIX" },
      {
        property: "og:description",
        content: "Guest activity for your private event photography workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ManagementPage mode="guests" />,
});
