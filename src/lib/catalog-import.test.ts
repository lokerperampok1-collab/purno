import test from "node:test";
import assert from "node:assert/strict";
import { buildCatalog } from "@/lib/catalog/importer";
import { DEFAULT_SOURCE_ROOT } from "@/lib/constants";

test("catalog import keeps fashion products and excludes beauty snapshot items", async () => {
  const catalog = await buildCatalog(DEFAULT_SOURCE_ROOT);

  assert.ok(catalog.products.length > 100);
  assert.ok(catalog.collections.length > 50);

  const alexandra = catalog.products.find((product) => product.slug === "bs-alexandra-gala");
  assert.ok(alexandra);
  assert.equal(alexandra.category, "Scarves");
  assert.ok(alexandra.images.length >= 4);
  assert.match(alexandra.featuredImage, /^https:\/\/www\.buttonscarves\.com\/cdn\//);

  const soldOutBag = catalog.products.find((product) => product.slug === "bs-britney-bag-black");
  assert.ok(soldOutBag);
  assert.equal(soldOutBag.category, "Bags");
  assert.equal(soldOutBag.available, false);

  const beautyProduct = catalog.products.find(
    (product) => product.slug === "bsb-alexandria-eau-de-parfum-85ml",
  );
  assert.equal(beautyProduct, undefined);
});
