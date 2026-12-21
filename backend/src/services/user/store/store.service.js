const settingsRepository = require('../../../repositories/system/settings.repository');
const { DEFAULT_SHIPPING } = require('../../../utils/shipping');

/** Public store information for the storefront (no login). */
class StoreService {
    // The delivery offer as Admin › Settings has it: { shippingFee, freeShippingMinQty, freeShippingMinAmount } (null = rule off)
    async getShippingOffer() {
        const { shippingFee, freeShippingMinQty, freeShippingMinAmount } = (await settingsRepository.getShipping()) || DEFAULT_SHIPPING;
        return { shippingFee, freeShippingMinQty, freeShippingMinAmount };
    }
}

module.exports = new StoreService();
