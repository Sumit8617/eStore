import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";  
import productRoutes from "./routes/productRoutes.js";
import { sql } from "./config/db.js";
import {aj} from "./lib/arcjet.js";
import path from "path";
import { fileURLToPath } from "url";



dotenv.config();  // Load environment variables from .env file into process.env

// Proper __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);




const app = express();
const PORT = process.env.PORT || 3000;
 

app.use(express.json()) //middleware to parse incoming JSON requests and puts the parsed data in req.body
app.use(cors())         //cors is a middleware that can be used to enable CORS with various options
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "*"],
        connectSrc: ["'self'", "http://localhost:3000"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
      },
    },
  })
);

   //helmet is a security middleware that helps to secure Express apps by setting various HTTP headers
app.use(morgan('dev'))  //morgan is a HTTP request logger middleware for node.js

//apply rate limit to all routes
app.use(async(req,res,next)=>{
    try {
        const decision = await aj.protect(req,{
        requested: 1,          //specifies each element consumes one token
    });

    if(decision.isDenied()){
        if(decision.reason.isRateLimit()){
            res.status(429).json({error:"Too many requests. Please try again later."})
        }else if(decision.reason.isBot()){
            res.status(403).json({error:"Bots are not allowed"})
        }else{
            res.status(403).json({error:"Request denied"})
        }
        return
    }

    //check for spoofed bots
    if(decision.results.some((result)=> result.reason.isBot() && result.reason.isSpoofed())){
        res.status(403).json({error:"Spoofed bot detected"})
        return
    }

    next()
    } catch (error) {
        console.log("Arcjet error",error)
        next(error)
    }
})

app.use('/api/products',productRoutes)

if(process.env.NODE_ENV==="production"){
    app.use(express.static(path.join(__dirname,'../frontend/dist')))
    app.get(/.*/, (req, res) => {
        res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
    });


}

async function initDb(){
    try {
        await sql`
            CREATE TABLE IF NOT EXISTS products(
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                image VARCHAR(255) NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        console.log("db initialize successfully ")
    } catch (error) {
        console.log("Error initDB",error)
    }
}


initDb().then(()=>{
    app.listen(PORT,()=>{
        console.log(`Server is running on port ${PORT}`);
    })
})
