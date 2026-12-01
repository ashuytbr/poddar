import { createFileRoute } from "@tanstack/react-router";
import { ManagementPage } from "@/components/pix/management";
export const Route = createFileRoute("/_authenticated/storage")({
  head: () => ({
    meta: [
      { title: "Storage · PODDAR PIX" },
      { name: "description", content: "Storage for your private event photography workspace." },
      { property: "og:title", content: "Storage · PODDAR PIX" },
      {
        property: "og:description",
        content: "Storage for your private event photography workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ManagementPage mode="storage" />,
});
