const express = require("express");
const router = express.Router();
const { Get, Post, Put, Delete } = require("../controller/transaction.controller");

router.get("/", Get);
router.post("/", Post);
router.put("/:id", Put);
router.delete("/:id", Delete);

module.exports = router;