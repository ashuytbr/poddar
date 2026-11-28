import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/pix/auth-pages";
export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create an account · PODDAR PIX" },
      {
        name: "description",
        content: "Create an account securely with your independent photography service.",
      },
      { property: "og:title", content: "Create an account · PODDAR PIX" },
      {
        property: "og:description",
        content: "Create an account securely with your independent photography service.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AuthPage mode="register" />,
});
