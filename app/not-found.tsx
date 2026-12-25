import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-screen flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display-title mt-3 text-5xl sm:text-6xl">This page slipped away</h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
        The page you are looking for does not exist, or the piece is no longer in the
        collection.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link href="/shop" className="btn btn-outline">
          Shop all pieces
        </Link>
      </div>
    </div>
  );
}
