import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-primary px-6 py-24 text-center">
      <div className="max-w-lg">
        <div className="font-display text-7xl font-bold text-gradient-brand sm:text-8xl">
          404
        </div>
        <h1 className="mt-4 font-heading text-3xl font-bold text-white">
          This arena doesn&rsquo;t exist.
        </h1>
        <p className="mt-3 text-sm text-ink-secondary">
          The page you are looking for may have moved or been updated.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild variant="primary" size="md">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back Home
            </Link>
          </Button>
          <Button asChild variant="secondary" size="md">
            <Link href="/events">Explore Events</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
