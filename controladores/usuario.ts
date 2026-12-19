
import { Request, Response } from "express";

import {
    cadastrarUsuario,
    autenticarUsuario
} from "../servicos/usuario";

import {
    enviarEmailCadastro,
    enviarEmailLogin
} from "../servicos/email";

// Exibir cadastro
export function mostrarCadastro(requisicao: Request, resposta: Response) {
    resposta.render("cadastro");
}

// Processar cadastro
export async function cadastrar(requisicao: Request, resposta: Response) {
    try {
        const { nome, email, senha } = requisicao.body;

        await cadastrarUsuario({ nome, email, senha });

        await enviarEmailCadastro(email, nome);

        resposta.redirect("/login?sucesso=Cadastro realizado com sucesso!");
    } catch (erro) {
        const mensagem = erro instanceof Error
            ? erro.message
            : "Não foi possível realizar o cadastro.";

        resposta.status(400).render("cadastro", {
            erro: mensagem,
            dados: {
                nome: requisicao.body.nome,
                email: requisicao.body.email
            }
        });
    }
}

// Exibir login
export function mostrarLogin(requisicao: Request, resposta: Response) {
    resposta.render("login", {
        erro: requisicao.query.erro,
        sucesso: requisicao.query.sucesso
    });
}

// Processar login
export async function entrar(requisicao: Request, resposta: Response) {
    try {
        const { email, senha } = requisicao.body;

        const usuario = await autenticarUsuario(email, senha);

        requisicao.session.usuarioId = usuario._id.toString();
        requisicao.session.usuarioNome = usuario.nome;

        await enviarEmailLogin(usuario.email, usuario.nome);

        resposta.redirect("/painel");
    } catch (erro) {
        const mensagem = erro instanceof Error
            ? erro.message
            : "Não foi possível realizar o login.";

        resposta.status(401).render("login", {
            erro: mensagem,
            dados: {
                email: requisicao.body.email
            }
        });
    }
}

// Encerrar sessão
export function sair(requisicao: Request, resposta: Response) {
    requisicao.session.destroy((erro) => {
        if (erro) {
            return resposta.status(500).send("Não foi possível encerrar a sessão.");
        }

        resposta.clearCookie("gastron.sid");
        resposta.redirect("/login");
    });
}
