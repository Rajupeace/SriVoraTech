import pino from 'pino'

export const logger = pino({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'info'),
  base: {
    service: 'srivoratech-api',
    env: process.env.VERCEL_ENV || process.env.NODE_ENV || 'development'
  },
  redact: {
    paths: [
      'email',
      'phone',
      'password',
      'passwordHash',
      'token',
      'req.headers.cookie',
      'req.headers.authorization',
      '*.email',
      '*.phone',
      '*.password'
    ],
    censor: '[REDACTED]'
  },
  timestamp: pino.stdTimeFunctions.isoTime
})

export default logger
