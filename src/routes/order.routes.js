import { Router } from "express";
import {
  placeOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import { verifyJWT, isAdmin } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/").post(placeOrder).get(isAdmin, getAllOrders);

router.route("/my-orders").get(getMyOrders);

router.route("/:id/status").patch(isAdmin, updateOrderStatus);

export default router;