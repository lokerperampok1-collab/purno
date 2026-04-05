import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

let initialized = false;

function resolveSqlitePath() {
  const url = process.env.DATABASE_URL ?? "file:./dev.db";
  if (!url.startsWith("file:")) {
    throw new Error("Only SQLite file URLs are supported.");
  }

  const relativePath = url.slice("file:".length);
  return path.resolve(process.cwd(), relativePath);
}

export function ensureDatabaseSchema() {
  if (initialized) return;

  const databasePath = resolveSqlitePath();
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });

  const db = new DatabaseSync(databasePath);
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS "Order" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "orderNumber" TEXT NOT NULL,
      "customerEmail" TEXT NOT NULL,
      "customerFirst" TEXT NOT NULL,
      "customerLast" TEXT NOT NULL,
      "phone" TEXT NOT NULL,
      "addressLine1" TEXT NOT NULL,
      "addressLine2" TEXT,
      "city" TEXT NOT NULL,
      "province" TEXT NOT NULL,
      "postalCode" TEXT NOT NULL,
      "notes" TEXT,
      "shippingMethod" TEXT NOT NULL,
      "paymentMethod" TEXT NOT NULL,
      "subtotal" INTEGER NOT NULL,
      "shippingCost" INTEGER NOT NULL,
      "total" INTEGER NOT NULL,
      "currency" TEXT NOT NULL DEFAULT 'IDR',
      "orderStatus" TEXT NOT NULL DEFAULT 'awaiting_confirmation',
      "paymentStatus" TEXT NOT NULL DEFAULT 'pending_manual',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS "OrderItem" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "orderId" TEXT NOT NULL,
      "productSlug" TEXT NOT NULL,
      "productName" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "image" TEXT NOT NULL,
      "variantId" TEXT,
      "variantName" TEXT,
      "quantity" INTEGER NOT NULL,
      "unitPrice" INTEGER NOT NULL,
      "subtotal" INTEGER NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "Order_orderNumber_key" ON "Order"("orderNumber");
    CREATE INDEX IF NOT EXISTS "OrderItem_orderId_idx" ON "OrderItem"("orderId");
  `);
  db.close();
  initialized = true;
}
