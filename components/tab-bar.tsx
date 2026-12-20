"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CarIcon, HouseIcon, MessageCircleIcon, MonitorSmartphoneIcon } from "lucide-react";
import { whatsapp } from "@/lib/shop";

const TABS = [["/", "Home", HouseIcon], ["/screen-guards/", "Screen guards", MonitorSmartphoneIcon], ["/interior-ppf/", "Interior PPF", CarIcon]] as const;

/** Phone navigation along the bottom edge. Product pages replace it with the order bar. */
export function TabBar() {
  const path = usePathname();
  if (path.startsWith("/product/")) return null;
  const tab = "flex h-14 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium text-muted-foreground aria-[current]:font-semibold aria-[current]:text-foreground";
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
      {TABS.map(([href, name, Icon]) => (
        <Link key={href} href={href} className={tab} aria-current={(href === "/" ? path === "/" : path.startsWith(href)) ? "page" : undefined}>
          <Icon className="size-5" strokeWidth={1.8} />{name}
        </Link>
      ))}
      <a href={whatsapp("Hi CarKavach, I have a question about my car.")} target="_blank" rel="noopener" className={`${tab} !text-whatsapp dark:!text-[#4cc588]`}>
        <MessageCircleIcon className="size-5" strokeWidth={1.8} />WhatsApp
      </a>
    </nav>
  );
}
