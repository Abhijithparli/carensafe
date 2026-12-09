const orderRepository = require('../../../repositories/user/order.repository');
const insightsRepository = require('../../../repositories/admin/insights.repository');
const { REPORT_TIMEZONE, DAY_MS, SALE_STATUSES, BUCKET_FORMATS, startOfIstDay, bucketKeys, periodRange, roundMoney, percentChange } = require('../../../utils/report');

const LOW_STOCK_THRESHOLD = 10;
const UNPLACED_STATUSES = ['pending_payment', 'payment_failed', 'payment_expired'];
const SALES = { statuses: SALE_STATUSES };

// Insights periods → window [start, end) + chart unit. The previous window is the same length right before it.
const INSIGHT_PERIODS = ['7d', '30d', '90d', '12m'];
const insightRange = (period, now = new Date()) => {
    const tomorrow = new Date(startOfIstDay(now).getTime() + DAY_MS);
    if (period === '7d') return periodRange('weekly', {}, now);
    if (period === '90d') return { start: new Date(tomorrow.getTime() - 90 * DAY_MS), end: tomorrow, unit: 'day' };
    if (period === '12m') return periodRange('yearly', {}, now);
    return periodRange('monthly', {}, now);
};
const previousOf = ({ start, end }) => ({ start: new Date(start.getTime() - (end - start)), end: start });

const ratio = (part, whole) => (whole ? roundMoney((part / whole) * 100) : null);
const kpi = (value, before) => ({ value, change: percentChange(value, before) });
// Rates change in percentage points, not percent of percent
const rateKpi = (value, before) => ({ value, change: value === null || before === null ? null : roundMoney(value - before), points: true });

// One row per bucket, zeros where nothing happened
const fill = (keys, rows, toPoint) => {
    const byKey = new Map(rows.map((row) => [row._id, row]));
    return keys.map((key) => ({ key, ...toPoint(byKey.get(key) || {}) }));
};

