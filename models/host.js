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

        // Short bio displayed on the host profile
        bio: {
            type: String,
            maxlength: [500, "Bio cannot exceed 500 characters"],
            default: "",
        },

        // City where the host is primarily based
        city: {
            type: String,
            default: "",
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
        },

        // Host's contact phone number (optional)
        phone: {
            type: String,
            default: "",
        },

        // Host's profile picture stored via Cloudinary (optional)
        profileImage: {
            url: {
                type: String,
                default: "",
            },
            filename: {
                type: String,
                default: "",
            },
        },
    },
    {
        // Automatically manages createdAt and updatedAt timestamps
        timestamps: true,
    }
);

const Host = mongoose.model("Host", hostSchema);

export default Host;
