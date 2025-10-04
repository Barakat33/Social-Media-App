"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AbstractRepostory = void 0;
class AbstractRepostory {
    model;
    constructor(model) {
        this.model = model;
    }
    async create(item) {
        const doc = new this.model(item);
        return await doc.save();
    }
    async getOne(filter, projection, options) {
        return this.model.findOne(filter, projection, options);
    }
    async exist(filter, Projection, Options) {
        return this.model.findOne(filter, Projection, Options);
    }
    async update(filter, update, Options) {
        this.model.updateOne(filter, update, Options);
    }
    delete(filter) {
        this.model.deleteOne(filter);
    }
    // 🆕 هنا تضيف الميثود الجديدة
    async getById(id) {
        return this.model.findById(id);
    }
}
exports.AbstractRepostory = AbstractRepostory;
