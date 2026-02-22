const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db.js");

dotenv.config();
connectDB();

const app = express();


const allowedOrigins = [
  "http://localhost:3000",
  process.env.CLIENT_URL, 
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error("CORS blocked"));
      }
    },
    credentials: true,
  })
);



app.use(express.json());


app.use("/api/auth", require("./routes/authRoutes.js"));
app.use("/api/bugs", require("./routes/bugRoutes.js"));
app.use("/api/dashboard", require("./routes/dashboardRoutes.js"));
app.use("/api/users", require("./routes/userRoutes.js"));



app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});



const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});