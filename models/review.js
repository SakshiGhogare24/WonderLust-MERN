import mongoose from "mongoose";
import Listing from "./listing.js";

const Schema = mongoose.Schema;

const reviewSchema = new Schema({
    comment: String,
    rating: {
        type: Number,
        min: 1,
        max: 5
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    author: {
        type: Schema.Types.ObjectId,
        ref: "User"
    }
});

reviewSchema.post("findOneAndDelete", async function(doc) {
    if (doc) {
        await Listing.updateMany(
            { reviews: doc._id },
            { $pull: { reviews: doc._id } }
        );
    }
});

const Review = mongoose.model("Review", reviewSchema);

export default Review;