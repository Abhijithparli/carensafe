const crypto = require('node:crypto');
const userRepository = require('../../repositories/user/user.repository');
const networkRepository = require('../../repositories/network/network.repository');
const settingsRepository = require('../../repositories/system/settings.repository');
const orderRepository = require('../../repositories/user/order.repository');
const { withTransaction } = require('../../utils/transaction');
const { isUniqueViolation } = require('../../db');

// 32 characters without look-alikes (no I, O, 0, 1): 8 of them = 2^40 codes, enough that guessing one is impractical
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 8;
// Any code, generated or chosen by the member: 4–20 letters and digits, stored upper-case (codes are case-insensitive)
const CODE_PATTERN = /^[A-Z0-9]{4,20}$/;
const CODE_ATTEMPTS = 5;

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const newCode = () => Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)]).join('');

// " 7kq2-m9xa " → "7KQ2M9XA", " priya-2026 " → "PRIYA2026"; null when it can't be a code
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
     * A member chooses their own code (e.g. PRIYA2026). Only members who can refer. Links with the old code stop
     * working. 400 for an invalid code, 409 when another account has it. Returns getReferralInfo.
     */
    async setCustomCode(userId, value) {
        const code = normalizeCode(value);
        if (!code) throw httpError('Use 4 to 20 letters and numbers.', 400);
        const { canRefer } = await this.eligibility(await networkRepository.findPosition(userId));
        if (!canRefer) throw httpError("Your account can't refer customers.", 403);
        try {
            await userRepository.setReferralCode(userId, code);
        } catch (error) {
            if (isUniqueViolation(error, 'users_referral_code_key')) throw httpError('That code is taken. Try another one.', 409);
            throw error;
        }
        return this.getReferralInfo(userId);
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
     * Whether a signed-in customer can still add a referral code (checkout): { canApply, referrerFirstName }.
     * Only before their first order (see orderRepository.hasPlacedOrder), and only customers who were never referred
     * and whose sponsor (if any) is the default sponsor; network accounts and customers an admin placed under someone
     * else can't. `reason: 'has_orders'` when it's too late.
     */
    async getMyReferralStatus(userId, session) {
        const user = await userRepository.findReferralState(userId, session);
        if (!user || user.isAdmin) throw httpError('Account not found.', 404);
        if (user.referredBy) return { canApply: false, referred: true, referrerFirstName: user.referrerFirstName };
        if (user.accountType === 'network') return { canApply: false, referred: false, referrerFirstName: null };
        if (await orderRepository.hasPlacedOrder(userId, session)) return { canApply: false, referred: false, reason: 'has_orders', referrerFirstName: null };
        const position = await networkRepository.findPosition(userId, session);
        if (position) {
            const defaultSponsorId = await settingsRepository.getDefaultSponsorId(session);
            const underDefault = defaultSponsorId && String(position.parent_user_id) === String(defaultSponsorId);
            if (!underDefault) return { canApply: false, referred: false, referrerFirstName: null };
        }
        return { canApply: true, referred: false, referrerFirstName: null };
    }

    /**
     * A signed-in customer adds a referral code after signing up (checkout): records the referral and places them under
     * the referrer with the referral role, moving them from the default sponsor if they were placed there. Only once.
     * Bonuses follow the new sponsor from the next confirmed order. Returns { referrerFirstName }.
     */
    async applyToExistingAccount(userId, code) {
        return withTransaction(
            async (session) => {
                await networkRepository.lockTree(session);
                const status = await this.getMyReferralStatus(userId, session);
                if (status.referred) throw httpError("You've already added a referral code.", 409);
                if (status.reason === 'has_orders') throw httpError('Referral codes can only be added before your first order.', 400);
                if (!status.canApply) throw httpError("A referral code can't be added to this account.", 400);

                const referrer = await this.findActiveReferrer(code, session);
                if (!referrer) throw httpError("That referral code isn't valid.", 400);
                if (String(referrer._id) === String(userId)) throw httpError("You can't use your own referral code.", 400);

                const position = await networkRepository.findPosition(userId, session);
                if (position && (await networkRepository.findBestChildRank(userId, session)) !== null) {
                    throw httpError("A referral code can't be added to this account.", 400);
                }
                if (!(await userRepository.setReferredBy(userId, referrer._id, session))) {
                    throw httpError("You've already added a referral code.", 409);
                }

                if (!position) {
                    const referralRole = await networkRepository.findReferralRole(session);
                    await networkRepository.insertMember({ userId, roleId: referralRole._id, parentId: referrer._id, createdBy: null }, session);
                } else if (String(position.parent_user_id) !== String(referrer._id)) {
                    // findActiveReferrer checked the referrer ranks above the referral role; the member may have another role
                    const referrerPosition = await networkRepository.findPosition(referrer._id, session);
                    if (referrerPosition.role_rank >= position.role_rank) throw httpError("That referral code can't be used for this account.", 400);
                    await networkRepository.moveSubtree(userId, referrer._id, session);
                }
                return { referrerFirstName: referrer.firstName };
            },
            { isolation: 'READ COMMITTED' }
        );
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
