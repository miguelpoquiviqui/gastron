
import { Request, Response } from "express";

import {
    listarPedidos,
    buscarPedido,
    cadastrarPedido,
    finalizarPedido,
    cancelarPedido
} from "../servicos/pedido";

import { listarMesas } from "../servicos/mesa";
import { listarProdutos } from "../servicos/produto";

export async function mostrarPedidos(
    requisicao: Request,
    resposta: Response
) {
    try {
        const pedidos = await listarPedidos();

        resposta.render("pedidos", {
            pedidos,
            usuario: requisicao.session.usuarioNome,
            quantidadePedidos: pedidos.length,
            quantidadeAbertos: pedidos.filter(
                pedido => pedido.status === "aberto"
            ).length,
            quantidadeFinalizados: pedidos.filter(
                pedido => pedido.status === "finalizado"
            ).length,
            quantidadeCancelados: pedidos.filter(
                pedido => pedido.status === "cancelado"
            ).length
        });
    } catch (erro) {
        console.error("Erro ao carregar pedidos:", erro);
        resposta.status(500).send("Não foi possível carregar os pedidos.");
    }
}


export async function mostrarNovoPedido(requisicao: Request, resposta: Response) {
    try {
        const mesas = await listarMesas();
        const produtos = await listarProdutos();

        resposta.render("novo-pedido", {
            mesas: mesas
                .filter(mesa => mesa.status === "disponivel")
                .map(mesa => ({
                    ...mesa,
                    _id: String(mesa._id)
                })),

            produtos: produtos
                .filter(produto => produto.disponivel)
                .map(produto => ({
                    ...produto,
                    _id: String(produto._id)
                })),

            usuario: requisicao.session.usuarioNome
        });
    } catch (erro) {
        console.error("Erro ao abrir formulário:", erro);
        resposta.status(500).send("Não foi possível abrir o formulário do pedido.");
    }
}

export async function criarPedido(requisicao: Request, resposta: Response) {
    try {
        await cadastrarPedido(requisicao.body);
        requisicao.session.sucesso = "Pedido cadastrado com sucesso!";
        resposta.redirect("/pedidos");
    } catch (erro) {
        const mensagem = erro instanceof Error
            ? erro.message
            : "Não foi possível cadastrar o pedido.";

        try {
            const mesas = await listarMesas();
            const produtos = await listarProdutos();

            resposta.status(400).render("novo-pedido", {
                mesas: mesas
                    .filter(mesa => mesa.status === "disponivel")
                    .map(mesa => ({
                        ...mesa,
                        _id: String(mesa._id)
                    })),

                produtos: produtos
                    .filter(produto => produto.disponivel)
                    .map(produto => ({
                        ...produto,
                        _id: String(produto._id)
                    })),

                usuario: requisicao.session.usuarioNome,
                erro: mensagem
            });
        } catch (erroInterno) {
            console.error("Erro ao carregar formulário:", erroInterno);
            resposta.status(500).send("Não foi possível carregar o formulário.");
        }
    }
}

export async function mostrarDetalhesPedido(
    requisicao: Request,
    resposta: Response
) {
    try {
        const pedido = await buscarPedido(String(requisicao.params.id));

        resposta.render("detalhes-pedido", {
            pedido,
            usuario: requisicao.session.usuarioNome
        });
    } catch (erro) {
        console.error("Erro ao carregar pedido:", erro);
        resposta.redirect("/pedidos");
    }
}


export async function concluirPedido(
    requisicao: Request,
    resposta: Response
) {
    try {
        await finalizarPedido(String(requisicao.params.id));

        requisicao.session.sucesso = "Pedido finalizado com sucesso!";
        resposta.redirect("/pedidos");
    } catch (erro) {
        console.error("Erro ao finalizar pedido:", erro);

        requisicao.session.erro = erro instanceof Error
            ? erro.message
            : "Não foi possível finalizar o pedido.";

        resposta.redirect("/pedidos");
    }
}

export async function interromperPedido(
    requisicao: Request,
    resposta: Response
) {
    try {
        await cancelarPedido(String(requisicao.params.id));

        requisicao.session.sucesso = "Pedido cancelado com sucesso!";
        resposta.redirect("/pedidos");
    } catch (erro) {
        console.error("Erro ao cancelar pedido:", erro);

        requisicao.session.erro = erro instanceof Error
            ? erro.message
            : "Não foi possível cancelar o pedido.";

        resposta.redirect("/pedidos");
    }
}