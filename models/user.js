import mongoose from "mongoose";
import passportLocalMongoose from "passport-local-mongoose";

const Schema = mongoose.Schema;

const userSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    role: {
        type: String,
        enum: ["client", "host"],
        default: "client"
    },

    // Array of saved listings for the user's personal wishlist.
    // $addToSet is used at write-time to prevent duplicate entries.
    wishlist: [
        {
            type: Schema.Types.ObjectId,
            ref: "Listing",
        }
    ]
});


userSchema.plugin(passportLocalMongoose.default);

export default mongoose.model("User", userSchema);