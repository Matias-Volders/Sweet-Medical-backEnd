class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.status = statusCode >= 500 ? "error" : "fail";
        this.timestamp = new Date().toISOString();

        Error.captureStackTrace(this, this.constructor);
    }
}

class BadRequestError extends AppError {
    constructor(message) {
        super(message, 400);
    }
}

class NotFoundError extends AppError {
    constructor(message) {
        super(message, 404);
    }
}

class ConflictError extends AppError {
    constructor(message) {
        super(message, 409);
    }
}

class UnprocessableEntityError extends AppError {
    constructor(message) {
        super(message, 422);
    }
}

class UnauthorizedError extends AppError {
    constructor(message){
        super(message, 401)
    }
}

module.exports = {
    AppError,
    BadRequestError,
    NotFoundError,
    ConflictError,
    UnprocessableEntityError,
    UnauthorizedError
};