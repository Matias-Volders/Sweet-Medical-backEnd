const mongoose = require("mongoose");

const conectarDB = async () => {
    const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/turnos_medicos";

    try {
        await mongoose.connect(uri);
        console.log(`MongoDB conectado: ${mongoose.connection.host}`);
    } catch (error) {
        console.error("Error al conectar con MongoDB:", error.message);
        process.exit(1);
    }
};

mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB desconectado");
});

module.exports = { conectarDB };
