"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export type Testimonial = {
  quote?: string;
  name?: string;
  role?: string;
};

export function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const current = testimonials[index];

  useEffect(() => {
    setIndex(0);
  }, [testimonials.length]);

  useEffect(() => {
    if (testimonials.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % testimonials.length);
    }, 10000);
    return () => window.clearInterval(id);
  }, [testimonials.length]);

  if (!current) return null;

  return (
    <div className="relative mx-auto max-w-3xl">
      <div className="text-center" role="status" aria-live="polite">
        <blockquote className="font-sans text-2xl font-normal leading-snug tracking-tight text-foreground md:text-3xl md:leading-snug lg:text-4xl lg:leading-tight">
          <span className="text-primary/55">&ldquo;</span>
          {current.quote}
          <span className="text-primary/55">&rdquo;</span>
        </blockquote>
        <footer className="mt-12 space-y-2 border-t border-border/40 pt-10">
          <p className="text-lg font-semibold text-foreground md:text-xl">{current.name}</p>
          {current.role ? <p className="text-base text-muted-foreground md:text-lg">{current.role}</p> : null}
        </footer>
      </div>

      {testimonials.length > 1 ? (
        <div className="mt-14 flex flex-col items-center gap-8 sm:flex-row sm:justify-center">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-full border-border/60 shadow-sm"
              aria-label="Previous testimonial"
              onClick={() => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length)}
            >
              <span aria-hidden>‹</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-full border-border/60 shadow-sm"
              aria-label="Next testimonial"
              onClick={() => setIndex((i) => (i + 1) % testimonials.length)}
            >
              <span aria-hidden>›</span>
            </Button>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to testimonial ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={`h-2.5 rounded-full transition-all ${
                  i === index ? "w-10 bg-gradient-to-r from-primary/50 to-accent/45" : "w-2.5 bg-border/90 hover:bg-primary/30"
                }`}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
