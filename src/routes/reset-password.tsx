import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/pix/auth-pages";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset your password · PODDAR PIX" },
      {
        name: "description",
        content: "Reset your password securely with your independent photography service.",
      },
      { property: "og:title", content: "Reset your password · PODDAR PIX" },
      {
        property: "og:description",
        content: "Reset your password securely with your independent photography service.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AuthPage mode="reset-password" />,
});
