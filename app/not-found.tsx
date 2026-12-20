import Link from "next/link";

export default function NotFound() {
  return (
    <section className="studio under-header">
      <div className="wrap py-10 md:py-24">
        <h1 className="display text-xl md:text-5xl">This page isn&apos;t here</h1>
        <p className="mt-2 md:mt-4 md:text-lg">Search for your car above, or <Link href="/" className="font-medium text-primary underline underline-offset-4">go to the home page</Link>.</p>
      </div>
    </section>
  );
}
