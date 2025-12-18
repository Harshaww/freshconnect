# 🌾 FreshConnect - Farmer to Customer Marketplace

A full-stack web application connecting farmers directly with customers through an efficient delivery network. Built with modern technologies for scalability and production-readiness.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Environment Variables](#environment-variables)
- [Demo Credentials](#demo-credentials)

## ✨ Features

### For Farmers
- ✅ Register and manage profile
- ✅ Add and update crop listings with details (name, quantity, price, location, harvest date)
- ✅ Real-time stock management
- ✅ Accept or reject customer orders
- ✅ View order history and revenue tracking

### For Customers
- ✅ Browse available crops with filters (price, location, type)
- ✅ Search functionality
- ✅ Shopping cart with quantity management
- ✅ Place orders with delivery address
- ✅ Track order status (PLACED → CONFIRMED → PICKED_UP → DELIVERED)
- ✅ View order history
- ✅ Cancel orders (when status is PLACED)

### For Delivery Partners
- ✅ View available orders for pickup
- ✅ Accept delivery assignments
- ✅ Update delivery status
- ✅ Track earnings and completed deliveries
- ✅ Dashboard with active and completed orders

### General Features
- 🔐 JWT-based authentication
- 🛡️ Role-based access control (RBAC)
- ✅ Input validation and error handling
- 📱 Responsive design with Tailwind CSS
- 🔄 Real-time updates
- 💾 PostgreSQL database with Prisma ORM

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT + bcrypt
- **Validation**: express-validator

### Frontend
- **Framework**: React 18
- **Bundler**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

## 📁 Project Structure

```
freshconnect/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.js             # Sample data seeder
│   ├── src/
│   │   ├── controllers/        # Business logic
│   │   │   ├── authController.js
│   │   │   ├── cropController.js
│   │   │   └── orderController.js
│   │   ├── middleware/         # Auth & validation
│   │   │   ├── auth.js
│   │   │   └── validate.js
│   │   └── routes/             # API routes
│   │       ├── authRoutes.js
│   │       ├── cropRoutes.js
│   │       └── orderRoutes.js
│   ├── .env                    # Environment variables
│   ├── package.json
│   └── server.js               # Entry point
│
└── frontend/
    ├── src/
    │   ├── components/         # Reusable components
    │   │   ├── Button.jsx
    │   │   ├── Card.jsx
    │   │   ├── Input.jsx
    │   │   └── Navbar.jsx
    │   ├── context/            # Global state
    │   │   └── AuthContext.jsx
    │   ├── pages/              # Route pages
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── FarmerDashboard.jsx
    │   │   ├── CustomerDashboard.jsx
    │   │   └── DeliveryDashboard.jsx
    │   ├── utils/              # Utilities
    │   │   └── api.js
    │   ├── App.jsx             # Main app component
    │   ├── main.jsx            # Entry point
    │   └── index.css           # Global styles
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── tailwind.config.js
```

## 🚀 Installation

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd freshconnect
```

### 2. Backend Setup
```bash
cd backend
npm install
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

## 🗄️ Database Setup

### 1. Create PostgreSQL Database
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE freshconnect;

# Exit psql
\q
```

### 2. Configure Environment Variables
Create a `.env` file in the `backend` directory:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/freshconnect?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRE="7d"
PORT=5000
NODE_ENV=development
```

**Important**: Replace `password` with your PostgreSQL password.

### 3. Run Prisma Migrations
```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Seed Sample Data
```bash
npm run prisma:seed
```

This will create:
- 2 Farmers
- 2 Customers
- 2 Delivery Partners
- 6 Sample Crops
- 2 Sample Orders

## ▶️ Running the Application

### Start Backend Server
```bash
cd backend
npm run dev
```
Server runs on: `http://localhost:5000`

### Start Frontend Development Server
```bash
cd frontend
npm run dev
```
Frontend runs on: `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "phone": "+91-9876543210",
  "role": "CUSTOMER",
  "location": "City, State"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "jwt-token"
  }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "phone": "+91-9876543210",
  "location": "New Location"
}
```

### Crop Endpoints

#### Get All Crops (Public)
```http
GET /api/crops?search=wheat&minPrice=10&maxPrice=100&location=Punjab&isAvailable=true&page=1&limit=10
```

**Query Parameters:**
- `search` - Search by crop name
- `minPrice` - Minimum price filter
- `maxPrice` - Maximum price filter
- `location` - Filter by location
- `isAvailable` - Filter available crops (true/false)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

#### Get Single Crop
```http
GET /api/crops/:id
```

#### Create Crop (Farmer Only)
```http
POST /api/crops
Authorization: Bearer <token>
Content-Type: application/json

{
  "cropName": "Organic Wheat",
  "quantityAvailable": 500,
  "pricePerUnit": 25,
  "unit": "kg",
  "harvestDate": "2024-12-01",
  "location": "Punjab, India",
  "description": "Premium quality organic wheat"
}
```

#### Update Crop (Farmer Only - Own Crops)
```http
PUT /api/crops/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantityAvailable": 450,
  "pricePerUnit": 26,
  "isAvailable": true
}
```

#### Delete Crop (Farmer Only - Own Crops)
```http
DELETE /api/crops/:id
Authorization: Bearer <token>
```

#### Get Farmer's Crops
```http
GET /api/crops/farmer/my-crops
Authorization: Bearer <token>
```

### Order Endpoints

#### Create Order (Customer Only)
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "cropId": "crop-uuid",
      "quantity": 50
    }
  ],
  "deliveryAddress": "123 Main Street, City, State",
  "notes": "Please deliver before 5 PM"
}
```

#### Get All Orders (Role-based filtering)
```http
GET /api/orders?status=PLACED&page=1&limit=10
Authorization: Bearer <token>
```

**Filtering by Role:**
- **Customer**: Only their orders
- **Farmer**: Orders containing their crops
- **Delivery Partner**: Assigned orders + available confirmed orders

#### Get Single Order
```http
GET /api/orders/:id
Authorization: Bearer <token>
```

#### Update Order Status (Farmer/Delivery Partner)
```http
PUT /api/orders/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "CONFIRMED"
}
```

**Status Flow:**
- Farmer: `PLACED` → `CONFIRMED` or `CANCELLED`
- Delivery Partner: `CONFIRMED` → `PICKED_UP` → `DELIVERED`

#### Cancel Order (Customer Only)
```http
DELETE /api/orders/:id
Authorization: Bearer <token>
```
Note: Only orders with status `PLACED` can be cancelled.

## 👥 User Roles

### FARMER
- Manage crops (create, read, update, delete)
- View and manage orders for their crops
- Confirm or reject orders

### CUSTOMER
- Browse and search crops
- Place orders
- View order history
- Cancel orders (if status is PLACED)

### DELIVERY_PARTNER
- View available orders for pickup
- Accept and pickup orders
- Update delivery status
- Track earnings

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

Token is returned upon successful login/registration and should be stored in localStorage.

## 🧪 Demo Credentials

### Farmer
- **Email**: farmer1@freshconnect.com
- **Password**: password123

### Customer
- **Email**: customer1@freshconnect.com
- **Password**: password123

### Delivery Partner
- **Email**: delivery1@freshconnect.com
- **Password**: password123

## 🔄 Order Lifecycle

```
PLACED (Customer places order)
   ↓
