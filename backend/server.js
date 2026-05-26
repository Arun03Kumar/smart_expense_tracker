const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const cors = require("cors");

const transactionRoutes = require("./routes/transactionRoutes");

const app = express();
app.use(cors());

app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// Routes
app.use("/api/transactions", transactionRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
