
import { Request, Response } from "express";
import mongoose from "mongoose";

import Mesa from "../modelos/mesa";
import Pedido from "../modelos/pedido";
import Venda from "../modelos/venda";
import Usuario from "../modelos/usuario";

export async function mostrarPainel(
    requisicao: Request,
    resposta: Response
) {
    try {
        const usuarioId = requisicao.session.usuarioId;

        if (!usuarioId) {
            throw new Error("Sessão inválida. Faça login novamente.");
        }

        const inicioHoje = new Date();
        inicioHoje.setHours(0, 0, 0, 0);

        const fimHoje = new Date(inicioHoje);
        fimHoje.setDate(fimHoje.getDate() + 1);

        const [
            totalMesas,
            mesasOcupadas,
            mesasDisponiveis,
            pedidosAbertos,
            pedidosHoje,
            pedidosFinalizadosHoje,
            pedidosRecentes
        ] = await Promise.all([
            Mesa.countDocuments({ usuarioId }),

            Mesa.countDocuments({
                usuarioId,
                status: "ocupada"
            }),

            Mesa.countDocuments({
                usuarioId,
                status: "disponivel"
            }),

            Pedido.countDocuments({
                usuarioId,
                status: "aberto"
            }),

            Pedido.countDocuments({
                usuarioId,
                criadoEm: {
                    $gte: inicioHoje,
                    $lt: fimHoje
                }
            }),

            Pedido.find({
                usuarioId,
                status: "finalizado",
                $expr: {
                    $and: [
                        {
                            $gte: [
                                { $ifNull: ["$finalizadoEm", "$criadoEm"] },
                                inicioHoje
                            ]
                        },
                        {
                            $lt: [
                                { $ifNull: ["$finalizadoEm", "$criadoEm"] },
                                fimHoje
                            ]
                        }
                    ]
                }
            }).lean(),

            Pedido.find({ usuarioId })
                .sort({ criadoEm: -1 })
                .limit(5)
                .lean()
        ]);

        const faturamento = pedidosFinalizadosHoje.reduce(
            (total, pedido) => total + pedido.valorTotal,
            0
        );

        const quantidadeFinalizados = pedidosFinalizadosHoje.length;

        const taxaOcupacao = totalMesas > 0
            ? Math.round((mesasOcupadas / totalMesas) * 100)
            : 0;

        const ticketMedio = quantidadeFinalizados > 0
            ? faturamento / quantidadeFinalizados
            : 0;

        const movimentacoes = pedidosRecentes.map(pedido => ({
            ...pedido,
            dataFormatada: new Date(pedido.criadoEm).toLocaleString("pt-BR"),
            valorFormatado: pedido.valorTotal.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }),
            statusFormatado:
                pedido.status === "aberto"
                    ? "Em aberto"
                    : pedido.status === "finalizado"
                        ? "Finalizado"
                        : "Cancelado"
        }));

        resposta.render("painel", {
            usuario: requisicao.session.usuarioNome,
            totalMesas,
            mesasOcupadas,
            mesasDisponiveis,
            pedidosAbertos,
            pedidosHoje,
            quantidadeFinalizados,
            taxaOcupacao,
            faturamentoHoje: faturamento.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }),
            ticketMedio: ticketMedio.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }),
            movimentacoes
        });

    } catch (erro) {
        console.error("Erro ao carregar painel:", erro);

        resposta.status(500).send(
            "Não foi possível carregar os dados do painel."
        );
    }
}

export async function obterDadosGrafico(
    requisicao: Request,
    resposta: Response
) {
    try {
        const usuarioId = requisicao.session.usuarioId;

        if (!usuarioId) {
            throw new Error("Sessão inválida. Faça login novamente.");
        }

        // Obtém a data atual no fuso horário de São Paulo
        const agora = new Date();

        const partesData = new Intl.DateTimeFormat("en-CA", {
            timeZone: "America/Sao_Paulo",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(agora);

        const ano = partesData.find(parte => parte.type === "year")?.value;
        const mes = partesData.find(parte => parte.type === "month")?.value;
        const dia = partesData.find(parte => parte.type === "day")?.value;

        const dataHoje = `${ano}-${mes}-${dia}`;

// Busca a data de criação da conta
const usuario = await Usuario.findById(usuarioId).select("criadoEm").lean();

if (!usuario) {
    throw new Error("Usuário não encontrado.");
}

// Define o primeiro dia do gráfico
const dataCriacao = new Date(usuario.criadoEm);

const dataInicio = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
}).format(dataCriacao);

// Gera os dias desde a criação da conta até hoje
const datas: string[] = [];
const dataBase = new Date(`${dataHoje}T00:00:00Z`);
const dataInicial = new Date(`${dataInicio}T00:00:00Z`);

for (
    let data = new Date(dataInicial);
    data <= dataBase;
    data.setUTCDate(data.getUTCDate() + 1)
) {
    datas.push(data.toISOString().slice(0, 10));
}

        // Define o período no horário de Brasília
        const inicio = new Date(`${datas[0]}T00:00:00-03:00`);
        const fim = new Date(`${dataHoje}T23:59:59.999-03:00`);

        // Busca somente as vendas deste usuário
        const vendas = await Venda.aggregate([
            {
                $match: {
                    usuarioId: new mongoose.Types.ObjectId(usuarioId),
                    finalizadoEm: {
                        $gte: inicio,
                        $lte: fim
                    }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$finalizadoEm",
                            timezone: "America/Sao_Paulo"
                        }
                    },
                    faturamento: {
                        $sum: "$valorTotal"
                    }
                }
            }
        ]);

        // Inclui dias sem vendas com faturamento zero
        const resultado = datas.map(data => {
            const venda = vendas.find(item => item._id === data);

            return {
                data,
                faturamento: venda ? venda.faturamento : 0
            };
        });

        resposta.json(resultado);

    } catch (erro) {
        console.error("Erro ao buscar dados do gráfico:", erro);

        resposta.status(500).json({
            mensagem: "Não foi possível carregar os dados do gráfico."
        });
    }
}
