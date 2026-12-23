require('dotenv').config();

function parseRedisHost(rawHost) {
  const trimmed = rawHost ? rawHost.trim() : '';
  return trimmed || '127.0.0.1';
}

function parseRedisPort(rawPort) {
  if (!rawPort) return 6379;
  const trimmed = rawPort.trim();
  const port = parseInt(trimmed, 10);
  if (isNaN(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid REDIS_PORT: "${rawPort}". Must be a valid TCP port (1-65535).`);
  }
  return port;
}

function parseRedisUrl(rawUrl) {
  const trimmed = rawUrl ? rawUrl.trim() : '';
  if (!trimmed) return '';
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid REDIS_URL. Expected format: redis://username:password@host:port');
  }
  if (parsed.protocol !== 'redis:' && parsed.protocol !== 'rediss:') {
    throw new Error(`Invalid REDIS_URL protocol "${parsed.protocol}". Must be redis:// or rediss://`);
  }
  return trimmed;
}

const NODE_ENV = (process.env.NODE_ENV || 'development').trim();
const IS_PRODUCTION = NODE_ENV === 'production';

// PostgreSQL: DATABASE_URL (postgres://user:password@host:5432/db), or the standard PGHOST / PGPORT / PGUSER /
// PGPASSWORD / PGDATABASE variables read by the `pg` driver itself
function parseDatabaseUrl(rawUrl) {
  const trimmed = rawUrl ? rawUrl.trim() : '';
  if (!trimmed) return '';
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid DATABASE_URL. Expected format: postgres://user:password@host:5432/database');
  }
  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
    throw new Error(`Invalid DATABASE_URL protocol "${parsed.protocol}". Must be postgres:// or postgresql://`);
  }
  return trimmed;
}

const DATABASE_URL = parseDatabaseUrl(process.env.DATABASE_URL);
if (!DATABASE_URL && !(process.env.PGHOST || '').trim()) {
  throw new Error('Missing database configuration: set DATABASE_URL (or PGHOST, PGUSER, PGPASSWORD, PGDATABASE)');
}

function parseBoolean(name, rawValue, fallback) {
  const raw = (rawValue || '').trim().toLowerCase();
  if (!raw) return fallback;
  if (['true', '1', 'yes'].includes(raw)) return true;
  if (['false', '0', 'no'].includes(raw)) return false;
  throw new Error(`Invalid ${name}: "${rawValue}". Must be true or false.`);
}

/**
 * Express `trust proxy`. Only trust the proxies actually in front of the API, otherwise any caller can spoof
 * X-Forwarded-For and dodge the per-IP rate limits. Default false (the API is reached directly).
 *   false            → use the socket address
 *   1, 2, ...        → number of proxy hops in front of the API
 *   loopback, 10.0.0.0/8, 172.16.0.0/12, ... → only these proxy addresses (comma separated)
 */
function parseTrustProxy(rawValue) {
  const raw = (rawValue || '').trim();
  if (!raw || raw.toLowerCase() === 'false') return false;
  if (raw.toLowerCase() === 'true') {
    throw new Error('TRUST_PROXY=true trusts every client-supplied X-Forwarded-For header. Use a hop count or proxy addresses.');
  }
  if (/^\d+$/.test(raw)) return parseInt(raw, 10);
  return raw.split(',').map((part) => part.trim()).filter(Boolean);
}

const JWT_ACCESS_SECRET = (process.env.JWT_ACCESS_SECRET || '').trim();
if (!JWT_ACCESS_SECRET) {
  throw new Error('Missing required environment variable: JWT_ACCESS_SECRET');
}

const JWT_REFRESH_SECRET = (process.env.JWT_REFRESH_SECRET || '').trim();
if (!JWT_REFRESH_SECRET) {
  throw new Error('Missing required environment variable: JWT_REFRESH_SECRET');
}

if (JWT_ACCESS_SECRET === JWT_REFRESH_SECRET) {
  throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different values.');
}
if (IS_PRODUCTION && (JWT_ACCESS_SECRET.length < 32 || JWT_REFRESH_SECRET.length < 32)) {
  throw new Error('JWT secrets must be at least 32 characters in production.');
}

// Production never falls back to the development "print the OTP to the console" mode
if (IS_PRODUCTION) {
  const missingSmtp = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'].filter((name) => !(process.env[name] || '').trim());
  if (missingSmtp.length > 0) {
    throw new Error(`Missing SMTP configuration in production: ${missingSmtp.join(', ')}`);
  }
}

// Razorpay: test keys (rzp_test_...) now, live keys (rzp_live_...) later. Going live needs only env changes.
const RAZORPAY_KEY_ID = (process.env.RAZORPAY_KEY_ID || '').trim();
const RAZORPAY_KEY_SECRET = (process.env.RAZORPAY_KEY_SECRET || '').trim();
if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
  throw new Error('Missing required environment variables: RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET');
}

function parsePositiveInt(name, rawValue, fallback) {
  const raw = (rawValue || '').trim();
  if (!raw) return fallback;
  const value = parseInt(raw, 10);
  if (isNaN(value) || value <= 0 || String(value) !== raw) {
    throw new Error(`Invalid ${name}: "${rawValue}". Must be a positive whole number.`);
  }
  return value;
}

const REFUND_DESTINATION = (process.env.REFUND_DESTINATION || 'wallet').trim();
if (!['wallet', 'source'].includes(REFUND_DESTINATION)) {
  throw new Error(`Invalid REFUND_DESTINATION: "${REFUND_DESTINATION}". Must be "wallet" or "source".`);
}

