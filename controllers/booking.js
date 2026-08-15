// ─── Booking Controller ───────────────────────────────────────────────────────
import Booking      from "../models/booking.js";
import Listing      from "../models/listing.js";
import ExpressError from "../utils/ExpressError.js";


// ─── Helper ───────────────────────────────────────────────────────────────────

/**
 * msToNights
 * Converts the millisecond difference between two Date objects into
 * whole nights, enforcing a minimum of 1.
 *
 * Math.round is used so that e.g. a 23 h 59 m stay is still counted as 1
 * night rather than being silently floored to 0.
 */
const msToNights = (checkIn, checkOut) => {
    const MS_PER_DAY = 1000 * 60 * 60 * 24;
    return Math.max(1, Math.round((checkOut - checkIn) / MS_PER_DAY));
};


// ─── showBookingForm ──────────────────────────────────────────────────────────
/**
 * GET /bookings/new/:listingId
 *
 * Placeholder — a dedicated booking-form view is a later milestone.
 * The booking card on show.ejs currently acts as the inline form,
 * so this route is not used in the normal guest flow yet.
 */
const showBookingForm = async (req, res) => {
    const { listingId } = req.params;
    res.send(`[Placeholder] Booking form for listing: ${listingId}`);
};


// ─── createBooking ────────────────────────────────────────────────────────────
/**
 * POST /bookings
 *
 * Safe client inputs (accepted from req.body):
 *   listingId  – ObjectId of the listing being booked
 *   checkIn    – arrival date string  → parsed to Date server-side
 *   checkOut   – departure date string → parsed to Date server-side
 *   guestCount – number of guests     → parsed to int server-side
 *
 * Values NEVER read from req.body (always derived server-side):
 *   pricePerNight → listing.price fetched from MongoDB
 *   totalNights   → computed: Math.round((checkOut − checkIn) / ms/day)
 *   totalPrice    → computed: pricePerNight × totalNights
 *   host          → listing.owner._id fetched from MongoDB
 *
 * Validation order — fail-fast, each failure flashes + redirects back:
 *   1. Listing exists in the database
 *   2. Guest is authenticated           (isLoggedIn middleware handles this)
 *   3. Owner cannot book their own listing
 *   4. checkIn is today or in the future
 *   5. checkOut is strictly after checkIn
 *   6. guestCount is a positive integer ≥ 1
 *   7. No confirmed booking for this listing overlaps the requested dates  ← NEW
 */
const createBooking = async (req, res) => {

    // ── Step 1 : Parse the four safe client inputs ────────────────────────────
    const {
        listingId,
        checkIn    : checkInStr,
        checkOut   : checkOutStr,
        guestCount : guestCountStr,
    } = req.body;

    const checkIn    = new Date(checkInStr);
    const checkOut   = new Date(checkOutStr);
    const guestCount = parseInt(guestCountStr, 10);

    // ── Step 2 : Fetch listing — price & host must come from the DB ───────────
    const listing = await Listing.findById(listingId).populate("owner");

    if (!listing) {
        throw new ExpressError(404, "Listing not found.");
    }

    // Convenience: redirect target for every validation failure
    const redirectBack = `/listings/${listingId}`;

    // ── Step 3 : Owner cannot book their own listing ──────────────────────────
    if (listing.owner._id.equals(req.user._id)) {
        req.flash("error", "You cannot book your own listing.");
        return res.redirect(redirectBack);
    }

    // ── Step 4 : checkIn must not be in the past ──────────────────────────────
    const today = new Date();
    today.setHours(0, 0, 0, 0);   // strip time → compare calendar dates only

    if (checkIn < today) {
        req.flash("error", "Check-in date cannot be in the past.");
        return res.redirect(redirectBack);
    }

    // ── Step 5 : checkOut must be strictly after checkIn ─────────────────────
    if (checkOut <= checkIn) {
        req.flash("error", "Check-out date must be after check-in date.");
        return res.redirect(redirectBack);
    }

    // ── Step 6 : guestCount must be at least 1 ────────────────────────────────
    if (!Number.isInteger(guestCount) || guestCount < 1) {
        req.flash("error", "Guest count must be at least 1.");
        return res.redirect(redirectBack);
    }

    // ── Step 7 : Overlap check ────────────────────────────────────────────────
    //
    // Two date intervals [A_in, A_out) and [B_in, B_out) overlap when:
    //
    //      A_in  < B_out   AND   A_out > B_in
    //
    // Applied here:
    //   existing.checkIn  < requested checkOut   →  { checkIn:  { $lt: checkOut } }
    //   existing.checkOut > requested checkIn    →  { checkOut: { $gt: checkIn  } }
    //
    // Only "confirmed" bookings block new reservations.
    // Cancelled bookings deliberately do NOT block dates so those nights
    // become available again for rebooking.
    //
    // Booking.exists() returns the matching document's _id (truthy) or null.
    // It is cheaper than .findOne() because MongoDB stops scanning as soon
    // as the first matching document is found — no document is fully loaded.
    const overlap = await Booking.exists({
        listing      : listing._id,
        bookingStatus: "confirmed",
        checkIn      : { $lt: checkOut },   // existing check-in is before requested check-out
        checkOut     : { $gt: checkIn  },   // existing check-out is after  requested check-in
    });

    if (overlap) {
        req.flash("error", "These dates are unavailable. Please select different dates.");
        return res.redirect(redirectBack);
    }

    // ── Step 8 : Server-side calculations — client cannot influence these ─────
    const pricePerNight = listing.price;                // sourced from MongoDB
    const totalNights   = msToNights(checkIn, checkOut);// computed on server
    const totalPrice    = pricePerNight * totalNights;  // computed on server
    const host          = listing.owner._id;            // sourced from MongoDB

    // ── Step 9 : Persist the Booking document ─────────────────────────────────
    const booking = new Booking({
        listing      : listing._id,
        guest        : req.user._id,
        host,
        checkIn,
        checkOut,
        guestCount,
        pricePerNight,
        totalNights,
        totalPrice,
        bookingStatus: "confirmed",   // explicit for clarity; matches schema default
    });

    await booking.save();

    // ── Step 10 : Success — flash and redirect to the bookings dashboard ───────
    req.flash("success", "Booking confirmed successfully!");
    res.redirect("/bookings");
};



