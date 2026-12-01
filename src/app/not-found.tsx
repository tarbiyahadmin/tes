import { NotFoundPage } from "@/views/NotFound";
import { buildMetadata } from "@/lib/metadata";

export function generateMetadata() {
  return buildMetadata({
    fallbackTitle: "Page not found | Tarbiyah Academy",
    noIndex: true,
  });
}

export default function NotFound() {
  return <NotFoundPage />;
}
