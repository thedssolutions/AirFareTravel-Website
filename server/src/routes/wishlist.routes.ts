import { Router } from "express";
import {
  createWishlistItem,
  deleteWishlistItem,
  listWishlistItems,
} from "../controllers/wishlist.controller";
import { requireAuth } from "../middleware/auth";

export const wishlistRouter = Router();

wishlistRouter.use(requireAuth);
wishlistRouter.get("/", listWishlistItems);
wishlistRouter.post("/", createWishlistItem);
wishlistRouter.delete("/:id", deleteWishlistItem);