const WALLET_TOPUP_MIN = parsePositiveInt('WALLET_TOPUP_MIN', process.env.WALLET_TOPUP_MIN, 100);
const WALLET_TOPUP_MAX = parsePositiveInt('WALLET_TOPUP_MAX', process.env.WALLET_TOPUP_MAX, 10000);
if (WALLET_TOPUP_MIN >= WALLET_TOPUP_MAX) {
  throw new Error('WALLET_TOPUP_MIN must be lower than WALLET_TOPUP_MAX.');
}

// Admin › Test reset (deletes every non-admin account): testing only, never on a production server
const ALLOW_TEST_RESET = parseBoolean('ALLOW_TEST_RESET', process.env.ALLOW_TEST_RESET, false);
// Cash on Delivery at checkout (off: the option is hidden and the API refuses new COD orders; existing ones are unaffected)
const COD_ENABLED = parseBoolean('COD_ENABLED', process.env.COD_ENABLED, false);

// Encrypts members' bank account numbers (AES-256-GCM): 64 hex characters, `openssl rand -hex 32`. Optional: without it
// the payout-details endpoints answer 503. Never change it once details are saved (they could no longer be read).
const PAYOUT_DETAILS_KEY = (process.env.PAYOUT_DETAILS_KEY || '').trim();
if (PAYOUT_DETAILS_KEY && !/^[0-9a-fA-F]{64}$/.test(PAYOUT_DETAILS_KEY)) {
  throw new Error('Invalid PAYOUT_DETAILS_KEY: use 64 hex characters (openssl rand -hex 32).');
}
if (IS_PRODUCTION && ALLOW_TEST_RESET) {
  throw new Error('ALLOW_TEST_RESET=true is refused with NODE_ENV=production: the test reset deletes real customers.');
}

const env = {
  NODE_ENV,
  ALLOW_TEST_RESET,
  IS_PRODUCTION,
  PORT: parseInt((process.env.PORT || '3000').trim(), 10),
  TRUST_PROXY: parseTrustProxy(process.env.TRUST_PROXY),
  // Requests per IP per 15 minutes across the whole API
  GLOBAL_RATE_LIMIT: parsePositiveInt('GLOBAL_RATE_LIMIT', process.env.GLOBAL_RATE_LIMIT, 600),

  // PostgreSQL
  DATABASE_URL,
  DB_POOL_MAX: parsePositiveInt('DB_POOL_MAX', process.env.DB_POOL_MAX, 10),
  DB_SSL: parseBoolean('DB_SSL', process.env.DB_SSL, false),
  DB_SSL_REJECT_UNAUTHORIZED: parseBoolean('DB_SSL_REJECT_UNAUTHORIZED', process.env.DB_SSL_REJECT_UNAUTHORIZED, true),
  // Apply pending migrations/*.sql when the server starts
  DB_MIGRATE_ON_START: parseBoolean('DB_MIGRATE_ON_START', process.env.DB_MIGRATE_ON_START, true),

  FRONTEND_URL: (process.env.FRONTEND_URL || 'http://localhost:5173').trim(),
  REDIS_URL: parseRedisUrl(process.env.REDIS_URL),
  REDIS_HOST: parseRedisHost(process.env.REDIS_HOST),
  REDIS_PORT: parseRedisPort(process.env.REDIS_PORT),
  REDIS_PASSWORD: (process.env.REDIS_PASSWORD || '').trim(),
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN: (process.env.JWT_ACCESS_EXPIRES_IN || '15m').trim(),
  JWT_REFRESH_EXPIRES_IN: (process.env.JWT_REFRESH_EXPIRES_IN || process.env.JWT_REFRESH_EXPIRATION || '7d').trim(),
  REFRESH_TOKEN_MAX_AGE: parseInt((process.env.REFRESH_TOKEN_MAX_AGE || '604800000').trim(), 10),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
  CLOUDINARY_API_KEY: (process.env.CLOUDINARY_API_KEY || '').trim(),
  CLOUDINARY_API_SECRET: (process.env.CLOUDINARY_API_SECRET || '').trim(),

  SMTP_HOST: (process.env.SMTP_HOST || '').trim(),
  SMTP_PORT: parseInt((process.env.SMTP_PORT || '587').trim(), 10),
  SMTP_USER: (process.env.SMTP_USER || '').trim(),
  SMTP_PASS: (process.env.SMTP_PASS || '').trim(),
  SMTP_FROM: (process.env.SMTP_FROM || '').trim(),

  // Google OAuth (optional: without both, POST /api/user/auth/google returns 503)
  GOOGLE_CLIENT_ID: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  GOOGLE_CLIENT_SECRET: (process.env.GOOGLE_CLIENT_SECRET || '').trim(),

  // Inbox for Contact page messages (falls back to SMTP_USER)
  CONTACT_EMAIL_TO: (process.env.CONTACT_EMAIL_TO || '').trim(),

  // Razorpay (never log the keys; only RAZORPAY_MODE)
  RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET,
  RAZORPAY_WEBHOOK_SECRET: (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim(),
  RAZORPAY_MODE: RAZORPAY_KEY_ID.startsWith('rzp_live_') ? 'live' : 'test',
  // Minutes an online-payment order keeps its stock reserved while waiting for payment
  PAYMENT_EXPIRY_MINUTES: parsePositiveInt('PAYMENT_EXPIRY_MINUTES', process.env.PAYMENT_EXPIRY_MINUTES, 15),
  // Where refunds of the ONLINE-paid part go: 'wallet' (instant) or 'source' (Razorpay refund to the original method)
  REFUND_DESTINATION,
  // Wallet top-up limits, in rupees
  WALLET_TOPUP_MIN,
  WALLET_TOPUP_MAX,
  COD_ENABLED,
  PAYOUT_DETAILS_KEY,
};

module.exports = env;
