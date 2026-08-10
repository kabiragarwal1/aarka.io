import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
      <div className="text-center px-6">
        <p className="label-mono mb-4" style={{ color: "var(--accent-indigo)" }}>
          404
        </p>
        <h1 className="display-lg mb-6" style={{ color: "var(--fg-heading)" }}>
          Page not found
        </h1>
        <p className="text-lg max-w-md mx-auto mb-10" style={{ color: "var(--fg-muted)" }}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 label-mono px-6 py-3 text-white transition-opacity hover:opacity-80"
          style={{ background: "var(--accent-indigo)" }}
        >
          <ArrowLeft size={14} /> Back to Home
        </Link>
      </div>
    </main>
  );
}
