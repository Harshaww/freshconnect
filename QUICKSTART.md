# FreshConnect - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd frontend
npm install
```

### Step 2: Setup Database
```bash
# Make sure PostgreSQL is running
# Create database (if not exists)
psql -U postgres -c "CREATE DATABASE freshconnect;"

# Run migrations and seed
cd backend
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
```

### Step 3: Configure Environment
```bash
# Edit backend/.env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/freshconnect?schema=public"
JWT_SECRET="your-secret-key"
```

### Step 4: Start Servers
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Step 5: Access Application
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- API Health: http://localhost:5000/health

## 📝 Demo Login

**Farmer:**
- Email: farmer1@freshconnect.com
- Password: password123

**Customer:**
- Email: customer1@freshconnect.com
- Password: password123

**Delivery Partner:**
- Email: delivery1@freshconnect.com
- Password: password123

## 🧪 Test the Flow

1. Login as **Customer** → Browse crops → Add to cart → Place order
2. Login as **Farmer** → View pending orders → Confirm order
3. Login as **Delivery Partner** → View available orders → Pick up → Deliver

## 📚 Key Directories

```
backend/
  src/controllers/  - Business logic
  src/routes/       - API endpoints
  prisma/           - Database schema & seed

frontend/
  src/pages/        - Dashboard pages
  src/components/   - Reusable UI components
  src/context/      - Auth state management
```

## 🔧 Common Issues

**Database Connection Error:**
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in .env
- Ensure database exists: `psql -U postgres -l`

**Port Already in Use:**
- Backend: Change PORT in backend/.env
- Frontend: It will ask to use different port

**Prisma Migration Error:**
- Reset database: `npx prisma migrate reset`
- Generate client: `npx prisma generate`

## 📖 Next Steps

- Read full [README.md](./README.md) for detailed API documentation
- Explore the code structure
- Customize for your needs
- Deploy to production

## 🎯 Project Highlights

✅ Complete authentication system with JWT
✅ Role-based access control (3 user types)
✅ CRUD operations for crops and orders
✅ Order lifecycle management
✅ Responsive UI with Tailwind CSS
✅ Production-ready code structure
✅ Input validation & error handling
✅ Sample data included

---

Need help? Check the main [README.md](./README.md) for full documentation!
