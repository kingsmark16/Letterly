import { Inject, Injectable } from '@nestjs/common';
import type { PrismaClient } from '@letterly/database';
import {
  FAVORITE_PAGE_LIMIT,
  FAVORITE_TEMPLATE_LIMIT,
} from '@letterly/contracts/favorites';
import { templateDefinitions } from '@letterly/templates';
import {
  lockUsers,
  ownerPageBarrierWhere,
} from '../../../infrastructure/database/page-barrier';
import { PRISMA_CLIENT } from '../../../infrastructure/database/prisma.provider';
import { mapPageSummaryRow } from '../../pages/infrastructure/page-projections';
import { draftSummarySelect } from '../../pages/infrastructure/page-selects';
import type {
  FavoriteIdsResult,
  FavoritePageMutationResult,
  FavoritePagesListResult,
  FavoriteTemplateMutationResult,
  FavoriteTemplatesListResult,
} from '../domain/favorites.types';
import {
  FavoriteCreatorUnavailableError,
  FavoritePageNotFoundError,
  FavoritesLimitReachedError,
  FavoriteTemplateUnavailableError,
} from '../application/favorites.errors';
import type {
  FavoritesRepository,
  ListFavoritesInput,
} from '../application/favorites.repository';

const LATEST_ACTIVE_TEMPLATE_VERSION_SQL = `
  SELECT version."id", version."version", version."registryKey"
  FROM "TemplateVersion" version
  WHERE version."templateId" = t."id" AND version."status" = 'ACTIVE'
  ORDER BY version."version" DESC
  LIMIT 1
`;

function getRegisteredTemplateTuples(): {
  registryKeys: string[];
  rendererKeys: string[];
  versions: number[];
} {
  const registryKeys: string[] = [];
  const rendererKeys: string[] = [];
  const versions: number[] = [];

  for (const entry of templateDefinitions) {
    registryKeys.push(entry.definition.registryKey);
    rendererKeys.push(entry.definition.renderer.key);
    versions.push(entry.definition.version);
  }

  return { registryKeys, rendererKeys, versions };
}

interface FavoriteTemplateIdRow {
  templateId: string;
}

interface FavoriteTemplateQueryRow {
  favoriteId: string;
  favoritedAtIso: string;
  id: string;
  categoryKey: string;
  categoryName: string;
  key: string;
  name: string;
  description: string | null;
  displayOrder: number;
  versionId: string;
  versionNumber: number;
  versionRegistryKey: string;
}

interface ActiveTemplateMatchRow {
  id: string;
}

@Injectable()
export class PrismaFavoritesRepository implements FavoritesRepository {
  constructor(@Inject(PRISMA_CLIENT) private readonly prisma: PrismaClient) {}

