let isMongoConnected = false;
let mongoose = null;

export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fittrack_pro';
  
  try {
    const mongooseModule = await import('mongoose');
    mongoose = mongooseModule.default || mongooseModule;
    
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`[FITTRACK PRO] MongoDB Connected: ${conn.connection.host}`);
    isMongoConnected = true;
    return true;
  } catch (error) {
    console.log(`[FITTRACK PRO] Local/Remote MongoDB offline or not found (${error.message}).`);
    console.log(`[FITTRACK PRO] Active Database: Embedded High-Performance JSON DB Engine with full persistence.`);
    isMongoConnected = false;
    return false;
  }
};

export const getDBStatus = () => ({
  connected: isMongoConnected,
  type: isMongoConnected ? 'MongoDB (Mongoose)' : 'Embedded High-Performance JSON DB Engine',
  mode: isMongoConnected ? 'Remote / Local MongoDB Replica' : 'Standalone Resilient Engine'
});
