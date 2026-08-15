import express from "express";
import wrapAsync from "../utils/wrapAsync.js";
import flash from "connect-flash";
import passport from "passport";
import { isLoggedIn, saveRedirectUrl } from "../middleware.js";
import userController from "../controllers/user.js";



const router = express.Router();

router.use(flash());



/* Signup */
router.route("/signup")
.get((req, res) => {
    res.render("users/signup");
})
.post(wrapAsync(userController.signup));


/* Login */
router.route("/login")
.get((req, res) => {
    res.render("users/login");
})
.post(
    saveRedirectUrl,
    passport.authenticate("local", {
        failureRedirect: "/user/login",
        failureFlash: "Invalid username or password."
    }),
    userController.login
);


// Logout route
router.post("/logout", userController.logout);


// ─── User Profile ────────────────────────────────────────────────────────────
// GET /user/profile → shared profile page for both clients and hosts
router.get("/profile", isLoggedIn, wrapAsync(userController.showProfile));

// GET /user/profile/edit → show unified edit profile form
router.get("/profile/edit", isLoggedIn, wrapAsync(userController.renderEditProfile));

// PUT /user/profile → update profile data
router.put("/profile", isLoggedIn, wrapAsync(userController.updateProfile));


export default router;
