export class ProfileNotFoundError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ProfileNotFoundError";
    }
}

export class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ValidationError";
    }
}
