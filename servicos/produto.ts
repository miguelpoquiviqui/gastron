
import mongoose from "mongoose";
import Produto from "../modelos/produto";

interface DadosProduto {
    nome: string;
    categoria: string;
    preco: number;
}

export async function cadastrarProduto(dados: DadosProduto) {
    const nome = dados.nome?.trim();
    const categoria = dados.categoria?.trim();
    const preco = Number(dados.preco);

    if (!nome || !categoria) {
        throw new Error("Informe o nome e a categoria do produto.");
    }

    if (!Number.isFinite(preco) || preco <= 0) {
        throw new Error("Informe um preço válido.");
    }

    return await Produto.create({
        nome,
        categoria,
        preco,
        disponivel: true
    });
}

export async function listarProdutos() {
    return await Produto.find().sort({ categoria: 1, nome: 1 }).lean();
}

export async function buscarProduto(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de produto inválido.");
    }

    const produto = await Produto.findById(id).lean();

    if (!produto) {
        throw new Error("Produto não encontrado.");
    }

    return produto;
}

export async function atualizarProduto(id: string, dados: DadosProduto) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de produto inválido.");
    }

    const nome = dados.nome?.trim();
    const categoria = dados.categoria?.trim();
    const preco = Number(dados.preco);

    if (!nome || !categoria) {
        throw new Error("Informe o nome e a categoria do produto.");
    }

    if (!Number.isFinite(preco) || preco <= 0) {
        throw new Error("Informe um preço válido.");
    }

    const produto = await Produto.findByIdAndUpdate(
        id,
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
    disponivel: boolean
) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de produto inválido.");
    }

    if (typeof disponivel !== "boolean") {
        throw new Error("Disponibilidade inválida.");
    }

    const produto = await Produto.findByIdAndUpdate(
        id,
        { disponivel },
        { new: true, runValidators: true }
    );

    if (!produto) {
        throw new Error("Produto não encontrado.");
    }

    return produto;
}

export async function excluirProduto(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de produto inválido.");
    }

    const produto = await Produto.findByIdAndDelete(id);

    if (!produto) {
        throw new Error("Produto não encontrado.");
    }

    return produto;
}
