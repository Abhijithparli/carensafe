const crypto = require('node:crypto');
const env = require('../config/envValidation');

// AES-256-GCM for sensitive fields kept in the database (bank account numbers). Stored as
// "v1:<iv>:<auth tag>:<ciphertext>" (base64), so another key / scheme can be added later as "v2".
const VERSION = 'v1';

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const key = () => {
    if (!env.PAYOUT_DETAILS_KEY) {
        throw httpError("Bank details aren't set up on the server yet (PAYOUT_DETAILS_KEY).", 503);
    }
    return Buffer.from(env.PAYOUT_DETAILS_KEY, 'hex');
};

const isConfigured = () => Boolean(env.PAYOUT_DETAILS_KEY);

const encrypt = (plain) => {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
    const encrypted = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
    return [VERSION, iv.toString('base64'), cipher.getAuthTag().toString('base64'), encrypted.toString('base64')].join(':');
};

const decrypt = (stored) => {
    const [version, iv, tag, data] = String(stored).split(':');
    if (version !== VERSION || !iv || !tag || !data) throw new Error('Unreadable encrypted value.');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
    decipher.setAuthTag(Buffer.from(tag, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8');
};

module.exports = { encrypt, decrypt, isConfigured };