CONFIRMED (Farmer confirms)
   ↓
PICKED_UP (Delivery partner picks up)
   ↓
DELIVERED (Delivery partner delivers)

Alternative: CANCELLED (Customer/Farmer cancels)
```

## 🎨 UI Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Updates**: Data refreshes after actions
- **Toast Notifications**: User feedback for all actions
- **Loading States**: Visual feedback during API calls
- **Error Handling**: Graceful error messages
- **Role-based Dashboards**: Custom UI for each user type

## 📊 Database Schema

### Users Table
- id (UUID, Primary Key)
- email (Unique)
- password (Hashed)
- name
- phone
- role (FARMER | CUSTOMER | DELIVERY_PARTNER)
- location

### Crops Table
- id (UUID, Primary Key)
- cropName
- quantityAvailable
- pricePerUnit
- unit
- harvestDate
- location
- description
- isAvailable
- farmerId (Foreign Key → Users)

### Orders Table
- id (UUID, Primary Key)
- orderNumber (Unique)
- status (PLACED | CONFIRMED | PICKED_UP | DELIVERED | CANCELLED)
- totalAmount
- deliveryAddress
- customerId (Foreign Key → Users)
- deliveryPartnerId (Foreign Key → Users, Optional)

### OrderItems Table
- id (UUID, Primary Key)
- quantity
- price
- subtotal
- orderId (Foreign Key → Orders)
- cropId (Foreign Key → Crops)

## 🛡️ Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Role-based access control
- ✅ Input validation on all endpoints
- ✅ SQL injection prevention (Prisma ORM)
- ✅ XSS protection
- ✅ CORS enabled

## 🚀 Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use strong JWT secret
3. Configure production database
4. Enable HTTPS
5. Set up proper logging
6. Configure rate limiting

### Frontend
```bash
npm run build
```
Deploy the `dist` folder to your hosting service.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 📞 Support

For issues or questions:
- Create an issue on GitHub
- Email: support@freshconnect.com

---

**Built with ❤️ by the FreshConnect Team**

Happy Farming! 🌾
