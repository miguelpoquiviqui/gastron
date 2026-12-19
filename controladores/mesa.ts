
import { Request, Response } from "express";

import {
    cadastrarMesa,
    listarMesas,
    buscarMesa,
    atualizarMesa,
    atualizarStatusMesa,
    excluirMesa
} from "../servicos/mesa";

async function obterDadosMesas(requisicao: Request) {
    const mesas = await listarMesas();

    return {
        mesas,
        usuario: requisicao.session.usuarioNome,
        quantidadeDisponiveis: mesas.filter(
            mesa => mesa.status === "disponivel"
        ).length,
        quantidadeOcupadas: mesas.filter(
            mesa => mesa.status === "ocupada"
        ).length,
        quantidadeIndisponiveis: mesas.filter(
            mesa => mesa.status === "indisponivel"
        ).length
    };
}

export async function mostrarMesas(
    requisicao: Request,
    resposta: Response
) {
    try {
        const dados = await obterDadosMesas(requisicao);
        resposta.render("mesas", dados);
    } catch (erro) {
        console.error("Erro ao carregar mesas:", erro);
        resposta.status(500).send("Não foi possível carregar as mesas.");
    }
}

export async function criarMesa(
    requisicao: Request,
    resposta: Response
) {
    try {
            await cadastrarMesa(requisicao.body);
            requisicao.session.sucesso = "Mesa cadastrada com sucesso!";
            resposta.redirect("/mesas");
    } catch (erro) {
        const mensagem = erro instanceof Error
            ? erro.message
            : "Não foi possível cadastrar a mesa.";

        try {
            const dados = await obterDadosMesas(requisicao);

            resposta.status(400).render("mesas", {
                ...dados,
                erro: mensagem,
                dados: requisicao.body
            });
        } catch {
            resposta.status(500).send("Não foi possível carregar as mesas.");
        }
    }
}

export async function mostrarEdicaoMesa(
    requisicao: Request,
    resposta: Response
) {
    try {
        const id = String(requisicao.params.id);
        const mesa = await buscarMesa(id);

        resposta.render("editar-mesa", {
            mesa,
            usuario: requisicao.session.usuarioNome
        });
    } catch (erro) {
        console.error("Erro ao buscar mesa:", erro);
        resposta.redirect("/mesas");
    }
}

export async function editarMesa(
    requisicao: Request,
    resposta: Response
) {
    try {
        const id = String(requisicao.params.id);

        await atualizarMesa(id, requisicao.body);

        requisicao.session.sucesso = "Mesa atualizada com sucesso!";
        resposta.redirect("/mesas");
    } catch (erro) {
        console.error("Erro ao editar mesa:", erro);

        requisicao.session.erro = erro instanceof Error
            ? erro.message
            : "Não foi possível atualizar a mesa.";

        resposta.redirect("/mesas");
    }
}

export async function mudarStatusMesa(
    requisicao: Request,
    resposta: Response
) {
    try {
        const id = String(requisicao.params.id);

        await atualizarStatusMesa(id, requisicao.body.status);

        requisicao.session.sucesso = "Status da mesa atualizado com sucesso!";
        resposta.redirect("/mesas");
    } catch (erro) {
        console.error("Erro ao atualizar status da mesa:", erro);

        requisicao.session.erro = erro instanceof Error
            ? erro.message
            : "Não foi possível atualizar o status da mesa.";

        resposta.redirect("/mesas");
    }
}

export async function removerMesa(
    requisicao: Request,
    resposta: Response
) {
    try {
        const id = String(requisicao.params.id);

        await excluirMesa(id);

        requisicao.session.sucesso = "Mesa excluída com sucesso!";
        resposta.redirect("/mesas");
    } catch (erro) {
        console.error("Erro ao excluir mesa:", erro);

        requisicao.session.erro = erro instanceof Error
            ? erro.message
            : "Não foi possível excluir a mesa.";

        resposta.redirect("/mesas");
    }
}