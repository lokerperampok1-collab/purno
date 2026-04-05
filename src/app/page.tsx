import Image from "next/image";
import Link from "next/link";
import { CollectionCard } from "@/components/collection-card";
import { ProductCard } from "@/components/product-card";
import { getAllCollections, getHomepageData } from "@/lib/catalog";

export default async function Home() {
  const [homepage, collections] = await Promise.all([getHomepageData(), getAllCollections()]);

  return (
    <div className="pb-16">
      {homepage.hero ? (
        <section className="page-shell pt-6">
          <a href={homepage.hero.href} className="group block overflow-hidden bg-[#f4f4f4]">
            <div className="relative aspect-[16/8.5] sm:aspect-[16/6.8]">
              <Image
                src={homepage.hero.desktopImage}
                alt="Buttonscarves campaign"
                fill
                priority
                sizes="100vw"
                className="hidden object-cover md:block"
              />
              <Image
                src={homepage.hero.mobileImage}
                alt="Buttonscarves campaign"
                fill
                priority
                sizes="100vw"
                className="object-cover md:hidden"
              />
            </div>
          </a>
        </section>
      ) : null}

      {homepage.categories.length > 0 ? (
        <section className="page-shell mt-8">
          <div className="mb-5 flex items-end justify-between gap-4 border-b border-black/8 pb-4">
            <div>
              <p className="eyebrow">Category focus</p>
              <h2 className="section-title">Shop by categories</h2>
            </div>
            <Link href="/collections" className="text-link">
              View collections
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
            {homepage.categories.map((tile) => (
              <Link key={tile.href} href={tile.href} className="group block">
                <div className="relative aspect-square overflow-hidden bg-[#f4f4f4]">
                  <Image
                    src={tile.image}
                    alt={tile.title}
                    fill
                    sizes="(min-width: 1280px) 16vw, (min-width: 768px) 33vw, 50vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="border-x border-b border-black/8 px-4 py-4 text-center">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-muted">Shop now</p>
                  <p className="mt-2 text-[13px] font-medium text-ink">{tile.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {homepage.featuredSections.map((section, index) => (
        <section key={`${section.title}-${index}`} className="page-shell mt-14">
          {section.desktopImage ? (
            <a href={section.href} className="group block overflow-hidden bg-[#f4f4f4]">
              <div className="relative aspect-[16/5.2]">
                <Image
                  src={section.desktopImage}
                  alt={section.title}
                  fill
                  sizes="100vw"
                  className="hidden object-cover md:block"
                />
                <Image
                  src={section.mobileImage ?? section.desktopImage}
                  alt={section.title}
                  fill
                  sizes="100vw"
                  className="object-cover md:hidden"
                />
              </div>
            </a>
          ) : null}
          <div className="mb-6 mt-6 flex items-end justify-between gap-4 border-b border-black/8 pb-4">
            <div className="flex items-center gap-4">
              {section.accentImage ? (
                <div className="relative hidden h-10 w-28 overflow-hidden sm:block">
                  <Image src={section.accentImage} alt={section.title} fill sizes="112px" className="object-contain object-left" />
                </div>
              ) : null}
              <div>
                <p className="eyebrow">Featured edit</p>
                <h2 className="section-title">{section.title}</h2>
              </div>
            </div>
            <a href={section.href} className="text-link">
              Explore more
            </a>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {section.products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>
      ))}

      <section className="page-shell mt-14">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-black/8 pb-4">
          <div>
            <p className="eyebrow">Curated collections</p>
            <h2 className="section-title">Collections to discover</h2>
          </div>
          <Link href="/collections" className="text-link">
            View all collections
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {collections.slice(0, 4).map((collection) => (
            <CollectionCard
              key={collection.slug}
              collection={collection}
              productCount={collection.productsCount ?? collection.productSlugs.length}
            />
          ))}
        </div>
      </section>

      {homepage.serviceBadges.length > 0 ? (
        <section className="page-shell mt-14">
          <div className="grid gap-4 border-y border-black/8 py-6 md:grid-cols-3">
            {homepage.serviceBadges.slice(0, 3).map((badge) => (
              <div key={badge} className="text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink">{badge}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
