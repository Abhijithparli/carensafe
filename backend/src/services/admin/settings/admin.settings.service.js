const settingsRepository = require('../../../repositories/system/settings.repository');
const networkRepository = require('../../../repositories/network/network.repository');
const networkService = require('../../network/network.service');
const { DEFAULT_SHIPPING } = require('../../../utils/shipping');

const SHIPPING_FIELDS = ['shippingFee', 'freeShippingMinQty', 'freeShippingMinAmount'];

/**
 * Store settings edited in Admin › Settings. Shipping: flat fee per order + optional free-shipping rules (minimum
 * units / minimum subtotal); the cart (cartService) reads them on every request.
 */
class AdminSettingsService {
    async getShipping() {
        return (await settingsRepository.getShipping()) || { ...DEFAULT_SHIPPING, updatedAt: null };
    }

    // { settings, changes: { field: { from, to } } } (changes for the audit log)
    async updateShipping({ shippingFee, freeShippingMinQty = null, freeShippingMinAmount = null }) {
        const before = await this.getShipping();
        const settings = await settingsRepository.updateShipping({
            shippingFee: Number(shippingFee),
            freeShippingMinQty: freeShippingMinQty ? Number(freeShippingMinQty) : null,
            freeShippingMinAmount: freeShippingMinAmount ? Number(freeShippingMinAmount) : null
        });
        const changes = {};
        for (const field of SHIPPING_FIELDS) {
            if (before[field] !== settings[field]) changes[field] = { from: before[field], to: settings[field] };
        }
        return { settings, changes };
    }

    /**
     * { defaultSponsor: member (MemberPicker shape) | null, problem: why it can't take customers right now | null }.
     * New signups without a working referral are placed under the default sponsor (networkService.placeUnderDefaultSponsor).
     */
    async getNetwork() {
        const sponsorId = await settingsRepository.getDefaultSponsorId();
        if (!sponsorId) return { defaultSponsor: null, problem: null };
        const defaultSponsor = await networkRepository.findMember(sponsorId);
        if (!defaultSponsor) return { defaultSponsor: null, problem: 'The default sponsor is no longer in the network. Choose another member.' };
        let problem = null;
        try {
            await networkService.assertDefaultSponsorUsable(sponsorId);
        } catch (error) {
            problem = error.message;
        }
        return { defaultSponsor, problem };
    }

    // defaultSponsorId: a member who can take customers now, or null (off). { settings, changes } for the audit log.
    async updateNetwork({ defaultSponsorId = null }) {
        const before = await settingsRepository.getDefaultSponsorId();
        if (defaultSponsorId) await networkService.assertDefaultSponsorUsable(defaultSponsorId);
        await settingsRepository.setDefaultSponsorId(defaultSponsorId || null);
        const settings = await this.getNetwork();
        const to = settings.defaultSponsor;
        const changes = String(before || '') === String(defaultSponsorId || '')
            ? {}
            : { defaultSponsor: { from: before, to: to ? `${[to.firstName, to.lastName].filter(Boolean).join(' ')} (${to.email || to.userId})` : null } };
        return { settings, changes };
    }
}

module.exports = new AdminSettingsService();
