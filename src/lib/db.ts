const api = window.electronAPI

export const db = {
  run: (sql: string, ...params: any[]) => api.dbRun(sql, ...params),
  get: <T = any>(sql: string, ...params: any[]): Promise<T | undefined> => api.dbGet(sql, ...params),
  all: <T = any>(sql: string, ...params: any[]): Promise<T[]> => api.dbAll(sql, ...params),
}
