import { Request, Response } from "express";
import uploadImageOnCloudinary from "../utils/imageUpload";
import { Menu } from "../models/menu.model";
import { Restaurant } from "../models/restaurant.model";
import mongoose from "mongoose";

export const addMenu = async (req:Request, res:Response): Promise<void> => {
    try {
        const {name, description, price, category} = req.body;
        const file = req.file;
        if(!file){
            res.status(400).json({
                success:false,
                message:"Image is required"
            });
            return;
        };
        const imageUrl = await uploadImageOnCloudinary(file as Express.Multer.File);
        const menu = await Menu.create({
            name , 
            description,
            price,
            image:imageUrl,
            category
        });
        const restaurant = await Restaurant.findOne({user:req.id});
        if(restaurant){
            restaurant.menus.push(menu._id as any);
            await restaurant.save();
        }

        res.status(201).json({
            success:true,
            message:"Menu added successfully",
            menu
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"}); 
    }
}

export const getMenuById = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: "Invalid menu id" });
            return;
        }

        // Ensure the menu belongs to the logged-in restaurant owner
        const restaurant = await Restaurant.findOne({ user: req.id }).select("menus");
        if (!restaurant) {
            res.status(404).json({ success: false, message: "Restaurant not found" });
            return;
        }

        const isOwned = restaurant.menus.some((m: any) => String(m) === String(id));
        if (!isOwned) {
            res.status(403).json({ success: false, message: "Not authorized to access this menu" });
            return;
        }

        const menu = await Menu.findById(id);
        if (!menu) {
            res.status(404).json({ success: false, message: "Menu not found" });
            return;
        }

        res.status(200).json({ success: true, menu });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const editMenu = async (req:Request, res:Response): Promise<void> => {
    try {
        const {id} = req.params;
        const {name, description, price, category} = req.body;
        const file = req.file;
        const menu = await Menu.findById(id);
        if(!menu){
            res.status(404).json({
                success:false,
                message:"Menu not found!"
            });
            return;
        }
        if(name) menu.name = name;
        if(description) menu.description = description;
        if(price) menu.price = price;
        if(category) menu.category = category;

        if(file){
            const imageUrl = await uploadImageOnCloudinary(file as Express.Multer.File);
            menu.image = imageUrl;
        }
        await menu.save();

        res.status(200).json({
            success:true,
            message:"Menu updated",
            menu,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"}); 
    }
}

export const deleteMenu = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        // Remove menu from Menu collection
        const menu = await Menu.findByIdAndDelete(id);
        if (!menu) {
            res.status(404).json({
                success: false,
                message: "Menu not found!"
            });
            return;
        }
        // Remove menu reference from Restaurant.menus
        await Restaurant.updateOne(
            { menus: id },
            { $pull: { menus: id } }
        );
        res.status(200).json({
            success: true,
            message: "Menu deleted successfully"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getMenus = async (req: Request, res: Response): Promise<void> => {
    try {
        const restaurant = await Restaurant.findOne({ user: req.id }).populate('menus');
        if (!restaurant) {
            res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            menus: restaurant.menus
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const updateMenuAvailability = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { isAvailable } = req.body;
        
        const menu = await Menu.findById(id);
        if (!menu) {
            res.status(404).json({
                success: false,
                message: "Menu not found"
            });
            return;
        }
        
        menu.isAvailable = isAvailable;
        await menu.save();
        
        res.status(200).json({
            success: true,
            message: "Menu availability updated"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error" });
    }
};
