import mongoose, { Schema } from "mongoose";

export interface IItemPedido {
    produtoId: mongoose.Types.ObjectId;
    nomeProduto: string;
    precoUnitario: number;
    quantidade: number;
    subtotal: number;
}

export interface IPedido {
    usuarioId: mongoose.Types.ObjectId;
    mesaId: mongoose.Types.ObjectId;
    numeroMesa: number;
    itens: IItemPedido[];
    valorTotal: number;
    status: "aberto" | "finalizado" | "cancelado";
    criadoEm: Date;
    finalizadoEm?: Date;
    dataExpiracao?: Date;
}

// Esquema dos itens do pedido
const esquemaItemPedido = new Schema<IItemPedido>({
    produtoId: {
        type: Schema.Types.ObjectId,
        ref: "Produto",
        required: true
    },
    nomeProduto: {
        type: String,
        required: true,
        trim: true
    },
    precoUnitario: {
        type: Number,
        required: true,
        min: 0
    },
    quantidade: {
        type: Number,
        required: true,
        min: 1
    },
    subtotal: {
        type: Number,
        required: true,
        min: 0
    }
});

// Esquema principal do pedido
const esquemaPedido = new Schema<IPedido>({
    usuarioId: {
        type: Schema.Types.ObjectId,
        ref: "Usuario",
        required: true
    },
    mesaId: {
        type: Schema.Types.ObjectId,
        ref: "Mesa",
        required: true
    },
    numeroMesa: {
        type: Number,
        required: true
    },
    itens: {
        type: [esquemaItemPedido],
        required: true
    },
    valorTotal: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ["aberto", "finalizado", "cancelado"],
        default: "aberto"
    },
    criadoEm: {
        type: Date,
        default: Date.now
    },
    finalizadoEm: {
        type: Date,
        default: null
    },
    dataExpiracao: {
        type: Date,
        default: null,
        expires: 0
    }
});

const Pedido = mongoose.model<IPedido>("Pedido", esquemaPedido);

export default Pedido;