import mongoose from "mongoose";

const Schema = mongoose.Schema;

const hostSchema = new Schema(
    {
        // Reference to the User who became a host
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true, // One host profile per user
        },

        // Timestamp when the user registered as a host
        joinedAsHost: {
            type: Date,
            default: Date.now,
        },

        // Admin-controlled verification flag (false by default)
        isVerified: {
            type: Boolean,
            default: false,
        }
    },
    {
        // Automatically manages createdAt and updatedAt timestamps
        timestamps: true,
    }
);

const Host = mongoose.model("Host", hostSchema);

export default Host;
