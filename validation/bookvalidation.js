const joi = require("joi");

const bookSchema = joi.object({
  title: joi.string().required(),
  author: joi.string().required(),
  description: joi.string().required(),
  price: joi.number().required(),
});

module.exports = bookSchema;
