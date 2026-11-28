import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/pix/auth-pages";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in · PODDAR PIX" },
      {
        name: "description",
        content: "Sign in securely with your independent photography service.",
      },
      { property: "og:title", content: "Sign in · PODDAR PIX" },
      {
        property: "og:description",
        content: "Sign in securely with your independent photography service.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AuthPage mode="login" />,
});
