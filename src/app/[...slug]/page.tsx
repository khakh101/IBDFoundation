// Every page in the menu and footer. Its text is content/pages/<address>.md; a real route
// (src/app/learn/ibd-basics/page.tsx, say) takes over from this one automatically.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article";
import { isApproved } from "@/lib/approvals";
import { PAGES } from "@/lib/navigation";
import { readPage } from "@/lib/pages";
import { textNow } from "@/lib/reviews";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => PAGES.map((p) => ({ slug: p.href.slice(1).split("/") }));

const hrefOf = async (params: Props["params"]) => `/${(await params).slug.join("/")}`;

function load(href: string) {
  if (!PAGES.some((p) => p.href === href)) notFound();
  const page = readPage(href);
  if (!page) throw new Error(`${href} is in navigation.json but content/pages${href}.md does not exist`);
  return page;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = load(await hrefOf(params));
  return { title: page.title, description: page.lead };
}

export default async function ContentPage({ params }: Props) {
  const href = await hrefOf(params);
  const page = load(href);
  return <Article page={page} approved={!!page.medical && (await isApproved(textNow(href.slice(1))))} />;
}
