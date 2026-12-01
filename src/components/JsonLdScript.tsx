import { jsonLdString } from "@/lib/jsonLd";

interface JsonLdScriptProps {
  data: unknown;
}

/** Renders a single JSON-LD script block. */
export function JsonLdScript({ data }: JsonLdScriptProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
    />
  );
}
