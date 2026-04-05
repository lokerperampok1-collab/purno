import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-shell py-20">
      <div className="glass-panel mx-auto max-w-2xl p-10 text-center">
        <p className="eyebrow">Not found</p>
        <h1 className="display-title mt-4 text-5xl text-ink">This page does not exist.</h1>
        <Link href="/" className="mt-6 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">
          Return home
        </Link>
      </div>
    </div>
  );
}
