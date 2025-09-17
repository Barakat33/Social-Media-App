import { Model, RootFilterQuery,ProjectionType, QueryOptions, MongooseUpdateQueryOptions } from "mongoose";

export abstract class AbstractRepostory<T>{ 
    constructor(protected model:Model<T>) {}
    async create(item:Partial <T>) {
        const doc = new this.model(item);
        return await doc.save();
    }

    async getOne(
        filter:RootFilterQuery<T>,
        Projection?:ProjectionType<T>,
        Options?:QueryOptions<T>

    ) {
        return await this.model.findOne(filter,Projection,Options); 
    }


    async exist(
        filter:RootFilterQuery<T>,
        Projection?:ProjectionType<T>,
        Options?:QueryOptions<T>

    ) {
        return await this.model.findOne(filter,Projection,Options); 
    }

    async update(
        filter:RootFilterQuery<T>,
        update:Partial <T>,
        Options:MongooseUpdateQueryOptions<T>
    ) {
    this.model.updateOne(filter,update,Options)
    }
    delete(filter:RootFilterQuery<T>) {
        this.model.deleteOne(filter);
    }

    
}
    