import express from "express"
import cors from "cors"
import dotenv from "dotenv/config"
import mongoose from "mongoose"
import bcrypt from "bcrypt"
import userModel from "./models/user.js"
import itemModel from "./models/item.js"
import categoryModel from "./models/category.js"
import rentalRequestModel from "./models/rentalRequest.js"

const EasyRentApp = new express()

EasyRentApp.use(express.json())
EasyRentApp.use(cors())


EasyRentApp.listen(process.env.PORT, async () => {
    try {
        console.log(`Server running at port ${process.env.PORT}`)
        await mongoose.connect(`mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.CLUSTER}/${process.env.DB}`)
        console.log("Database connected !")
    } catch (err) {
        console.log(err)
    }
})


EasyRentApp.get("/", (req, res) => {
    res.send("EasyRent server is running")
})


EasyRentApp.post("/addUser", async (req, res) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase()
        const userName = (req.body.userName || "").trim()
        const password = req.body.password || ""
        if (!/^\S+@\S+\.\S+$/.test(email)) {
            return res.status(400).send({ message: "Please enter a valid email." })
        }
        if (userName === "") {
            return res.status(400).send({ message: "Name is required." })
        }
        if (password.length < 6) {
            return res.status(400).send({ message: "Password must be at least 6 characters." })
        }
        const myResult = await userModel.findOne({ $or: [{ email: email }, { userName: userName }] })
        if (myResult) {
            return res.status(400).send({ message: "User already exist!" })
        }
        const encryptedPassword = await bcrypt.hash(password, 10)
        await userModel.create({ email: email, password: encryptedPassword, userName: userName })
        res.send({ message: "New User Added!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.post("/userLogin", async (req, res) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase()
        const myResult = await userModel.findOne({ email: email })
        if (myResult) {
            const chkPassword = await bcrypt.compare(req.body.password || "", myResult.password)
            if (chkPassword) {
                res.send({ currentUser: { email: myResult.email, userName: myResult.userName }, message: "Login Success !" })
            } else {
                res.status(400).send({ message: "Wrong email or password." })
            }
        } else {
            res.status(400).send({ message: "Wrong email or password." })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


const conditions = ["New", "Like New", "Good", "Fair"]

const checkItem = async (item) => {
    const errors = []
    if (!item.name || item.name.trim() === "") errors.push("Name is required.")
    if (!item.description || item.description.trim() === "") errors.push("Description is required.")
    if (!item.locationName || item.locationName.trim() === "") errors.push("Location is required.")
    if (!conditions.includes(item.condition)) errors.push("Condition must be New, Like New, Good or Fair.")
    if (typeof item.pricePerDay !== "number" || item.pricePerDay <= 0) errors.push("Price per day must be a number bigger than 0.")
    if (item.lat != null || item.lng != null) {
        if (typeof item.lat !== "number" || item.lat < -90 || item.lat > 90 ||
            typeof item.lng !== "number" || item.lng < -180 || item.lng > 180) {
            errors.push("Location coordinates are not valid.")
        }
    }
    const category = await categoryModel.findOne({ name: item.category, isActive: true })
    if (!category) errors.push("Category does not exist.")
    return errors
}


EasyRentApp.get("/allItems", async (req, res) => {
    try {
        const myResult = await itemModel.find().sort({ createdAt: -1 })
        res.send({ allItems: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.get("/loadItem/:itemId", async (req, res) => {
    try {
        const myResult = await itemModel.findById(req.params.itemId)
        if (myResult) {
            res.send({ message: "Item Loaded!", itemToEdit: myResult })
        } else {
            res.status(404).send({ message: "Item not found!", itemToEdit: null })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.get("/getItems/:owner", async (req, res) => {
    try {
        const myResult = await itemModel.find({ owner: req.params.owner })
        res.send({ userItems: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.post("/addItem", async (req, res) => {
    try {
        const errors = await checkItem(req.body)
        if (!req.body.owner) errors.push("Owner is required.")
        if (errors.length > 0) {
            return res.status(400).send({ message: errors.join(" ") })
        }
        await itemModel.create(req.body)
        await categoryModel.updateOne({ name: req.body.category }, { $inc: { itemCount: 1 } })
        res.send({ message: "Item Added !" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.put("/editItem/:itemId", async (req, res) => {
    try {
        const oldItem = await itemModel.findById(req.params.itemId)
        if (!oldItem) {
            return res.status(404).send({ message: "Item not found!" })
        }
        if (oldItem.owner !== req.body.owner) {
            return res.status(403).send({ message: "Only the owner can edit this item." })
        }
        const errors = await checkItem(req.body)
        if (errors.length > 0) {
            return res.status(400).send({ message: errors.join(" ") })
        }
        await itemModel.findByIdAndUpdate({ _id: req.params.itemId }, req.body)
        if (oldItem.category !== req.body.category) {
            await categoryModel.updateOne({ name: oldItem.category }, { $inc: { itemCount: -1 } })
            await categoryModel.updateOne({ name: req.body.category }, { $inc: { itemCount: 1 } })
        }
        res.send({ message: "Item Updated!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.delete("/deleteItem/:itemId/:owner", async (req, res) => {
    try {
        const myResult = await itemModel.findById(req.params.itemId)
        if (!myResult) {
            return res.status(404).send({ message: "Item not found!" })
        }
        if (myResult.owner !== req.params.owner) {
            return res.status(403).send({ message: "Only the owner can delete this item." })
        }
        await itemModel.findByIdAndDelete(req.params.itemId)
        await rentalRequestModel.deleteMany({ itemId: req.params.itemId })
        await categoryModel.updateOne({ name: myResult.category }, { $inc: { itemCount: -1 } })
        res.send({ message: "Item Deleted!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.get("/allCategories", async (req, res) => {
    try {
        const myResult = await categoryModel.find({ isActive: true })
        res.send({ allCategories: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


const oneDay = 1000 * 60 * 60 * 24

EasyRentApp.post("/addRequest", async (req, res) => {
    try {
        const item = await itemModel.findById(req.body.itemId)
        if (!item) {
            return res.status(404).send({ message: "Item not found!" })
        }
        if (!item.isAvailable) {
            return res.status(400).send({ message: "This item is not available." })
        }
        if (item.owner === req.body.renter) {
            return res.status(400).send({ message: "You cannot rent your own item." })
        }

        const startDate = new Date(req.body.startDate)
        const endDate = new Date(req.body.endDate)
        const today = new Date(new Date().toISOString().slice(0, 10))
        if (isNaN(startDate) || isNaN(endDate)) {
            return res.status(400).send({ message: "Please choose a start date and an end date." })
        }
        if (startDate < today) {
            return res.status(400).send({ message: "The start date cannot be in the past." })
        }
        if (startDate >= endDate) {
            return res.status(400).send({ message: "The start date must be before the end date." })
        }

        const overlap = await rentalRequestModel.findOne({
            itemId: item._id,
            status: "accepted",
            startDate: { $lt: endDate },
            endDate: { $gt: startDate }
        })
        if (overlap) {
            return res.status(400).send({ message: "The item is already rented on these dates." })
        }

        // dummy payment: the website sends isPaid after the payment window is accepted
        if (req.body.isPaid !== true) {
            return res.status(400).send({ message: "Payment is required." })
        }

        const days = (endDate - startDate) / oneDay
        const totalPrice = days * item.pricePerDay

        await rentalRequestModel.create({
            itemId: item._id,
            itemName: item.name,
            renter: req.body.renter,
            owner: item.owner,
            startDate: startDate,
            endDate: endDate,
            totalPrice: totalPrice,
            isPaid: true
        })
        res.send({ message: `Payment Accepted ! Request Sent ! Total price: ${totalPrice} OMR` })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.get("/sentRequests/:renter", async (req, res) => {
    try {
        const myResult = await rentalRequestModel.find({ renter: req.params.renter }).sort({ createdAt: -1 })
        res.send({ sentRequests: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.get("/receivedRequests/:owner", async (req, res) => {
    try {
        const myResult = await rentalRequestModel.find({ owner: req.params.owner }).sort({ createdAt: -1 })
        res.send({ receivedRequests: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.put("/updateRequest/:requestId", async (req, res) => {
    try {
        const request = await rentalRequestModel.findById(req.params.requestId)
        if (!request) {
            return res.status(404).send({ message: "Request not found!" })
        }
        if (request.owner !== req.body.owner) {
            return res.status(403).send({ message: "Only the owner can accept or reject." })
        }
        if (req.body.status !== "accepted" && req.body.status !== "rejected") {
            return res.status(400).send({ message: "Status must be accepted or rejected." })
        }
        if (req.body.status === "accepted") {
            const overlap = await rentalRequestModel.findOne({
                _id: { $ne: request._id },
                itemId: request.itemId,
                status: "accepted",
                startDate: { $lt: request.endDate },
                endDate: { $gt: request.startDate }
            })
            if (overlap) {
                return res.status(400).send({ message: "The item is already rented on these dates." })
            }
        }
        await rentalRequestModel.findByIdAndUpdate({ _id: req.params.requestId }, { status: req.body.status })
        res.send({ message: `Request ${req.body.status}!` })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


EasyRentApp.delete("/deleteRequest/:requestId/:renter", async (req, res) => {
    try {
        const request = await rentalRequestModel.findById(req.params.requestId)
        if (!request) {
            return res.status(404).send({ message: "Request not found!" })
        }
        if (request.renter !== req.params.renter) {
            return res.status(403).send({ message: "Only the renter can cancel this request." })
        }
        if (request.status !== "pending") {
            return res.status(400).send({ message: "Only pending requests can be cancelled." })
        }
        await rentalRequestModel.findByIdAndDelete(req.params.requestId)
        res.send({ message: "Request Cancelled!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})