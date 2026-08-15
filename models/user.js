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

    // User Profile fields
    bio: {
        type: String,
        maxlength: [500, "Bio cannot exceed 500 characters"],
        default: "",
    },
    city: {
        type: String,
        maxlength: [50, "City cannot exceed 50 characters"],
        default: "",
    },
    country: {
        type: String,
        maxlength: [50, "Country cannot exceed 50 characters"],
        default: "",
    },

    // Array of saved listings for the user's personal wishlist.
    // $addToSet is used at write-time to prevent duplicate entries.
    wishlist: [
        {
            type: Schema.Types.ObjectId,
            ref: "Listing",
        }
    ]
}, { timestamps: true });


userSchema.plugin(passportLocalMongoose.default);

export default mongoose.model("User", userSchema);