import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Put,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Role } from '../users/enums/role.enum.js';
import { UploadPhotoDto } from './dto/upload-photo.dto.js';
import { RecipePhotosService } from './recipe-photos.service.js';

const NOT_FOUND = 'No existe una receta con ese id';

@ApiTags('Recipes')
@Controller()
export class RecipePhotosController {
  constructor(private readonly photosService: RecipePhotosService) {}

  @Put('recipes/:id/photo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Subir o reemplazar la foto de una receta (ADMIN)',
    description: 'Deja en `imageUrl` la ruta de la foto guardada.',
  })
  @ApiOkResponse({
    description: 'Ruta de la foto: `{ "imageUrl": "/photos/…" }`',
  })
  @ApiBadRequestResponse({
    description: 'El id no es un UUID o la foto no es un JPEG válido',
  })
  @ApiUnauthorizedResponse({ description: 'Falta el token o no es válido' })
  @ApiForbiddenResponse({
    description: 'Solo un ADMIN puede modificar el catálogo',
  })
  @ApiNotFoundResponse({ description: NOT_FOUND })
  upload(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UploadPhotoDto) {
    return this.photosService.replace(id, dto.data);
  }

  @Delete('recipes/:id/photo')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Quitar la foto de una receta (ADMIN)' })
  @ApiNoContentResponse({ description: 'Foto quitada' })
  @ApiBadRequestResponse({ description: 'El id no es un UUID' })
  @ApiUnauthorizedResponse({ description: 'Falta el token o no es válido' })
  @ApiForbiddenResponse({
    description: 'Solo un ADMIN puede modificar el catálogo',
  })
  @ApiNotFoundResponse({ description: NOT_FOUND })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.photosService.remove(id);
  }

  // Sin token porque una etiqueta <img> no puede enviarlo; el id es aleatorio y solo lo
  // conoce quien puede ver las recetas
  @Get('photos/:id')
  @Header('Cache-Control', 'private, max-age=31536000, immutable')
  @ApiOperation({ summary: 'Ver una foto de receta' })
  @ApiProduces('image/jpeg')
  @ApiOkResponse({ description: 'La imagen' })
  @ApiBadRequestResponse({ description: 'El id no es un UUID' })
  @ApiNotFoundResponse({ description: 'No existe una foto con ese id' })
  async show(@Param('id', ParseUUIDPipe) id: string) {
    return new StreamableFile(await this.photosService.read(id), {
      type: 'image/jpeg',
    });
  }
}
