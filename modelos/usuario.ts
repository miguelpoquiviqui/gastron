
import mongoose, { Schema } from "mongoose";

export interface IUsuario {
    nome: string;
    email: string;
    senha: string;
    criadoEm: Date;
}

const esquemaUsuario = new Schema<IUsuario>({
    nome: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    senha: {
        type: String,
        required: true,
        minlength: 6,
        select: false
    },

    criadoEm: {
        type: Date,
        default: Date.now
    }
});

const Usuario = mongoose.model<IUsuario>("Usuario", esquemaUsuario);

export default Usuario;
