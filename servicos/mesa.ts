
import mongoose from "mongoose";
import Mesa from "../modelos/mesa";

interface DadosMesa {
    numero: number;
    capacidade: number;
}

export async function cadastrarMesa(dados: DadosMesa) {
    const numero = Number(dados.numero);
    const capacidade = Number(dados.capacidade);

    if (!Number.isInteger(numero) || numero < 1) {
        throw new Error("Informe um número de mesa válido.");
    }

    if (!Number.isInteger(capacidade) || capacidade < 1) {
        throw new Error("Informe uma capacidade válida de pessoas.");
    }

    const mesaExistente = await Mesa.findOne({ numero });

    if (mesaExistente) {
        throw new Error("Já existe uma mesa com esse número.");
    }

    return await Mesa.create({
        numero,
        capacidade
    });
}

export async function listarMesas() {
    return await Mesa.find().sort({ numero: 1 }).lean();
}

export async function buscarMesa(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de mesa inválido.");
    }

    const mesa = await Mesa.findById(id).lean();

    if (!mesa) {
        throw new Error("Mesa não encontrada.");
    }

    return mesa;
}

export async function atualizarMesa(id: string, dados: DadosMesa) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de mesa inválido.");
    }

    const numero = Number(dados.numero);
    const capacidade = Number(dados.capacidade);

    if (!Number.isInteger(numero) || numero < 1) {
        throw new Error("Informe um número de mesa válido.");
    }

    if (!Number.isInteger(capacidade) || capacidade < 1) {
        throw new Error("Informe uma capacidade válida de pessoas.");
    }

    const mesaExistente = await Mesa.findOne({
        numero,
        _id: { $ne: id }
    });

    if (mesaExistente) {
        throw new Error("Já existe outra mesa com esse número.");
    }

    const mesa = await Mesa.findByIdAndUpdate(
        id,
        {
            numero,
            capacidade
        },
        { new: true, runValidators: true }
    );

    if (!mesa) {
        throw new Error("Mesa não encontrada.");
    }

    return mesa;
}

export async function atualizarStatusMesa(
    id: string,
    status: "disponivel" | "ocupada" | "indisponivel"
) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de mesa inválido.");
    }

    if (!["disponivel", "ocupada", "indisponivel"].includes(status)) {
        throw new Error("Status de mesa inválido.");
    }

    const mesa = await Mesa.findByIdAndUpdate(
        id,
        { status },
        { new: true, runValidators: true }
    );

    if (!mesa) {
        throw new Error("Mesa não encontrada.");
    }

    return mesa;
}

export async function excluirMesa(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de mesa inválido.");
    }

    const mesa = await Mesa.findByIdAndDelete(id);

    if (!mesa) {
        throw new Error("Mesa não encontrada.");
    }

    return mesa;
}
