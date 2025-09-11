import mongoose, { Document } from "mongoose";
import Razorpay from "razorpay";

type DeliveryDetails = {
    email: string;
    name: string;
    address: string;
    city: string;
}

type CartItems = {
    menuId: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
}[]

export interface IOrder extends Document {
    user: mongoose.Schema.Types.ObjectId;
    restaurant: mongoose.Schema.Types.ObjectId;
    deliveryDetails: DeliveryDetails,
    cartItems: CartItems;
    totalAmount: number;
    status: "pending" | "confirmed" | "preparing" | "ready" | "outfordelivery" | "delivered"
    razorpayOrderId?: string;
    paymentMethod: "razorpay" | "cash_on_delivery";
    isPaid: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const orderSchema = new mongoose.Schema<IOrder>({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true
    },
    deliveryDetails:{
        email:{type:String, required:true},
        name:{type:String, required:true},
        address:{type:String, required:true},
        city:{type:String, required:true},
    },
    cartItems:[
        {
            menuId:{type:String, required:true},
            name:{type:String, required:true},
            image:{type:String, required:true},
            price:{type:Number, required:true},
            quantity:{type:Number, required:true},
        }
    ],
    totalAmount:Number,
    status:{
        type:String,
        enum:["pending" , "confirmed" , "preparing" , "ready" , "outfordelivery" , "delivered"],
        required:true
    },
    razorpayOrderId: { type: String },
    paymentMethod: {
        type: String,
        enum: ["razorpay", "cash_on_delivery"],
        default: "razorpay"
    },
    isPaid: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });
export const Order = mongoose.model("Order", orderSchema);
