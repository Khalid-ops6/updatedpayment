import mongoose from "mongoose"

const itemSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        description: { type: String, required: true },
        category: { type: String, required: true },
        condition: { type: String, required: true },
        locationName: { type: String, required: true },
        imageUrl: { type: String, default: "/images/camera.jpg" },
        owner: { type: String, required: true },
        pricePerDay: { type: Number, required: true },
        lat: { type: Number },
        lng: { type: Number },
        isAvailable: { type: Boolean, default: true }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const itemModel = new mongoose.model("ItemsTbl", itemSchema, "ItemsTbl")

export default itemModel
