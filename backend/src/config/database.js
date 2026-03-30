import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Drop problematic unique index on attempts collection if it exists
    try {
      const db = mongoose.connection.db;
      const collections = await db.listCollections({ name: 'attempts' }).toArray();
      if (collections.length > 0) {
        const indexes = await db.collection('attempts').indexes();
        const problematicIndex = indexes.find(idx => 
          idx.unique && idx.key && idx.key.userId && idx.key.quizId && idx.key.status
        );
        if (problematicIndex) {
          await db.collection('attempts').dropIndex(problematicIndex.name);
          console.log('✅ Dropped problematic unique index on attempts collection');
        }
      }
    } catch (indexError) {
      // Index might not exist, that's fine
      if (indexError.code !== 27) { // 27 = index not found
        console.log('Index cleanup note:', indexError.message);
      }
    }
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error(`❌ MongoDB connection error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected');
    });

    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
