const express = require("express");
const router = express.Router();
const { Get, GetStats, Post, Put, Delete } = require("../controller/transaction.controller");

router.get("/stats", GetStats);  // Admin system stats — MUST be before /:id routes
router.get("/", Get);
router.post("/", Post);
router.put("/:id", Put);
router.delete("/:id", Delete);

module.exports = router;