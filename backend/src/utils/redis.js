const { redisClient } = require('../infrastructure/cache/redisClient');

// Wrong attempts of an OTP record are counted in a sibling key that expires with the record
const attemptsKey = (key) => `${key}:attempts`;

/**
 * Checks a code against the OTP record at KEYS[1], atomically (one Lua script, so concurrent guesses can neither
 * exceed the attempt limit nor consume the same code twice):
 *   right code       → record deleted (single use)             → { 'ok', record }
 *   wrong code       → attempts + 1                             → { 'wrong', attemptsLeft }
 *   last wrong code  → record deleted                           → { 'locked' }
 *   no record        →                                          → { 'missing' }
 * ARGV: code, max attempts
 */
const CHECK_OTP_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return {'missing'} end
local ok, record = pcall(cjson.decode, raw)
if not ok or type(record) ~= 'table' then
  redis.call('DEL', KEYS[1], KEYS[2])
  return {'missing'}
end
if record.otp ~= nil and tostring(record.otp) == ARGV[1] then
  redis.call('DEL', KEYS[1], KEYS[2])
  return {'ok', raw}
end
local attempts = redis.call('INCR', KEYS[2])
local ttl = redis.call('PTTL', KEYS[1])
if ttl > 0 then redis.call('PEXPIRE', KEYS[2], ttl) end
local max = tonumber(ARGV[2])
if attempts >= max or ttl <= 0 then
  redis.call('DEL', KEYS[1], KEYS[2])
  return {'locked'}
end
return {'wrong', tostring(max - attempts)}
`;

redisClient.defineCommand('checkOtp', { numberOfKeys: 2, lua: CHECK_OTP_SCRIPT });

class RedisUtil {
    async setEx(key, expirationInSeconds, value) {
        const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        await redisClient.set(key, stringValue, 'EX', expirationInSeconds);
    }

    async get(key) {
        const data = await redisClient.get(key);
        if (!data) return null;
        try {
            return JSON.parse(data);
        } catch (e) {
            return data;
        }
    }

    async delete(key) {
        await redisClient.del(key);
    }

    // GETDEL: reads and removes a value in one step (single-use tokens)
    async getAndDelete(key) {
        const data = await redisClient.getdel(key);
        if (!data) return null;
        try {
            return JSON.parse(data);
        } catch (e) {
            return data;
        }
    }

    // SET NX with an expiry: true for the one caller that got the key (locks, "once per N seconds" guards)
    async acquireLock(key, ttlMs) {
        const result = await redisClient.set(key, String(process.pid), 'PX', ttlMs, 'NX');
        return result === 'OK';
    }

    // Stores a fresh OTP record ({ otp, ... }) with a clean attempt count, in one step
    async setOtpRecord(key, expirationInSeconds, record) {
        await redisClient
            .multi()
            .set(key, JSON.stringify(record), 'EX', expirationInSeconds)
            .del(attemptsKey(key))
            .exec();
    }

    async deleteOtpRecord(key) {
        await redisClient.del(key, attemptsKey(key));
    }

    /**
     * Atomic check of `otp` against the record at `key` (see CHECK_OTP_SCRIPT). Returns
     * { status: 'ok', record } | { status: 'wrong', attemptsLeft } | { status: 'locked' } | { status: 'missing' }
     */
    async checkOtp(key, otp, maxAttempts) {
        const [status, payload] = await redisClient.checkOtp(key, attemptsKey(key), String(otp), String(maxAttempts));
        if (status === 'ok') return { status, record: JSON.parse(payload) };
        if (status === 'wrong') return { status, attemptsLeft: parseInt(payload, 10) };
        return { status };
    }
}

module.exports = new RedisUtil();
