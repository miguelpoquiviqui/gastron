
// MENU LATERAL
const menuLateral = document.getElementById("menuLateral");
const botaoMenu = document.getElementById("alternarMenu");
const painel = document.querySelector(".painel");

if (menuLateral && botaoMenu && painel) {
    botaoMenu.addEventListener("click", () => {
        painel.classList.toggle("menu-recolhido");
    });
}

// GRÁFICO DE VENDAS
const canvasGrafico = document.getElementById("graficoVendas");

if (canvasGrafico && typeof Chart !== "undefined") {
    let graficoVendas;

    async function atualizarGrafico() {
        try {
            const resposta = await fetch("/painel/dados-grafico", {
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!resposta.ok) {
                throw new Error("Não foi possível buscar os dados.");
            }

            const dados = await resposta.json();

            const rotulos = dados.map(item => {
                const [ano, mes, dia] = item.data.split("-");
                return `${dia}/${mes}`;
            });

            const valores = dados.map(item =>
                Number(item.faturamento) || 0
            );

            if (!graficoVendas) {
                graficoVendas = new Chart(canvasGrafico, {
                    type: "line",

                    data: {
                        labels: rotulos,

                        datasets: [{
                            label: "Faturamento",
                            data: valores,
                            borderColor: "#8b2635",
                            backgroundColor: "rgba(139, 38, 53, 0.12)",
                            borderWidth: 3,
                            fill: true,
                            tension: 0.35,
                            pointRadius: 4,
                            pointHoverRadius: 6
                        }]
                    },

                    options: {
                        responsive: true,
                        maintainAspectRatio: false,

                        plugins: {
                            legend: {
                                display: false
                            },

                            tooltip: {
                                callbacks: {
                                    label: contexto => {
                                        return `R$ ${contexto.parsed.y.toLocaleString("pt-BR", {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        })}`;
                                    }
                                }
                            }
                        },

                        scales: {
                            y: {
                                beginAtZero: true,

                                ticks: {
                                    callback: valor =>
                                        `R$ ${Number(valor).toLocaleString("pt-BR")}`
                                }
                            },

                            x: {
                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                });

            } else {
                graficoVendas.data.labels = rotulos;
                graficoVendas.data.datasets[0].data = valores;

                graficoVendas.update();
            }

        } catch (erro) {
            console.error("Erro ao atualizar gráfico:", erro);
        }
    }

    // Primeira atualização
    atualizarGrafico();

    // Atualiza automaticamente a cada 5 segundos
    setInterval(atualizarGrafico, 5000);
}
