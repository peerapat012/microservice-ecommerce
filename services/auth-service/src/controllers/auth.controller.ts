import {Request, Response} from "express";
import bcrypt from "bcrypt";
import {AppdataSource} from "../config/data-source";
import {User} from "../entities/User";
import {generateAccessToken, generateRefreshToken, verifyAccessToken, verifyRefreshToken} from "../utils/jwt.util";
import {signUpSchema, signInSchema} from "../dtos/auth.dto";

const userRepo = AppdataSource.getRepository(User);

export const signUp = async (req: Request, res: Response) => {
    const {error} = signUpSchema.validate(req.body);
    if (error) {
        return res.status(400).json({message: error.details[0].message});
    }

    const {email, password, name} = req.body;

    const existingUser = await userRepo.findOne({where: {email}});
    if (existingUser) {
        return res.status(409).json({message: "Email already registered"});
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = userRepo.create({
        email,
        name,
        password: hashedPassword,
    });

    await userRepo.save(user);

    return res.status(201).json({message: "User created", userId: user.id});
};

export const signIn = async (req: Request, res: Response) => {
    const {error} = signInSchema.validate(req.body);
    if (error) {
        return res.status(400).json({message: error.details[0].message});
    }

    const {email, password} = req.body;

    const user = await userRepo.findOne({where: {email}});
    if (!user) {
        return res.status(401).json({message: "Invalid credentials"});
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
        return res.status(401).json({message: "Invalid credentials"});
    }

    const payload = {id: user.id, email: user.email, role: "user"};

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    user.refreshToken = refreshToken;
    await userRepo.save(user);

    return res.status(200).json({accessToken, refreshToken});
};

export const refresh = async (req: Request, res: Response) => {
    const {refreshToken} = req.body;
    if (!refreshToken) {
        return res.status(401).json({message: "Refresh token required"});
    }

    try {
        verifyRefreshToken(refreshToken);

        const user = await userRepo.findOne({where: {refreshToken}});
        if (!user) {
            return res.status(401).json({message: "Invalid refresh token"});
        }

        const newAccessToken = generateAccessToken({id: user.id, email: user.email, role: "user"});
        return res.status(200).json({accessToken: newAccessToken});
    } catch {
        return res.status(403).json({message: "Invalid refresh token"});
    }
};

export const validateToken = (req: Request, res: Response) => {
    const {token} = req.body;
    if (!token) {
        return res.status(400).json({message: "Token required"});
    }

    try {
        const decoded: any = verifyAccessToken(token);
        return res.json({id: decoded.id, role: decoded.role});
    } catch {
        return res.status(401).json({message: "Invalid token"});
    }
};