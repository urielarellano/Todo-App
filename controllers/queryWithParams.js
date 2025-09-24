const mongoose = require('mongoose');

// filter get request for users or tasks...
// by where/sort/select/skip/limit
const queryWithParams = (Model, params) => {
    const where = params.where ? JSON.parse(params.where) : {};
    const sort = params.sort ? JSON.parse(params.sort) : { dateCreated: -1 };
    const select = params.select ? JSON.parse(params.select) : {};
    const skip = parseInt(params.skip) || 0;
    const limit = parseInt(params.limit) || 0;

    if (where._id && where._id.$in) {
        where._id.$in = where._id.$in.map(id => new mongoose.Types.ObjectId(id));
    }

    if (params.count === "true") {
        return Model.countDocuments(where).then(count => ({ message: "OK", data: count }));
    } else {
        return Model.find(where)
            .sort(sort)
            .select(select)
            .skip(skip)
            .limit(limit)
            .then(result => ({ message: "OK", data: result }));
    }
};

module.exports = queryWithParams;