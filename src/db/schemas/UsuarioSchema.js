const mongoose = require("mongoose");
const { RolUsuario } = require("../../models/Usuario");

const usuarioSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
    },
    rol: {
        type: String,
        enum: Object.values(RolUsuario),
        required: true,
    },
    perfilId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null,
    },
    activo: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true } // para que el _id sea igual a id
});

usuarioSchema.index({ email: 1 }, { unique: true });
usuarioSchema.index({ rol: 1, perfilId: 1 });

module.exports = mongoose.model("Usuario", usuarioSchema);