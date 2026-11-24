import mongoose from "mongoose";

export const main = async() => {
    try{

        await mongoose.connect(process.env.MONGODB_CONNECTION_STRING!);

        console.log("MongoDB is connected!");

    }catch(err){
        return console.error(err)
    }
}