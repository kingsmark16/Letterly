import {
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  favoriteIdsResponseSchema,
  favoriteListQuerySchema,
  favoritePageIdParamsSchema,
  favoritePageMutationResponseSchema,
  favoritePagesListResponseSchema,
  favoriteTemplateIdParamsSchema,
  favoriteTemplateMutationResponseSchema,
  favoriteTemplatesListResponseSchema,
  type FavoriteIdsResponse,
  type FavoriteListQuery,
  type FavoritePageIdParams,
  type FavoritePageMutationResponse,
  type FavoritePagesListResponse,
  type FavoriteTemplateIdParams,
  type FavoriteTemplateMutationResponse,
  type FavoriteTemplatesListResponse,
} from '@letterly/contracts/favorites';
import { ApiException } from '../../../infrastructure/http/api-exception';
import {
  RateLimitExceededError,
  RateLimitService,
  RateLimitUnavailableError,
} from '../../../infrastructure/http/rate-limit.service';
import { ZodValidationPipe } from '../../../infrastructure/http/zod-validation.pipe';
import {
  ApiBetterAuthSession,
  ApiNoContentResponse,
  ApiOperationSummary,
  ApiZodErrorResponses,
  ApiZodParams,
  ApiZodQuery,
  ApiZodResponse,
} from '../../../infrastructure/openapi/zod-openapi.decorators';
import {
  BetterAuthSessionGuard,
  type AuthenticatedRequest,
} from '../../auth/better-auth-session.guard';
import { TemplateDefinitionUnavailableError } from '../../pages/application/template-definition-unavailable.error';
import {
  FavoriteCreatorUnavailableError,
  FavoritePageNotFoundError,
  FavoritesLimitReachedError,
  FavoriteTemplateUnavailableError,
} from '../application/favorites.errors';
import { FavoritesService } from '../application/favorites.service';
import { decodeFavoriteCursor, encodeFavoriteCursor } from './favorite-cursor';

@ApiTags('Favorites')
@ApiBetterAuthSession()
@UseGuards(BetterAuthSessionGuard)
@Controller('api/v1/favorites')
export class FavoritesController {
  constructor(
    @Inject(FavoritesService)
    private readonly favoritesService: FavoritesService,
    @Inject(RateLimitService)
    private readonly rateLimitService: RateLimitService,
  ) {}

  @Get('ids')
  @Header('Cache-Control', 'no-store')
  @ApiOperationSummary(
    'List active favorite page and template identifiers for the signed in creator',
  )
  @ApiZodResponse(
    favoriteIdsResponseSchema,
    200,
    'Active favorite page and template identifiers.',
  )
  @ApiZodErrorResponses(401, 403, 500)
  async getIds(
    @Req() request: AuthenticatedRequest,
  ): Promise<FavoriteIdsResponse> {
    try {
      return await this.favoritesService.getIds(request.authSession.user.id);
    } catch (error) {
      throw mapFavoritesError(error);
    }
  }

  @Get('pages')
  @Header('Cache-Control', 'no-store')
  @ApiOperationSummary('List the signed in creator’s favorited pages')
  @ApiZodQuery(favoriteListQuerySchema, {
    wireSchemas: { size: { type: 'integer', minimum: 1, maximum: 50 } },
  })
  @ApiZodResponse(
    favoritePagesListResponseSchema,
    200,
    'A page of favorited creator pages.',
  )
  @ApiZodErrorResponses(401, 403, 422, 500, 503)
  async listPages(
    @Req() request: AuthenticatedRequest,
    @Query(new ZodValidationPipe(favoriteListQuerySchema))
    query: FavoriteListQuery,
  ): Promise<FavoritePagesListResponse> {
    try {
      return await this.favoritesService.listPages({
        creatorId: request.authSession.user.id,
        size: query.size,
        cursor: decodeFavoriteCursor(query.cursor),
        encodeCursor: encodeFavoriteCursor,
      });
    } catch (error) {
      throw mapFavoritesError(error);
    }
  }

  @Get('templates')
  @Header('Cache-Control', 'no-store')
  @ApiOperationSummary(
    'List the signed in creator’s favorited active catalog templates',
  )
  @ApiZodQuery(favoriteListQuerySchema, {
    wireSchemas: { size: { type: 'integer', minimum: 1, maximum: 50 } },
  })
  @ApiZodResponse(
    favoriteTemplatesListResponseSchema,
    200,
    'A page of favorited active catalog templates.',
  )
  @ApiZodErrorResponses(401, 403, 404, 422, 500)
  async listTemplates(
    @Req() request: AuthenticatedRequest,
    @Query(new ZodValidationPipe(favoriteListQuerySchema))
    query: FavoriteListQuery,
  ): Promise<FavoriteTemplatesListResponse> {
    try {
      return await this.favoritesService.listTemplates({
        creatorId: request.authSession.user.id,
        size: query.size,
        cursor: decodeFavoriteCursor(query.cursor),
        encodeCursor: encodeFavoriteCursor,
      });
    } catch (error) {
      throw mapFavoritesError(error);
    }
  }

