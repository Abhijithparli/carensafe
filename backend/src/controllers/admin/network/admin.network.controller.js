const networkService = require('../../../services/network/network.service');
const payoutAccountService = require('../../../services/network/payoutAccount.service');
const { publicMessage } = require('../../../utils/publicError');

const fullName = (user) => [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email;

const fail = (res, error) => res.status(error.statusCode || 500).json({ success: false, message: publicMessage(error) });

// Runs `work(req)` and answers { success, message, data } (status 200, or `status`)
const handle = (message, work, status = 200) => async (req, res) => {
    try {
        const data = await work(req, res);
        return res.status(status).json({ success: true, message, ...(data !== undefined && { data }) });
    } catch (error) {
        return fail(res, error);
    }
};

// Member list / export filters from the (already validated) query; empty strings mean "not set"
const MEMBER_FILTER_KEYS = ['search', 'roleId', 'tagId', 'status', 'accountType', 'joinedFrom', 'joinedTo', 'downlineOf', 'levels', 'sort'];
const memberFilters = (q) => {
    const filters = {};
    for (const key of MEMBER_FILTER_KEYS) {
        const value = typeof q[key] === 'string' ? q[key].trim() : q[key];
        if (value !== undefined && value !== '') filters[key] = value;
    }
    if (filters.levels) filters.levels = parseInt(filters.levels, 10);
    return filters;
};

class AdminNetworkController {
    overview = handle('Network overview retrieved', () => networkService.overview());

    // Roles
    listRoles = handle('Roles retrieved', () => networkService.listRoles());
    createRole = handle('Role created', (req) => networkService.createRole(req.body), 201);
    updateRole = handle('Role updated', (req) => networkService.updateRole(req.params.id, req.body));
    deleteRole = handle('Role deleted', async (req) => {
        await networkService.deleteRole(req.params.id);
    });

    // Tags
    listTags = handle('Tags retrieved', () => networkService.listTags());
    createTag = handle('Tag created', (req) => networkService.createTag(req.body), 201);
    updateTag = handle('Tag updated', (req) => networkService.updateTag(req.params.id, req.body));
    deleteTag = handle('Tag deleted', async (req) => {
        await networkService.deleteTag(req.params.id);
    });

    // Members
    async searchMembers(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = Math.min(parseInt(req.query.limit) || 20, 100);
            const result = await networkService.searchMembers(memberFilters(req.query), page, limit);
            return res.status(200).json({
                success: true,
                message: 'Members retrieved',
                data: result.data,
                pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages }
            });
        } catch (error) {
            return fail(res, error);
        }
    }

    exportMembers = handle('Members exported', (req) => networkService.exportMembers(memberFilters(req.query)));

    getChildren = handle('Members retrieved', (req) => networkService.getChildren(req.query.parentId || null));
    getMember = handle('Member retrieved', (req) => networkService.getMember(req.params.userId));
    createMember = handle('Member created', (req) => networkService.createMember(req.body, req.user.userId), 201);
    changeRole = handle('Role changed', (req) => networkService.changeRole(req.params.userId, req.body.roleId));
    setTags = handle('Tags updated', (req) => networkService.setTags(req.params.userId, req.body.tagIds));
    placeCustomer = handle('Customer assigned to the sponsor', async (req, res) => {
        const member = await networkService.placeCustomer(req.params.userId, req.body.sponsorId, req.user.userId);
        const sponsor = (member.upline || []).find((person) => String(person.userId) === String(req.body.sponsorId));
        res.locals.audit = {
            targetLabel: [member.firstName, member.lastName].filter(Boolean).join(' ') || member.email,
            details: { sponsorId: req.body.sponsorId, sponsor: sponsor ? [sponsor.firstName, sponsor.lastName].filter(Boolean).join(' ') : null }
        };
        return member;
    }, 201);
    moveMember = handle('Member moved', (req) => networkService.moveMember(req.params.userId, req.body.parentId || null));
    removeMember = handle('Member removed from the network', async (req) => {
        await networkService.removeMember(req.params.userId);
    });

    // Bank details for payouts (admins only; the account number is only ever logged as its last 4 digits)
    getPayoutAccount = handle('Bank details retrieved', (req) => payoutAccountService.get(req.params.userId));
    savePayoutAccount = handle('Bank details saved', async (req, res) => {
        const { account, member } = await payoutAccountService.save(req.params.userId, req.body, req.user.userId);
        res.locals.audit = {
            targetLabel: fullName(member),
            details: { accountHolderName: account.accountHolderName, last4: account.accountNumberLast4, ifsc: account.ifsc, bankName: account.bankName }
        };
        return { account };
    });
    deletePayoutAccount = handle('Bank details deleted', async (req, res) => {
        const { member } = await payoutAccountService.remove(req.params.userId);
        res.locals.audit = { targetLabel: fullName(member) };
    });
    revealPayoutAccount = handle('Account number retrieved', async (req, res) => {
        const { accountNumber, member } = await payoutAccountService.reveal(req.params.userId);
        res.locals.audit = { targetLabel: fullName(member) };
        res.set('Cache-Control', 'no-store');
        return { accountNumber };
    });
}

module.exports = new AdminNetworkController();
