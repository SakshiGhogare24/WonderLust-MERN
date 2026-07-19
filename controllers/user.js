//imports
import User from "../models/user.js";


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

// Export the functions
export default { signup, login, logout };