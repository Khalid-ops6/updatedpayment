import mongoose from "mongoose"

const rentalRequestSchema = new mongoose.Schema(
    {
        itemId: { type: String, required: true },
        itemName: { type: String, required: true },
        renter: { type: String, required: true },
        owner: { type: String, required: true },
        status: { type: String, default: "pending" },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        totalPrice: { type: Number, required: true },
        isPaid: { type: Boolean, default: false }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const rentalRequestModel = new mongoose.model("RentalRequestsTbl", rentalRequestSchema, "RentalRequestsTbl")

export default rentalRequestModel
