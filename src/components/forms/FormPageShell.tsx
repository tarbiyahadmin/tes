import { PortableText } from "@portabletext/react";
import { PageTitle } from "@/components/layout/PageTitle";
import { JotformEmbed } from "@/components/forms/JotformEmbed";
import { getJotformEmbedUrl } from "@/lib/jotform";

import type { PortableTextBlock } from "@portabletext/types";

export interface FormPageShellProps {
  title: string;
  intro?: PortableTextBlock[];
  /** Raw Jotform URL or ID from CMS */
  embedSource?: string;
  missingEmbedMessage?: string;
}

/**
 * Shared layout for dedicated form routes: page title stack, optional intro, embedded iframe.
 */
export function FormPageShell({
  title,
  intro,
  embedSource,
  missingEmbedMessage = "This form is not available right now. Please try again later or contact us.",
}: FormPageShellProps) {
  const embedUrl = getJotformEmbedUrl(embedSource);

  return (
    <main className="relative overflow-hidden bg-background py-12 md:py-16 lg:py-20">
      <div className="container relative z-10">
        <div className="mb-8 md:mb-10">
          <PageTitle title={title} />
        </div>

        {intro && intro.length > 0 ? (
          <div className="prose prose-lg prose-editorial mb-8 max-w-none text-center prose-p:text-muted-foreground md:text-left">
            <PortableText value={intro} />
          </div>
        ) : null}

        {embedUrl ? (
          <div className="w-full overflow-hidden">
            <JotformEmbed src={embedUrl} title={title} />
          </div>
        ) : (
          <p className="text-center text-sm text-muted-foreground">{missingEmbedMessage}</p>
        )}
      </div>
    </main>
  );
}
