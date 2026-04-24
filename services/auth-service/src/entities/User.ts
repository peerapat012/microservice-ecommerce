import {PrimaryColumn, Column, Entity, Index} from "typeorm";
import {v7 as uuidv7} from "uuid";
import {BaseEntity} from "./Base";

enum Roles {
    ADMIN = "admin",
    USER = "user",
}

@Entity("users")
export class User extends BaseEntity {
    @PrimaryColumn()
    @Index()
    id: string = uuidv7();

    @Column({unique: true})
    @Index()
    email!: string;

    @Column()
    name!: string;

    @Column()
    password!: string;

    @Column({type: "enum", enum: Roles, default: Roles.USER})
    role!: Roles;

    @Column({nullable: true})
    refreshToken!: string;
}