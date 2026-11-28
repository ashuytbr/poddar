import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/pix/settings";
export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Workspace settings · PODDAR PIX" },
      { name: "description", content: "Manage your profile and independent service connection." },
      { property: "og:title", content: "Workspace settings · PODDAR PIX" },
      {
        property: "og:description",
        content: "Manage your profile and independent service connection.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});
