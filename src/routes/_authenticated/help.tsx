import { createFileRoute } from "@tanstack/react-router";
import { HelpPage } from "@/components/pix/management";
export const Route = createFileRoute("/_authenticated/help")({
  head: () => ({
    meta: [
      { title: "Help and support · PODDAR PIX" },
      {
        name: "description",
        content: "Service connection guidance and photography privacy information.",
      },
      { property: "og:title", content: "Help and support · PODDAR PIX" },
      {
        property: "og:description",
        content: "Service connection guidance and photography privacy information.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelpPage,
});
