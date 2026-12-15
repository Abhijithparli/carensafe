const networkRepository = require('../../repositories/network/network.repository');
const userRepository = require('../../repositories/user/user.repository');
const passwordUtil = require('../../utils/password');
const { withTransaction } = require('../../utils/transaction');
const { isUniqueViolation } = require('../../db');
const referralService = require('./referral.service');
const bonusRepository = require('../../repositories/network/bonus.repository');
const settingsRepository = require('../../repositories/system/settings.repository');

// How much of a downline the tree endpoints return at once
const MY_NETWORK_MAX_DEPTH = 10;
const MY_NETWORK_MAX_MEMBERS = 2000;
// Most members one CSV / PDF export returns
const EXPORT_LIMIT = 5000;

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Default role colour by rank (same order as migrations/004_role_colors.sql)
const RANK_COLORS = ['indigo', 'violet', 'sky', 'emerald', 'amber', 'rose', 'pink', 'slate'];
const colorForRank = (rank) => RANK_COLORS[Math.min(Math.max(Number(rank) || 1, 1), RANK_COLORS.length) - 1];

const fullName = (person) => [person.firstName, person.lastName].filter(Boolean).join(' ') || 'This member';

// Tree edits: READ COMMITTED + the tree lock, so every edit sees the numbering the previous one committed
const inTreeTransaction = (work) =>
    withTransaction(
        async (session) => {
            await networkRepository.lockTree(session);
            return work(session);
        },
        { isolation: 'READ COMMITTED' }
    );

const assertRole = async (roleId, session) => {
    const role = await networkRepository.findRoleById(roleId, session);
    if (!role) throw httpError('Role not found.', 404);
    return role;
};

const assertTags = async (tagIds, session) => {
    const unique = [...new Set(tagIds.map(String))];
    if ((await networkRepository.countTags(unique, session)) !== unique.length) throw httpError('One or more tags were not found.', 404);
    return unique;
};

// Ranked roles: rank 1 is the top. A sponsor must be ranked strictly above the member placed under it.
const assertCanSponsor = (parent, memberRank) => {
    if (parent.role_rank >= memberRank) {
        throw httpError('A member can only be placed under someone with a higher-ranked role.', 400);
    }
};

/**
 * The MLM network: admin-defined ranked roles and tags, member accounts placed in a tree (nested set, see
 * network.repository.js), and each member's read-only view of their own downline. Network accounts can shop but pay
 * online only (no wallet payments or top-ups; see orderService.createCheckoutOrder and purchasingAccountOnly).
 */
class NetworkService {
    // ── Roles ─────────────────────────────────────────────────────────────────────────────────────────────

    listRoles() {
        return networkRepository.listRoles();
    }

    // color: one of the palette; without one, a colour is picked from the rank
    async createRole({ name, rank, description, color }) {
        try {
            return await networkRepository.createRole({ name: name.trim(), rank, description: description?.trim(), color: color || colorForRank(rank) });
        } catch (error) {
            if (isUniqueViolation(error, 'network_roles_name_key')) throw httpError('A role with this name already exists.', 409);
            throw error;
        }
    }

    // A new rank must keep every existing placement valid (sponsors above, direct downline below).
    // isReferralRole true makes this the role referred customers get (only one role can be).
    updateRole(roleId, { name, rank, description, color, isReferralRole }) {
        return inTreeTransaction(async (session) => {
            const role = await assertRole(roleId, session);
            if (rank !== undefined && rank !== role.rank) {
                const conflicts = await networkRepository.findRankConflicts(roleId, rank, session);
                if (conflicts.length > 0) {
                    throw httpError(
                        `Rank ${rank} would break the network for ${conflicts.map(fullName).join(', ')}: a sponsor must rank above its members.`,
                        409
                    );
                }
            }
            try {
                if (isReferralRole !== undefined) await networkRepository.setReferralRole(roleId, isReferralRole, session);
                return await networkRepository.updateRole(
                    roleId,
                    { name: name?.trim(), rank, color, description: description === undefined ? undefined : description.trim() },
                    session
                );
            } catch (error) {
                if (isUniqueViolation(error, 'network_roles_name_key')) throw httpError('A role with this name already exists.', 409);
                throw error;
            }
        });
    }

