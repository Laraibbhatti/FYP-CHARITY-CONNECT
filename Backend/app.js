const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const passport = require("passport");

// Load env variables
dotenv.config();

// Connect Database
connectDB();

// Initialize app
const app = express();

/* ======================
   PASSPORT CONFIG
====================== */
require("./config/passport"); // <-- VERY IMPORTANT
app.use(passport.initialize());

/* ======================
    MIDDLEWARE
====================== */
// CORS: allow frontend origin and credentials for cookie-based auth
const clientOrigin = process.env.CLIENT_URL || process.env.FRONTEND_URL || 'http://localhost:3000';
app.use(
   cors({
      origin: clientOrigin,
      credentials: true
   })
);
app.use(helmet());
app.use(express.json());

/* ======================
   ROUTES
====================== */
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/stories", require("./routes/storyRoutes"));
app.use("/api/donations", require("./routes/donationRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/chatbot", require("./routes/chatbotRoutes"));
app.use("/api/news", require("./routes/newsRoutes"));
app.use("/api/contact", require("./routes/contactRoutes"));

/* ======================
   ERROR HANDLER
====================== */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!" });
});

/* ======================
   PRODUCTION FRONTEND
====================== */
if (process.env.NODE_ENV === "production") {
  const buildPath = path.join(__dirname, "..", "client", "build");
  app.use(express.static(buildPath));

  app.get("*", (req, res) => {
    res.sendFile(path.join(buildPath, "index.html"));
  });
}

module.exports = app;
