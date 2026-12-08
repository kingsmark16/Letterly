import { Module, type FactoryProvider } from '@nestjs/common';
import { RateLimitModule } from '../../infrastructure/http/rate-limit.module';
import { AuthModule } from '../auth/auth.module';
import {
  FAVORITES_REPOSITORY,
  type FavoritesRepository,
} from './application/favorites.repository';
import { FavoritesService } from './application/favorites.service';
import { PrismaFavoritesRepository } from './infrastructure/prisma-favorites.repository';
import { FavoritesController } from './presentation/favorites.controller';

export const favoritesServiceProvider: FactoryProvider<FavoritesService> = {
  provide: FavoritesService,
  useFactory: (repository: FavoritesRepository) =>
    new FavoritesService(repository),
  inject: [FAVORITES_REPOSITORY],
};

@Module({
  imports: [AuthModule, RateLimitModule],
  controllers: [FavoritesController],
  providers: [
    favoritesServiceProvider,
    PrismaFavoritesRepository,
    {
      provide: FAVORITES_REPOSITORY,
      useExisting: PrismaFavoritesRepository,
    },
  ],
  exports: [FavoritesService],
})
export class FavoritesModule {}
