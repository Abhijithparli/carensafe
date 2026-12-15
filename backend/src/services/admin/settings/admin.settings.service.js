const settingsRepository = require('../../../repositories/system/settings.repository');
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
}

module.exports = new AdminSettingsService();
