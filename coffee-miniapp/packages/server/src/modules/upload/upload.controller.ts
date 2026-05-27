import {
  Controller,
  Post,
  Delete,
  Body,
  UseInterceptors,
  UploadedFile,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { UploadService } from './upload.service';

@ApiTags('上传')
@ApiBearerAuth()
@Controller('v1/upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @ApiOperation({ summary: '上传图片' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  async uploadImage(@UploadedFile() file: any, @Query('folder') folder?: string) {
    return this.uploadService.uploadImage(file, folder || 'images');
  }

  @Delete('file')
  @ApiOperation({ summary: '删除文件' })
  async deleteFile(@Body('path') filePath: string) {
    return this.uploadService.deleteFile(filePath);
  }
}
