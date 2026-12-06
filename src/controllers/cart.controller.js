import mongoose from "mongoose";
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";

const calculateTotal = (items) => {
  return items.reduce((sum, item) => {
    if (!item.product) return sum;
    return sum + item.product.price * item.quantity;
  }, 0);
};

const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
      "name price image stock category"
    );

    if (!cart) {
      return res.status(200).json({
        items: [],
        totalAmount: 0,
      });
    }

    const totalAmount = calculateTotal(cart.items);

    return res.status(200).json({
      cart,
      totalAmount,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const qty = Number(quantity);
    if (qty < 1) {
      return res.status(400).json({ error: "Quantity must be at least 1" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.stock < qty) {
      return res.status(400).json({ error: "Insufficient product stock" });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [{ product: productId, quantity: qty }],
      });
    } else {
      const existingIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId
      );

      if (existingIndex > -1) {
        const updatedQty = cart.items[existingIndex].quantity + qty;
        if (product.stock < updatedQty) {
          return res.status(400).json({ error: "Exceeds available stock" });
        }
        cart.items[existingIndex].quantity = updatedQty;
      } else {
        cart.items.push({ product: productId, quantity: qty });
      }

      await cart.save();
    }

    const populatedCart = await Cart.findById(cart._id).populate(
      "items.product",
      "name price image stock category"
    );

    return res.status(200).json({
      message: "Item added to cart",
      cart: populatedCart,
      totalAmount: calculateTotal(populatedCart.items),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const qty = Number(quantity);
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ error: "Product not in cart" });
    }

    if (qty <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      const product = await Product.findById(productId);
      if (!product || product.stock < qty) {
        return res.status(400).json({ error: "Insufficient stock" });
      }
      cart.items[itemIndex].quantity = qty;
    }

    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate(
      "items.product",
      "name price image stock category"
    );

    return res.status(200).json({
      message: "Cart updated",
      cart: populatedCart,
      totalAmount: calculateTotal(populatedCart.items),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );
    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate(
      "items.product",
      "name price image stock category"
    );

    return res.status(200).json({
      message: "Item removed from cart",
      cart: populatedCart,
      totalAmount: calculateTotal(populatedCart.items),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export { getCart, addToCart, updateCartItem, removeFromCart };