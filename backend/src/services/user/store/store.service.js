const settingsRepository = require('../../../repositories/system/settings.repository');
const contentRepository = require('../../../repositories/system/content.repository');
const { DEFAULT_SHIPPING } = require('../../../utils/shipping');

/** Public store information for the storefront (no login). */
class StoreService {
    // The delivery offer as Admin › Settings has it: { shippingFee, freeShippingMinQty, freeShippingMinAmount } (null = rule off)
    async getShippingOffer() {
        const { shippingFee, freeShippingMinQty, freeShippingMinAmount } = (await settingsRepository.getShipping()) || DEFAULT_SHIPPING;
        return { shippingFee, freeShippingMinQty, freeShippingMinAmount };
    }

    // Sections an admin changed, by key; the storefront shows its built-in texts for the rest
    async getContent() {
        const sections = await contentRepository.findAll();
        return Object.fromEntries(sections.map(({ key, value }) => [key, value]));
    }
}

module.exports = new StoreService();
