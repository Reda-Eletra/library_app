const express = require("express");
const dotenv = require("dotenv");
const userrouter = require("./routes/userRoute");
const bookrouter = require("./routes/bookRoute");
const borrowrouter = require("./routes/borrowRoute");

dotenv.config();
const pool = require("./dp/db");
const app = express();
app.use(express.json());

pool.query("select now()", (err, res) => {
  if (err) {
    console.log(err);
  } else {
    console.log("database connected");
  }
});

app.use("/user", userrouter);
app.use("/book", bookrouter);
app.use("/borrow", borrowrouter);

app.listen(process.env.port, () => {
  console.log(`server is running on port ${process.env.port}`);
});
