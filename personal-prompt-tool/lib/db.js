// Mongo connection
import mongoose from 'mongoose';
 
const MONGODB_URI = process.env.MONGODB_URI;

if(!MONGODB_URI){
    throw new Error(
        "Please provide the MONGODB_URI in the .env file"
    )
}

let cached = global.mongoose;

if(!cached){
    cached = global.mongoose = {conn: null, promise: null};
}

async function dbConnect(){
    if(cached.conn){
        return cached.conn;
    }

    if(!cached.promise){
        const opts = {
            bufferCommands: false,
        }
        cached.promise = (await mongoose.connect(MONGODB_URI, opts)).then((mongoose) => {
            return mongoose;
        })
    }
    cached.conn = await cached.promise;
    return cached.conn
}

export default dbConnect;

// caching is used here to prevent multiple connections requests to the DB if one already exists
// The promise stores the current ongoing connection till its created so that no one can access the DB operations during that time 