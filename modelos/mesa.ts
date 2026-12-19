import mongoose, { Schema } from "mongoose";

export interface IMesa {
    usuarioId: mongoose.Types.ObjectId;
    numero: number;
    capacidade: number;
    status: "disponivel" | "ocupada" | "indisponivel";
    criadoEm: Date;
}

const esquemaMesa = new Schema<IMesa>({
    usuarioId: {
        type: Schema.Types.ObjectId,
        ref: "Usuario",
        required: true
    },
    numero: {
        type: Number,
        required: true,
        min: 1
    },
    capacidade: {
        type: Number,
        required: true,
        min: 1
    },
    status: {
        type: String,
        enum: ["disponivel", "ocupada", "indisponivel"],
        default: "disponivel"
    },
    criadoEm: {
        type: Date,
        default: Date.now
    }
});

esquemaMesa.index(
    { usuarioId: 1, numero: 1 },
    { unique: true }
);

const Mesa = mongoose.model<IMesa>("Mesa", esquemaMesa);

export default Mesa;