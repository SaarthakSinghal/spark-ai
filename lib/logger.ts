export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  data?: any
  component?: string
}

class Logger {
  private logs: LogEntry[] = []
  private maxLogs = 100

  private createLogEntry(
    level: LogLevel,
    message: string,
    data?: any,
    component?: string
  ): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      component,
    }
  }

  debug(message: string, data?: any, component?: string) {
    const log = this.createLogEntry('debug', message, data, component)
    this.logs.push(log)
    this.trimLogs()
    console.log(`[DEBUG] ${message}`, data || '')
  }

  info(message: string, data?: any, component?: string) {
    const log = this.createLogEntry('info', message, data, component)
    this.logs.push(log)
    this.trimLogs()
    console.log(`[INFO] ${message}`, data || '')
  }

  warn(message: string, data?: any, component?: string) {
    const log = this.createLogEntry('warn', message, data, component)
    this.logs.push(log)
    this.trimLogs()
    console.warn(`[WARN] ${message}`, data || '')
  }

  error(message: string, error?: any, component?: string) {
    const errorData = error instanceof Error
      ? { name: error.name, message: error.message, stack: error.stack }
      : error

    const log = this.createLogEntry('error', message, errorData, component)
    this.logs.push(log)
    this.trimLogs()
    console.log(`[ERROR] ${message}`, errorData || '')
  }

  private trimLogs() {
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
    }
  }

  getLogs(): LogEntry[] {
    return [...this.logs]
  }

  clear() {
    this.logs = []
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2)
  }
}

export const logger = new Logger()