  async getFavoriteIds(creatorId: string): Promise<FavoriteIdsResult> {
    const registered = getRegisteredTemplateTuples();
    const [pageRows, templateRows] = await Promise.all([
      this.prisma.creatorFavoritePage.findMany({
        where: {
          creatorId,
          page: {
            creatorId,
            ...ownerPageBarrierWhere,
          },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: FAVORITE_PAGE_LIMIT,
        select: { pageId: true },
      }),
      registered.registryKeys.length === 0
        ? Promise.resolve<FavoriteTemplateIdRow[]>([])
        : this.prisma.$queryRawUnsafe<FavoriteTemplateIdRow[]>(
            `
              SELECT f."templateId"
              FROM "CreatorFavoriteTemplate" f
              JOIN "Template" t ON t."id" = f."templateId"
              JOIN "Category" c ON c."id" = t."categoryId"
              JOIN LATERAL (${LATEST_ACTIVE_TEMPLATE_VERSION_SQL}) v ON TRUE
              JOIN unnest($2::text[], $3::text[], $4::int[]) AS reg(registry_key, renderer_key, version)
                ON reg.registry_key = v."registryKey"
                AND reg.renderer_key = t."key"
                AND reg.version = v."version"
              WHERE f."creatorId" = $1
                AND t."status" = 'ACTIVE'
                AND c."status" = 'ACTIVE'
              ORDER BY f."createdAt" DESC, f."id" DESC
              LIMIT $5::integer
            `,
            creatorId,
            registered.registryKeys,
            registered.rendererKeys,
            registered.versions,
            FAVORITE_TEMPLATE_LIMIT,
          ),
    ]);

    return {
      pageIds: pageRows.map((row) => row.pageId),
      templateIds: templateRows.map((row) => row.templateId),
    };
  }

  async listFavoritePages(
    input: ListFavoritesInput,
  ): Promise<FavoritePagesListResult> {
    const rows = await this.prisma.creatorFavoritePage.findMany({
      where: {
        creatorId: input.creatorId,
        page: {
          creatorId: input.creatorId,
          ...ownerPageBarrierWhere,
        },
        ...(input.cursor
          ? {
              OR: [
                { createdAt: { lt: input.cursor.createdAt } },
                {
                  createdAt: input.cursor.createdAt,
                  id: { lt: input.cursor.id },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: input.size + 1,
      select: {
        id: true,
        createdAt: true,
        page: {
          select: draftSummarySelect,
        },
      },
    });

    const hasMore = rows.length > input.size;
    const pageRows = hasMore ? rows.slice(0, input.size) : rows;
    const lastRow = pageRows.at(-1);

    return {
      items: pageRows.map((row) => ({
        ...mapPageSummaryRow(row.page),
        favoritedAt: row.createdAt,
      })),
      nextCursor:
        hasMore && lastRow
          ? { createdAt: lastRow.createdAt, id: lastRow.id }
          : null,
    };
  }

  async listFavoriteTemplates(
    input: ListFavoritesInput,
  ): Promise<FavoriteTemplatesListResult> {
    const registered = getRegisteredTemplateTuples();
    if (registered.registryKeys.length === 0) {
      return { items: [], nextCursor: null };
    }

    const values: unknown[] = [
      input.creatorId,
      registered.registryKeys,
      registered.rendererKeys,
      registered.versions,
    ];
    let cursorClause = '';
    if (input.cursor) {
      values.push(input.cursor.createdAt.toISOString(), input.cursor.id);
      cursorClause = `AND (f."createdAt", f."id") < (($5::timestamptz AT TIME ZONE 'UTC')::timestamp(3), $6::uuid)`;
    }
    values.push(input.size + 1);
    const limitParam = `$${values.length}`;

    const rows = await this.prisma.$queryRawUnsafe<FavoriteTemplateQueryRow[]>(
      `
        SELECT
          f."id" AS "favoriteId",
          to_char(f."createdAt", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "favoritedAtIso",
          t."id",
          c."key" AS "categoryKey",
          c."name" AS "categoryName",
          t."key",
          t."name",
          t."description",
          t."displayOrder",
          v."id" AS "versionId",
          v."version" AS "versionNumber",
          v."registryKey" AS "versionRegistryKey"
        FROM "CreatorFavoriteTemplate" f
        JOIN "Template" t ON t."id" = f."templateId"
        JOIN "Category" c ON c."id" = t."categoryId"
        JOIN LATERAL (${LATEST_ACTIVE_TEMPLATE_VERSION_SQL}) v ON TRUE
        JOIN unnest($2::text[], $3::text[], $4::int[]) AS reg(registry_key, renderer_key, version)
          ON reg.registry_key = v."registryKey"
          AND reg.renderer_key = t."key"
          AND reg.version = v."version"
        WHERE f."creatorId" = $1
          AND t."status" = 'ACTIVE'
          AND c."status" = 'ACTIVE'
          ${cursorClause}
        ORDER BY f."createdAt" DESC, f."id" DESC
        LIMIT ${limitParam}::integer
      `,
      ...values,
    );

    const hasMore = rows.length > input.size;
    const templateRows = hasMore ? rows.slice(0, input.size) : rows;
    const lastRow = templateRows.at(-1);

    return {
      items: templateRows.map((row) => ({
        id: row.id,
        categoryKey: row.categoryKey,
        categoryName: row.categoryName,
        key: row.key,
        name: row.name,
        description: row.description,
        displayOrder: row.displayOrder,
        currentVersion: {
          id: row.versionId,
          version: row.versionNumber,
          registryKey: row.versionRegistryKey,
        },
        favoritedAt: new Date(row.favoritedAtIso),
      })),
      nextCursor:
        hasMore && lastRow
          ? {
              createdAt: new Date(lastRow.favoritedAtIso),
              id: lastRow.favoriteId,
            }
          : null,
    };
  }

  async favoritePage(input: {
    creatorId: string;
    pageId: string;
  }): Promise<FavoritePageMutationResult> {
    return this.prisma.$transaction(async (tx) => {
      const lockedUsers = await lockUsers(tx, [input.creatorId]);
      const creator = lockedUsers.get(input.creatorId);
      if (
        !creator ||
        creator.moderationStatus !== 'ACTIVE' ||
        creator.deletionRequestedAt !== null
      ) {
        throw new FavoriteCreatorUnavailableError();
      }

      const ownedPage = await tx.page.findFirst({
        where: {
          id: input.pageId,
          creatorId: input.creatorId,
          deletionRequestedAt: null,
        },
        select: { id: true },
      });
      if (!ownedPage) {
        throw new FavoritePageNotFoundError();
      }

      const existing = await tx.creatorFavoritePage.findUnique({
        where: {
          creatorId_pageId: {
            creatorId: input.creatorId,
            pageId: input.pageId,
          },
        },
        select: { pageId: true, createdAt: true },
      });
      if (existing) {
        return {
          favorited: true as const,
          pageId: existing.pageId,
          favoritedAt: existing.createdAt,
        };
      }

      const count = await tx.creatorFavoritePage.count({
        where: { creatorId: input.creatorId },
      });
      if (count >= FAVORITE_PAGE_LIMIT) {
        throw new FavoritesLimitReachedError('page', FAVORITE_PAGE_LIMIT);
      }

      const created = await tx.creatorFavoritePage.create({
        data: {
          creatorId: input.creatorId,
          pageId: input.pageId,
        },
        select: { pageId: true, createdAt: true },
      });

      return {
        favorited: true as const,
        pageId: created.pageId,
        favoritedAt: created.createdAt,
      };
    });
  }

  async unfavoritePage(input: {
    creatorId: string;
    pageId: string;
  }): Promise<void> {
    await this.prisma.creatorFavoritePage.deleteMany({
      where: {
        creatorId: input.creatorId,
        pageId: input.pageId,
      },
    });
  }

  async favoriteTemplate(input: {
    creatorId: string;
    templateId: string;
  }): Promise<FavoriteTemplateMutationResult> {
    const registered = getRegisteredTemplateTuples();
    if (registered.registryKeys.length === 0) {
      throw new FavoriteTemplateUnavailableError();
    }

    return this.prisma.$transaction(async (tx) => {
      const lockedUsers = await lockUsers(tx, [input.creatorId]);
      const creator = lockedUsers.get(input.creatorId);
      if (
        !creator ||
        creator.moderationStatus !== 'ACTIVE' ||
        creator.deletionRequestedAt !== null
      ) {
        throw new FavoriteCreatorUnavailableError();
      }

      const matches = await tx.$queryRawUnsafe<ActiveTemplateMatchRow[]>(
        `
          SELECT t."id"
          FROM "Template" t
          JOIN "Category" c ON c."id" = t."categoryId"
          JOIN LATERAL (${LATEST_ACTIVE_TEMPLATE_VERSION_SQL}) v ON TRUE
          JOIN unnest($2::text[], $3::text[], $4::int[]) AS reg(registry_key, renderer_key, version)
            ON reg.registry_key = v."registryKey"
            AND reg.renderer_key = t."key"
            AND reg.version = v."version"
          WHERE t."id" = $1::uuid
            AND t."status" = 'ACTIVE'
            AND c."status" = 'ACTIVE'
          LIMIT 1
        `,
        input.templateId,
        registered.registryKeys,
        registered.rendererKeys,
        registered.versions,
      );
      if (matches.length === 0) {
        throw new FavoriteTemplateUnavailableError();
      }

      const existing = await tx.creatorFavoriteTemplate.findUnique({
        where: {
          creatorId_templateId: {
            creatorId: input.creatorId,
            templateId: input.templateId,
          },
        },
        select: { templateId: true, createdAt: true },
      });
      if (existing) {
        return {
          favorited: true as const,
          templateId: existing.templateId,
          favoritedAt: existing.createdAt,
        };
      }

      const count = await tx.creatorFavoriteTemplate.count({
        where: { creatorId: input.creatorId },
      });
      if (count >= FAVORITE_TEMPLATE_LIMIT) {
        throw new FavoritesLimitReachedError(
          'template',
          FAVORITE_TEMPLATE_LIMIT,
        );
      }

      const created = await tx.creatorFavoriteTemplate.create({
        data: {
          creatorId: input.creatorId,
          templateId: input.templateId,
        },
        select: { templateId: true, createdAt: true },
      });

      return {
        favorited: true as const,
        templateId: created.templateId,
        favoritedAt: created.createdAt,
      };
    });
  }

  async unfavoriteTemplate(input: {
    creatorId: string;
    templateId: string;
  }): Promise<void> {
    await this.prisma.creatorFavoriteTemplate.deleteMany({
      where: {
        creatorId: input.creatorId,
        templateId: input.templateId,
      },
    });
  }
}
