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
    getOne() { }
    update() { }
    delete() { }
}
exports.AbstractRepostory = AbstractRepostory;
