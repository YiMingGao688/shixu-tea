import type { Diary } from '@/domain/diary'

/** 令牌只在进程内存中保存，账户编号用于识别旧版手记。 */
export interface AuthResult {
  id: string
  name: string
  token: string
  /** 临时演示服务重启后清空，禁止将它描述成永久备份。 */
  temporary: boolean
}
export interface Backup {
  /** 账号的最新手记，尚未保存时为空。 */
  diary: Diary | null
  /** 保存时提交读取到的版本，防止覆盖其他设备的记录。 */
  revision: string
}

export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
  }
}

const root = import.meta.env.VITE_API_BASE || ''
export function request<T>(
  path: string,
  method: 'GET' | 'POST' | 'PUT',
  data?: object,
  token?: string,
  timeout = 7000
): Promise<T> {
  // #ifdef APP-PLUS
  if (!root) return Promise.reject(new Error('尚未配置手机可访问的服务器地址'))
  // #endif
  return new Promise((resolve, reject) => {
    uni.request({
      url: root + '/api/' + path,
      method,
      data,
      timeout,
      header: token ? { Authorization: 'Bearer ' + token } : {},
      success: (r) => {
        if (r.statusCode >= 200 && r.statusCode < 300 && r.data && typeof r.data === 'object')
          resolve(r.data as T)
        else
          reject(
            new RequestError(
              (r.data as { message?: string })?.message ||
                (r.statusCode === 401 ? '请重新登录' : '服务暂不可用'),
              r.statusCode
            )
          )
      },
      fail: () => reject(new Error('暂时无法连接服务器，请重试'))
    })
  })
}
