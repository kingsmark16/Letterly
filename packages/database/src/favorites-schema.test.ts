import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const migrationPath = new URL(
  "../prisma/migrations/20261208070000_workspace_favorites/migration.sql",
  import.meta.url,
);
const schemaPath = new URL("../prisma/schema.prisma", import.meta.url);

test("workspace favorites migration creates relational tables, descending indexes, and cascade foreign keys", () => {
  const sql = readFileSync(migrationPath, "utf8");

  assert.match(sql, /CREATE TABLE "CreatorFavoritePage"/);
  assert.match(sql, /"id" UUID NOT NULL/);
  assert.match(sql, /"creatorId" TEXT NOT NULL/);
  assert.match(sql, /"pageId" UUID NOT NULL/);
  assert.match(
    sql,
    /"createdAt" TIMESTAMP\(3\) NOT NULL DEFAULT CURRENT_TIMESTAMP/,
  );

  assert.match(sql, /CREATE TABLE "CreatorFavoriteTemplate"/);
  assert.match(sql, /"templateId" UUID NOT NULL/);

  assert.match(
    sql,
    /CREATE UNIQUE INDEX "CreatorFavoritePage_creatorId_pageId_key" ON "CreatorFavoritePage"\("creatorId", "pageId"\);/,
  );
  assert.match(
    sql,
    /CREATE INDEX "CreatorFavoritePage_creatorId_createdAt_id_idx" ON "CreatorFavoritePage"\("creatorId", "createdAt" DESC, "id" DESC\);/,
  );
  assert.match(
    sql,
    /CREATE INDEX "CreatorFavoritePage_pageId_idx" ON "CreatorFavoritePage"\("pageId"\);/,
  );

  assert.match(
    sql,
    /CREATE UNIQUE INDEX "CreatorFavoriteTemplate_creatorId_templateId_key" ON "CreatorFavoriteTemplate"\("creatorId", "templateId"\);/,
  );
  assert.match(
    sql,
    /CREATE INDEX "CreatorFavoriteTemplate_creatorId_createdAt_id_idx" ON "CreatorFavoriteTemplate"\("creatorId", "createdAt" DESC, "id" DESC\);/,
  );
  assert.match(
    sql,
    /CREATE INDEX "CreatorFavoriteTemplate_templateId_idx" ON "CreatorFavoriteTemplate"\("templateId"\);/,
  );

  assert.match(
    sql,
    /FOREIGN KEY \("creatorId"\) REFERENCES "user"\("id"\) ON DELETE CASCADE ON UPDATE CASCADE;/,
  );
  assert.match(
    sql,
    /FOREIGN KEY \("pageId"\) REFERENCES "Page"\("id"\) ON DELETE CASCADE ON UPDATE CASCADE;/,
  );
  assert.match(
    sql,
    /FOREIGN KEY \("templateId"\) REFERENCES "Template"\("id"\) ON DELETE CASCADE ON UPDATE CASCADE;/,
  );

  assert.doesNotMatch(sql, /ALTER TABLE "Page"/);
});

test("Prisma schema defines reverse favorite relations on User, Page, and Template", () => {
  const schema = readFileSync(schemaPath, "utf8");
  assert.match(schema, /model CreatorFavoritePage \{/);
  assert.match(schema, /model CreatorFavoriteTemplate \{/);
  assert.match(schema, /favoritePages\s+CreatorFavoritePage\[\]/);
  assert.match(schema, /favoriteTemplates\s+CreatorFavoriteTemplate\[\]/);
});
