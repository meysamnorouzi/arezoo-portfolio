"use client";

import { usePathname } from "next/navigation";
import { isGiftPath } from "@/lib/gift/path";

/** Header and footer around every page, except the full-screen birthday page. */
export function SiteFrame({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  if (isGiftPath(usePathname())) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      {header}
      <main className="flex-1 pt-[72px]">{children}</main>
      {footer}
    </>
  );
}
