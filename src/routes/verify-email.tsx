import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/pix/auth-pages";
export const Route = createFileRoute("/verify-email")({
  head: () => ({
    meta: [
      { title: "Verify your email · PODDAR PIX" },
      {
        name: "description",
        content: "Verify your email securely with your independent photography service.",
      },
      { property: "og:title", content: "Verify your email · PODDAR PIX" },
      {
        property: "og:description",
        content: "Verify your email securely with your independent photography service.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AuthPage mode="verify-email" />,
});
