
import mongoose from "mongoose";
import Mesa from "../modelos/mesa";

interface DadosMesa {
    numero: number;
    capacidade: number;
}

function validarIdentificadores(usuarioId: string, id?: string) {
    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
        throw new Error("Usuário inválido.");
    }

    if (id && !mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Identificador de mesa inválido.");
    }
}

export async function cadastrarMesa(
    usuarioId: string,
    dados: DadosMesa
) {
    validarIdentificadores(usuarioId);

    const numero = Number(dados.numero);
    const capacidade = Number(dados.capacidade);

    if (!Number.isInteger(numero) || numero < 1) {
        throw new Error("Informe um número de mesa válido.");
    }

    if (!Number.isInteger(capacidade) || capacidade < 1) {
        throw new Error("Informe uma capacidade válida de pessoas.");
    }

    const mesaExistente = await Mesa.findOne({
        usuarioId,
        numero
    });

    if (mesaExistente) {
        throw new Error("Já existe uma mesa com esse número.");
    }

    return await Mesa.create({
        usuarioId,
        numero,
        capacidade
    });
}

export async function listarMesas(usuarioId: string) {
    validarIdentificadores(usuarioId);

    return await Mesa.find({ usuarioId })
        .sort({ numero: 1 })
        .lean();
}

export async function buscarMesa(id: string, usuarioId: string) {
    validarIdentificadores(usuarioId, id);

    const mesa = await Mesa.findOne({
        _id: id,
        usuarioId
    }).lean();

    if (!mesa) {
        throw new Error("Mesa não encontrada.");
    }

    return mesa;
}

export async function atualizarMesa(
    id: string,
    usuarioId: string,
    dados: DadosMesa
) {
    validarIdentificadores(usuarioId, id);

    const numero = Number(dados.numero);
    const capacidade = Number(dados.capacidade);

    if (!Number.isInteger(numero) || numero < 1) {
        throw new Error("Informe um número de mesa válido.");
    }

    if (!Number.isInteger(capacidade) || capacidade < 1) {
        throw new Error("Informe uma capacidade válida de pessoas.");
    }

    const mesaExistente = await Mesa.findOne({
        usuarioId,
        numero,
        _id: { $ne: id }
    });

    if (mesaExistente) {
        throw new Error("Já existe outra mesa com esse número.");
    }

    const mesa = await Mesa.findOneAndUpdate(
        { _id: id, usuarioId },
        { numero, capacidade },
        { new: true, runValidators: true }
    );

    if (!mesa) {
        throw new Error("Mesa não encontrada.");
    }

    return mesa;
}

export async function atualizarStatusMesa(
    id: string,
    usuarioId: string,
    status: "disponivel" | "ocupada" | "indisponivel"
) {
    validarIdentificadores(usuarioId, id);

    if (!["disponivel", "ocupada", "indisponivel"].includes(status)) {
        throw new Error("Status de mesa inválido.");
    }

    const mesa = await Mesa.findOneAndUpdate(
        { _id: id, usuarioId },
        { status },
        { new: true, runValidators: true }
    );

    if (!mesa) {
        throw new Error("Mesa não encontrada.");
    }

    return mesa;
}

export async function excluirMesa(id: string, usuarioId: string) {
    validarIdentificadores(usuarioId, id);

    const mesa = await Mesa.findOneAndDelete({
        _id: id,
        usuarioId
    });

    if (!mesa) {
        throw new Error("Mesa não encontrada.");
    }

    return mesa;
}
