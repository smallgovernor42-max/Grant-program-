import crypto from 'crypto';
import type {NextFunction, Request, Response} from 'express';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : EPHEMERAL_SECRET;
}

export function hashPassword(password: string, existingSalt?: string): {hash: string; salt: string} {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return {hash: derived, salt};
}

export function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  const {hash} = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function generateSessionToken(): {rawToken: string; tokenHash: string} {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  return {rawToken, tokenHash};
}

export function hashToken(rawToken: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(rawToken)
    .digest('hex');
}

export function createCsrfToken(): string {
  const nonce = crypto.randomBytes(16).toString('hex');
  const issuedAt = Date.now().toString(36);
  const payload = `${nonce}.${issuedAt}`;
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

export function verifyCsrfToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [nonce, issuedAt, sig] = parts;
  if (!nonce || !issuedAt || !sig) return false;
  const payload = `${nonce}.${issuedAt}`;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');
  const a = Buffer.from(sig, 'hex');
  const b = Buffer.from(expectedSig, 'hex');
  if (a.length !== b.length) return false;
  if (!crypto.timingSafeEqual(a, b)) return false;
  const timestamp = Number.parseInt(issuedAt, 36);
  if (!Number.isFinite(timestamp)) return false;
  // Valid for 12 hours
  return Date.now() - timestamp <= 12 * 60 * 60 * 1000;
}

export function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  next();
}

export function verifySameOriginAndCsrf(req: Request, res: Response, next: NextFunction): void {
  const requestedWith = req.get('X-Requested-With');
  if (requestedWith !== 'GrantConnect-Portal') {
    res.status(403).json({error: 'Missing required request verification header.'});
    return;
  }

  const origin = req.get('Origin');
  const host = req.get('X-Forwarded-Host') || req.get('Host');
  if (origin && host) {
    try {
      const parsed = new URL(origin);
      if (parsed.host !== host) {
        res.status(403).json({error: 'Cross-origin request rejected.'});
        return;
      }
    } catch {
      res.status(403).json({error: 'Invalid request origin.'});
      return;
    }
  }

  const csrfToken = req.get('X-CSRF-Token');
  if (!verifyCsrfToken(csrfToken)) {
    res.status(403).json({error: 'Invalid or expired security token. Please refresh and retry.'});
    return;
  }

  next();
}

interface RateBucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message: string;
}) {
  const buckets = new Map<string, RateBucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip =
      (req.get('X-Forwarded-For') || '').split(',')[0]?.trim() ||
      req.ip ||
      'unknown';
    const now = Date.now();
    const existing = buckets.get(ip);

    if (!existing || now >= existing.resetAt) {
      buckets.set(ip, {count: 1, resetAt: now + options.windowMs});
      next();
      return;
    }

    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({error: options.message});
      return;
    }

    existing.count += 1;
    next();
  };
}

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export const ALLOWED_DOC_EXTENSIONS = new Set([
  '.pdf',
  '.docx',
  '.txt',
  '.csv',
  '.png',
  '.jpg',
  '.jpeg',
]);

export const BLOCKED_EXEC_EXTENSIONS = new Set([
  '.exe',
  '.bat',
  '.cmd',
  '.sh',
  '.msi',
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.tsx',
  '.jsx',
  '.php',
  '.py',
  '.rb',
  '.pl',
  '.ps1',
  '.vbs',
  '.scr',
  '.dll',
  '.so',
  '.dylib',
  '.dmg',
  '.app',
  '.jar',
  '.html',
  '.htm',
  '.svg',
  '.com',
  '.pif',
]);

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/csv',
  'application/csv',
  'image/png',
  'image/jpeg',
]);

export function sanitizeDisplayFilename(filename: string): string {
  const base = filename
    .replace(/[/\\]/g, '_')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[^a-zA-Z0-9._ -]/g, '_')
    .trim();
  return (base || 'document').slice(0, 120);
}

export function verifyMagicBytes(ext: string, buffer: Buffer): boolean {
  if (buffer.length === 0) return false;
  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === '.docx') {
    return (
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      (buffer[2] === 0x03 || buffer[2] === 0x05)
    );
  }
  if (ext === '.txt' || ext === '.csv') {
    // Reject binary/executable payloads masquerading as text
    for (let i = 0; i < Math.min(buffer.length, 4096); i += 1) {
      if (buffer[i] === 0x00) return false;
    }
    return true;
  }
  return false;
}
