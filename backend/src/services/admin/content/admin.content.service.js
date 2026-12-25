const contentRepository = require('../../../repositories/system/content.repository');

/** Admin › Website content: the edited sections of the storefront. */
class AdminContentService {
    async list() {
        return contentRepository.findAll();
    }

    async save(key, value) {
        return contentRepository.save(key, value);
    }

    // Back to the original wording; fine when the section was never edited
    async reset(key) {
        return contentRepository.remove(key);
    }
}

module.exports = new AdminContentService();
