import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface.js';
import { FavoritesService } from './favorites.service.js';

@ApiTags('Favorites')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Falta el token, es inválido, expiró o la sesión fue cerrada',
})
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'Ver mis recetas favoritas' })
  @ApiOkResponse({ description: 'Ids de las recetas', type: [String] })
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.favoritesService.list(user.id);
  }

  @Put(':recipeId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Marcar una receta como favorita' })
  @ApiNoContentResponse({ description: 'Quedó marcada' })
  @ApiBadRequestResponse({ description: 'El id no es un UUID' })
  @ApiNotFoundResponse({ description: 'No existe una receta con ese id' })
  add(
    @CurrentUser() user: AuthenticatedUser,
    @Param('recipeId', ParseUUIDPipe) recipeId: string,
  ) {
    return this.favoritesService.add(user.id, recipeId);
  }

  @Delete(':recipeId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Quitar una receta de mis favoritas' })
  @ApiNoContentResponse({ description: 'Ya no es favorita' })
  @ApiBadRequestResponse({ description: 'El id no es un UUID' })
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('recipeId', ParseUUIDPipe) recipeId: string,
  ) {
    return this.favoritesService.remove(user.id, recipeId);
  }
}