class AdminInsightsService {
    /**
     * Admin › Insights: the whole system at a glance for a period ('7d' | '30d' | '90d' | '12m'), compared with the
     * period before. Sections: headline KPIs, sales & orders, customers, network, level bonus, wallets, inventory,
     * and what needs attention now.
     */
    async getInsights(period = '30d') {
        const range = insightRange(period);
        const previous = previousOf(range);
        const format = BUCKET_FORMATS[range.unit];
        const placed = (window) => ({ excludeStatuses: UNPLACED_STATUSES, start: window.start, end: window.end });

        const [
            salesNow,
            salesBefore,
            salesTimeline,
            outcomesNow,
            outcomesBefore,
            orderTimeline,
            paymentsNow,
            buyerType,
            returns,
            topProducts,
            customers,
            signupsNow,
            signupsBefore,
            signupTimeline,
            buyersNow,
            buyersBefore,
            network,
            joinsNow,
            joinsBefore,
            joinTimeline,
            byRole,
            byLevel,
            topSponsors,
            bonusNow,
            bonusBefore,
            bonusOwed,
            bonusTimeline,
            topEarners,
            wallets,
            walletFlows,
            inventory,
            waitingToShip
        ] = await Promise.all([
            orderRepository.salesSummary(SALES, range),
            orderRepository.salesSummary(SALES, previous),
            orderRepository.salesTimeline(SALES, range, format, REPORT_TIMEZONE),
            insightsRepository.orderOutcomes(range),
            insightsRepository.orderOutcomes(previous),
            insightsRepository.placedVsCancelledTimeline(range, format, REPORT_TIMEZONE),
            orderRepository.countByPaymentMethod(placed(range)),
            insightsRepository.salesByBuyerType(range),
            insightsRepository.returns(range),
            orderRepository.topProducts(SALES, range, 5),
            insightsRepository.customerTotals(),
            insightsRepository.countSignups(range),
            insightsRepository.countSignups(previous),
            insightsRepository.signupTimeline(range, format, REPORT_TIMEZONE),
            insightsRepository.buyers(range),
            insightsRepository.buyers(previous),
            insightsRepository.networkTotals(),
            insightsRepository.countJoins(range),
            insightsRepository.countJoins(previous),
            insightsRepository.joinTimeline(range, format, REPORT_TIMEZONE),
            insightsRepository.membersByRole(),
            insightsRepository.membersByLevel(),
            insightsRepository.topSponsors(5),
            insightsRepository.bonusInWindow(range),
            insightsRepository.bonusInWindow(previous),
            insightsRepository.bonusOwed(),
            insightsRepository.bonusTimeline(range, format, REPORT_TIMEZONE),
            insightsRepository.topEarners(range, 5),
            insightsRepository.walletTotals(),
            insightsRepository.walletFlows(range),
            insightsRepository.inventory(LOW_STOCK_THRESHOLD),
            insightsRepository.waitingToShip()
        ]);

        const net = (totals) => roundMoney(totals.gross - totals.returnedAmount);
        const netNow = net(salesNow);
        const netBefore = net(salesBefore);
        const aov = (totals) => (totals.orders ? roundMoney(net(totals) / totals.orders) : 0);
        const returnRate = (totals) => ratio(totals.unitsReturned, totals.units + totals.unitsReturned);
        const cancelRate = (outcomes) => ratio(outcomes.cancelled, outcomes.placed);
        // Bonus cost as a share of net revenue (bonus is paise, revenue rupees)
        const bonusShare = (bonus, revenue) => ratio((bonus.toMembersPaise + bonus.unallocatedPaise) / 100, revenue);
        const keys = bucketKeys(range.start, range.end, range.unit);

        return {
            period,
            range: { from: range.start, to: new Date(range.end.getTime() - 1), unit: range.unit },
            previousRange: { from: previous.start, to: new Date(previous.end.getTime() - 1) },
            kpis: {
                netRevenue: kpi(netNow, netBefore),
                ordersPlaced: kpi(outcomesNow.placed, outcomesBefore.placed),
                deliveredOrders: kpi(salesNow.orders, salesBefore.orders),
                avgOrderValue: kpi(aov(salesNow), aov(salesBefore)),
                newCustomers: kpi(signupsNow.total, signupsBefore.total),
                buyers: kpi(buyersNow.buyers, buyersBefore.buyers),
                newMembers: kpi(joinsNow, joinsBefore),
                bonusGenerated: kpi(bonusNow.toMembersPaise + bonusNow.unallocatedPaise, bonusBefore.toMembersPaise + bonusBefore.unallocatedPaise),
                cancellationRate: rateKpi(cancelRate(outcomesNow), cancelRate(outcomesBefore)),
                returnRate: rateKpi(returnRate(salesNow), returnRate(salesBefore))
            },
            sales: {
                summary: {
                    gross: roundMoney(salesNow.gross),
                    discount: roundMoney(salesNow.discount),
                    shipping: roundMoney(salesNow.shipping),
                    returnedAmount: roundMoney(salesNow.returnedAmount),
                    net: netNow,
                    units: salesNow.units,
                    unitsReturned: salesNow.unitsReturned
                },
                timeline: fill(keys, salesTimeline, (row) => ({ net: roundMoney((row.gross || 0) - (row.returnedAmount || 0)), returned: roundMoney(row.returnedAmount) })),
                byBuyerType: { network: roundMoney(buyerType.network), direct: roundMoney(buyerType.direct) },
                topProducts: topProducts.map((row) => ({ productId: row._id, name: row.name, image: row.image, units: row.units, revenue: roundMoney(row.revenue) }))
            },
            orders: {
                outcomes: outcomesNow,
                timeline: fill(keys, orderTimeline, (row) => ({ kept: row.kept || 0, cancelled: row.cancelled || 0 })),
                byPaymentMethod: paymentsNow
                    .map((row) => ({ method: row._id, orders: row.orders, amount: roundMoney(row.amount) }))
                    .sort((a, b) => b.orders - a.orders),
                returns
            },
            customers: {
                total: customers.total,
                referred: customers.referred,
                blocked: customers.blocked,
                newInPeriod: signupsNow.total,
                referredInPeriod: signupsNow.referred,
                timeline: fill(keys, signupTimeline, (row) => ({ referred: row.referred || 0, direct: row.direct || 0 })),
                buyers: buyersNow.buyers,
                returningBuyers: buyersNow.returning,
                repeatRate: ratio(buyersNow.repeat_buyers, buyersNow.ever_bought),
                everBought: buyersNow.ever_bought
            },
            network: {
                members: network.members,
                blocked: network.blocked,
                referredCustomers: network.customers,
                topLevel: network.top_level,
                levels: network.levels,
                joinedInPeriod: joinsNow,
                timeline: fill(keys, joinTimeline, (row) => ({ joined: row.joined || 0 })),
                byRole,
                byLevel,
                topSponsors
            },
            bonus: {
                toMembersPaise: bonusNow.toMembersPaise,
                unallocatedPaise: bonusNow.unallocatedPaise,
                paidOutPaise: bonusNow.paidOutPaise,
                payouts: bonusNow.payouts,
                earners: bonusNow.earners,
                owedPaise: bonusOwed.owedPaise,
                owedMembers: bonusOwed.members,
                shareOfRevenue: bonusShare(bonusNow, netNow),
                timeline: fill(keys, bonusTimeline, (row) => ({ toMembers: row.toMembers || 0, unallocated: row.unallocated || 0 })),
                topEarners
            },
            wallets: { ...wallets, flows: walletFlows },
            inventory: { ...inventory, stockValue: roundMoney(inventory.stockValue), lowStockThreshold: LOW_STOCK_THRESHOLD },
            attention: {
                waitingToShip,
                openReturns: returns.open,
                outOfStock: inventory.outOfStock,
                lowStock: inventory.lowStock,
                bonusOwedPaise: bonusOwed.owedPaise,
                bonusOwedMembers: bonusOwed.members,
                blockedMembers: network.blocked
            }
        };
    }
}

module.exports = { adminInsightsService: new AdminInsightsService(), INSIGHT_PERIODS };
