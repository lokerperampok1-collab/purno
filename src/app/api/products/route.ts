import { NextResponse } from "next/server";
import { filterProducts } from "@/lib/catalog";
import { readCatalogFilters } from "@/lib/catalog-query";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filters = readCatalogFilters(Object.fromEntries(searchParams.entries()));
  const colors = searchParams.getAll("color");
  const products = await filterProducts({
    ...filters,
    colors,
  });

  return NextResponse.json({
    total: products.length,
    products,
  });
}
