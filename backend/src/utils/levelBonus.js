/**
 * Level bonus with dynamic compression, for one order line. Pure: no database, no money moves.
 *
 * The buyer's own role and the roles ranked above it form a ladder, walked from the buyer upward (rank 8 → 2 → 1).
 * The buyer holds the first step: a member earns their own role's amount on their own orders (nothing when no amount
 * is set for their role). For each role:
 *   - its amount for the product × quantity is added to what's being carried up;
 *   - if the buyer or a (not blocked) member of the buyer's upline holds that role, they receive everything carried so far:
 *     their own role's amount plus whatever roles below them passed up (compression);
 *   - if nobody holds it, the amount keeps travelling up to the next role that is present.
 * Whatever is still carried after the top role is unallocated (the company keeps it).
 * A BLOCKED member (the buyer included) counts as absent: what they would have earned moves up to the next member above
 * them, who gets their own amount plus the blocked member's (e.g. rank 3 blocked → rank 2 gets rank 2 + rank 3 amounts).
 * Other roles sharing the buyer's rank don't take part.
 *
 * The ranked-role rule (a sponsor always ranks strictly above its members) means the upline holds at most one member
 * per rank, so "the member holding role X" is unique. Roles sharing a rank are walked in name order.
 *
 * @param roles        every network role: [{ _id, name, rank }]
 * @param perUnitPaise Map roleId → amount per unit for this product (roles missing from it earn 0, but still collect
 *                     amounts compressed up to them)
 * @param buyerRank    the buyer's role rank (roles ranked strictly above it take part, plus the buyer's own role)
 * @param buyer        the buyer: { userId, roleId, isBlocked } (optional: without it only the upline earns)
 * @param upline       the buyer's upline members: [{ userId, roleId, isBlocked }]
 * @param quantity     units on the line
 * @returns { awards: [{ earnerId, roleId, roleName, ownPaise, compressedPaise, amountPaise, breakdown }],
 *            unallocated: { amountPaise, breakdown } }
 *          breakdown: [{ roleId, roleName, perUnitPaise, amountPaise, compressed }]
 */
const computeLevelBonus = ({ roles, perUnitPaise, buyerRank, buyer, upline, quantity }) => {
    const members = buyer ? [buyer, ...upline] : upline;
    const holders = new Map(members.filter((member) => !member.isBlocked).map((member) => [String(member.roleId), member]));
    const buyerRoleId = buyer ? String(buyer.roleId) : null;
    const ladder = roles
        .filter((role) => role.rank < buyerRank || String(role._id) === buyerRoleId)
        .sort((a, b) => b.rank - a.rank || a.name.localeCompare(b.name) || String(a._id).localeCompare(String(b._id)));

    const awards = [];
    let carried = [];
    const total = (entries) => entries.reduce((sum, entry) => sum + entry.amountPaise, 0);

    for (const role of ladder) {
        const perUnit = perUnitPaise.get(String(role._id)) || 0;
        const own = perUnit * quantity;
        const ownEntry = own > 0 ? { roleId: String(role._id), roleName: role.name, perUnitPaise: perUnit, amountPaise: own } : null;
        const holder = holders.get(String(role._id));

        if (!holder) {
            // Nobody holds this role: its amount moves up to the next role that is present
            if (ownEntry) carried.push({ ...ownEntry, compressed: true });
            continue;
        }

        const compressedPaise = total(carried);
        if (own + compressedPaise > 0) {
            awards.push({
                earnerId: String(holder.userId),
                roleId: String(role._id),
                roleName: role.name,
                ownPaise: own,
                compressedPaise,
                amountPaise: own + compressedPaise,
                breakdown: [...(ownEntry ? [{ ...ownEntry, compressed: false }] : []), ...carried]
            });
        }
        carried = [];
    }

    return { awards, unallocated: { amountPaise: total(carried), breakdown: carried } };
};

module.exports = { computeLevelBonus };
