
import express, {
    type Request,
    type Response,
    type NextFunction
} from "express";

import cors from "cors";

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
    getBusinessProfile,
    updateBusinessProfile
} from "./service.js";

import {
    ProfileNotFoundError,
    ValidationError
} from "./errors.js";

import type {
    BusinessCategory,
    UpdateBusinessProfileInput
} from "./types.js";

const app = express();

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const publicDirectory = resolve(currentDirectory, "../public");

// Allow frontend applications on separate domains to access the API
app.use(cors({
    origin: true,
    methods: ["GET", "PUT", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
}));

// Serve the website
app.use(express.static(publicDirectory));

app.use(express.json());

// Health check
app.get("/health", (_req: Request, res: Response): void => {
    res.status(200).json({
        success: true,
        message: "GrowSphere Business Profile API is running"
    });
});

// View business profile
app.get(
    "/api/business-profile",
    async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const profile = await getBusinessProfile();

            res.status(200).json({
                success: true,
                data: profile
            });
        } catch (error: unknown) {
            next(error);
        }
    }
);

// Update business profile
app.put(
    "/api/business-profile",
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const body: unknown = req.body;

            if (
                body === null ||
                typeof body !== "object" ||
                Array.isArray(body)
            ) {
                throw new ValidationError("Request body must be a JSON object");
            }

            const allowedFields = [
                "businessName",
                "ownerName",
                "category",
                "email",
                "phone",
                "location"
            ];

            const fields = Object.keys(body);

            if (fields.some((field) => !allowedFields.includes(field))) {
                throw new ValidationError("Unknown profile field provided");
            }

            const categories: BusinessCategory[] = [
                "Clothing",
                "Bakery",
                "Handmade",
                "Grocery",
                "Other"
            ];

            const input = body as UpdateBusinessProfileInput;

            if (
                input.category !== undefined &&
                !categories.includes(input.category)
            ) {
                throw new ValidationError("Invalid business category");
            }

            const updatedProfile = await updateBusinessProfile(input);

            res.status(200).json({
                success: true,
                message: "Business profile updated successfully",
                data: updatedProfile
            });
        } catch (error: unknown) {
            next(error);
        }
    }
);

// Central exception handling
app.use(
    (
        error: unknown,
        _req: Request,
        res: Response,
        _next: NextFunction
    ): void => {
        if (error instanceof ProfileNotFoundError) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        if (error instanceof ValidationError) {
            res.status(400).json({
                success: false,
                message: error.message
            });
            return;
        }

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
);

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, "0.0.0.0", (): void => {
    console.log(`GrowSphere Business Profile API running on port ${PORT}`);
});

