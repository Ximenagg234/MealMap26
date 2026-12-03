import { ApiProperty } from '@nestjs/swagger';
import { IsBase64, IsNotEmpty, MaxLength } from 'class-validator';

// Unos 600 KB de foto; la web la reduce antes de enviarla
export const MAX_PHOTO_BASE64 = 800_000;

export class UploadPhotoDto {
  @ApiProperty({
    description: 'Foto JPEG codificada en base64, de máximo 600 KB',
    example: '/9j/4AAQSkZJRgABAQAAAQ==',
  })
  @IsNotEmpty()
  @IsBase64()
  @MaxLength(MAX_PHOTO_BASE64)
  data: string;
}
