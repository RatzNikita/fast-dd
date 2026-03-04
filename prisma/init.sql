-- CreateTable
CREATE TABLE "ProductCatalog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name_ru" TEXT NOT NULL,
    "aliases" JSONB NOT NULL,
    "category" TEXT NOT NULL,
    "kcal_100g" REAL NOT NULL,
    "protein_100g" REAL NOT NULL,
    "fat_100g" REAL NOT NULL,
    "carbs_100g" REAL NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Entry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entry_date" DATETIME NOT NULL,
    "source_text" TEXT NOT NULL,
    "total_kcal" REAL NOT NULL,
    "total_protein" REAL NOT NULL,
    "total_fat" REAL NOT NULL,
    "total_carbs" REAL NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "EntryItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entry_id" TEXT NOT NULL,
    "product_id" TEXT,
    "name_raw" TEXT NOT NULL,
    "name_normalized" TEXT NOT NULL,
    "grams" REAL,
    "kcal" REAL NOT NULL,
    "protein" REAL NOT NULL,
    "fat" REAL NOT NULL,
    "carbs" REAL NOT NULL,
    "confidence" REAL NOT NULL,
    "range_min" REAL,
    "range_max" REAL,
    "needs_user_confirm" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "EntryItem_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "Entry" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "EntryItem_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ProductCatalog" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ProductCatalog_name_ru_idx" ON "ProductCatalog"("name_ru");

-- CreateIndex
CREATE INDEX "Entry_entry_date_created_at_idx" ON "Entry"("entry_date", "created_at");

-- CreateIndex
CREATE INDEX "EntryItem_entry_id_idx" ON "EntryItem"("entry_id");

-- CreateIndex
CREATE INDEX "EntryItem_product_id_idx" ON "EntryItem"("product_id");

