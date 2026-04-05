import fs from "node:fs/promises";
import path from "node:path";
import { buildCatalog, syncCatalogImages } from "@/lib/catalog/importer";

async function main() {
  const catalog = await buildCatalog();
  const outputDir = path.join(process.cwd(), "src", "data", "generated");
  await fs.mkdir(outputDir, { recursive: true });
  await fs.writeFile(
    path.join(outputDir, "catalog.json"),
    `${JSON.stringify(catalog, null, 2)}\n`,
    "utf8",
  );
  await syncCatalogImages(catalog);
  console.log(
    `Imported ${catalog.stats.productCount} products and ${catalog.stats.collectionCount} collections.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
