import { createFileRoute } from "@tanstack/react-router";
import { GuestPage } from "@/components/pix/guest";
export const Route = createFileRoute("/e/$token")({
  head: () => ({
    meta: [
      { title: "Your event photographs · PODDAR PIX" },
      {
        name: "description",
        content: "Find your photographs with private, consent-based event matching.",
      },
      { property: "og:title", content: "Your event photographs · PODDAR PIX" },
      {
        property: "og:description",
        content: "Find your photographs with private, consent-based event matching.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuestRoute,
});
function GuestRoute() {
  const { token } = Route.useParams();
  return <GuestPage token={token} />;
}
