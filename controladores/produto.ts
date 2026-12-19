
import { Request, Response } from "express";

import {
    cadastrarProduto,
    listarProdutos,
    buscarProduto,
    atualizarProduto,
    atualizarDisponibilidade,
    excluirProduto
} from "../servicos/produto";

export async function mostrarProdutos(
    requisicao: Request,
    resposta: Response
) {
    try {
        const usuarioId = requisicao.session.usuarioId;

        if (!usuarioId) {
            throw new Error("Sessão inválida. Faça login novamente.");
        }

        const produtos = await listarProdutos(usuarioId);

        resposta.render("produtos", {
            produtos,
            usuario: requisicao.session.usuarioNome,
            quantidadeProdutos: produtos.length,
            quantidadeDisponiveis: produtos.filter(
                produto => produto.disponivel
            ).length,
            quantidadeIndisponiveis: produtos.filter(
                produto => !produto.disponivel
            ).length
        });
    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);
        resposta.status(500).send("Não foi possível carregar os produtos.");
    }
}

export async function criarProduto(
    requisicao: Request,
    resposta: Response
) {
    try {
        const usuarioId = requisicao.session.usuarioId;

        if (!usuarioId) {
            throw new Error("Sessão inválida. Faça login novamente.");
        }

        await cadastrarProduto(usuarioId, requisicao.body);

        requisicao.session.sucesso = "Produto cadastrado com sucesso!";
        resposta.redirect("/produtos");
    } catch (erro) {
        const mensagem = erro instanceof Error
            ? erro.message
            : "Não foi possível cadastrar o produto.";

        try {
            const usuarioId = requisicao.session.usuarioId;

            if (!usuarioId) {
                throw new Error("Sessão inválida. Faça login novamente.");
            }

            const produtos = await listarProdutos(usuarioId);

            resposta.status(400).render("produtos", {
                produtos,
                usuario: requisicao.session.usuarioNome,
                quantidadeProdutos: produtos.length,
                quantidadeDisponiveis: produtos.filter(
                    produto => produto.disponivel
                ).length,
                quantidadeIndisponiveis: produtos.filter(
                    produto => !produto.disponivel
                ).length,
                erro: mensagem,
                dados: requisicao.body
            });
        } catch {
            resposta.status(500).send("Não foi possível carregar os produtos.");
        }
    }
}

export async function mostrarEdicaoProduto(
    requisicao: Request,
    resposta: Response
) {
    try {
        const usuarioId = requisicao.session.usuarioId;

        if (!usuarioId) {
            throw new Error("Sessão inválida. Faça login novamente.");
        }

        const produto = await buscarProduto(
            String(requisicao.params.id),
            usuarioId
        );

        resposta.render("editar-produto", {
            produto,
            usuario: requisicao.session.usuarioNome
        });
    } catch (erro) {
        console.error("Erro ao buscar produto:", erro);
        resposta.redirect("/produtos");
    }
}

export async function editarProduto(
    requisicao: Request,
    resposta: Response
) {
    try {
        const usuarioId = requisicao.session.usuarioId;

        if (!usuarioId) {
            throw new Error("Sessão inválida. Faça login novamente.");
        }

        await atualizarProduto(
            String(requisicao.params.id),
            usuarioId,
            requisicao.body
        );

        requisicao.session.sucesso = "Produto atualizado com sucesso!";
        resposta.redirect("/produtos");
    } catch (erro) {
        console.error("Erro ao editar produto:", erro);

        requisicao.session.erro = erro instanceof Error
            ? erro.message
            : "Não foi possível atualizar o produto.";

        resposta.redirect("/produtos");
    }
}

export async function mudarDisponibilidadeProduto(
    requisicao: Request,
    resposta: Response
) {
    try {
        const usuarioId = requisicao.session.usuarioId;

        if (!usuarioId) {
            throw new Error("Sessão inválida. Faça login novamente.");
        }

        const disponivel = requisicao.body.disponivel === "true";

        await atualizarDisponibilidade(
            String(requisicao.params.id),
            usuarioId,
            disponivel
        );

        requisicao.session.sucesso = disponivel
            ? "Produto ativado com sucesso!"
            : "Produto desativado com sucesso!";

        resposta.redirect("/produtos");
    } catch (erro) {
        console.error("Erro ao alterar disponibilidade:", erro);

        requisicao.session.erro = erro instanceof Error
            ? erro.message
            : "Não foi possível alterar a disponibilidade.";

        resposta.redirect("/produtos");
    }
}

export async function removerProduto(
    requisicao: Request,
    resposta: Response
) {
    try {
        const usuarioId = requisicao.session.usuarioId;

        if (!usuarioId) {
            throw new Error("Sessão inválida. Faça login novamente.");
        }

        await excluirProduto(
            String(requisicao.params.id),
            usuarioId
        );

        requisicao.session.sucesso = "Produto excluído com sucesso!";
        resposta.redirect("/produtos");
    } catch (erro) {
        console.error("Erro ao excluir produto:", erro);

        requisicao.session.erro = erro instanceof Error
            ? erro.message
            : "Não foi possível excluir o produto.";

        resposta.redirect("/produtos");
    }
}
