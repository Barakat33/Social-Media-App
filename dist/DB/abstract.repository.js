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
    async getOne(filter, Projection, Options) {
        return await this.model.findOne(filter, Projection, Options);
    }
    async exist(filter, Projection, Options) {
        return await this.model.findOne(filter, Projection, Options);
    }
    async update(filter, update, Options) {
        this.model.updateOne(filter, update, Options);
    }
    delete(filter) {
        this.model.deleteOne(filter);
    }
}
exports.AbstractRepostory = AbstractRepostory;
