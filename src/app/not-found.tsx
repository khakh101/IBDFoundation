import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <h1>We could not find that page</h1>
      <p className="lead">The link may be old, or the address may have a typo.</p>
      <Link href="/">Back to the home page</Link>
    </div>
  );
}
