// Vercel serverless entry point: reuses the same Express app as src/server.js,
// with a cached Mongoose connection so warm invocations do not reconnect.
const mongoose = require('mongoose');
const app = require('../src/app');
const { seedIfEmpty } = require('../src/seedData');

let connectionPromise = null;

function connect() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connectionPromise) {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI)
      .then(async () => {
        if (process.env.SEED_ON_START !== 'false') await seedIfEmpty();
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }
  return connectionPromise;
}

module.exports = async (req, res) => {
  try {
    await connect();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Database connection failed' });
  }
  return app(req, res);
};