  @Put('pages/:pageId')
  @Header('Cache-Control', 'no-store')
  @ApiOperationSummary('Add an owned page to the signed in creator’s favorites')
  @ApiZodParams(favoritePageIdParamsSchema)
  @ApiZodResponse(
    favoritePageMutationResponseSchema,
    200,
    'Confirmed page favorite.',
  )
  @ApiZodErrorResponses(401, 403, 404, 409, 422, 429, 500, 503)
  async favoritePage(
    @Req() request: AuthenticatedRequest,
    @Param(new ZodValidationPipe(favoritePageIdParamsSchema))
    params: FavoritePageIdParams,
  ): Promise<FavoritePageMutationResponse> {
    try {
      await this.rateLimitService.consumeFavoritesWrite(
        request.authSession.user.id,
      );
      return await this.favoritesService.favoritePage({
        creatorId: request.authSession.user.id,
        pageId: params.pageId,
      });
    } catch (error) {
      throw mapFavoritesError(error);
    }
  }

  @Delete('pages/:pageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  @ApiOperationSummary('Remove a page from the signed in creator’s favorites')
  @ApiZodParams(favoritePageIdParamsSchema)
  @ApiNoContentResponse('Page removed from favorites.')
  @ApiZodErrorResponses(401, 403, 422, 429, 500, 503)
  async unfavoritePage(
    @Req() request: AuthenticatedRequest,
    @Param(new ZodValidationPipe(favoritePageIdParamsSchema))
    params: FavoritePageIdParams,
  ): Promise<void> {
    try {
      await this.rateLimitService.consumeFavoritesWrite(
        request.authSession.user.id,
      );
      await this.favoritesService.unfavoritePage({
        creatorId: request.authSession.user.id,
        pageId: params.pageId,
      });
    } catch (error) {
      throw mapFavoritesError(error);
    }
  }

  @Put('templates/:templateId')
  @Header('Cache-Control', 'no-store')
  @ApiOperationSummary(
    'Add an active catalog template to the signed in creator’s favorites',
  )
  @ApiZodParams(favoriteTemplateIdParamsSchema)
  @ApiZodResponse(
    favoriteTemplateMutationResponseSchema,
    200,
    'Confirmed template favorite.',
  )
  @ApiZodErrorResponses(401, 403, 404, 409, 422, 429, 500, 503)
  async favoriteTemplate(
    @Req() request: AuthenticatedRequest,
    @Param(new ZodValidationPipe(favoriteTemplateIdParamsSchema))
    params: FavoriteTemplateIdParams,
  ): Promise<FavoriteTemplateMutationResponse> {
    try {
      await this.rateLimitService.consumeFavoritesWrite(
        request.authSession.user.id,
      );
      return await this.favoritesService.favoriteTemplate({
        creatorId: request.authSession.user.id,
        templateId: params.templateId,
      });
    } catch (error) {
      throw mapFavoritesError(error);
    }
  }

  @Delete('templates/:templateId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  @ApiOperationSummary(
    'Remove a template from the signed in creator’s favorites',
  )
  @ApiZodParams(favoriteTemplateIdParamsSchema)
  @ApiNoContentResponse('Template removed from favorites.')
  @ApiZodErrorResponses(401, 403, 422, 429, 500, 503)
  async unfavoriteTemplate(
    @Req() request: AuthenticatedRequest,
    @Param(new ZodValidationPipe(favoriteTemplateIdParamsSchema))
    params: FavoriteTemplateIdParams,
  ): Promise<void> {
    try {
      await this.rateLimitService.consumeFavoritesWrite(
        request.authSession.user.id,
      );
      await this.favoritesService.unfavoriteTemplate({
        creatorId: request.authSession.user.id,
        templateId: params.templateId,
      });
    } catch (error) {
      throw mapFavoritesError(error);
    }
  }
}

function mapFavoritesError(error: unknown): unknown {
  if (error instanceof RateLimitExceededError) {
    return new ApiException({
      statusCode: HttpStatus.TOO_MANY_REQUESTS,
      code: 'RATE_LIMITED',
      message: 'Too many favorite updates. Please wait a moment and try again.',
      details: { retryAfterSeconds: error.retryAfterSeconds },
    });
  }

  if (error instanceof RateLimitUnavailableError) {
    return new ApiException({
      statusCode: HttpStatus.SERVICE_UNAVAILABLE,
      code: 'RATE_LIMIT_UNAVAILABLE',
      message: 'Rate limit service temporarily unavailable',
    });
  }

  if (error instanceof FavoriteCreatorUnavailableError) {
    return new ApiException({
      statusCode: HttpStatus.FORBIDDEN,
      code: 'ACCOUNT_DISABLED',
      message: 'Creator account is unavailable',
    });
  }

  if (error instanceof FavoritePageNotFoundError) {
    return new ApiException({
      statusCode: HttpStatus.NOT_FOUND,
      code: 'PAGE_NOT_FOUND',
      message: 'Page not found',
    });
  }

  if (error instanceof FavoriteTemplateUnavailableError) {
    return new ApiException({
      statusCode: HttpStatus.NOT_FOUND,
      code: 'TEMPLATE_UNAVAILABLE',
      message: 'Template is unavailable',
    });
  }

  if (error instanceof FavoritesLimitReachedError) {
    return new ApiException({
      statusCode: HttpStatus.CONFLICT,
      code: 'FAVORITES_LIMIT_REACHED',
      message: error.message,
    });
  }

  if (error instanceof TemplateDefinitionUnavailableError) {
    return new ApiException({
      statusCode: HttpStatus.SERVICE_UNAVAILABLE,
      code: 'TEMPLATE_DEFINITION_UNAVAILABLE',
      message: 'Template definition unavailable',
    });
  }

  return error;
}
