import "reflect-metadata";
import express from "express";
import dotenv from "dotenv";
import {AppdataSource} from "./config/data-source";
import authRoutes from "./routes/auth.routes";

dotenv.config();

const app = express();
app.use(express.json());

app.use("/", authRoutes);

AppdataSource.initialize()
    .then(() => {
        console.log("Database initialized");
        app.listen(3001, () => {
            console.log("Auth Service started on port 3001");
        });
    })
    .catch((err) => console.error(err));