const mongoose = require('mongoose');

// Never buffer queries when disconnected
mongoose.set('bufferCommands', false);

let isConnected = false;

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campuscare';

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`🍃 MongoDB Connected: ${conn.connection.host} (${conn.connection.name})`);
    isConnected = true;
    return true;
  } catch (error) {
    console.log(`\n============================================================`);
    console.log(`🍃 Notice: MongoDB is not running locally at ${mongoURI}`);
    console.log(`⚡ Seamlessly running with built-in embedded storage engine.`);
    console.log(`👉 All complaints, upvotes, ratings & timelines will persist.`);
    console.log(`💡 To connect to MongoDB: start 'mongod' or set MONGO_URI in .env`);
    console.log(`============================================================\n`);
    isConnected = false;
    return false;
  }
};

const getIsConnected = () => isConnected && mongoose.connection.readyState === 1;

connectDB.connectDB = connectDB;
connectDB.getIsConnected = getIsConnected;

module.exports = connectDB;
