import type { Metadata } from "next";
import { Suspense } from "react";
import { Results } from "./results";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default function SearchPage() {
  return <div><Suspense fallback={<p className="wrap pt-8">Loading results</p>}><Results /></Suspense></div>;
}
