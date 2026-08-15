//imports
import User from "../models/user.js";
import Booking from "../models/booking.js";
import Listing from "../models/listing.js";
import Host from "../models/host.js";


//signup
const signup = async (req, res, next) => {
    const { email, username, password } = req.body;

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
        req.flash("error", "An account with this email already exists.");
        return res.redirect("/user/signup");
    }

    const user = new User({ email, username });
    await User.register(user, password);

    req.login(user, (err) => {
        if (err) {
            return next(err);
        }
          req.flash("success", `Welcome, ${req.user.username}!`);
        res.redirect("/listings");
        });
    }

    //login
    const login =  (req, res) => {
        req.flash("success", `Welcome, ${req.user.username}!`);
        res.redirect(res.locals.redirectUrl || "/listings");
    }


    //logout
    const logout = (req, res, next) => {

    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "you logged out!");
        res.redirect("/listings");
    });
}


// ─── showProfile ─────────────────────────────────────────────────────────────
/**
 * Renders the unified User Profile page with live statistics.
 *
 * Statistics are always computed on-the-fly from MongoDB — they are
 * never stored in the User document, so they are always up-to-date.
 *
 * Counts calculated:
 *   1. bookingCount  — Booking.countDocuments({ guest: userId })
 *   2. wishlistCount — req.user.wishlist.length  (array already in memory,
 *                      no extra DB call needed)
 *   3. listingCount  — Listing.countDocuments({ owner: userId })
 *                      only computed when role === "host"
 */
const showProfile = async (req, res) => {
    const userId = req.user._id;

    // 1. Total bookings made by this user as a guest
    const bookingCount = await Booking.countDocuments({ guest: userId });

    // 2. Wishlist count — the wishlist array is already loaded on req.user
    //    by Passport's deserializeUser, so .length is free (no DB query).
    const wishlistCount = req.user.wishlist ? req.user.wishlist.length : 0;

    // 3. Listing count — only relevant for hosts
    let listingCount = 0;
    if (req.user.role === "host") {
        listingCount = await Listing.countDocuments({ owner: userId });
    }

    res.render("user/profile", {
        user: req.user,
        bookingCount,
        wishlistCount,
        listingCount
    });
};


// ─── Edit Profile ────────────────────────────────────────────────────────────

const renderEditProfile = async (req, res) => {
    let hostProfile = null;
    if (req.user.role === "host") {
        hostProfile = await Host.findOne({ user: req.user._id });
    }
    res.render("user/editProfile", { user: req.user, hostProfile });
};

const updateProfile = async (req, res) => {
    const { username, bio, city, country } = req.body;

    // Validate lengths server-side
    if (username && (username.length < 3 || username.length > 30)) {
        req.flash("error", "Username must be between 3 and 30 characters.");
        return res.redirect("/user/profile/edit");
    }
    if (bio && bio.length > 500) {
        req.flash("error", "Bio cannot exceed 500 characters.");
        return res.redirect("/user/profile/edit");
    }
    if (city && city.length > 50) {
        req.flash("error", "City cannot exceed 50 characters.");
        return res.redirect("/user/profile/edit");
    }
    if (country && country.length > 50) {
        req.flash("error", "Country cannot exceed 50 characters.");
        return res.redirect("/user/profile/edit");
    }

    try {
        const user = req.user;

        user.bio = bio ? bio.trim() : "";
        user.city = city ? city.trim() : "";
        user.country = country ? country.trim() : "";
        
        if (username && username.trim() !== user.username) {
            user.username = username.trim();
        }

        await user.save();

        req.flash("success", "Profile updated successfully.");
        res.redirect("/user/profile");
    } catch (err) {
        req.flash("error", err.message);
        res.redirect("/user/profile/edit");
    }
};

// Export the functions
export default { signup, login, logout, showProfile, renderEditProfile, updateProfile };