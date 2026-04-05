import Image from "next/image";
import Link from "next/link";
import { HeaderActions } from "@/components/header-actions";
import { getHomepageData } from "@/lib/catalog";
import { LIVE_SITE_URL, NAV_LINKS, SITE_LOGO_URL } from "@/lib/constants";

const utilityLinks = [
  { href: `${LIVE_SITE_URL}/beauty`, label: "Beauty" },
  { href: `${LIVE_SITE_URL}/pages/store-locator`, label: "Store Locator" },
  { href: `${LIVE_SITE_URL}#smile-home`, label: "Loyalty Program" },
  { href: `${LIVE_SITE_URL}/account`, label: "Account" },
];

export async function SiteHeader() {
  await getHomepageData();

  return (
    <header className="sticky top-0 z-40 bg-white">
      <div className="border-b border-black/8 bg-[#f6f6f6] px-4 py-2 text-center text-[11px] font-medium tracking-[0.16em] text-[#555]">
        FREE SHIPPING FOR ORDERS ABOVE RP 1.000.000 | GUEST CHECKOUT AVAILABLE
      </div>
      <div className="border-b border-black/8">
        <div className="page-shell flex items-center justify-between gap-4 py-2 text-[10px] uppercase tracking-[0.18em] text-[#666]">
          <div className="hidden items-center gap-4 md:flex">
            {utilityLinks.slice(0, 2).map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
          <p className="flex-1 text-center">Live product source from Buttonscarves.com</p>
          <div className="hidden items-center justify-end gap-4 md:flex">
            {utilityLinks.slice(2).map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="page-shell flex items-center justify-between gap-4 py-5">
        <div className="hidden min-w-0 flex-1 items-center gap-5 lg:flex">
          <Link href="/collections/buttonscarves-new-arrivals" className="text-[12px] uppercase tracking-[0.2em] text-muted">
            New arrivals
          </Link>
          <Link href="/shop" className="text-[12px] uppercase tracking-[0.2em] text-muted">
            Shop all
          </Link>
        </div>
        <div className="flex items-center justify-center">
          <Link href="/" className="relative block h-14 w-[220px]">
            <Image src={SITE_LOGO_URL} alt="Buttonscarves" fill sizes="220px" className="object-contain" />
          </Link>
        </div>
        <div className="flex min-w-0 flex-1 justify-end">
          <HeaderActions />
        </div>
      </div>
      <div className="border-y border-black/8 bg-white">
        <div className="page-shell overflow-x-auto">
          <nav className="flex min-w-max items-center justify-center gap-6 py-3 md:gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-[12px] font-medium uppercase tracking-[0.18em] text-[#333] transition hover:text-black"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
