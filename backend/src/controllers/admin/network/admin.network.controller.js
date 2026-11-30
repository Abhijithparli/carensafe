const networkService = require('../../../services/network/network.service');
const { publicMessage } = require('../../../utils/publicError');

const fail = (res, error) => res.status(error.statusCode || 500).json({ success: false, message: publicMessage(error) });

// Runs `work(req)` and answers { success, message, data } (status 200, or `status`)
const handle = (message, work, status = 200) => async (req, res) => {
    try {
        const data = await work(req);
        return res.status(status).json({ success: true, message, ...(data !== undefined && { data }) });
    } catch (error) {
        return fail(res, error);
    }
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
            const { search = '', roleId, tagId } = req.query;
            const result = await networkService.searchMembers({ search, roleId: roleId || undefined, tagId: tagId || undefined }, page, limit);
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

    getChildren = handle('Members retrieved', (req) => networkService.getChildren(req.query.parentId || null));
    getMember = handle('Member retrieved', (req) => networkService.getMember(req.params.userId));
    createMember = handle('Member created', (req) => networkService.createMember(req.body, req.user.userId), 201);
    changeRole = handle('Role changed', (req) => networkService.changeRole(req.params.userId, req.body.roleId));
    setTags = handle('Tags updated', (req) => networkService.setTags(req.params.userId, req.body.tagIds));
    moveMember = handle('Member moved', (req) => networkService.moveMember(req.params.userId, req.body.parentId || null));
    removeMember = handle('Member removed from the network', async (req) => {
        await networkService.removeMember(req.params.userId);
    });
}

module.exports = new AdminNetworkController();
