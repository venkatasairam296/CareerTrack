import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();

app.use(helmet());

app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

    if(!origin || origin === allowedOrigin) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  }
}));

app.use(express.json({ limit: '10kb' }));

app.use(express.urlencoded({
  extended: true,
  limit: '10kb',
}));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CareerTrack API is running",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, req, res, next) => {
  if(res.headerSent) {
    return next(err);
  }

  console.error(err);
  
  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500
      ? "Internal Server Error"
      : error.message,
      ...(process.env.NODE_ENV === "development" && {
        stack: err.stack,
      }),
  });
});

export default app;