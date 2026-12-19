import mongoose, { Schema } from "mongoose";

export interface IVenda {
    usuarioId: mongoose.Types.ObjectId;
    pedidoId: mongoose.Types.ObjectId;
    valorTotal: number;
    finalizadoEm: Date;
    dataExpiracao: Date;
}

const esquemaVenda = new Schema<IVenda>({
    usuarioId: {
        type: Schema.Types.ObjectId,
        ref: "Usuario",
        required: true
    },
    pedidoId: {
        type: Schema.Types.ObjectId,
        ref: "Pedido",
        required: true,
        unique: true
    },
    valorTotal: {
        type: Number,
        required: true,
        min: 0
    },
    finalizadoEm: {
        type: Date,
        required: true
    },
    dataExpiracao: {
        type: Date,
        required: true,
        expires: 0
    }
});

const Venda = mongoose.model<IVenda>("Venda", esquemaVenda);

export default Venda;