import Host    from "../models/host.js";
import User    from "../models/user.js";
import Listing from "../models/listing.js";
import Booking from "../models/booking.js";


// GET /host
// If user is already a host → redirect to dashboard.
// Otherwise render the registration form.
const showRegisterForm = async (req, res) => {
    if (req.user.role === "host") {
        req.flash("error", "You are already registered as a Host.");
        return res.redirect("/host/dashboard");
    }
    res.render("host/register");
};


// POST /host
// Guard: prevent duplicate Host creation.
// Creates a Host document and upgrades the user's role to "host".
const registerHost = async (req, res) => {
    // Duplicate guard — user-friendly check before hitting the DB unique index
    const existingHost = await Host.findOne({ user: req.user._id });
    if (existingHost) {
        req.flash("error", "You already have a Host profile.");
        return res.redirect("/host/dashboard");
    }

    const { bio, city } = req.body;

    // Create the Host profile linked to the logged-in user
    const host = new Host({
        user: req.user._id,
    });
    await host.save();

    // Upgrade the user's role from "client" → "host" and optionally save their bio and city
    await User.findByIdAndUpdate(req.user._id, { 
        role: "host",
        ...(bio && { bio }),
        ...(city && { city })
    });

    req.flash("success", "Welcome! You are now a WonderLust Host 🎉");
    res.redirect("/host/dashboard");
};


// GET /host/dashboard
const showDashboard = async (req, res) => {
    const hostProfile = await Host.findOne({ user: req.user._id });
    // Fetch this host's listings (owner = User._id, unchanged from Step 1 decision)
    const myListings = await Listing.find({ owner: req.user._id }).sort({ _id: -1 }).limit(5);

    res.render("host/dashboard", { hostProfile, myListings });
};


// GET /host/listings
// Dedicated page — shows ALL listings owned by the logged-in host
const showMyListings = async (req, res) => {
    const myListings = await Listing.find({ owner: req.user._id }).sort({ _id: -1 });

    const totalListings = myListings.length;
    let newestListingDate = "N/A";

    if (totalListings > 0) {
        const newestDate = myListings[0]._id.getTimestamp();
        newestListingDate = newestDate.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }

    res.render("host/myListings", { myListings, totalListings, newestListingDate });
};


// GET /host/profile
// Shows host profile with user info, host details, and computed statistics.
// Statistics are calculated dynamically — never stored in the database.
const showProfile = async (req, res) => {
    const hostProfile = await Host.findOne({ user: req.user._id });

    // Total listing count — computed via countDocuments, not stored
    const totalListings = await Listing.countDocuments({ owner: req.user._id });

    // Newest listing date — extracted from the most-recent listing's ObjectId timestamp
    let newestListingDate = "N/A";
    if (totalListings > 0) {
        const newestListing = await Listing.findOne({ owner: req.user._id }).sort({ _id: -1 });
        newestListingDate = newestListing._id.getTimestamp().toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }

    res.render("host/profile", { hostProfile, totalListings, newestListingDate });
};


// Old edit profile methods were removed.


// GET /host/bookings
// Fetches every Booking whose host field matches the logged-in user.
// Sorted newest-first (createdAt: -1) so the most recent reservation
// is always at the top of the page.
//
// Populates:
//   listing – provides image, title, location, country, _id for the card.
//   guest   – projection "username" only; avoids pulling password hashes
//             or any other sensitive User fields.
const showHostBookings = async (req, res) => {
    const bookings = await Booking
        .find({ host: req.user._id })       // scope: only this host's bookings
        .sort({ createdAt: -1 })            // newest booking first
        .populate("listing")               // full listing doc for card display
        .populate("guest", "username");    // guest username only

    res.render("host/hostBookings", { bookings });
};


export default { showRegisterForm, registerHost, showDashboard, showMyListings, showProfile, showHostBookings };
