const express = require("express");
const dotenv = require("dotenv")
const connectDB = require("./config/db.js");
dotenv.config();
connectDB();

const app = express();
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes.js"));

app.use("/api/bugs", require("./routes/bugRoutes.js"));

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
