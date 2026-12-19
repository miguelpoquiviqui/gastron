import mongoose, { Schema } from "mongoose";

export interface IProduto {
    usuarioId: mongoose.Types.ObjectId;
    nome: string;
    categoria: string;
    preco: number;
    disponivel: boolean;
    criadoEm: Date;
}

const esquemaProduto = new Schema<IProduto>({
    usuarioId: {
        type: Schema.Types.ObjectId,
        ref: "Usuario",
        required: true
    },
    nome: {
        type: String,
        required: true,
        trim: true
    },
    categoria: {
        type: String,
        required: true,
        trim: true
    },
    preco: {
        type: Number,
        required: true,
        min: 0.01
    },
    disponivel: {
        type: Boolean,
        default: true
    },
    criadoEm: {
        type: Date,
        default: Date.now
    }
});

const Produto = mongoose.model<IProduto>("Produto", esquemaProduto);

export default Produto;