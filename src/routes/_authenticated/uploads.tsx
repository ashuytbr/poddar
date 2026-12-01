import { createFileRoute } from "@tanstack/react-router";
import { UploadsPage } from "@/components/pix/uploads";
export const Route = createFileRoute("/_authenticated/uploads")({
  head: () => ({
    meta: [
      { title: "Upload photographs · PODDAR PIX" },
      {
        name: "description",
        content: "Upload original event photographs to your private storage.",
      },
      { property: "og:title", content: "Upload photographs · PODDAR PIX" },
      {
        property: "og:description",
        content: "Upload original event photographs to your private storage.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UploadsPage,
});
