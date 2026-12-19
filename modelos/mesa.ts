
import mongoose, { Schema } from "mongoose";

export interface IMesa {
    numero: number;
    capacidade: number;
    status: "disponivel" | "ocupada" | "indisponivel";
    criadoEm: Date;
}

const esquemaMesa = new Schema<IMesa>({
    numero: {
        type: Number,
        required: true,
        unique: true,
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

const Mesa = mongoose.model<IMesa>("Mesa", esquemaMesa);

export default Mesa;
