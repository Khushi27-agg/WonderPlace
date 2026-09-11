const Joi = require("joi");
module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().required().min(0),
    location: Joi.string().required(),
    country: Joi.string().required(),
    filter: Joi.string()
      .valid(
        "Trending",
        "Top Rated",
        "Rooms",
        "Beach",
        "Mountain",
        "Arctic",
        "Holiday",
        "OMG",
        "Surfing",
        "Castle",
        "Lakefront",
        "City",
        "Nature",
        "Camping",
      )
      .required(),
    image: Joi.object({
      filename: Joi.string().allow(""),
      url: Joi.string().uri().allow(""),
    }).allow(null),
  }),
});

module.exports.reviewSchema = Joi.object({
  rating: Joi.number().min(1).max(5).required(),
  comment: Joi.string().required(),
});
