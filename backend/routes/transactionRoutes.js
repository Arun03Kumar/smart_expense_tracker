const express = require("express");

const router = express.Router();

const {
  addTransaction,
  getTransactions,
  deleteTransaction,
  updateTransaction,
} = require("../controllers/transactionController");

// GET all
router.get("/", getTransactions);

// POST add
router.post("/", addTransaction);

// DELETE
router.delete("/:id", deleteTransaction);

// UPDATE
router.put("/:id", updateTransaction);

module.exports = router;
