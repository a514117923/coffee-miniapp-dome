/**
 * 存储提供者接口
 * 支持本地文件存储和云 OSS 切换
 */
export interface IStorageProvider {
  /** 上传文件 */
  upload(file: any, path: string): Promise<UploadResult>;

  /** 删除文件 */
  delete(path: string): Promise<boolean>;

  /** 获取文件 URL */
  getUrl(path: string): string;
}

export interface UploadResult {
  url: string;
  path: string;
  size: number;
  mimeType: string;
}
