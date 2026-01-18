const express = require("express");
const fs = require("fs");
const router = express.Router();

router.post("/", (req, res) => {
  const { productId, quantity } = req.body;
  const data = JSON.parse(fs.readFileSync("db.json"));
  const product = data.products.find(p => p.id === productId);

  if (!product) return res.status(404).json({ message: "Product not found" });
  if (product.stock === 0 || quantity > product.stock)
    return res.status(400).json({ message: "Insufficient stock" });

  const order = {
    id: Date.now(),
    productId,
    quantity,
    totalAmount: product.price * quantity,
    status: "placed",
    createdAt: new Date().toISOString().split("T")[0]
  };

  product.stock -= quantity;
  data.orders.push(order);
  fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
  res.status(201).json(order);
});

router.get("/", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));
  res.json(data.orders);
});

router.delete("/:id", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));
  const order = data.orders.find(o => o.id == req.params.id);

  if (!order) return res.status(404).json({ message: "Not found" });
  if (order.status === "cancelled")
    return res.status(400).json({ message: "Already cancelled" });

  const today = new Date().toISOString().split("T")[0];
  if (order.createdAt !== today)
    return res.status(400).json({ message: "Cannot cancel" });

  order.status = "cancelled";
  const product = data.products.find(p => p.id === order.productId);
  product.stock += order.quantity;

  fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
  res.json(order);
});

router.patch("/change-status/:id", (req, res) => {
  const { status } = req.body;
  const data = JSON.parse(fs.readFileSync("db.json"));
  const order = data.orders.find(o => o.id == req.params.id);

  const flow = { placed: "shipped", shipped: "delivered" };

  if (!order) return res.status(404).json({ message: "Not found" });
  if (order.status === "cancelled" || order.status === "delivered")
    return res.status(400).json({ message: "Invalid" });

  if (flow[order.status] !== status)
    return res.status(400).json({ message: "Wrong flow" });

  order.status = status;
  fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
  res.json(order);
});

module.exports = router;