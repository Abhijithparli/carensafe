const networkRepository = require('../../repositories/network/network.repository');
const bonusRepository = require('../../repositories/network/bonus.repository');
const memberDashboardRepository = require('../../repositories/network/memberDashboard.repository');
const referralService = require('./referral.service');
const { REPORT_TIMEZONE, BUCKET_FORMATS, DASHBOARD_PERIODS, bucketKeys, dashboardRange, previousRange, roundMoney, percentChange } = require('../../utils/report');

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const kpi = (value, before) => ({ value, change: percentChange(value, before) });

// One row per bucket, zeros where nothing happened
const fill = (keys, rows, toPoint) => {
    const byKey = new Map(rows.map((row) => [row._id, row]));
    return keys.map((key) => ({ key, ...toPoint(byKey.get(key) || {}) }));
};

class MemberDashboardService {
    /**
     * Profile › Dashboard for a network account: their own level bonus and their team for a period
     * ('7d' | '30d' | '90d' | '12m'), compared with the period before. Shares only what My Network already shows a
     * member (team names and roles, buyers' first names) — no contact details.
     */
    async getDashboard(user, period = '30d') {
        if (user.accountType !== 'network') throw httpError('The member dashboard is for network accounts.', 403);
        const position = await networkRepository.findPosition(user.userId);
        if (!position) throw httpError("You're not part of the network yet.", 404);
        return this.#build(user.userId, position, period, { withReferral: true });
    }

    /**
     * A member of the viewer's downline (any depth): the same dashboard, without their referral link, plus
     * `viewer: { level, path }` (level below the viewer; the members between them, top first). Anyone outside the
     * viewer's downline answers 404, so the endpoint can't be used to probe the rest of the network.
     */
    async getDownlineDashboard(viewer, memberId, period = '30d') {
        if (viewer.accountType !== 'network') throw httpError('The member dashboard is for network accounts.', 403);
        const [mine, theirs] = await Promise.all([networkRepository.findPosition(viewer.userId), networkRepository.findPosition(memberId)]);
        if (!mine) throw httpError("You're not part of the network yet.", 404);
        if (!theirs || !(theirs.lft > mine.lft && theirs.rgt < mine.rgt)) throw httpError('This member is not in your team.', 404);

        const [dashboard, ancestors] = await Promise.all([
            this.#build(memberId, theirs, period, { withReferral: false }),
            networkRepository.findAncestors(memberId)
        ]);
        const path = ancestors
            .filter((member) => member.depth > mine.depth)
            .map((member) => ({ userId: member.userId, firstName: member.firstName, lastName: member.lastName }));
        // Payout notes are the admin's free text to this member (may hold payment references) and name the admin: theirs only
        const payouts = dashboard.earnings.payouts.map(({ _id, amountPaise, bonusCount, createdAt }) => ({ _id, amountPaise, bonusCount, createdAt }));
        return { ...dashboard, earnings: { ...dashboard.earnings, payouts }, viewer: { level: theirs.depth - mine.depth, path } };
    }

    async #build(userId, position, period, { withReferral }) {
        const range = dashboardRange(period);
        const previous = previousRange(range);
        const format = BUCKET_FORMATS[range.unit];

        const [
            me,
            sponsor,
            team,
            referral,
            earnedNow,
            earnedBefore,
            lifetime,
            earningsTimeline,
            byProduct,
            byTeamLevel,
            recentBonuses,
            payouts,
            joinsNow,
            joinsBefore,
            joinTimeline,
            salesNow,
            salesBefore,
            recentJoins,
            directMembers
        ] = await Promise.all([
            networkRepository.findMember(userId),
            position.parent_user_id ? networkRepository.findMember(position.parent_user_id) : null,
            networkRepository.downlineStats(userId),
            withReferral ? referralService.getReferralInfo(userId) : null,
            memberDashboardRepository.earnedInWindow(userId, range),
            memberDashboardRepository.earnedInWindow(userId, previous),
            memberDashboardRepository.lifetime(userId),
            memberDashboardRepository.earningsTimeline(userId, range, format, REPORT_TIMEZONE),
            memberDashboardRepository.earningsByProduct(userId, range, 5),
            memberDashboardRepository.earningsByTeamLevel(userId, range),
            memberDashboardRepository.recentBonuses(userId, 6),
            bonusRepository.findPayoutsForUser(userId, 5),
            memberDashboardRepository.countTeamJoins(userId, range),
            memberDashboardRepository.countTeamJoins(userId, previous),
            memberDashboardRepository.teamJoinTimeline(userId, range, format, REPORT_TIMEZONE),
            memberDashboardRepository.teamSales(userId, range),
            memberDashboardRepository.teamSales(userId, previous),
            memberDashboardRepository.recentJoins(userId, 5),
            memberDashboardRepository.directMembers(userId, 5)
        ]);

        const keys = bucketKeys(range.start, range.end, range.unit);

        return {
            period,
            range: { from: range.start, to: new Date(range.end.getTime() - 1), unit: range.unit },
            previousRange: { from: previous.start, to: new Date(previous.end.getTime() - 1) },
            me: {
                userId: me.userId,
                firstName: me.firstName,
                lastName: me.lastName,
                avatarUrl: me.avatarUrl,
                role: me.role,
                joinedAt: me.joinedAt,
                level: me.depth
            },
            sponsor: sponsor ? { firstName: sponsor.firstName, lastName: sponsor.lastName, avatarUrl: sponsor.avatarUrl, role: sponsor.role } : null,
            referral,
            kpis: {
                earned: kpi(earnedNow.earnedPaise, earnedBefore.earnedPaise),
                bonuses: kpi(earnedNow.bonuses, earnedBefore.bonuses),
                newTeamMembers: kpi(joinsNow, joinsBefore),
                teamSales: kpi(roundMoney(salesNow.net), roundMoney(salesBefore.net))
            },
            earnings: {
                inPeriod: earnedNow,
                lifetime,
                timeline: fill(keys, earningsTimeline, (row) => ({ own: row.own || 0, compressed: row.compressed || 0 })),
                byProduct,
                byTeamLevel,
                recent: recentBonuses,
                payouts
            },
            team: {
                total: team.total,
                direct: team.direct,
                levels: team.levels,
                byLevel: team.byLevel,
                byRole: team.byRole,
                joinedInPeriod: joinsNow,
                timeline: fill(keys, joinTimeline, (row) => ({ joined: row.joined || 0 })),
                sales: { net: roundMoney(salesNow.net), orders: salesNow.orders, buyers: salesNow.buyers },
                recentJoins,
                directMembers
            }
        };
    }
}

module.exports = { memberDashboardService: new MemberDashboardService(), MEMBER_DASHBOARD_PERIODS: DASHBOARD_PERIODS };
