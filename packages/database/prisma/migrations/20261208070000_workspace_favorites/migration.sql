-- CreateTable
CREATE TABLE "CreatorFavoritePage" (
    "id" UUID NOT NULL,
    "creatorId" TEXT NOT NULL,
    "pageId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreatorFavoritePage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreatorFavoriteTemplate" (
    "id" UUID NOT NULL,
    "creatorId" TEXT NOT NULL,
    "templateId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreatorFavoriteTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CreatorFavoritePage_creatorId_createdAt_id_idx" ON "CreatorFavoritePage"("creatorId", "createdAt" DESC, "id" DESC);

-- CreateIndex
CREATE INDEX "CreatorFavoritePage_pageId_idx" ON "CreatorFavoritePage"("pageId");

-- CreateIndex
CREATE UNIQUE INDEX "CreatorFavoritePage_creatorId_pageId_key" ON "CreatorFavoritePage"("creatorId", "pageId");

-- CreateIndex
CREATE INDEX "CreatorFavoriteTemplate_creatorId_createdAt_id_idx" ON "CreatorFavoriteTemplate"("creatorId", "createdAt" DESC, "id" DESC);

-- CreateIndex
CREATE INDEX "CreatorFavoriteTemplate_templateId_idx" ON "CreatorFavoriteTemplate"("templateId");

-- CreateIndex
CREATE UNIQUE INDEX "CreatorFavoriteTemplate_creatorId_templateId_key" ON "CreatorFavoriteTemplate"("creatorId", "templateId");

-- AddForeignKey
ALTER TABLE "CreatorFavoritePage" ADD CONSTRAINT "CreatorFavoritePage_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreatorFavoritePage" ADD CONSTRAINT "CreatorFavoritePage_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreatorFavoriteTemplate" ADD CONSTRAINT "CreatorFavoriteTemplate_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreatorFavoriteTemplate" ADD CONSTRAINT "CreatorFavoriteTemplate_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "Template"("id") ON DELETE CASCADE ON UPDATE CASCADE;
