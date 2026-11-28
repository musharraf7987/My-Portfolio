import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-svh max-w-[1600px] flex-col justify-end px-5 pb-16 sm:px-8 lg:px-12">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">404 — Not found</p>
      <h1 className="mt-6 font-serif text-fluid-mega leading-[0.85] tracking-[-0.03em]">
        Nothing <span className="italic text-muted-foreground">here.</span>
      </h1>
      <p className="mt-8 max-w-md text-muted-foreground">
        The page you&apos;re after moved or never existed. The work is still where it was.
      </p>
      <Link
        href="/"
        className="mt-10 inline-flex h-12 w-fit items-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-transform active:scale-[0.97]"
      >
        Back to the portfolio
      </Link>
    </main>
  );
}
