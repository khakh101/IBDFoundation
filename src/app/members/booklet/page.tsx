import type { Metadata } from "next";
import fs from "node:fs";
import { redirect } from "next/navigation";
import path from "node:path";
import { Article } from "@/components/Article";
import { PrintButton } from "@/components/PrintButton";
import { renderPage } from "@/lib/pages";
import { account } from "@/lib/pro";

export const metadata: Metadata = { title: "What you need to know", robots: { index: false } };

export default async function Booklet() {
  if (!(await account())?.member) redirect("/members");
  return (
    <div className="booklet">
      <Article page={renderPage(fs.readFileSync(path.join(process.cwd(), "content/booklet.md"), "utf8"), { glossary: false })} />
      <PrintButton />
    </div>
  );
}
