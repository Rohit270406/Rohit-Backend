import { Router } from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
} from "../controllers/cart.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/").get(getCart).post(addToCart);

router
  .route("/item/:productId")
  .patch(updateCartItem)
  .delete(removeFromCart);

export default router;