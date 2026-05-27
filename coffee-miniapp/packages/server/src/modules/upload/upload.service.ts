import { Injectable } from '@nestjs/common';
import { LocalStorageProvider } from './providers/local-storage.provider';
import { UploadResult } from './providers/storage-provider.interface';
import * as crypto from 'crypto';

@Injectable()
export class UploadService {
  constructor(private readonly storageProvider: LocalStorageProvider) {}

  /** 上传图片 */
  async uploadImage(file: any, folder = 'images'): Promise<UploadResult> {
    // 校验文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new Error('不支持的文件类型，仅允许 JPG/PNG/GIF/WEBP');
    }

    // 校验文件大小（最大 5MB）
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('文件大小不能超过 5MB');
    }

    // 生成文件路径
    const ext = file.originalname.split('.').pop();
    const hash = crypto.randomBytes(16).toString('hex');
    const datePath = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
    const filePath = `${folder}/${datePath}/${hash}.${ext}`;

    return this.storageProvider.upload(file, filePath);
  }

  /** 删除文件 */
  async deleteFile(filePath: string) {
    return this.storageProvider.delete(filePath);
  }
}
