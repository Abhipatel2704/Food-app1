import express from 'express';
import dotenv from 'dotenv';
import connectDB from './db/connectDB';
import useRoute from './routes/user.route';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import restaurantRoute from './routes/restaurant.route';
import menuRoute from './routes/menu.route';
import orderRoute from './routes/order.route';
import adminRoute from './routes/admin.route';

dotenv.config();
connectDB();
const app= express();
const PORT = process.env.PORT || 8000;

// Handle network errors gracefully
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// default middleware for any mern project
app.use(bodyParser.json({ limit: '10mb' })); 
app.use(bodyParser.urlencoded({ extended: true ,limit: '10mb'}));
app.use(express.json());
app.use(cookieParser());

// Enhanced CORS configuration with error handling
const corsOptions={
  origin:["http://localhost:5173", "http://127.0.0.1:5173"],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200,
  preflightContinue: false,
}

// Handle preflight requests
app.use((req, res, next) => {
  const allowedOrigins = corsOptions.origin as string[];
  const origin = req.headers.origin as string;
  
  if (allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', corsOptions.methods.join(','));
  res.header('Access-Control-Allow-Headers', corsOptions.allowedHeaders.join(','));
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use(cors(corsOptions));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Network Error:', err);
  res.status(500).json({
    success: false,
    message: 'Network error occurred',
    error: err.message || 'Unknown network error'
  });
});

// api
app.use('/api/v1/user',useRoute)
app.use('/api/v1/restaurant',restaurantRoute)
app.use("/api/v1/menu", menuRoute);
app.use('/api/v1/order', orderRoute);
app.use('/api/v1/admin', adminRoute);

// Start server with error handling
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

// Handle server startup errors
server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please check if another instance is running.`);
  } else {
    console.error('Server startup error:', error);
  }
});