// ─── showMyBookings ───────────────────────────────────────────────────────────
/**
 * GET /bookings
 *
 * Fetches all bookings where guest === currently logged-in user.
 * Sorted newest-first so the most recent trip is always at the top.
 *
 * Populates:
 *   listing – needs image, title, location, country, _id for the card UI.
 *   host    – needs username for display (future: host profile link).
 *
 * Renders: bookings/myBookings with the bookings array.
 */
const showMyBookings = async (req, res) => {
    const bookings = await Booking
        .find({ guest: req.user._id })       // scope to the logged-in guest
        .sort({ createdAt: -1 })             // newest booking first
        .populate("listing")                 // listing image / title / location
        .populate("host", "username");       // only fetch username from User

    res.render("bookings/myBookings", { bookings });
};


// ─── cancelBooking ────────────────────────────────────────────────────────────
/**
 * DELETE /bookings/:id
 *
 * Soft-cancels a booking by setting bookingStatus → "cancelled".
 * The document is NEVER deleted so that:
 *   • The audit trail is preserved (host + guest both keep the record).
 *   • The overlap checker (Step 7) ignores cancelled bookings, making
 *     those dates immediately available for new reservations.
 *
 * Guard order — fail-fast, flash + redirect on each failure:
 *   1. Booking exists                (hard 404 if not)
 *   2. Caller is the booking's guest (403-equivalent flash + redirect)
 *   3. Booking is not already cancelled
 */
const cancelBooking = async (req, res) => {

    const { id } = req.params;

    // ── Step 1 : Find the booking by its _id ──────────────────────────────────
    //
    // Using findById instead of findOne({ _id: id }) for clarity.
    // We do NOT populate anything — we only need the raw ObjectId fields
    // to run equality checks, which avoids an unnecessary DB join.
    const booking = await Booking.findById(id);

    if (!booking) {
        throw new ExpressError(404, "Booking not found.");
    }

    // Redirect target reused for both authorization failures below.
    // Sending the guest back to their bookings list is the safest UX
    // choice — we cannot redirect to the listing because an attacker
    // hitting a foreign booking id would get a useful URL leak.
    const redirectBack = "/bookings";

    // ── Step 2 : Caller must be the guest who made this booking ──────────────
    //
    // booking.guest is an ObjectId. Mongoose ObjectId.equals() handles the
    // ObjectId ↔ ObjectId comparison correctly — plain === would fail
    // because two distinct ObjectId instances are never reference-equal.
    if (!booking.guest.equals(req.user._id)) {
        req.flash("error", "You are not authorized to cancel this booking.");
        return res.redirect(redirectBack);
    }

    // ── Step 3 : Guard against double-cancellation ────────────────────────────
    //
    // If the guest somehow submits the cancel form twice (e.g. via the
    // browser back button or a duplicate request), we return a clear
    // message rather than silently re-saving an unchanged document.
    if (booking.bookingStatus === "cancelled") {
        req.flash("error", "This booking has already been cancelled.");
        return res.redirect(redirectBack);
    }

    // ── Step 4 : Soft-cancel — update status, preserve the document ──────────
    //
    // Setting bookingStatus to "cancelled" is the only mutation.
    // All financial fields (pricePerNight, totalNights, totalPrice) and
    // all reference fields (listing, guest, host) are kept intact so
    // both parties can see the full history of what was booked and for
    // how much. Timestamps.updatedAt is refreshed automatically because
    // the schema has { timestamps: true }.
    booking.bookingStatus = "cancelled";
    await booking.save();

    // ── Step 5 : Success ──────────────────────────────────────────────────────
    req.flash("success", "Booking cancelled successfully.");
    res.redirect("/bookings");
};


// ─── Exports ──────────────────────────────────────────────────────────────────
export default {
    showBookingForm,
    createBooking,
    showMyBookings,
    cancelBooking,
};
