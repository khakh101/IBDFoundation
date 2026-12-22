// Holding pages: every link in the menu and footer leads somewhere until its real page exists.
// A real route (src/app/learn/ibd-basics/page.tsx, say) takes over from this one automatically.
import type { Metadata } from "next";
import Link from "next/link";
import { PAGES } from "@/lib/navigation";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => PAGES.map((p) => ({ slug: p.href.slice(1).split("/") }));

const find = async (params: Props["params"]) => {
  const href = `/${(await params).slug.join("/")}`;
  return PAGES.find((p) => p.href === href)!;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await find(params)).label };
}

export default async function HoldingPage({ params }: Props) {
  const page = await find(params);
  return (
    <div className="page">
      <h1>{page.label}</h1>
      {page.href === "/urgent-help" ? (
        <p className="lead">
          If you have severe pain, fever, or heavy bleeding, seek urgent medical care now. Call your local emergency number or go to your nearest emergency department.
        </p>
      ) : (
        <p className="lead">This page is still being written. If you need medical advice, please contact your own healthcare team.</p>
      )}
      <Link href="/">Back to the home page</Link>
    </div>
  );
}
