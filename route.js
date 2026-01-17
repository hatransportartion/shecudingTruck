import express from "express";
const router = express.Router();
import asyncHandler from 'express-async-handler';
import { handleShecduleTrcuk } from "./service.js";
import dotenv from "dotenv";
const envFile = process.env.NODE_ENV === "production" ? ".env.prod" : ".env.local";
dotenv.config({ path: envFile });

router.post("/webhook", asyncHandler(async (req, res) => {
    const resp = await handleShecduleTrcuk();

    if(!resp.ok){
        res.status(resp.status).json({ error: resp.message });
    }

    


    res.status(200).json({ status:200, data: resp.data });
    

}));

export default router;
