
import mongoose from "mongoose";
import Produto from "../modelos/produto";

interface DadosProduto {
    nome: string;
    categoria: string;
    preco: number;
}

function validarIdentificadores(usuarioId: string, id?: string) {
    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
        throw new Error("Usuário inválido.");
    }

    if (id && !mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de produto inválido.");
    }
}

export async function cadastrarProduto(
    usuarioId: string,
    dados: DadosProduto
) {
    validarIdentificadores(usuarioId);

    const nome = dados.nome.trim();
    const categoria = dados.categoria.trim();
    const preco = Number(dados.preco);

    if (!nome || !categoria) {
        throw new Error("Preencha o nome e a categoria do produto.");
    }

    if (!Number.isFinite(preco) || preco <= 0) {
        throw new Error("Informe um preço válido.");
    }

    return await Produto.create({
        usuarioId,
        nome,
        categoria,
        preco,
        disponivel: true
    });
}

export async function listarProdutos(usuarioId: string) {
    validarIdentificadores(usuarioId);

    return await Produto.find({ usuarioId })
        .sort({ categoria: 1, nome: 1 })
        .lean();
}

export async function buscarProduto(id: string, usuarioId: string) {
    validarIdentificadores(usuarioId, id);

    const produto = await Produto.findOne({
        _id: id,
        usuarioId
    }).lean();

    if (!produto) {
        throw new Error("Produto não encontrado.");
    }

    return produto;
}

export async function atualizarProduto(
    id: string,
    usuarioId: string,
    dados: DadosProduto
) {
    validarIdentificadores(usuarioId, id);

    const nome = dados.nome.trim();
    const categoria = dados.categoria.trim();
    const preco = Number(dados.preco);

    if (!nome || !categoria) {
        throw new Error("Preencha o nome e a categoria do produto.");
    }

    if (!Number.isFinite(preco) || preco <= 0) {
        throw new Error("Informe um preço válido.");
    }

    const produto = await Produto.findOneAndUpdate(
        { _id: id, usuarioId },
        { nome, categoria, preco },
        { new: true, runValidators: true }
    );

    if (!produto) {
        throw new Error("Produto não encontrado.");
    }

    return produto;
}

export async function atualizarDisponibilidade(
    id: string,
    usuarioId: string,
    disponivel: boolean
) {
    validarIdentificadores(usuarioId, id);

    if (typeof disponivel !== "boolean") {
        throw new Error("Disponibilidade inválida.");
    }

    const produto = await Produto.findOneAndUpdate(
        { _id: id, usuarioId },
        { disponivel },
        { new: true, runValidators: true }
    );

    if (!produto) {
        throw new Error("Produto não encontrado.");
    }

    return produto;
}

export async function excluirProduto(id: string, usuarioId: string) {
    validarIdentificadores(usuarioId, id);

    const produto = await Produto.findOneAndDelete({
        _id: id,
        usuarioId
    });

    if (!produto) {
        throw new Error("Produto não encontrado.");
    }

    return produto;
}
