
import { Request, Response } from "express";

import Mesa from "../modelos/mesa";
import Pedido from "../modelos/pedido";
import Venda from "../modelos/venda";

export async function mostrarPainel(requisicao: Request, resposta: Response) {
    try {
        const inicioHoje = new Date();
        inicioHoje.setHours(0, 0, 0, 0);

        const fimHoje = new Date(inicioHoje);
        fimHoje.setDate(fimHoje.getDate() + 1);

        const [
            totalMesas,
            mesasOcupadas,
            pedidosAbertos,
            pedidosHoje,
            pedidosFinalizadosHoje,
            pedidosRecentes
        ] = await Promise.all([
            Mesa.countDocuments(),

            Mesa.countDocuments({
                status: "ocupada"
            }),

            Pedido.countDocuments({
                status: "aberto"
            }),

            Pedido.countDocuments({
                criadoEm: {
                    $gte: inicioHoje,
                    $lt: fimHoje
                }
            }),

Pedido.find({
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

            Pedido.find()
                .sort({ criadoEm: -1 })
                .limit(5)
                .lean()
        ]);

        const mesasDisponiveis = await Mesa.countDocuments({
            status: "disponivel"
        });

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

        // Gera os últimos 30 dias
        const datas: string[] = [];
        const dataBase = new Date(`${dataHoje}T00:00:00Z`);

        for (let i = 29; i >= 0; i--) {
            const data = new Date(dataBase);
            data.setUTCDate(data.getUTCDate() - i);
            datas.push(data.toISOString().slice(0, 10));
        }

        // Define o período no horário de Brasília
        const inicio = new Date(`${datas[0]}T00:00:00-03:00`);
        const fim = new Date(`${dataHoje}T23:59:59.999-03:00`);

        // Busca o histórico de vendas dos últimos 30 dias
        const vendas = await Venda.aggregate([
            {
                $match: {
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
