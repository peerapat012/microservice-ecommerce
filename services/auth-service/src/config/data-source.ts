import "reflect-metadata"
import {DataSource} from "typeorm";
import {User} from "../entities/User";
import * as dotenv from "dotenv";

dotenv.config()

export const AppdataSource = new DataSource({
    type: "postgres",
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT),
    username: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    logging: true,
    synchronize: true,
    entities: [User],
    subscribers: [],
    migrations: []
})