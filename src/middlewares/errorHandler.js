const { AppError } = require("../errors/AppError");

function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    // Errores propios: BadRequestError, NotFoundError, ConflictError, etc.
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            status: err.status,
            message: err.message,
            timestamp: err.timestamp,
            path: req.originalUrl,
        });
    }

    // ObjectId inválido de MongoDB/Mongoose
    if (err.name === "CastError") {
        return res.status(400).json({
            status: "fail",
            message: `Id inválido: ${err.value}`,
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
        });
    }

    // Errores de validación de Mongoose: required, enum, min, max, etc.
    if (err.name === "ValidationError") {
        const errors = Object.values(err.errors).map((e) => e.message);

        return res.status(400).json({
            status: "fail",
            message: "Error de validación",
            errors,
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
        });
    }

    // Error por campos únicos duplicados: dni, usuario, matricula, nombre, etc.
    if (err.code === 11000) {
        const campo = Object.keys(err.keyValue || {})[0];
        const valor = campo ? err.keyValue[campo] : undefined;

        return res.status(409).json({
            status: "fail",
            message: campo
                ? `Ya existe un registro con ${campo}: ${valor}`
                : "Ya existe un registro duplicado",
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
        });
    }

    // JSON mal formado en el body
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            status: "fail",
            message: "JSON inválido en el body",
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
        });
    }

    console.error("ERROR NO CONTROLADO:", err);

    return res.status(500).json({
        status: "error",
        message: "Error interno del servidor",
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
    });
}

module.exports = { errorHandler };