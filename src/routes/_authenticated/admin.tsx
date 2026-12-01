import { createFileRoute } from "@tanstack/react-router";
import { ManagementPage } from "@/components/pix/management";
export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Platform administration · PODDAR PIX" },
      {
        name: "description",
        content: "Platform administration for your private event photography workspace.",
      },
      { property: "og:title", content: "Platform administration · PODDAR PIX" },
      {
        property: "og:description",
        content: "Platform administration for your private event photography workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ManagementPage mode="admin" />,
});
