
import mongoose from "mongoose";

import Pedido from "../modelos/pedido";
import Mesa from "../modelos/mesa";
import Produto from "../modelos/produto";
import Venda from "../modelos/venda";

export async function listarPedidos() {
    return await Pedido.find()
        .sort({ criadoEm: -1 })
        .lean();
}

export async function buscarPedido(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Pedido inválido.");
    }

    const pedido = await Pedido.findById(id).lean();

    if (!pedido) {
        throw new Error("Pedido não encontrado.");
    }

    return pedido;
}

async function buscarPedidoDocumento(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Pedido inválido.");
    }

    const pedido = await Pedido.findById(id);

    if (!pedido) {
        throw new Error("Pedido não encontrado.");
    }

    return pedido;
}

export async function cadastrarPedido(dados: any) {
    const { mesaId, itens } = dados;

    if (!mongoose.Types.ObjectId.isValid(mesaId)) {
        throw new Error("Selecione uma mesa válida.");
    }

    if (!Array.isArray(itens) || itens.length === 0) {
        throw new Error("Adicione pelo menos um produto ao pedido.");
    }

    const mesa = await Mesa.findById(mesaId);

    if (!mesa) {
        throw new Error("Mesa não encontrada.");
    }

    if (mesa.status !== "disponivel") {
        throw new Error("A mesa selecionada não está disponível.");
    }

    const itensPedido = [];

    for (const item of itens) {
        if (!mongoose.Types.ObjectId.isValid(item.produtoId)) {
            throw new Error("Produto inválido.");
        }

        const quantidade = Number(item.quantidade);

        if (!Number.isInteger(quantidade) || quantidade < 1) {
            throw new Error("Informe uma quantidade válida.");
        }

        const produto = await Produto.findById(item.produtoId);

        if (!produto || !produto.disponivel) {
            throw new Error("Um dos produtos selecionados está indisponível.");
        }

        itensPedido.push({
            produtoId: produto._id,
            nomeProduto: produto.nome,
            precoUnitario: produto.preco,
            quantidade,
            subtotal: Number((produto.preco * quantidade).toFixed(2))
        });
    }

    const valorTotal = Number(
        itensPedido.reduce((total, item) => total + item.subtotal, 0).toFixed(2)
    );

    const pedido = await Pedido.create({
        mesaId: mesa._id,
        numeroMesa: mesa.numero,
        itens: itensPedido,
        valorTotal,
        status: "aberto"
    });

    mesa.status = "ocupada";
    await mesa.save();

    return pedido;
}

export async function finalizarPedido(id: string) {
    const pedido = await buscarPedidoDocumento(id);

    if (pedido.status !== "aberto") {
        throw new Error("Este pedido não está aberto.");
    }

    // Registra a data e hora da finalização
    const finalizadoEm = new Date();

    // Define a exclusão do pedido após 24 horas
    const dataExpiracao = new Date(
        finalizadoEm.getTime() + 24 * 60 * 60 * 1000
    );

    pedido.status = "finalizado";
    pedido.finalizadoEm = finalizadoEm;
    pedido.dataExpiracao = dataExpiracao;

    await pedido.save();

    // Define a expiração do histórico após 30 dias
    const expiracaoVenda = new Date(
        finalizadoEm.getTime() + 30 * 24 * 60 * 60 * 1000
    );

    // Registra a venda no histórico
    await Venda.updateOne(
        { pedidoId: pedido._id },
        {
            $setOnInsert: {
                pedidoId: pedido._id,
                valorTotal: pedido.valorTotal,
                finalizadoEm,
                dataExpiracao: expiracaoVenda
            }
        },
        { upsert: true }
    );

    // Verifica se existem outros pedidos abertos na mesma mesa
    const outroPedidoAberto = await Pedido.exists({
        mesaId: pedido.mesaId,
        status: "aberto",
        _id: { $ne: pedido._id }
    });

    // Libera a mesa quando não houver outros pedidos abertos
    if (!outroPedidoAberto) {
        await Mesa.findByIdAndUpdate(pedido.mesaId, {
            status: "disponivel"
        });
    }

    return pedido;
}

export async function cancelarPedido(id: string) {
    const pedido = await buscarPedidoDocumento(id);

    if (pedido.status !== "aberto") {
        throw new Error("Este pedido não está aberto.");
    }

    pedido.status = "cancelado";
    await pedido.save();

    const outroPedidoAberto = await Pedido.exists({
        mesaId: pedido.mesaId,
        status: "aberto",
        _id: { $ne: pedido._id }
    });

    if (!outroPedidoAberto) {
        await Mesa.findByIdAndUpdate(pedido.mesaId, {
            status: "disponivel"
        });
    }

    return pedido;
}
