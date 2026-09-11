const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

module.exports.review = async (req, res) => {
  let listing = await Listing.findById(req.params.id);

  let newReview = new Review({
    rating: req.body.rating,
    comment: req.body.comment,
    author: req.user._id,
  });

  await newReview.save();

  listing.reviews.push(newReview._id);

  await listing.save();

  req.flash("success", "Review created successfully");

  res.redirect(`/listings/${listing._id}`);
};

module.exports.destroy = async (req, res) => {
  const { id, reviewId } = req.params;

  await Listing.findByIdAndUpdate(id, {
    $pull: {
      reviews: reviewId,
    },
  });

  await Review.findByIdAndDelete(reviewId);

  req.flash("success", "Review deleted successfully!");

  res.redirect(`/listings/${id}`);
};