    async deleteRole(roleId) {
        const count = await networkRepository.countMembersWithRole(roleId);
        if (count > 0) throw httpError(`This role is assigned to ${count} member${count === 1 ? '' : 's'}. Reassign them first.`, 409);
        if ((await networkRepository.deleteRole(roleId)) === 0) throw httpError('Role not found.', 404);
    }

    // ── Tags ──────────────────────────────────────────────────────────────────────────────────────────────

    listTags() {
        return networkRepository.listTags();
    }

    async createTag({ name, color }) {
        try {
            return await networkRepository.createTag({ name: name.trim(), color });
        } catch (error) {
            if (isUniqueViolation(error, 'network_tags_name_key')) throw httpError('A tag with this name already exists.', 409);
            throw error;
        }
    }

    async updateTag(tagId, { name, color }) {
        try {
            const tag = await networkRepository.updateTag(tagId, { name: name?.trim(), color });
            if (!tag) throw httpError('Tag not found.', 404);
            return tag;
        } catch (error) {
            if (isUniqueViolation(error, 'network_tags_name_key')) throw httpError('A tag with this name already exists.', 409);
            throw error;
        }
    }

    async deleteTag(tagId) {
        if ((await networkRepository.deleteTag(tagId)) === 0) throw httpError('Tag not found.', 404);
    }

    // ── Members (admin) ───────────────────────────────────────────────────────────────────────────────────

    overview() {
        return networkRepository.overview();
    }

    // Filtered member list (see networkRepository.searchMembers); downlineOf must be a member
    async searchMembers(filters, page, limit) {
        await this.#assertDownlineAnchor(filters);
        return networkRepository.searchMembers(filters, page, limit);
    }

    // Every member matching the filters, for CSV / PDF export (capped; `truncated` says the cap was hit)
    async exportMembers(filters) {
        await this.#assertDownlineAnchor(filters);
        const { rows, total } = await networkRepository.exportMembers(filters, EXPORT_LIMIT);
        return { members: rows, total, truncated: total > rows.length, limit: EXPORT_LIMIT };
    }

