import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/pix/auth-pages";
export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Recover your account · PODDAR PIX" },
      {
        name: "description",
        content: "Recover your account securely with your independent photography service.",
      },
      { property: "og:title", content: "Recover your account · PODDAR PIX" },
      {
        property: "og:description",
        content: "Recover your account securely with your independent photography service.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AuthPage mode="forgot-password" />,
});
