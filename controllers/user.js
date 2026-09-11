const Listing = require("../models/listing.js");
const User = require("../models/user.js");

module.exports.user = async (req, res, next) => {
  let { username, password, email } = req.body;

  const newUser = new User({ email, username });
  const registeredUser = await User.register(newUser, password);

  req.login(registeredUser, (err) => {
    if (err) {
      return next(err);
    }

    req.flash("success", "Welcome back to WonderPlace!");

    let redirectUrl = res.locals.redirectUrl || "/listings";
    delete req.session.redirectUrl;

    res.redirect(redirectUrl);
  });
};