    async #assertDownlineAnchor(filters) {
        if (filters.downlineOf && !(await networkRepository.findPosition(filters.downlineOf))) {
            throw httpError('That member is not in the network.', 404);
        }
    }

    // Direct children of a member, or the top-level members (lazy tree in the admin panel)
    async getChildren(parentId) {
        if (parentId && !(await networkRepository.findPosition(parentId))) throw httpError('Member not found.', 404);
        return networkRepository.findChildren(parentId || null);
    }

    // The member, its upline (top-level → sponsor), downline stats and referrals
    async getMember(userId) {
        const member = await networkRepository.findMember(userId);
        if (!member) throw httpError('Member not found.', 404);
        const [upline, stats, referral, account, bonus] = await Promise.all([
            networkRepository.findAncestors(userId),
            networkRepository.downlineStats(userId),
            referralService.getReferralInfo(userId),
            userRepository.findById(userId),
            bonusRepository.totalsForUser(userId)
        ]);
        const referredBy = account?.referredBy ? await userRepository.findById(account.referredBy) : null;
        return {
            ...member,
            upline,
            stats,
            referral,
            bonus,
            referredBy: referredBy ? { userId: referredBy._id, firstName: referredBy.firstName, lastName: referredBy.lastName } : null
        };
    }

    /**
     * Creates a network account (can log in and shop, paying online only) and places it in the tree, in ONE transaction: under
     * `parentId` (its sponsor, ranked above the role) or at the top level, with tags.
     */
    async createMember({ firstName, lastName, email, phone, password, roleId, parentId, tagIds = [] }, adminId) {
        const passwordHash = await passwordUtil.hash(password);
        const userId = await inTreeTransaction(async (session) => {
            const role = await assertRole(roleId, session);
            const tags = await assertTags(tagIds, session);
            if (parentId) {
                const parent = await networkRepository.findPosition(parentId, session);
                if (!parent) throw httpError('Sponsor not found in the network.', 404);
                assertCanSponsor(parent, role.rank);
            }

            let user;
            try {
                user = await userRepository.create(
                    {
                        firstName: firstName.trim(),
                        lastName: lastName?.trim() || undefined,
                        email,
                        phone: phone?.trim() || undefined,
                        password: passwordHash,
                        authProvider: 'local',
                        isAdmin: false,
                        accountType: 'network'
                    },
                    session
                );
            } catch (error) {
                if (isUniqueViolation(error, 'users_email_key')) throw httpError('An account with this email already exists.', 409);
                throw error;
            }

            await networkRepository.insertMember({ userId: user._id, roleId, parentId: parentId || null, createdBy: adminId }, session);
            await networkRepository.setTags(user._id, tags, session);
            return user._id;
        });
        return this.getMember(userId);
    }

    // ── Customers outside the network (sponsor assignment) ────────────────────────────────────────────────

    /**
     * Places an existing customer account (not a network account, not yet in the tree) under `sponsorId` with the
     * referral role, like a referred signup but without recording a referral (users.referred_by stays empty).
     * Bonuses start from the customer's next confirmed order. Admin "Assign sponsor" (User Management).
     */
    async placeCustomer(userId, sponsorId, adminId) {
        await inTreeTransaction(async (session) => {
            const customer = await userRepository.findStatusById(userId, session);
            if (!customer || customer.isAdmin) throw httpError('Customer not found.', 404);
            if (customer.accountType === 'network') throw httpError('Network accounts are placed from the Network page.', 400);
            if (await networkRepository.findPosition(userId, session)) throw httpError('This customer already has a sponsor. Change it from the Network page.', 409);
            const referralRole = await this.assertDefaultSponsorUsable(sponsorId, session);
            if (String(sponsorId) === String(userId)) throw httpError("A customer can't sponsor themselves.", 400);
            await networkRepository.insertMember({ userId, roleId: referralRole._id, parentId: sponsorId, createdBy: adminId || null }, session);
        });
        return this.getMember(userId);
    }

    /**
     * The referral role, if `sponsorId` can take customers right now (in the network, not blocked, ranked above the
     * referral role, the same rule as referring); otherwise an HTTP error explaining why.
     */
    async assertDefaultSponsorUsable(sponsorId, session) {
        const [sponsor, position] = await Promise.all([
            userRepository.findStatusById(sponsorId, session),
            networkRepository.findPosition(sponsorId, session)
        ]);
        if (!sponsor || !position) throw httpError('Sponsor not found in the network.', 404);
        if (sponsor.isBlocked) throw httpError("A blocked member can't take customers.", 400);
        const { canRefer, reason, referralRole } = await referralService.eligibility(position, session);
        if (!canRefer) {
            throw httpError(
                reason === 'no_referral_role'
                    ? 'Set a referral role first (Roles & Tags): assigned customers get that role.'
                    : `The sponsor must rank above the referral role${referralRole ? ` (${referralRole.name})` : ''}.`,
                400
            );
        }
        return referralRole;
    }

    /**
     * After a signup without a working referral: places the new customer under the default sponsor (Admin › Settings).
     * Best effort, never fails the signup: does nothing when no default sponsor is set or it can't take customers now.
     */
    async placeUnderDefaultSponsor(newUserId) {
        try {
            return await inTreeTransaction(async (session) => {
                const sponsorId = await settingsRepository.getDefaultSponsorId(session);
                if (!sponsorId || String(sponsorId) === String(newUserId)) return false;
                if (await networkRepository.findPosition(newUserId, session)) return false;
                const customer = await userRepository.findStatusById(newUserId, session);
                if (!customer || customer.isAdmin || customer.accountType === 'network') return false;
                let referralRole;
                try {
                    referralRole = await this.assertDefaultSponsorUsable(sponsorId, session);
                } catch (error) {
                    console.warn('[Network] default sponsor can\'t take customers right now:', error.message);
                    return false;
                }
                await networkRepository.insertMember({ userId: newUserId, roleId: referralRole._id, parentId: sponsorId, createdBy: null }, session);
                return true;
            });
        } catch (error) {
            console.error('[Network] placing a new customer under the default sponsor failed for user', String(newUserId), error.message);
            return false;
        }
    }

    // A new role must still rank below the sponsor and above every direct member
    async changeRole(userId, roleId) {
        await inTreeTransaction(async (session) => {
            const node = await networkRepository.findPosition(userId, session);
            if (!node) throw httpError('Member not found.', 404);
            const role = await assertRole(roleId, session);
            if (node.parent_user_id) assertCanSponsor(await networkRepository.findPosition(node.parent_user_id, session), role.rank);
            const bestChildRank = await networkRepository.findBestChildRank(userId, session);
            if (bestChildRank !== null && bestChildRank <= role.rank) {
                throw httpError('This role must rank above every member directly under them. Move or re-rank those members first.', 400);
            }
            await networkRepository.setRole(userId, roleId, session);
        });
        return this.getMember(userId);
    }

    async setTags(userId, tagIds) {
        await inTreeTransaction(async (session) => {
            if (!(await networkRepository.findPosition(userId, session))) throw httpError('Member not found.', 404);
            await networkRepository.setTags(userId, await assertTags(tagIds, session), session);
        });
        return this.getMember(userId);
    }

    // Moves the member with its whole downline under a new sponsor (or to the top level)
    async moveMember(userId, parentId) {
        await inTreeTransaction(async (session) => {
            const node = await networkRepository.findPosition(userId, session);
            if (!node) throw httpError('Member not found.', 404);
            const newParentId = parentId || null;
            if ((node.parent_user_id || null) === newParentId) return;

            if (newParentId) {
                const parent = await networkRepository.findPosition(newParentId, session);
                if (!parent) throw httpError('Sponsor not found in the network.', 404);
                // The new sponsor can't be the member itself or anyone in its downline (that would make a cycle)
                if (parent.lft >= node.lft && parent.lft <= node.rgt) {
                    throw httpError("A member can't be moved under themselves or under their own downline.", 400);
                }
                assertCanSponsor(parent, node.role_rank);
            }
            await networkRepository.moveSubtree(userId, newParentId, session);
        });
        return this.getMember(userId);
    }

    /**
     * Takes a member out of the network; their direct members move up to their sponsor (or to the top level). The
     * account itself stays (still a network account: it can log in but has no network until placed again).
     */
    async removeMember(userId) {
        await inTreeTransaction(async (session) => {
            if (!(await networkRepository.findPosition(userId, session))) throw httpError('Member not found.', 404);
            await networkRepository.removeMember(userId, session);
        });
    }

    // ── My Network (the member's own view) ──────────────────────────────────────────────────────────────

    /**
     * { me, sponsor, stats, downline: [members in tree order with parentId / depth], truncated }. Contact details of
     * other members are never included.
     */
    async getMyNetwork(userId) {
        const position = await networkRepository.findPosition(userId);
        if (!position) throw httpError("You're not part of the network yet.", 404);

        const [me, sponsor, stats, downline] = await Promise.all([
            networkRepository.findMember(userId),
            position.parent_user_id ? networkRepository.findMember(position.parent_user_id) : null,
            networkRepository.downlineStats(userId),
            networkRepository.findDownlineRows(userId, { maxDepth: MY_NETWORK_MAX_DEPTH, limit: MY_NETWORK_MAX_MEMBERS })
        ]);
        const publicView = ({ email, phone, isBlocked, accountType, ...rest }) => rest;
        const referral = await referralService.getReferralInfo(userId);
        return {
            me: publicView(me),
            referral,
            sponsor: sponsor ? { firstName: sponsor.firstName, lastName: sponsor.lastName, avatarUrl: sponsor.avatarUrl, role: sponsor.role } : null,
            stats,
            downline: downline.rows.map((row) => networkRepository.toPublicMember(row)),
            truncated: downline.truncated
        };
    }
}

module.exports = new NetworkService();
