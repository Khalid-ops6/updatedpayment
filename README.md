# EasyRent

EasyRent is a community website for renting everyday items such as cameras, bikes, tools and tents.
Owners list their items. Other people search for them and send rental requests, which the owner accepts or rejects.

CSSE4103 Full Stack Web Development project, Fall 2026.

## Links

| What | Link |
|---|---|
| Live website | https://easyrent-gloc.onrender.com |
| Live API | https://easyrent-backend-8zo9.onrender.com |
| Figma prototype | https://www.figma.com/proto/wTA7zvpTsNUj2uB84i4TAi?node-id=7-418&starting-point-node-id=7-418&scaling=scale-down |

The API runs on a free plan and sleeps when nobody uses it. The first visit can take about one minute.

## Technologies

- **Frontend:** React, Redux Toolkit, React Router, axios, reactstrap, Formik, Yup, Vite
- **Backend:** Node.js, Express, Mongoose, bcrypt
- **Database:** MongoDB Atlas
- **Testing:** Vitest, React Testing Library
- **Deployment:** Docker, Render

## Folder structure

```
EasyRent/
├── docker-compose.yml  starts the backend and frontend together
├── backend/
│   ├── index.js        all API routes, validation and business rules
│   ├── models/         user, item, category, rentalRequest
│   ├── seed.js         adds the sample data
│   └── Dockerfile
└── frontend/
    ├── src/comps/      pages and components
    ├── src/slice/      Redux slices (userSlice, itemSlice, requestSlice)
    ├── src/store/      Redux store
    ├── src/utils/      distance calculation
    ├── src/tests/      automated tests
    ├── nginx.conf      web server settings for Docker
    └── Dockerfile
```

## Settings

Create a file named `backend/.env` with your own MongoDB Atlas details:

```
PORT=5000
DB_USER=your_database_user
DB_PASSWORD=your_database_password
CLUSTER=your_cluster.mongodb.net
DB=EasyRentDB
```

This file is never uploaded to GitHub.

The frontend uses `http://localhost:5000` as the API address. To use another address, set `VITE_API_URL` before building.

## Run on your computer

Node.js 24 is needed. Use two terminals.

Terminal 1, the backend:

```
cd backend
npm install
npm run dev
```

Terminal 2, the frontend:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### Sample data

Run this inside `backend`:

```
npm run seed
```

**Warning:** this deletes everything in the database first, then adds the sample data.

| Sample user | Email | Password |
|---|---|---|
| Yahya | yahya@gmail.com | yahya954 |
| Khalid | khalid@gmail.com | khalid954 |

## Run with Docker

Create `backend/.env` first, then run this command from the main folder:

```
docker compose up -d --build
```

It starts two containers: `backend` (Express) and `frontend` (React website on nginx).

- Website: http://localhost:4000
- Server: http://localhost:5000

To stop them:

```
docker compose down
```

## Tests

```
cd frontend
npm test
```

| File | What it checks |
|---|---|
| `distance.test.js` | The distance between two places is correct |
| `ItemCard.test.jsx` | Item details, the link, and the "Not available" label |
| `ItemForm.test.jsx` | Categories load, an empty form is refused, a filled form sends the right values |
| `Login.test.jsx` | Wrong password message, and a correct login |
| `Register.test.jsx` | Different passwords and short passwords are refused |
| `Nearby.test.jsx` | Nearest items come first, and the message when location is blocked |
| `NavbarSearch.test.jsx` | Searching from the menu shows only matching items |

## Database collections

| Collection | Text | Number | Boolean | Date |
|---|---|---|---|---|
| ItemsTbl | name, description, category, condition, locationName, imageUrl, owner | pricePerDay, lat, lng | isAvailable | createdAt, updatedAt |
| CategoriesTbl | name, description | itemCount | isActive | createdAt, updatedAt |
| RentalRequestsTbl | itemId, itemName, renter, owner, status | totalPrice | isPaid | startDate, endDate, createdAt, updatedAt |
| UsersTbl (login) | email, password, userName | | | createdAt, updatedAt |

Passwords are hashed with bcrypt before they are saved.

## API routes

| Method | Route | What it does |
|---|---|---|
| POST | `/addUser` | Register |
| POST | `/userLogin` | Login |
| GET | `/allItems` | All items |
| GET | `/loadItem/:itemId` | One item |
| GET | `/getItems/:owner` | Items of one owner |
| POST | `/addItem` | Add an item |
| PUT | `/editItem/:itemId` | Edit an item (owner only) |
| DELETE | `/deleteItem/:itemId/:owner` | Delete an item and its requests (owner only) |
| GET | `/allCategories` | Active categories |
| POST | `/addRequest` | Send a rental request |
| GET | `/sentRequests/:renter` | Requests a user sent |
| GET | `/receivedRequests/:owner` | Requests for an owner's items |
| PUT | `/updateRequest/:requestId` | Accept or reject a request (owner only) |
| DELETE | `/deleteRequest/:requestId/:renter` | Cancel a pending request (renter only) |

## Rules checked on the server

- The item must exist and be available.
- You cannot rent your own item.
- The start date cannot be in the past, and must be before the end date.
- The dates cannot overlap a rental that is already accepted.
- The total price is calculated on the server: number of days × price per day.

## Location-Based Service

The Nearby page asks the browser for your real location. It calculates the distance to each item with the Haversine formula and shows the nearest items first. You can also choose the maximum distance.
