# Setup Instructions

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation Steps

### 1. Install Root Dependencies
```powershell
npm install
```

### 2. Install Server Dependencies
```powershell
cd server
npm install
cd ..
```

### 3. Install Client Dependencies
```powershell
cd client
npm install
cd ..
```

### 4. Configure Environment Variables

#### Server Configuration
Create `server/.env` file:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/resume-matcher
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

#### Client Configuration
Create `client/.env` file:
```
VITE_API_URL=http://localhost:5000/api
```

### 5. Start MongoDB
Make sure MongoDB is running on your system:
```powershell
# If using MongoDB as a service, it should already be running
# Otherwise, start it manually
mongod
```

### 6. Run the Application

#### Option 1: Run both frontend and backend together (Recommended)
```powershell
npm run dev
```

#### Option 2: Run separately
In one terminal:
```powershell
cd server
npm run dev
```

In another terminal:
```powershell
cd client
npm run dev
```

## Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- API Health Check: http://localhost:5000/api/health

## First Steps

1. Open http://localhost:5173 in your browser
2. Click "Create Account" to register
3. Upload a resume (PDF, DOCX, or TXT)
4. Paste a job description
5. Click "Analyze with AI" to get your ATS score

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is installed and running
- Check if port 27017 is available
- Verify MONGODB_URI in server/.env

### Port Already in Use
- Change PORT in server/.env for backend
- Change port in client/vite.config.js for frontend

### File Upload Issues
- Ensure server/uploads directory exists
- Check file size limits (default 5MB)
- Verify file types (PDF, DOCX, TXT only)

## Features

✅ User authentication (register/login)
✅ Resume upload (PDF, DOCX, TXT)
✅ Job description analysis
✅ ATS score calculation
✅ Keyword matching
✅ Skills alignment analysis
✅ Improvement suggestions
✅ Optimized resume generation
✅ Analysis history
✅ Visual score breakdown

## Tech Stack

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Multer (file uploads)
- PDF-Parse, Mammoth (text extraction)
- Natural (NLP processing)

**Frontend:**
- React 18 + Vite
- Tailwind CSS
- React Router
- React Query
- Recharts (visualizations)
- React Dropzone

## API Documentation

See `server/routes/` for all available endpoints:
- `/api/auth/*` - Authentication routes
- `/api/resume/*` - Resume management
- `/api/analyze/*` - Analysis operations
- `/api/generate/*` - Resume generation

## Development

- Backend runs on port 5000 with nodemon (auto-restart)
- Frontend runs on port 5173 with HMR (hot module replacement)
- MongoDB stores all data locally

## Production Deployment

1. Build frontend: `cd client && npm run build`
2. Set NODE_ENV=production in server/.env
3. Configure production MongoDB URI
4. Use PM2 or similar for process management
5. Set up reverse proxy (nginx) for production

## License

ISC
