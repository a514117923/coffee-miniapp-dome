import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { IStorageProvider, UploadResult } from './storage-provider.interface';

/**
 * 本地文件存储提供者
 * 开发环境使用，生产环境切换为 OSS
 */
@Injectable()
export class LocalStorageProvider implements IStorageProvider {
  private readonly logger = new Logger(LocalStorageProvider.name);
  private readonly uploadDir = 'uploads';

  async upload(file: any, filePath: string): Promise<UploadResult> {
    const fullPath = path.join(this.uploadDir, filePath);
    const dir = path.dirname(fullPath);

    // 确保目录存在
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // 写入文件
    fs.writeFileSync(fullPath, file.buffer);

    return {
      url: `/uploads/${filePath}`,
      path: filePath,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  async delete(filePath: string): Promise<boolean> {
    const fullPath = path.join(this.uploadDir, filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return true;
    }
    return false;
  }

  getUrl(filePath: string): string {
    return `/uploads/${filePath}`;
  }
}

/**
 * 阿里云 OSS 存储提供者 — 模板代码
 *
 * 真实接入时需要：
 * 1. 安装 ali-oss SDK: npm install ali-oss
 * 2. 配置 accessKeyId、accessKeySecret、bucket、region
 * 3. 实现 upload/delete/getUrl 方法
 *
 * 文档参考：https://help.aliyun.com/document_detail/32068.html
 */
// @Injectable()
// export class OssStorageProvider implements IStorageProvider {
//   private readonly client: any;
//
//   constructor() {
//     // TODO: 真实接入时初始化 OSS 客户端
//     // const OSS = require('ali-oss');
//     // this.client = new OSS({
//     //   region: process.env.OSS_REGION,
//     //   accessKeyId: process.env.OSS_ACCESS_KEY_ID,
//     //   accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
//     //   bucket: process.env.OSS_BUCKET,
//     // });
//   }
//
//   async upload(file: any, filePath: string): Promise<UploadResult> {
//     const result = await this.client.put(filePath, file.buffer);
//     return {
//       url: result.url,
//       path: filePath,
//       size: file.size,
//       mimeType: file.mimetype,
//     };
//   }
//
//   async delete(filePath: string): Promise<boolean> {
//     await this.client.delete(filePath);
//     return true;
//   }
//
//   getUrl(filePath: string): string {
//     return `https://${process.env.OSS_BUCKET}.${process.env.OSS_REGION}.aliyuncs.com/${filePath}`;
//   }
// }
