import express from "express";
const router = express.Router();

// utilities & middleware
import wrapAsync    from "../utils/wrapAsync.js";
import { isLoggedIn } from "../middleware.js";

// controller
import bookingController from "../controllers/booking.js";


// ─── Booking Routes ───────────────────────────────────────────────────────────

/**
 * GET /bookings/new/:listingId
 * Show the booking form for a specific listing.
 * isLoggedIn: only authenticated guests may initiate a booking.
 */
router.get(
    "/new/:listingId",
    isLoggedIn,
    wrapAsync(bookingController.showBookingForm)
);


/**
 * POST /bookings
 * Submit the booking form to create a new Booking document.
 * isLoggedIn: ensures req.user is available for guest/host assignment.
 */
router.post(
    "/",
    isLoggedIn,
    wrapAsync(bookingController.createBooking)
);


/**
 * GET /bookings
 * Display all bookings that belong to the currently logged-in user.
 * isLoggedIn: the query is scoped to req.user._id.
 */
router.get(
    "/",
    isLoggedIn,
    wrapAsync(bookingController.showMyBookings)
);


/**
 * DELETE /bookings/:id
 * Soft-cancel a booking (sets bookingStatus → "cancelled").
 * isLoggedIn: ownership check in Step 3 will use req.user._id.
 * method-override (_method=DELETE) must be active in app.js — it already is.
 */
router.delete(
    "/:id",
    isLoggedIn,
    wrapAsync(bookingController.cancelBooking)
);


export default router;
