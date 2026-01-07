require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { requirePermission } = require("./rbacMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 ABSOLUTE FIRST MIDDLEWARE
app.use((req, res, next) => {
  console.log("RAW headers:", req.headers);
  const userId = req.headers["x-user-id"];
  if (userId) {
    req.user = { id: Number(userId) };
  }
  console.log("req.user after auth:", req.user);
  next();
});

// TEST ROUTE (NO RBAC)
app.get("/test-auth", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthenticated" });
  }
  res.json({ message: "Authenticated", user: req.user });
});

// PROTECTED ROUTES
app.get("/batteries", requirePermission("read", "batteries"), (req, res) => {
  res.json({ message: "You have read access to batteries" });
});

app.post("/batteries", requirePermission("write", "batteries"), (req, res) => {
  res.json({ message: "Battery created" });
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
