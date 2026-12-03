
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();

const PORT = process.env.PORT || 3000;

const { connectDB } = require("./src/config/db");
const productRoutes = require("./src/api/routes/Products.routes");
const categoriesRoutes = require("./src/api/routes/Categorys.routes");
const usersRoutes = require("./src/api/routes/Users.routes");
connectDB();

const router = express.Router();

app.use(express.json());
app.use(cors({
  origin: ["http://localhost:5500", "http://127.0.0.1:5500"]
}));
app.use("/", router);

// Routes
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/categories", categoriesRoutes);
app.use("/api/v1/users", usersRoutes);

app.use("*", (req, res, next) => {
  const error = new Error("Not Found");
  error.status = 404;
  next(error);
});

app.use((error, req, res, next) => {
  return res.status(error.status || 500).json(error.message || "Unexpected error");
});

app.listen(PORT, () => {
  console.log(`Server running in http://localhost:${PORT}`);
});
