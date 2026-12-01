import Link from "next/link";
import { ArrowLeft } from "lucide-react";
export const metadata = { title: "404", robots: { index: false, follow: false } };
export default function NotFound() {
  return <main className="shell error-page"><p className="eyeline">404</p><h1>Page not found</h1>
    <Link className="action-link" href="/"><ArrowLeft size={16} />Home</Link></main>;
}
