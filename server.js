import express from "express"
import authRouter from "./routes/auth.js"
import dotenv from 'dotenv';
import syncRouter from "./routes/sync.js";
const app = express()
dotenv.config()
const PORT = process.env.PORT
app.use(express.json())

app.use("/auth",authRouter)
app.use("/sync",syncRouter)

app.listen(PORT,()=>{
    console.log(`http://localhost:${PORT}`);  
})