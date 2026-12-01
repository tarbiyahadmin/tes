"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";

type Testimonial = { quote?: string; name?: string; role?: string };
export function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const [selection, setSelection] = useState(0);
  const [playing, setPlaying] = useState(false);
  const count = testimonials.length;
  const index = selection % count;
  useEffect(() => {
    if (!playing || count < 2) return;
    const id = window.setInterval(() => setSelection(i => (i + 1) % count), 10000);
    return () => window.clearInterval(id);
  }, [playing, count]);
  if (!count) return null;
  const current = testimonials[index];
  function select(next: number) { setPlaying(false); setSelection((next + count) % count); }
  return <div className="testimonial">
    <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
      <blockquote>“{current.quote}”</blockquote>
      <p className="quote-author">{current.name}{current.role && <small>{current.role}</small>}</p>
    </div>
    {count > 1 && <div className="quote-controls">
      <button type="button" aria-label="Previous testimonial" onClick={() => select(index - 1)}><ArrowLeft /></button>
      <div className="quote-pages">{testimonials.map((item, i) => <button key={i} type="button" aria-label={"Show testimonial by " + item.name}
        aria-current={index === i ? "true" : undefined} onClick={() => select(i)}>{String(i + 1).padStart(2, "0")}</button>)}</div>
      <button type="button" aria-label="Next testimonial" onClick={() => select(index + 1)}><ArrowRight /></button>
      <button type="button" aria-label={playing ? "Pause testimonials" : "Play testimonials"} onClick={() => setPlaying(!playing)}>
        {playing ? <Pause size={15} /> : <Play size={15} />}</button>
    </div>}
  </div>;
}
