const crypto = require('node:crypto');
const userRepository = require('../../repositories/user/user.repository');
const networkRepository = require('../../repositories/network/network.repository');
const { withTransaction } = require('../../utils/transaction');
const { isUniqueViolation } = require('../../db');

// 32 characters without look-alikes (no I, O, 0, 1): 8 of them = 2^40 codes, enough that guessing one is impractical
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 8;
const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/;
const CODE_ATTEMPTS = 5;

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const newCode = () => Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)]).join('');

// " 7kq2-m9xa " → "7KQ2M9XA"; null when it can't be a code
const normalizeCode = (value) => {
    const code = String(value || '').toUpperCase().replace(/[\s-]/g, '');
    return CODE_PATTERN.test(code) ? code : null;
};

/**
 * Referrals (affiliate links). A network member can refer when a referral role is set and it ranks below the
 * member's own role (referred customers are placed directly under their referrer, and a sponsor must rank above).
 * A customer who signs up with the member's code is recorded as referred by them (users.referred_by) and placed
 * under them in the network with the referral role. Referred customers stay customer accounts (they can shop).
 */
class ReferralService {
    normalizeCode(value) {
        return normalizeCode(value);
    }

    // { canRefer, reason } for a member position (from networkRepository.findPosition)
    async eligibility(position, session) {
        if (!position) return { canRefer: false, reason: 'not_in_network' };
        const referralRole = await networkRepository.findReferralRole(session);
        if (!referralRole) return { canRefer: false, reason: 'no_referral_role' };
        if (position.role_rank >= referralRole.rank) return { canRefer: false, reason: 'rank_too_low', referralRole };
        return { canRefer: true, referralRole };
    }

    // The member's code, created on first use
    async ensureCode(userId) {
        for (let attempt = 1; attempt <= CODE_ATTEMPTS; attempt++) {
            try {
                return await userRepository.setReferralCodeIfMissing(userId, newCode());
            } catch (error) {
                if (!isUniqueViolation(error, 'users_referral_code_key') || attempt === CODE_ATTEMPTS) throw error;
            }
        }
        return null;
    }

    /**
     * { canRefer, reason, code, referredCount } for a member's My Network page / the admin panel. Only members who
     * can refer get a code.
     */
    async getReferralInfo(userId) {
        const position = await networkRepository.findPosition(userId);
        const { canRefer, reason, referralRole } = await this.eligibility(position);
        const [code, referredCount] = await Promise.all([
            canRefer ? this.ensureCode(userId) : (await userRepository.findById(userId))?.referralCode || null,
            userRepository.countReferrals(userId)
        ]);
        return { canRefer, reason: reason || null, code: canRefer ? code : null, referralRole: referralRole?.name || null, referredCount };
    }

    // The referrer behind a code who can refer right now, or null
    async findActiveReferrer(code, session) {
        const normalized = normalizeCode(code);
        if (!normalized) return null;
        const referrer = await userRepository.findByReferralCode(normalized, session);
        if (!referrer || referrer.isBlocked) return null;
        const { canRefer } = await this.eligibility(await networkRepository.findPosition(referrer._id, session), session);
        return canRefer ? referrer : null;
    }

    // Public lookup for the /r/:code page and the signup form: only the referrer's first name is revealed
    async lookup(code) {
        const referrer = await this.findActiveReferrer(code);
        if (!referrer) throw httpError("This referral link isn't valid anymore.", 404);
        return { code: normalizeCode(code), referrerFirstName: referrer.firstName };
    }

    // Signup with a code: an invalid / inactive code is refused before the account exists (400)
    async assertUsableCode(code) {
        if (!code) return null;
        if (!(await this.findActiveReferrer(code))) throw httpError("That referral code isn't valid.", 400);
        return normalizeCode(code);
    }

    /**
     * After a NEW account is created with a code: records the referral and places the account under the referrer
     * with the referral role, in one tree transaction (same lock as every other tree edit). Best effort: never
     * fails the signup, returns { referred, placed, referrerId }.
     */
    async applyReferral(newUserId, code) {
        if (!normalizeCode(code)) return { referred: false, placed: false };
        try {
            return await withTransaction(
                async (session) => {
                    await networkRepository.lockTree(session);
                    const referrer = await this.findActiveReferrer(code, session);
                    if (!referrer || String(referrer._id) === String(newUserId)) return { referred: false, placed: false };

                    const referred = await userRepository.setReferredBy(newUserId, referrer._id, session);
                    if (!referred) return { referred: false, placed: false };

                    // Rank and membership were checked by findActiveReferrer; the new account isn't in the network yet
                    if (await networkRepository.findPosition(newUserId, session)) return { referred: true, placed: false, referrerId: referrer._id };
                    const referralRole = await networkRepository.findReferralRole(session);
                    await networkRepository.insertMember(
                        { userId: newUserId, roleId: referralRole._id, parentId: referrer._id, createdBy: null },
                        session
                    );
                    return { referred: true, placed: true, referrerId: referrer._id };
                },
                { isolation: 'READ COMMITTED' }
            );
        } catch (error) {
            console.error('[Referrals] applying a referral failed for user', String(newUserId), error.message);
            return { referred: false, placed: false };
        }
    }
}

module.exports = new ReferralService();
