import mongoose from "mongoose";

const Schema = mongoose.Schema;

const bookingSchema = new Schema(
    {
        // ─── References ──────────────────────────────────────────────────────────

        /**
         * listing
         * The specific Listing that is being booked.
         * Stored as an ObjectId reference so we can populate full listing
         * details (title, location, images) wherever the booking is displayed.
         * Required: a booking cannot exist without a target property.
         */
        listing: {
            type: Schema.Types.ObjectId,
            ref: "Listing",
            required: true,
        },

        /**
         * guest
         * The User who is making the reservation.
         * Stored as an ObjectId reference to the User model so we can
         * populate name, email, and role on demand.
         * Required: every booking must belong to an authenticated guest.
         */
        guest: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        /**
         * host
         * The User who owns the listing being booked.
         * Denormalised here (even though it can be derived from listing.owner)
         * so that booking queries never need a multi-hop populate just to
         * know who the host is — useful for dashboard filters and
         * host-side notifications.
         * Required: a booking must always know who receives the reservation.
         */
        host: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // ─── Stay Dates ───────────────────────────────────────────────────────────

        /**
         * checkIn
         * The date the guest arrives at the property.
         * Used to determine availability windows and to calculate totalNights.
         * Required: the stay window must be explicit.
         */
        checkIn: {
            type: Date,
            required: true,
        },

        /**
         * checkOut
         * The date the guest departs from the property.
         * Must be after checkIn (validated at the controller / service layer).
         * Required: the stay window must be explicit.
         */
        checkOut: {
            type: Date,
            required: true,
        },

        // ─── Occupancy ────────────────────────────────────────────────────────────

        /**
         * guestCount
         * The number of guests included in this booking.
         * Needed so the host knows occupancy, and so future capacity checks
         * can guard against overbooking a property's maximum guest limit.
         * min: 1 — a booking must have at least one guest.
         * Required.
         */
        guestCount: {
            type: Number,
            required: true,
            min: [1, "At least 1 guest is required"],
        },

        // ─── Pricing Snapshot ─────────────────────────────────────────────────────

        /**
         * pricePerNight
         * A snapshot of the listing's nightly rate at the time of booking.
         * Storing it here decouples the booking record from any future price
         * changes on the Listing document — the guest is always charged the
         * rate that was shown when they booked.
         * min: 0 — price cannot be negative.
         * Required.
         */
        pricePerNight: {
            type: Number,
            required: true,
            min: [0, "Price per night cannot be negative"],
        },

        /**
         * totalNights
         * The number of nights the guest is staying.
         * Derived from (checkOut - checkIn) and persisted so reports and
         * invoices never have to recompute it from raw dates.
         * min: 1 — a booking must cover at least one night.
         * Required.
         */
        totalNights: {
            type: Number,
            required: true,
            min: [1, "Booking must be for at least 1 night"],
        },

        /**
         * totalPrice
         * The final amount charged for the stay: pricePerNight × totalNights.
         * Persisted as a snapshot for the same reason as pricePerNight —
         * billing and receipts must reflect what the guest actually paid,
         * regardless of subsequent listing edits.
         * min: 0 — total cannot be negative.
         * Required.
         */
        totalPrice: {
            type: Number,
            required: true,
            min: [0, "Total price cannot be negative"],
        },

        // ─── Status ───────────────────────────────────────────────────────────────

        /**
         * bookingStatus
         * Lifecycle state of the booking.
         *
         *   "confirmed"  — booking is active and the stay is expected to happen.
         *   "cancelled"  — either the guest or the host cancelled the reservation.
         *
         * Defaulting to "confirmed" means a freshly created booking is
         * immediately active; no separate confirmation step is required.
         */
        bookingStatus: {
            type: String,
            enum: {
                values: ["confirmed", "cancelled"],
                message: "bookingStatus must be either 'confirmed' or 'cancelled'",
            },
            default: "confirmed",
        },
    },
    {
        /**
         * timestamps: true
         * Instructs Mongoose to automatically manage two extra fields:
         *   createdAt — when the booking document was first inserted.
         *   updatedAt — when the document was last modified (e.g., cancellation).
         * These are essential for auditing and for sorting booking histories.
         */
        timestamps: true,
    }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
