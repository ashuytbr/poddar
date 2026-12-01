import { createFileRoute } from "@tanstack/react-router";
import { ManagementPage } from "@/components/pix/management";
export const Route = createFileRoute("/_authenticated/team")({
  head: () => ({
    meta: [
      { title: "Team · PODDAR PIX" },
      { name: "description", content: "Team for your private event photography workspace." },
      { property: "og:title", content: "Team · PODDAR PIX" },
      { property: "og:description", content: "Team for your private event photography workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ManagementPage mode="team" />,
});
