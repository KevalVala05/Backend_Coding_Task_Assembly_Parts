import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import routes from './api/routes';

const app = express();

app.use(express.json());
app.use('/api', routes);

if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is not set');
}

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

export default app;
