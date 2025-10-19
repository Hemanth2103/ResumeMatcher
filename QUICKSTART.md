# Quick Start Guide

## 🚀 One-Command Setup

Run this command in PowerShell:

```powershell
.\setup.ps1
```

Then start the application:

```powershell
npm run dev
```

## 📋 Manual Setup

If you prefer manual setup:

### 1. Install Dependencies
```powershell
# Install all dependencies at once
npm run install-all

# OR install individually
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

### 2. Configure Environment
```powershell
# Copy environment files
cp server\.env.example server\.env
cp client\.env.example client\.env

# Edit server\.env with your settings
```

### 3. Start MongoDB
Ensure MongoDB is running on your machine:
```powershell
# If MongoDB is installed as a service, it should be running
# Check with:
Get-Service MongoDB
```

### 4. Run the Application
```powershell
# Run both frontend and backend
npm run dev

# OR run separately in different terminals
# Terminal 1:
cd server
npm run dev

# Terminal 2:
cd client
npm run dev
```

## 🌐 Access Points

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## 🎯 First Time Usage

1. **Register**: Create a new account at http://localhost:5173/register
2. **Upload**: Upload your resume (PDF, DOCX, or TXT format)
3. **Analyze**: Paste the job description you're targeting
4. **Review**: Get your ATS score and improvement suggestions
5. **Download**: Get your optimized resume

## 📚 Features

✅ **Authentication**: Secure user registration and login  
✅ **Resume Upload**: Support for PDF, DOCX, and TXT files  
✅ **AI Analysis**: Smart ATS scoring algorithm  
✅ **Keyword Matching**: Identify missing keywords from JD  
✅ **Skills Analysis**: Match your skills with job requirements  
✅ **Visual Reports**: Beautiful charts and breakdowns  
✅ **Suggestions**: Actionable improvement recommendations  
✅ **History**: Track your progress over time  
✅ **Export**: Download optimized resume versions  

## 🛠️ Tech Stack

### Backend
- **Node.js** + Express
- **MongoDB** + Mongoose
- **JWT** Authentication
- **Multer** for file uploads
- **PDF-Parse** & **Mammoth** for text extraction
- **Natural** for NLP processing

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Query** for state management
- **Recharts** for visualizations
- **React Dropzone** for file uploads

## 🔧 Configuration

### Server Configuration (server/.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/resume-matcher
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

### Client Configuration (client/.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Resume
- `POST /api/resume/upload` - Upload resume
- `GET /api/resume/:id` - Get resume details
- `GET /api/resume/user/all` - Get all user resumes
- `DELETE /api/resume/:id` - Delete resume

### Analysis
- `POST /api/analyze/match` - Analyze resume with JD
- `GET /api/analyze/:id` - Get analysis details
- `GET /api/analyze/user/all` - Get all user analyses
- `DELETE /api/analyze/:id` - Delete analysis

### Generate
- `POST /api/generate/resume` - Generate optimized resume
- `GET /api/generate/download/:analysisId` - Download resume

## 🐛 Troubleshooting

### Port Already in Use
```powershell
# Kill process on port 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process

# Kill process on port 5173
Get-Process -Id (Get-NetTCPConnection -LocalPort 5173).OwningProcess | Stop-Process
```

### MongoDB Not Running
```powershell
# Start MongoDB service
Start-Service MongoDB

# Or run MongoDB manually
mongod --dbpath C:\data\db
```

### Clear MongoDB Data
```powershell
# Connect to MongoDB
mongo

# Use database
use resume-matcher

# Drop database
db.dropDatabase()
```

## 📦 Project Structure

```
ResumeUpdaterWithJD/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── contexts/      # React contexts
│   │   ├── App.jsx        # Main app
│   │   └── main.jsx       # Entry point
│   └── package.json
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── utils/            # Helper functions
│   ├── config/           # Configuration
│   └── index.js          # Server entry
├── package.json          # Root package.json
├── setup.ps1             # Setup script
└── README.md             # Documentation
```

## 🚀 Production Deployment

1. Build the frontend:
```powershell
cd client
npm run build
```

2. Set production environment variables in server/.env:
```env
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_secure_production_secret
```

3. Start the server:
```powershell
cd server
npm start
```

## 📄 License

ISC

## 🤝 Contributing

This is a feature module for a larger application. Follow the main project's contribution guidelines.

## 📞 Support

For issues or questions, please refer to the documentation or create an issue in the repository.
