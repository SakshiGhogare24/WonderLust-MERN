import express from "express";
import multer from "multer";
import wrapAsync from "../utils/wrapAsync.js";
import hostController from "../controllers/host.js";
import { isLoggedIn, isHost } from "../middleware.js";
import { storage } from "../cloudConfig.js";

const router = express.Router();

// Reuse the shared Cloudinary storage — no second config needed
const upload = multer({ storage });


// GET  /host         → Show registration form  (login required)
// POST /host         → Register as host         (login required)
router.route("/")
    .get(isLoggedIn, wrapAsync(hostController.showRegisterForm))
    .post(isLoggedIn, wrapAsync(hostController.registerHost));


// GET /host/dashboard → Host dashboard          (login + host role required)
router.get("/dashboard", isLoggedIn, isHost, wrapAsync(hostController.showDashboard));


// GET /host/listings  → All host's own listings (login + host role required)
router.get("/listings", isLoggedIn, isHost, wrapAsync(hostController.showMyListings));


// GET  /host/profile       → View host profile    (login + host role required)
router.get("/profile", isLoggedIn, isHost, wrapAsync(hostController.showProfile));


// GET /host/bookings → All bookings received for this host's listings (login + host role required)
router.get("/bookings", isLoggedIn, isHost, wrapAsync(hostController.showHostBookings));


export default router;
