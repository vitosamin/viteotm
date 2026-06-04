export class Logger {
  private logLevel: 'debug' | 'info' | 'warn' | 'error' = 'info';

  constructor(level?: 'debug' | 'info' | 'warn' | 'error') {
    if (level) {
      this.logLevel = level;
    }
  }

  private formatMessage(level: string, message: string, data?: any): string {
    const timestamp = new Date().toISOString();
    const dataStr = data ? ` ${JSON.stringify(data)}` : '';
    return `[${timestamp}] [${level}] ${message}${dataStr}`;
  }

  debug(message: string, data?: any) {
    if (['debug'].includes(this.logLevel)) {
      console.log(this.formatMessage('DEBUG', message, data));
    }
  }

  info(message: string, data?: any) {
    if (['debug', 'info'].includes(this.logLevel)) {
      console.log(this.formatMessage('INFO', message, data));
    }
  }

  warn(message: string, data?: any) {
    if (['debug', 'info', 'warn'].includes(this.logLevel)) {
      console.warn(this.formatMessage('WARN', message, data));
    }
  }

  error(message: string, error?: any) {
    console.error(this.formatMessage('ERROR', message, error?.message || error));
  }
}

export const logger = new Logger(process.env.LOG_LEVEL as any || 'info');
