import { createFileRoute } from "@tanstack/react-router";
import { ManagementPage } from "@/components/pix/management";
export const Route = createFileRoute("/_authenticated/subscription")({
  head: () => ({
    meta: [
      { title: "Subscription · PODDAR PIX" },
      {
        name: "description",
        content: "Subscription for your private event photography workspace.",
      },
      { property: "og:title", content: "Subscription · PODDAR PIX" },
      {
        property: "og:description",
        content: "Subscription for your private event photography workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ManagementPage mode="subscription" />,
});
