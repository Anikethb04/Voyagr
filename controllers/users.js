const User = require("../models/user.js");

// Render Signup Form
module.exports.renderSignupForm = (req, res) => {
    res.render("user/signup.ejs");
};

// Signup Route
module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);
        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }
            req.flash("success", "Welcome to Voyagr!");
            // Save session before redirecting to ensure flash message persists
            req.session.save((err) => {
                if (err) {
                    console.error('Session save error:', err);
                }
                res.redirect("/listings");
            });
        });
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
};

// Render Login Form
module.exports.renderLoginForm = (req, res) => {
    res.render("user/login.ejs");
};

// Passport Authentication Login 
module.exports.login = async (req, res) => {
    req.flash("success","Welcome back to Voyagr!");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    // Save session before redirecting to ensure flash message persists
    req.session.save((err) => {
        if (err) {
            console.error('Session save error:', err);
        }
        res.redirect(redirectUrl);
    });
};

// Logout 
module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) { 
            return next(err); 
        }  
        req.flash("success", "You are logged out!");
        res.redirect("/listings");
    });
};
