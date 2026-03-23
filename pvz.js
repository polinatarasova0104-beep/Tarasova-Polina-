const express = require('express');
const router = express.Router();
const db = require('../db/db');

router.get("/", (req, res) => {
  const pvz = db.prepare("SELECT * FROM pvz").all();
  res.json(pvz);
});

module.exports = router;