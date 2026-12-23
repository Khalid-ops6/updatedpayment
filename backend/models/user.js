import mongoose from "mongoose"

const userSchema = new mongoose.Schema(
    {
        email: { type: String, required: true },
        password: { type: String, required: true },
        userName: { type: String, required: true }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const userModel = new mongoose.model("UsersTbl", userSchema, "UsersTbl")

export default userModel
