import { NextResponse } from "next/server";
import { getAllCollections, getProductsByCollection } from "@/lib/catalog";

export async function GET() {
  const baseCollections = await getAllCollections();
  const collections = await Promise.all(baseCollections.map(async (collection) => ({
    ...collection,
    products: await getProductsByCollection(collection.slug),
  })));

  return NextResponse.json({
    total: collections.length,
    collections,
  });
}
