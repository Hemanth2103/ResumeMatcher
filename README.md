# Resume-JD Matcher with ATS Optimization

A powerful full-stack application that analyzes resumes against job descriptions and provides ATS-optimized recommendations to improve matching scores.

## Features

- 📄 **Resume Upload**: Support for PDF, DOCX, and TXT formats
- 🎯 **JD Analysis**: Intelligent job description parsing
- 🤖 **AI-Powered Matching**: Advanced algorithm to match resume with JD
- 📊 **ATS Score**: Real-time ATS compatibility scoring
- ✨ **Smart Suggestions**: Keyword recommendations and optimization tips
- 🔄 **Resume Iteration**: Generate optimized resume versions
- 📈 **Analytics Dashboard**: Track improvements and history
- 💾 **History Management**: Save and compare multiple versions

## Tech Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **React Query** for state management
- **React Dropzone** for file uploads
- **Recharts** for data visualization
- **React Hot Toast** for notifications

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **JWT** for authentication
- **Multer** for file uploads
- **PDF-Parse** for PDF extraction
- **Mammoth** for DOCX extraction
- **Natural** for NLP processing
- **OpenAI API** (optional) for advanced AI features

## Installation

1. **Clone the repository**
```bash
cd d:\Features\ResumeUpdaterWithJD
```

2. **Install all dependencies**
```bash
npm run install-all
```

3. **Set up environment variables**

Create `.env` file in the `server` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/resume-matcher
JWT_SECRET=your_jwt_secret_key_here
OPENAI_API_KEY=your_openai_api_key_here_optional
NODE_ENV=development
```

4. **Start MongoDB**
```bash
# Make sure MongoDB is running on your system
```

5. **Run the application**
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Project Structure

```
ResumeUpdaterWithJD/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── utils/         # Utility functions
│   │   ├── hooks/         # Custom hooks
│   │   └── App.jsx        # Main app component
│   └── package.json
├── server/                # Node.js backend
│   ├── controllers/       # Request handlers
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── utils/            # Helper functions
│   └── index.js          # Server entry point
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Resume Operations
- `POST /api/resume/upload` - Upload resume
- `GET /api/resume/:id` - Get resume details
- `GET /api/resume/user/:userId` - Get user's resumes

### Analysis
- `POST /api/analyze/match` - Match resume with JD
- `POST /api/analyze/optimize` - Get optimization suggestions
- `GET /api/analyze/history/:userId` - Get analysis history

### Generation
- `POST /api/generate/resume` - Generate optimized resume

## Usage

1. **Create an account** or login
2. **Upload your resume** (PDF, DOCX, or TXT)
3. **Paste the job description** you're targeting
4. **Click "Analyze"** to get your ATS score and matching analysis
5. **Review suggestions** for improvements
6. **Generate optimized resume** based on recommendations
7. **Download** your improved resume

## Features in Detail

### ATS Scoring Algorithm
- Keyword matching (40%)
- Skills alignment (30%)
- Experience relevance (20%)
- Format compatibility (10%)

### Optimization Suggestions
- Missing keywords from JD
- Skills to emphasize
- Action verbs to include
- Format improvements
- Section recommendations

## Contributing

This is a feature module of a larger application. Follow the project's contribution guidelines.

## License

ISC
