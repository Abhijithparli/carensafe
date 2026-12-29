/**
 * Admin audit log: which admin API calls are recorded, under which action key and label.
 * Key: "<METHOD> <mount path><route path>", exactly as Express matched it (req.baseUrl + req.route.path).
 * `param`: the route parameter holding the target's id. `requiresActor`: skipped when no admin is known (a logout
 * without a valid session). Every admin route that changes data must be listed here
 * (GET routes only when they export data). Labels are shown on Admin › Audit log.
 */
const ROUTES = {
    // Session
    'POST /api/admin/auth/login': { action: 'admin.login', label: 'Logged in', target: 'admin' },
    'POST /api/admin/auth/logout': { action: 'admin.logout', label: 'Logged out', target: 'admin', requiresActor: true },

    // Users
    'PATCH /api/admin/users/:userId': { action: 'user.update', label: 'Edited user details', target: 'user', param: 'userId' },
    'PUT /api/admin/users/:userId/password': { action: 'user.password', label: 'Set a user password', target: 'user', param: 'userId' },
    'PATCH /api/admin/users/:userId/block': { action: 'user.block', label: 'Blocked a user', target: 'user', param: 'userId' },
    'PATCH /api/admin/users/:userId/unblock': { action: 'user.unblock', label: 'Unblocked a user', target: 'user', param: 'userId' },
    'POST /api/admin/users/:userId/impersonate': { action: 'user.impersonate', label: 'Viewed as customer', target: 'user', param: 'userId' },

    // Products
    'POST /api/admin/products/': { action: 'product.create', label: 'Created a product', target: 'product' },
    'PATCH /api/admin/products/:id/status': { action: 'product.status', label: 'Changed product status', target: 'product', param: 'id' },
    'PATCH /api/admin/products/:id/shipping': { action: 'product.shipping', label: 'Changed product shipping fee', target: 'product', param: 'id' },
    'POST /api/admin/products/:id/variants': { action: 'product.variant_create', label: 'Added a product combination', target: 'product', param: 'id' },
    'PUT /api/admin/products/:id/variants/:variantId': { action: 'product.variant_update', label: 'Edited a product variant', target: 'product', param: 'id' },

    // Orders
    'PATCH /api/admin/orders/:id/status': { action: 'order.status', label: 'Changed order status', target: 'order', param: 'id' },
    'PATCH /api/admin/orders/:id/ordered': { action: 'order.ordered', label: 'Ticked an order as ordered or not', target: 'order', param: 'id' },
    'POST /api/admin/orders/:id/cancel': { action: 'order.cancel', label: 'Cancelled an order', target: 'order', param: 'id' },
    'PATCH /api/admin/orders/:id/items/:itemId/return': { action: 'order.return_decision', label: 'Decided a return request', target: 'order', param: 'id' },
    'PATCH /api/admin/orders/:id/items/:itemId/return/received': { action: 'order.return_received', label: 'Marked a return received', target: 'order', param: 'id' },
    'POST /api/admin/orders/:id/bonus/calculate': { action: 'order.bonus_calculate', label: "Calculated an order's level bonus", target: 'order', param: 'id' },

    // Network
    'POST /api/admin/network/roles': { action: 'role.create', label: 'Created a role', target: 'role' },
    'PATCH /api/admin/network/roles/:id': { action: 'role.update', label: 'Edited a role', target: 'role', param: 'id' },
    'DELETE /api/admin/network/roles/:id': { action: 'role.delete', label: 'Deleted a role', target: 'role', param: 'id' },
    'POST /api/admin/network/tags': { action: 'tag.create', label: 'Created a tag', target: 'tag' },
    'PATCH /api/admin/network/tags/:id': { action: 'tag.update', label: 'Edited a tag', target: 'tag', param: 'id' },
    'DELETE /api/admin/network/tags/:id': { action: 'tag.delete', label: 'Deleted a tag', target: 'tag', param: 'id' },
    'POST /api/admin/network/members': { action: 'member.create', label: 'Added a network member', target: 'member' },
    'PATCH /api/admin/network/members/:userId/role': { action: 'member.role', label: "Changed a member's role", target: 'member', param: 'userId' },
    'PATCH /api/admin/network/members/:userId/tags': { action: 'member.tags', label: "Changed a member's tags", target: 'member', param: 'userId' },
    'POST /api/admin/network/customers/:userId/place': { action: 'member.assign_customer', label: 'Assigned a customer to a sponsor', target: 'user', param: 'userId' },
    'PATCH /api/admin/network/members/:userId/parent': { action: 'member.move', label: 'Moved a member to a new sponsor', target: 'member', param: 'userId' },
    'DELETE /api/admin/network/members/:userId': { action: 'member.remove', label: 'Removed a member from the network', target: 'member', param: 'userId' },
    'PUT /api/admin/network/members/:userId/payout-account': { action: 'member.payout_account.save', label: "Saved a member's bank details", target: 'member', param: 'userId' },
    'DELETE /api/admin/network/members/:userId/payout-account': { action: 'member.payout_account.delete', label: "Deleted a member's bank details", target: 'member', param: 'userId' },
    'POST /api/admin/network/members/:userId/payout-account/reveal': { action: 'member.payout_account.reveal', label: "Viewed a member's full account number", target: 'member', param: 'userId' },
    'GET /api/admin/network/members/export': { action: 'member.export', label: 'Exported network members', target: 'report' },

    // Bonus
    'PUT /api/admin/bonus/rules/:productId': { action: 'bonus.rules', label: 'Changed level bonus amounts', target: 'product', param: 'productId' },
    'POST /api/admin/bonus/earners/:userId/payout': { action: 'bonus.payout', label: 'Marked a bonus as paid', target: 'member', param: 'userId' },
    'POST /api/admin/bonus/adjustments': { action: 'bonus.adjust', label: "Adjusted a member's bonus", target: 'member' },
    'GET /api/admin/bonus/earners/export': { action: 'bonus.export_earners', label: 'Exported bonus earners', target: 'report' },
    'GET /api/admin/bonus/entries/export': { action: 'bonus.export_entries', label: 'Exported bonus entries', target: 'report' },

    // Settings
    'PUT /api/admin/settings/shipping': { action: 'settings.shipping', label: 'Changed shipping settings', target: 'system' },
    'PUT /api/admin/settings/network': { action: 'settings.default_sponsor', label: 'Changed the default sponsor', target: 'system' },

    // Website content
    'PUT /api/admin/content/:key': { action: 'content.update', label: 'Edited website content', target: 'system' },
    'DELETE /api/admin/content/:key': { action: 'content.reset', label: 'Restored original website content', target: 'system' },
    'POST /api/admin/content/image': { action: 'content.image', label: 'Uploaded a website picture', target: 'system' },

    // Reports / system
    'GET /api/admin/reports/sales/export': { action: 'report.sales_export', label: 'Exported the sales report', target: 'report' },
    'POST /api/admin/system/reset': { action: 'system.reset', label: 'Ran the test reset', target: 'system' }
};

// Logged even though they failed (security-relevant)
const FAILED_ACTIONS = {
    'POST /api/admin/auth/login': { action: 'admin.login_failed', label: 'Failed login attempt', target: 'admin' }
};

// Request fields never written to the log (matched case-insensitively against every key, at any depth)
const SECRET_FIELD = /pass(word)?|secret|token|otp|confirmation|code$|account_?number/i;

// Largest `details` kept per entry (characters of JSON); bigger request bodies are cut
const MAX_DETAILS_LENGTH = 4000;

const ACTIONS = Object.values({ ...ROUTES, ...FAILED_ACTIONS }).reduce((all, { action, label }) => ({ ...all, [action]: label }), {});

module.exports = { ROUTES, FAILED_ACTIONS, SECRET_FIELD, MAX_DETAILS_LENGTH, ACTIONS };
