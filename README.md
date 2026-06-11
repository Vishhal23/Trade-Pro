# 🚀 TradeX – Stock Trading Platform

A full-stack **MERN** (MongoDB, Express, React, Node.js) stock trading simulation platform with real-time portfolio tracking, Chart.js visualizations, and an admin panel.

![Tech Stack](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Tech Stack](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![Tech Stack](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Tech Stack](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)

---

## ✨ Features

### 🔐 Authentication
- User registration and login
- Password hashing with **bcrypt** (12 rounds)
- **JWT** token-based authentication
- Role-based access control (User / Admin)
- Protected routes on both frontend and backend

### 📈 Stock Market
- 15 pre-loaded real-world stocks
- Stock detail pages with 30-day price history charts
- Search and filter by name, symbol, or sector
- Live price change indicators

### 💰 Trading
- **Buy stocks** – deducts from user balance
- **Sell stocks** – increases balance
- Average buy price tracking
- Full transaction history with audit trail
- Default starting balance: **$10,000**

### 📊 Portfolio
- Holdings overview with current values
- **Doughnut chart** – portfolio allocation
- **Bar chart** – profit/loss per stock
- Total investment, P/L, and portfolio value calculations

### 🧑‍💼 Admin Panel
- Platform statistics (users, stocks, volume)
- **Add / Edit / Delete** stocks
- View all registered users
- View all transactions across the platform

---

## 📁 Project Structure

```
TradeX/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register, login, profile
│   │   ├── stockController.js  # Stock CRUD
│   │   ├── tradeController.js  # Buy/sell, portfolio
│   │   └── adminController.js  # Admin operations
│   ├── middleware/
│   │   └── auth.js             # JWT & role middleware
│   ├── models/
│   │   ├── User.js             # User schema
│   │   ├── Stock.js            # Stock schema
│   │   └── Transaction.js      # Transaction schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── stockRoutes.js
│   │   ├── tradeRoutes.js
│   │   └── adminRoutes.js
│   ├── .env                    # Environment variables
│   ├── .env.example            # Template
│   ├── seed.js                 # Database seeder
│   ├── server.js               # Entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Loading.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Global auth state
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── StockDetail.jsx
│   │   │   ├── Portfolio.jsx
│   │   │   ├── Transactions.jsx
│   │   │   └── Admin.jsx
│   │   ├── services/
│   │   │   └── api.js           # Axios API client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css            # Design system
│   ├── index.html
│   └── package.json
│
└── README.md
```

---

## 🛠️ Setup Instructions

### Prerequisites
- **Node.js** (v18+)
- **MongoDB** (local or Atlas cloud)
- **npm** or **yarn**

### Step 1: Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Step 2: Configure Environment

Edit `backend/.env`:

```env
MONGO_URI=mongodb://localhost:27017/tradex
JWT_SECRET=your_strong_secret_key_here
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
```

### Step 3: Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- **15 sample stocks** with 30-day price history
- **Admin account**: `admin@tradex.com` / `admin123`
- **Demo account**: `demo@tradex.com` / `demo123`

### Step 4: Start the Servers

```bash
# Terminal 1 – Backend
cd backend
npm run dev

# Terminal 2 – Frontend
cd frontend
npm run dev
```

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login user |
| GET | `/api/auth/me` | Private | Get profile |

### Stocks
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/stocks` | Private | List all stocks |
| GET | `/api/stocks/:id` | Private | Get stock detail |
| POST | `/api/stocks` | Admin | Create stock |
| PUT | `/api/stocks/:id` | Admin | Update stock |
| DELETE | `/api/stocks/:id` | Admin | Delete stock |

### Trading
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/trade/buy` | Private | Buy stock |
| POST | `/api/trade/sell` | Private | Sell stock |
| GET | `/api/trade/portfolio` | Private | Get portfolio |
| GET | `/api/trade/transactions` | Private | Get history |

### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/stats` | Admin | Platform stats |
| GET | `/api/admin/users` | Admin | All users |
| GET | `/api/admin/users/:id` | Admin | User detail |
| GET | `/api/admin/transactions` | Admin | All transactions |

---

## 🔒 Security

- Passwords hashed with **bcrypt** (12 salt rounds)
- JWT tokens with configurable expiration
- Protected routes via middleware
- Role-based access (user/admin)
- MongoDB injection protection via Mongoose
- CORS enabled for frontend communication

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, React Bootstrap |
| Styling | Bootstrap 5 + Custom CSS |
| Charts | Chart.js + react-chartjs-2 |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Icons | react-icons (Feather) |

---

## 📝 License

This project is for educational purposes. Feel free to modify and use.
