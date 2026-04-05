import Image from "next/image";
import { CollectionCard } from "@/components/collection-card";
import { getAllCollections } from "@/lib/catalog";

export default async function CollectionsPage() {
  const collections = await getAllCollections();
  const hero = collections[0];

  return (
    <div className="page-shell py-6">
      {hero ? (
        <section className="relative mb-8 overflow-hidden bg-[#f4f4f4]">
          <div className="relative aspect-[16/4.8]">
            <Image src={hero.coverImage} alt={hero.title} fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-black/25" />
            <div className="absolute bottom-0 left-0 p-6 text-white sm:p-10">
              <p className="text-[11px] uppercase tracking-[0.2em] text-white/80">Discover</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Collections</h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/85">
                Explore the current Buttonscarves collection worlds with live products and campaign imagery.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <div className="mb-6 flex flex-col gap-4 border-b border-black/8 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Collection index</p>
          <h2 className="section-title">Browse collections</h2>
        </div>
        <div className="flex flex-wrap gap-3 text-[11px] uppercase tracking-[0.18em] text-muted">
          <span>{collections.length} collections</span>
          <span>Live product source</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {collections.map((collection) => (
          <CollectionCard
            key={collection.slug}
            collection={collection}
            productCount={collection.productsCount ?? collection.productSlugs.length}
          />
        ))}
      </div>
    </div>
  );
}
