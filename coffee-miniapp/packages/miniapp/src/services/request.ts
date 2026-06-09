import Taro from '@tarojs/taro';

// H5 开发模式下使用相对路径走 devServer 代理（避免 CORS），
// 小程序模式直接请求完整 URL
const BASE_URL = process.env.TARO_ENV === 'h5' ? '/api' : (process.env.TARO_APP_API_URL || 'http://localhost:3000/api');

/** Token 提前过期缓冲时间（秒）：提前 5 分钟视为过期 */
const TOKEN_EXPIRE_BUFFER_SECONDS = 5 * 60;

interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  header?: Record<string, string>;
}

/**
 * 安全的 Base64 解码（兼容小程序和 H5 环境）
 * 小程序环境中 atob 可能不可用，使用 Buffer 或手动解码作为兜底
 */
function safeBase64Decode(encoded: string): string {
  // 优先使用全局 atob（H5 环境天然支持）
  if (typeof atob === 'function') {
    return atob(encoded);
  }
  // 兜底：手动 Base64 解码
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let str = '';
  let i = 0;
  // 补齐到 4 的倍数
  const padded = encoded.replace(/[^A-Za-z0-9+/=]/g, '');
  while (i < padded.length) {
    const enc1 = chars.indexOf(padded[i++]);
    const enc2 = chars.indexOf(padded[i++]);
    const enc3 = chars.indexOf(padded[i++]);
    const enc4 = chars.indexOf(padded[i++]);
    const chr1 = (enc1 << 2) | (enc2 >> 4);
    const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
    const chr3 = ((enc3 & 3) << 6) | enc4;
    str += String.fromCharCode(chr1);
    if (enc3 !== 64) str += String.fromCharCode(chr2);
    if (enc4 !== 64) str += String.fromCharCode(chr3);
  }
  return str;
}

/**
 * 解析 JWT Token 的 payload 部分，提取 `exp` 字段
 * JWT 结构: header.payload.signature，payload 是 Base64Url 编码的 JSON
 * @param token - JWT Token 字符串
 * @returns exp 时间戳（Unix 秒），解析失败返回 0
 */
function parseJwtExp(token: string): number {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return 0;
    const payload = parts[1];
    // JWT 使用 Base64Url 编码（- 替换 +，_ 替换 /），需要还原为标准 Base64
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = safeBase64Decode(base64);
    const parsed = JSON.parse(decoded);
    return parsed.exp || 0; // Unix 时间戳（秒）
  } catch {
    return 0;
  }
}

class Request {
  private token: string = '';

  /**
   * 存储 Token 并解析其过期时间
   * 从 JWT payload 中提取 exp 字段，一并存储到本地
   */
  setToken(token: string) {
    this.token = token;
    Taro.setStorageSync('token', token);
    // 解析并存储过期时间
    const expireAt = parseJwtExp(token);
    if (expireAt > 0) {
      Taro.setStorageSync('tokenExpireAt', expireAt);
    }
  }

  /**
   * 获取当前 Token
   * 如果内存中没有，从本地缓存读取；如果已过期则自动清除并返回空字符串
   */
  getToken(): string {
    if (!this.token) {
      this.token = Taro.getStorageSync('token') || '';
    }
    // 检查是否已过期
    if (this.token && this.isTokenExpired()) {
      this.clearToken();
      return '';
    }
    return this.token;
  }

  /**
   * 清除 Token 及过期时间
   */
  clearToken() {
    this.token = '';
    Taro.removeStorageSync('token');
    Taro.removeStorageSync('tokenExpireAt');
  }

  /**
   * 检查 Token 是否已过期（含 5 分钟缓冲时间）
   * @returns true 表示已过期或无 Token
   */
  isTokenExpired(): boolean {
    const expireAt = Taro.getStorageSync('tokenExpireAt');
    if (!expireAt) {
      // 没有存储过期时间，检查 token 是否存在
      // 如果 token 存在但没有过期时间（老版本存储），视为未过期
      return !this.token && !Taro.getStorageSync('token');
    }
    const now = Math.floor(Date.now() / 1000);
    // 提前 TOKEN_EXPIRE_BUFFER_SECONDS 秒视为过期
    return now >= (expireAt - TOKEN_EXPIRE_BUFFER_SECONDS);
  }

  /**
   * 获取 Token 过期时间戳（Unix 秒）
   * @returns 过期时间戳，无过期信息返回 0
   */
  getTokenExpireTime(): number {
    return Taro.getStorageSync('tokenExpireAt') || 0;
  }

  /**
   * 获取 Token 剩余有效时间（秒）
   * 如果已过期返回 0
   * @returns 剩余秒数
   */
  getTokenRemainingTime(): number {
    const expireAt = Taro.getStorageSync('tokenExpireAt');
    if (!expireAt) return 0;
    const now = Math.floor(Date.now() / 1000);
    const remaining = expireAt - now;
    return remaining > 0 ? remaining : 0;
  }

  async request<T = any>(options: RequestOptions): Promise<T> {
    const { url, method = 'GET', data, header = {} } = options;

    const token = this.getToken();
    if (!token) {
      // Token 已过期或不存在，直接跳转登录页
      Taro.navigateTo({ url: '/pages/login/index' });
      throw new Error('登录已过期，请重新登录');
    }

    header['Authorization'] = `Bearer ${token}`;
    header['Content-Type'] = header['Content-Type'] || 'application/json';

    try {
      const res = await Taro.request({
        url: `${BASE_URL}${url}`,
        method,
        data,
        header,
      });

      if (res.statusCode === 401) {
        this.clearToken();
        Taro.navigateTo({ url: '/pages/login/index' });
        throw new Error('登录已过期');
      }

      if (res.statusCode >= 200 && res.statusCode < 300) {
        const body = res.data as any;
        if (body.code === 20000) {
          return body.data;
        }
        throw new Error(body.message || '请求失败');
      }

      throw new Error(`请求错误: ${res.statusCode}`);
    } catch (error: any) {
      // 避免重复 toast "登录已过期" 错误（上面已经导航到登录页）
      if (error.message !== '登录已过期，请重新登录' && error.message !== '登录已过期') {
        Taro.showToast({ title: error.message || '网络异常', icon: 'none' });
      }
      throw error;
    }
  }

  get<T = any>(url: string, data?: any) {
    return this.request<T>({ url, method: 'GET', data });
  }

  post<T = any>(url: string, data?: any) {
    return this.request<T>({ url, method: 'POST', data });
  }

  put<T = any>(url: string, data?: any) {
    return this.request<T>({ url, method: 'PUT', data });
  }

  delete<T = any>(url: string, data?: any) {
    return this.request<T>({ url, method: 'DELETE', data });
  }
}

export const http = new Request();
export { parseJwtExp };
