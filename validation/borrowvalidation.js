const joi = require("joi");

const borrowSchema = joi.object({
  book_Id: joi.string().uuid().required(),
  user_Id: joi.string().uuid().required(),
  return_date: joi.date().min(joi.ref("borrowDate")).required(),
});

module.exports = borrowSchema;
