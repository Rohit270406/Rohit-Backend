import { Router } from "express";
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";
import { verifyJWT, isAdmin } from "../middlewares/auth.middleware.js";

const router = Router();

router
  .route("/")
  .get(getAllProducts)
  .post(verifyJWT, isAdmin, createProduct);

router
  .route("/:id")
  .get(getProductById)
  .patch(verifyJWT, isAdmin, updateProduct)
  .delete(verifyJWT, isAdmin, deleteProduct);

export default router;