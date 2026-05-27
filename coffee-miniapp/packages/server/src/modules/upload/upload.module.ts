import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { LocalStorageProvider } from './providers/local-storage.provider';

@Module({
  controllers: [UploadController],
  providers: [UploadService, LocalStorageProvider],
  exports: [UploadService],
})
export class UploadModule {}
