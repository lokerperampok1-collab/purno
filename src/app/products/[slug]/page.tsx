import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { WishlistButton } from "@/components/wishlist-button";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { formatCurrency } from "@/lib/utils";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const relatedProducts = await getRelatedProducts(product, 4);
  const primaryCollection = product.collectionHandles[0];
  const primaryCollectionTitle = product.collectionTitles[0];

  return (
    <div className="page-shell py-10">
      <nav className="mb-6 flex flex-wrap items-center gap-2 border-b border-black/8 pb-4 text-[11px] uppercase tracking-[0.18em] text-muted">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/shop">Shop</Link>
        {primaryCollection ? (
          <>
            <span>/</span>
            <Link href={`/collections/${primaryCollection}`}>{primaryCollectionTitle ?? primaryCollection}</Link>
          </>
        ) : null}
        <span>/</span>
        <span className="text-ink">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <ProductGallery images={product.images} title={product.title} />
        <div className="space-y-7 lg:sticky lg:top-36 lg:self-start">
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{product.category}</p>
            <h1 className="text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
              {product.title}
            </h1>
            <div className="flex items-end gap-3">
              <span className="text-2xl font-semibold text-ink">{formatCurrency(product.price)}</span>
              {product.compareAtPrice ? (
                <span className="text-base text-muted line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              ) : null}
            </div>
            <p className="max-w-xl text-sm leading-8 text-muted">{product.description}</p>
          </div>

          <div className="space-y-5 border border-black/8 bg-white p-6">
            <div className="grid gap-4 border-b border-black/8 pb-5 sm:grid-cols-3">
              <div>
                <p className="eyebrow">Subcategory</p>
                <p className="mt-2 text-sm font-semibold text-ink">{product.subcategory}</p>
              </div>
              <div>
                <p className="eyebrow">Availability</p>
                <p className="mt-2 text-sm font-semibold text-ink">
                  {product.available ? "Ready to shop" : "Currently sold out"}
                </p>
              </div>
              <div>
                <p className="eyebrow">Checkout</p>
                <p className="mt-2 text-sm font-semibold text-ink">COD / Manual transfer</p>
              </div>
            </div>

            {product.colors.length > 0 ? (
              <div>
                <p className="eyebrow">Colors</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <span key={color} className="border border-black/10 bg-white px-4 py-2 text-sm text-muted">
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <AddToCartButton product={product} className="w-full" />
              <WishlistButton slug={product.slug} />
            </div>

            <div className="border-t border-black/8 pt-4 text-sm leading-7 text-muted">
              Orders are created as awaiting confirmation, with payment status starting at pending
              manual.
            </div>
          </div>

          <div className="space-y-3">
            <p className="eyebrow">Collections</p>
            <div className="flex flex-wrap gap-2">
              {product.collectionHandles.slice(0, 6).map((handle, index) => (
                <Link
                  key={handle}
                  href={`/collections/${handle}`}
                  className="border border-black/10 bg-white px-4 py-2 text-sm text-muted transition hover:border-black hover:text-ink"
                >
                  {product.collectionTitles[index] ?? handle}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section className="mt-20 space-y-6">
        <div className="flex items-end justify-between border-b border-black/8 pb-4">
          <div>
            <p className="eyebrow">Related edit</p>
            <h2 className="section-title">You may also like</h2>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {relatedProducts.map((relatedProduct) => (
            <ProductCard key={relatedProduct.slug} product={relatedProduct} />
          ))}
        </div>
      </section>
    </div>
  );
}
