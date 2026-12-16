export type BusinessCategory =
    | "Clothing"
    | "Bakery"
    | "Handmade"
    | "Grocery"
    | "Other";

export interface BusinessProfile {
    id: number;
    businessName: string;
    ownerName: string;
    category: BusinessCategory;
    email: string;
    phone: string;
    location: string;
}

export type UpdateBusinessProfileInput =
    Partial<Omit<BusinessProfile, "id">>;
