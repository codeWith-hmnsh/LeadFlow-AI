type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  event: string;
  metadata?: Record<string, any>;
}

class Logger {
  private log(level: LogLevel, event: string, metadata?: Record<string, any>) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      event,
      ...(metadata ? { metadata } : {}),
    };

    const formatted = `[GrowEasy-AI] [${entry.level.toUpperCase()}] ${entry.event}`;

    if (level === 'error') {
      console.error(formatted, metadata || '');
    } else if (level === 'warn') {
      console.warn(formatted, metadata || '');
    } else {
      console.log(formatted, metadata || '');
    }
  }

  info(event: string, metadata?: Record<string, any>) {
    this.log('info', event, metadata);
  }

  warn(event: string, metadata?: Record<string, any>) {
    this.log('warn', event, metadata);
  }

  error(event: string, metadata?: Record<string, any>) {
    this.log('error', event, metadata);
  }

  debug(event: string, metadata?: Record<string, any>) {
    if (process.env.NODE_ENV !== 'production') {
      this.log('debug', event, metadata);
    }
  }
}

export const logger = new Logger();
