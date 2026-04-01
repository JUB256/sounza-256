# 🎵 SOUNZA – Music Streaming Application

A full-stack Spotify-like music streaming app built with React, Node.js, Express, MongoDB, and JWT authentication.

---

## 📁 Project Structure

```
sounza/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── songController.js
│   │   ├── playlistController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Song.js
│   │   └── Playlist.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── songRoutes.js
│   │   ├── playlistRoutes.js
│   │   └── userRoutes.js
│   ├── uploads/
│   │   ├── audio/
│   │   └── covers/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── AppLayout.jsx
    │   │   │   ├── Sidebar.jsx
    │   │   │   └── MobileNav.jsx
    │   │   ├── player/
    │   │   │   └── MusicPlayer.jsx
    │   │   └── song/
    │   │       └── SongRow.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── PlayerContext.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── HomePage.jsx
    │   │   ├── SearchPage.jsx
    │   │   ├── LikedSongsPage.jsx
    │   │   ├── PlaylistsPage.jsx
    │   │   ├── PlaylistPage.jsx
    │   │   └── AdminPage.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── .env.example
```

---

## ⚡ Quick Start – Run Locally

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1. Clone and Setup

```bash
git clone <your-repo-url> sounza
cd sounza
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sounza
JWT_SECRET=your_super_secret_key_here_make_it_long
CLIENT_URL=http://localhost:5173
NODE_ENV=development
ADMIN_SECRET=your_admin_secret_key   # optional: used to create admin accounts
```

Create upload directories:
```bash
mkdir -p uploads/audio uploads/covers
```

Start the backend:
```bash
npm run dev
# or: npm start
```

Backend will run on: http://localhost:5000

---

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:
```bash
npm run dev
```

Frontend will run on: http://localhost:5173

---

### 4. Create an Admin Account

Register normally, then use MongoDB Compass or CLI to update the role:

```js
// In MongoDB shell or Compass
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

**OR** set `ADMIN_SECRET` in your `.env` and pass it in the register request body:
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "securepassword",
  "role": "admin",
  "adminSecret": "your_admin_secret_key"
}
```

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/auth/register | Register new user | No |
| POST | /api/auth/login | Login | No |
| GET | /api/auth/me | Get current user | Yes |

### Songs
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | /api/songs | Get all songs (with search/pagination) | No |
| GET | /api/songs/:id | Get single song | No |
| GET | /api/songs/:id/stream | Stream audio file | No |
| POST | /api/songs | Upload new song | Admin only |
| DELETE | /api/songs/:id | Delete song | Admin only |

### Playlists
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | /api/playlists | Get user's playlists | Yes |
| POST | /api/playlists | Create playlist | Yes |
| GET | /api/playlists/:id | Get single playlist | Yes |
| PUT | /api/playlists/:id | Update playlist | Yes |
| DELETE | /api/playlists/:id | Delete playlist | Yes |
| POST | /api/playlists/:id/songs | Add song to playlist | Yes |
| DELETE | /api/playlists/:id/songs/:songId | Remove song | Yes |

### Users
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | /api/users/liked | Get liked songs | Yes |
| POST | /api/users/like/:songId | Toggle like | Yes |
| PUT | /api/users/profile | Update profile | Yes |

---

## 🚀 Deployment

### Backend – Render

1. Push backend code to GitHub
2. Go to [Render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Environment Variables**:
     ```
     PORT=5000
     MONGODB_URI=<your MongoDB Atlas connection string>
     JWT_SECRET=<long random string>
     CLIENT_URL=<your Vercel frontend URL>
     NODE_ENV=production
     ```
5. Add a **Persistent Disk** (for uploaded files) OR use Cloudinary/S3 for production file storage

> ⚠️ **Production Note**: For production, replace local file storage with a cloud storage provider like **Cloudinary** or **AWS S3** since Render's filesystem is ephemeral.

---

### Frontend – Vercel

1. Push frontend code to GitHub
2. Go to [Vercel.com](https://vercel.com) → New Project
3. Import your GitHub repo
4. Configure:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Environment Variables**:
     ```
     VITE_API_URL=<your Render backend URL>
     ```
5. Deploy!

---

## 🔧 Features

- ✅ JWT Authentication (register, login, persistent sessions)
- ✅ Role-based access (Admin / User)
- ✅ Admin: Upload songs with audio + cover image
- ✅ Browse all songs
- ✅ Search by title, artist, album
- ✅ Full music player (play, pause, next, prev, progress, volume)
- ✅ Shuffle & repeat modes
- ✅ Like / favorite songs
- ✅ Create and manage playlists
- ✅ Add/remove songs from playlists
- ✅ Responsive design (mobile + desktop)
- ✅ Dark Spotify-like theme
- ✅ Audio streaming with range requests (seek support)
- ✅ Animated equalizer indicator
- ✅ Context API for global state management

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| HTTP Client | Axios |
| Routing | React Router v6 |
| State | Context API |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + Bcrypt |
| File Upload | Multer |
| Icons | React Icons |
