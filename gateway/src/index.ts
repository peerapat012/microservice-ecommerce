import express from "express";
import {rateLimit} from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import routes from "./routes";

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({extended: true}));

const limiter = rateLimit({windowMs: 15 * 60 * 1000, max: 100});
app.use(limiter);

app.use("/api", routes);

app.listen(3000, () => {
    console.log("Gateway running on port 3000");
});