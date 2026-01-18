const express = require("express");
const fs = require("fs");
const router = express.Router();

router.post("/", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));
  const product = { id: Date.now(), ...req.body };
  data.products.push(product);
  fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
  res.status(201).json(product);
});

router.get("/", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));
  res.json(data.products);
});

module.exports = router;