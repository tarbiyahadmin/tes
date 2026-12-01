import Link from "next/link";
import { cn } from "@/lib/utils";

type TextCtaLinkProps = {
  to: string;
  label: string;
  className?: string;
  withArrow?: boolean;
};

export function TextCtaLink({ to, label, className, withArrow = true }: TextCtaLinkProps) {
  return (
    <Link
      href={to}
      className={cn(
        "group/cta inline-flex items-center text-sm font-semibold text-primary transition-colors hover:text-secondary md:text-base",
        className,
      )}
    >
      <span>{label}</span>
      {withArrow ? (
        <span aria-hidden className="ml-1 transition-transform group-hover/cta:translate-x-0.5">
          →
        </span>
      ) : null}
    </Link>
  );
}
