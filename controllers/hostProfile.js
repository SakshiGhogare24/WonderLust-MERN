import Host from "../models/host.js";
import Listing from "../models/listing.js";
import Booking from "../models/booking.js";
import ExpressError from "../utils/ExpressError.js";

const showPublicHostProfile = async (req, res) => {
    const { hostId } = req.params;
    
    // Fetch Host document and populate user
    const host = await Host.findById(hostId).populate("user");
    
    if (!host) {
        throw new ExpressError(404, "Host profile not found.");
    }

    // Fetch all listings owned by that user
    const listings = await Listing.find({ owner: host.user._id });

    // Host Statistics calculations
    const totalListings = await Listing.countDocuments({ owner: host.user._id });
    const totalConfirmedBookings = await Booking.countDocuments({ 
        host: host.user._id, 
        bookingStatus: "confirmed" 
    });
    const reviewsReceived = 0; // Coming Soon

    res.render("host/profilePublic.ejs", { 
        host, 
        listings, 
        totalListings, 
        totalConfirmedBookings, 
        reviewsReceived 
    });
};

export default { showPublicHostProfile };
