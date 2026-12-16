import { ProfileNotFoundError, ValidationError } from "./errors.js";
import type { BusinessProfile, UpdateBusinessProfileInput } from "./types.js";

let businessProfile: BusinessProfile = {
    id: 1,
    businessName: "Aarohi Boutique",
    ownerName: "Ananya",
    category: "Clothing",
    email: "aarohi@example.com",
    phone: "9876543210",
    location: "Hubballi"
};

export async function getBusinessProfile(): Promise<BusinessProfile> {
    if (!businessProfile) {
        throw new ProfileNotFoundError("Business profile not found");
    }

    return { ...businessProfile };
}

export async function updateBusinessProfile(
    input: UpdateBusinessProfileInput
): Promise<BusinessProfile> {

    if (!businessProfile) {
        throw new ProfileNotFoundError("Business profile not found");
    }

    if (Object.keys(input).length === 0) {
        throw new ValidationError("Provide at least one field to update");
    }

    for (const value of Object.values(input)) {
        if (typeof value !== "string" || value.trim() === "") {
            throw new ValidationError("Profile fields cannot be empty");
        }
    }

    businessProfile = {
        ...businessProfile,
        ...input
    };

    return { ...businessProfile };
}
