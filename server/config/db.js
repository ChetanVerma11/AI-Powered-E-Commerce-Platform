import mongoose from 'mongoose';

let memoryServer = null;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shopmind-ai';
  const useMemoryFallback =
    process.env.NODE_ENV !== 'production' &&
    String(process.env.USE_IN_MEMORY_DB || 'true').toLowerCase() !== 'false';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: useMemoryFallback ? 2500 : 10000,
    });
    console.log(`[db] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    return { mode: 'external', uri };
  } catch (err) {
    if (!useMemoryFallback) {
      console.error('[db] MongoDB connection error:', err.message);
      throw err;
    }
    console.warn(`[db] Local/remote MongoDB unreachable (${err.message}). Starting embedded MongoDB server for development...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'shopmind-ai' },
    });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`[db] Connected to embedded MongoDB (in-memory dev mode).`);
    return { mode: 'memory', uri: memUri };
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
