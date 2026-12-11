const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas using Mongoose.
 * Reads MONGO_URI from environment variables.
 */
const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
      throw new Error(
        'MONGO_URI is not configured. Please update backend/.env with your MongoDB Atlas connection string.'
      );
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
