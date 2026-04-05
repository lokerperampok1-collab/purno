import Image from "next/image";
import Link from "next/link";
import { SITE_LOGO_URL } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-black/8 bg-white">
      <div className="border-b border-black/8">
        <div className="page-shell flex flex-wrap items-center justify-between gap-3 py-3 text-[10px] uppercase tracking-[0.18em] text-muted">
          <p>Guest checkout enabled</p>
          <p>Manual transfer and COD available</p>
          <p>Live product data and remote campaign imagery</p>
        </div>
      </div>
      <div className="page-shell grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <div className="relative h-12 w-[200px]">
            <Image src={SITE_LOGO_URL} alt="Buttonscarves" fill sizes="200px" className="object-contain object-left" />
          </div>
          <p className="max-w-md text-sm leading-7 text-muted">
            Buttonscarves live storefront recreation with current product sourcing and local guest checkout.
          </p>
        </div>
        <div className="space-y-3 text-sm text-muted">
          <p className="font-semibold uppercase tracking-[0.24em] text-ink">Shop</p>
          <Link href="/shop">All products</Link>
          <Link href="/collections">Collections</Link>
          <Link href="/search">Search</Link>
        </div>
        <div className="space-y-3 text-sm text-muted">
          <p className="font-semibold uppercase tracking-[0.24em] text-ink">Customer information</p>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/cart">Shopping bag</Link>
          <Link href="/checkout">Guest checkout</Link>
        </div>
        <div className="space-y-3 text-sm text-muted">
          <p className="font-semibold uppercase tracking-[0.24em] text-ink">Information</p>
          <p>Worldwide shipping inspiration.</p>
          <p>Order status starts at awaiting confirmation.</p>
          <p>Payment status starts at pending manual.</p>
        </div>
      </div>
    </footer>
  );
}
