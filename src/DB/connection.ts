import mongoose from "mongoose";

export const connectDB= async () => {
    await  mongoose.connect(process.env.DB_URL as string).then(()=>{
        console.log("Connected successfully");
    })
    .catch((err)=>{
        console.log("Connection failed",err);
    })
}
