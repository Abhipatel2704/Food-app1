import express from "express" 
import upload from "../middlewares/multer";
import {isAuthenticated} from "../middlewares/isAuthenticated";
import { addMenu, editMenu, deleteMenu, getMenus, updateMenuAvailability, getMenuById } from "../controller/menu.controller";

const router = express.Router();

router.route("/").get(isAuthenticated, getMenus);
router.route("/").post(isAuthenticated, upload.single("image"), addMenu);
router.route("/:id").get(isAuthenticated, getMenuById);
router.route("/:id").put(isAuthenticated, upload.single("image"), editMenu);
router.route("/:id").delete(isAuthenticated, deleteMenu);
router.route("/:id/availability").patch(isAuthenticated, updateMenuAvailability);
 
export default router;



