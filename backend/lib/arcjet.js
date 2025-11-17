import arcjet, { shield, detectBot, tokenBucket } from "@arcjet/node";
// import dotenv from "dotenv";

// dotenv.config();
import "dotenv/config";

//init arcjet
export const aj = arcjet({
    key:process.env.ARCJET_KEY,
    characteristics:["ip.src"],
    rules:[
        // Shield protects your app from common attacks e.g. SQL injection
        shield({mode:"LIVE"}),
        detectBot({
            mode:"LIVE",
            // Block all bots except the search engine
            allow: [
            "CATEGORY:SEARCH_ENGINE", // Google, Bing, etc
            // See the full list at https://arcjet.com/bot-list
            ],
        }),
        //rate limiting
        tokenBucket({
            mode: "LIVE", 
            refillRate: 30, // Refill 5 tokens per interval
            interval: 5, // Refill every 10 seconds
            capacity: 20, // Bucket capacity of 10 tokens
    }),
    ]
})