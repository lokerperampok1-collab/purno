import { NextResponse } from "next/server";
import { getCollectionBySlug, getProductsByCollection } from "@/lib/catalog";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    return NextResponse.json({ error: "Collection not found." }, { status: 404 });
  }

  return NextResponse.json({
    ...collection,
    products: await getProductsByCollection(slug),
  });
}
