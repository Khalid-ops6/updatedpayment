import dotenv from "dotenv/config"
import mongoose from "mongoose"
import bcrypt from "bcrypt"
import userModel from "./models/user.js"
import itemModel from "./models/item.js"
import categoryModel from "./models/category.js"
import rentalRequestModel from "./models/rentalRequest.js"

const users = [
    { email: "yahya@gmail.com", password: "yahya954", userName: "Yahya" },
    { email: "khalid@gmail.com", password: "khalid954", userName: "Khalid" }
]

const items = [
    { name: "Canon EOS 250D Camera", description: "DSLR camera with an 18-55mm lens, charger and bag.", category: "Cameras", pricePerDay: 8, condition: "Like New", isAvailable: true, locationName: "Al Khuwair, Muscat", lat: 23.588, lng: 58.406, imageUrl: "/images/camera.jpg", owner: "Khalid" },
    { name: "Mountain Bike", description: "21-speed mountain bike with helmet included.", category: "Bicycles", pricePerDay: 4, condition: "Good", isAvailable: true, locationName: "Qurum, Muscat", lat: 23.614, lng: 58.495, imageUrl: "/images/bike.jpg", owner: "Yahya" },
    { name: "Electric Drill Set", description: "Cordless drill with two batteries and 30 drill bits.", category: "Tools", pricePerDay: 3, condition: "Good", isAvailable: true, locationName: "Al Seeb, Muscat", lat: 23.67, lng: 58.189, imageUrl: "/images/drill.jpg", owner: "Khalid" },
    { name: "Folding Tables (set of 4)", description: "Plastic folding tables, good for parties and events.", category: "Furniture", pricePerDay: 6, condition: "Fair", isAvailable: true, locationName: "Ruwi, Muscat", lat: 23.599, lng: 58.545, imageUrl: "/images/tables.jpg", owner: "Yahya" },
    { name: "4-Person Camping Tent", description: "Waterproof tent, easy to set up in 10 minutes.", category: "Camping", pricePerDay: 5, condition: "Like New", isAvailable: true, locationName: "Al Amerat, Muscat", lat: 23.524, lng: 58.496, imageUrl: "/images/tent.jpg", owner: "Khalid" },
    { name: "HD Projector", description: "Full HD projector with HDMI cable and a 100 inch screen.", category: "Electronics", pricePerDay: 7, condition: "Good", isAvailable: true, locationName: "Al Khoudh, Muscat", lat: 23.598, lng: 58.17, imageUrl: "/images/projector.jpg", owner: "Yahya" },
    { name: "Camera Tripod", description: "Aluminium tripod, 160 cm, works with phones and cameras.", category: "Cameras", pricePerDay: 1.5, condition: "New", isAvailable: true, locationName: "Bausher, Muscat", lat: 23.56, lng: 58.4, imageUrl: "/images/tripod.jpg", owner: "Yahya" },
    { name: "Aluminium Step Ladder", description: "Aluminium step ladder with 5 steps.", category: "Tools", pricePerDay: 2, condition: "Fair", isAvailable: false, locationName: "Nizwa", lat: 22.933, lng: 57.533, imageUrl: "/images/ladder.jpg", owner: "Khalid" }
]

const categories = [
    { name: "Cameras", description: "Cameras, lenses and tripods.", isActive: true },
    { name: "Bicycles", description: "Bikes for the city and the mountains.", isActive: true },
    { name: "Tools", description: "Drills, ladders and tools for the house.", isActive: true },
    { name: "Furniture", description: "Tables and chairs for events.", isActive: true },
    { name: "Camping", description: "Tents and things for trips.", isActive: true },
    { name: "Electronics", description: "Projectors, speakers and screens.", isActive: true }
]

const requests = [
    { itemName: "Mountain Bike", renter: "Khalid", startDate: "2026-12-20", endDate: "2026-12-23", status: "pending", isPaid: false },
    { itemName: "HD Projector", renter: "Khalid", startDate: "2026-12-26", endDate: "2026-12-28", status: "accepted", isPaid: true },
    { itemName: "Camera Tripod", renter: "Khalid", startDate: "2026-12-29", endDate: "2027-01-02", status: "rejected", isPaid: false },
    { itemName: "Canon EOS 250D Camera", renter: "Yahya", startDate: "2026-12-21", endDate: "2026-12-24", status: "pending", isPaid: false },
    { itemName: "Electric Drill Set", renter: "Yahya", startDate: "2027-01-05", endDate: "2027-01-07", status: "accepted", isPaid: true },
    { itemName: "4-Person Camping Tent", renter: "Yahya", startDate: "2027-01-10", endDate: "2027-01-14", status: "pending", isPaid: false }
]

try {
    await mongoose.connect(`mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.CLUSTER}/${process.env.DB}`)
    console.log("Database connected !")

    await userModel.deleteMany()
    await itemModel.deleteMany()
    await categoryModel.deleteMany()
    await rentalRequestModel.deleteMany()

    for (const user of users) {
        user.password = await bcrypt.hash(user.password, 10)
    }
    const savedUsers = await userModel.insertMany(users)
    console.log(`Users added: ${savedUsers.length}`)

    const savedItems = await itemModel.insertMany(items)
    console.log(`Items added: ${savedItems.length}`)

    for (const category of categories) {
        category.itemCount = items.filter((item) => item.category === category.name).length
    }
    const savedCategories = await categoryModel.insertMany(categories)
    console.log(`Categories added: ${savedCategories.length}`)

    for (const request of requests) {
        const item = savedItems.find((i) => i.name === request.itemName)
        const days = (new Date(request.endDate) - new Date(request.startDate)) / (1000 * 60 * 60 * 24)
        request.itemId = item._id
        request.owner = item.owner
        request.totalPrice = days * item.pricePerDay
    }
    const savedRequests = await rentalRequestModel.insertMany(requests)
    console.log(`Rental requests added: ${savedRequests.length}`)
} catch (err) {
    console.log(err)
}

await mongoose.disconnect()
