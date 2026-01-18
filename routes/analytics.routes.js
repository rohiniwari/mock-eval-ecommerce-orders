const express = require("express");
const fs = require("fs");
const router = express.Router();

router.get("/allorders", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));
  res.json({ count: data.orders.length, orders: data.orders.map(o => o) });
});

router.get("/cancelled-orders", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));
  const cancelled = data.orders.filter(o => o.status === "cancelled");
  res.json({ count: cancelled.length, cancelled });
});

router.get("/shipped", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));
  const shipped = data.orders.filter(o => o.status === "shipped");
  res.json({ count: shipped.length, shipped });
});

router.get("/total-revenue/:productId", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));
  const product = data.products.find(p => p.id == req.params.productId);
  if (!product) return res.status(404).json({ message: "Not found" });

  const totalRevenue = data.orders
    .filter(o => o.productId == product.id && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.quantity * product.price, 0);

  res.json({ totalRevenue });
});

router.get("/alltotalrevenue", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));

  const totalRevenue = data.orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, o) => {
      const p = data.products.find(p => p.id === o.productId);
      return sum + o.quantity * p.price;
    }, 0);

  res.json({ totalRevenue });
});

module.exports = router;