const payoutAccountRepository = require('../../repositories/network/payoutAccount.repository');
const networkRepository = require('../../repositories/network/network.repository');
const userRepository = require('../../repositories/user/user.repository');
const fieldEncryption = require('../../utils/fieldEncryption');

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const blankToNull = (value) => {
    const text = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
    return text || null;
};

/**
 * Bank details for paying a network member's level bonus, entered by admins (members never see or edit them).
 * The account number is encrypted at rest; responses carry only its last 4 digits, except `reveal` (audit-logged).
 */
class PayoutAccountService {
    // Network accounts and members of the tree (not admins)
    async assertMember(userId) {
        const user = await userRepository.findById(userId);
        if (!user || user.isAdmin) throw httpError('Member not found.', 404);
        const inNetwork = user.accountType === 'network' || Boolean(await networkRepository.findPosition(userId));
        if (!inNetwork) throw httpError('Only network members have bank details for payouts.', 400);
        return user;
    }

    // { account (null when none), configured }: configured = the server can save / show account numbers
    async get(userId) {
        await this.assertMember(userId);
        return { account: await payoutAccountRepository.findByUser(userId), configured: fieldEncryption.isConfigured() };
    }

    // body already validated (payout account schema): account number digits only, IFSC upper-case
    async save(userId, body, adminId) {
        const user = await this.assertMember(userId);
        const accountNumber = String(body.accountNumber).replace(/\s/g, '');
        const account = await payoutAccountRepository.upsert(
            userId,
            {
                accountHolderName: blankToNull(body.accountHolderName),
                accountNumberEncrypted: fieldEncryption.encrypt(accountNumber),
                accountNumberLast4: accountNumber.slice(-4),
                ifsc: String(body.ifsc).trim().toUpperCase(),
                bankName: blankToNull(body.bankName),
                branch: blankToNull(body.branch)
            },
            adminId
        );
        return { account, member: user };
    }

    async remove(userId) {
        const user = await this.assertMember(userId);
        if (!(await payoutAccountRepository.remove(userId))) throw httpError('This member has no bank details.', 404);
        return { member: user };
    }

    // The full account number, for making the transfer
    async reveal(userId) {
        const user = await this.assertMember(userId);
        const encrypted = await payoutAccountRepository.findEncrypted(userId);
        if (!encrypted) throw httpError('This member has no bank details.', 404);
        return { accountNumber: fieldEncryption.decrypt(encrypted), member: user };
    }
}

module.exports = new PayoutAccountService();
