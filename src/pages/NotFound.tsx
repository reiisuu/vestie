import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-sm font-semibold text-brand-700">404</p>
      <h1 className="mt-2 text-3xl font-bold">This page doesn't exist</h1>
      <p className="mt-3 text-slate-600">The link may be broken, or the page may have moved.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-full bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800"
      >
        Back to home
      </Link>
    </section>
  );
}
