import Taro from '@tarojs/taro';

// H5 开发模式下使用相对路径走 devServer 代理（避免 CORS），
// 小程序模式直接请求完整 URL
const BASE_URL = process.env.TARO_ENV === 'h5' ? '/api' : (process.env.TARO_APP_API_URL || 'http://localhost:3000/api');

interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  header?: Record<string, string>;
}

class Request {
  private token: string = '';

  setToken(token: string) {
    this.token = token;
    Taro.setStorageSync('token', token);
  }

  getToken(): string {
    if (!this.token) {
      this.token = Taro.getStorageSync('token') || '';
    }
    return this.token;
  }

  clearToken() {
    this.token = '';
    Taro.removeStorageSync('token');
  }

  async request<T = any>(options: RequestOptions): Promise<T> {
    const { url, method = 'GET', data, header = {} } = options;

    const token = this.getToken();
    if (token) {
      header['Authorization'] = `Bearer ${token}`;
    }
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
      Taro.showToast({ title: error.message || '网络异常', icon: 'none' });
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
