
/* =========================================
   FORCA ARENA - TUTORIAL INTERATIVO
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const etapas = [
        {
            icone: "🔎",
            titulo: "Descubra a palavra",
            descricao:
                "Uma palavra secreta será escolhida automaticamente. Observe a categoria e a dica para descobrir qual é.",
            exemplo: ["_", "A", "_", "A", "_", "_", "A"]
        },

        {
            icone: "⌨️",
            titulo: "Escolha as letras",
            descricao:
                "Clique nas letras do teclado virtual ou digite diretamente pelo teclado do computador. Cada letra correta aparece na palavra.",
            exemplo: ["A", "B", "C", "D", "E", "F", "G"]
        },

        {
            icone: "❤️",
            titulo: "Cuide das suas vidas",
            descricao:
                "Você começa com 6 vidas. Cada letra errada ou tentativa incorreta da palavra inteira custa uma vida. Não desperdice suas chances!",
            exemplo: ["❤️", "❤️", "❤️", "❤️", "❤️", "❤️"]
        },

        {
            icone: "💡",
            titulo: "Use as dicas",
            descricao:
                "Está difícil descobrir a palavra? Utilize o botão de dica para revelar uma letra automaticamente. Mas atenção: cada dica custa uma vida!",
            exemplo: ["💡", "−", "1", "❤️"]
        },

        {
            icone: "🏆",
            titulo: "Conquiste a vitória",
            descricao:
                "Descubra todas as letras antes que suas vidas acabem. Vença partidas, aumente sua sequência e tente superar seus próprios recordes!",
            exemplo: ["🏆", "⭐", "🔥"]
        }
    ];

    let etapaAtual = 0;

    const visual = document.getElementById("visual");
    const visualIcone = document.getElementById("visual-icone");

    const titulo = document.getElementById("titulo");
    const descricao = document.getElementById("descricao");
    const numero = document.getElementById("numero");

    const exemplo = document.getElementById("exemplo");

    const contador = document.getElementById("contador");
    const progresso = document.getElementById("progresso");

    const anterior = document.getElementById("anterior");
    const proximo = document.getElementById("proximo");

    const bolinhas = [
        ...document.querySelectorAll(".bolinha")
    ];

    // Verifica se os elementos necessários existem
    if (
        !visual ||
        !visualIcone ||
        !titulo ||
        !descricao ||
        !numero ||
        !exemplo ||
        !contador ||
        !progresso ||
        !anterior ||
        !proximo
    ) {
        console.error("Erro ao carregar o tutorial.");
        return;
    }

    // ATUALIZA A ETAPA
    function mostrarEtapa(indice) {

        etapaAtual = Math.max(
            0,
            Math.min(indice, etapas.length - 1)
        );

        const etapa = etapas[etapaAtual];

        // Animação
        visual.classList.remove("animar");

        void visual.offsetWidth;

        visual.classList.add("animar");

        // Conteúdo
        visualIcone.textContent = etapa.icone;
        titulo.textContent = etapa.titulo;
        descricao.textContent = etapa.descricao;

        numero.textContent =
            `ETAPA ${String(etapaAtual + 1).padStart(2, "0")}`;

        contador.textContent =
            `${String(etapaAtual + 1).padStart(2, "0")} / ${String(etapas.length).padStart(2, "0")}`;

        // Atualiza o exemplo
        exemplo.innerHTML = "";

        etapa.exemplo.forEach(item => {

            const elemento = document.createElement("span");

            elemento.textContent = item;

            exemplo.appendChild(elemento);

        });

        // Barra de progresso
        const porcentagem =
            ((etapaAtual + 1) / etapas.length) * 100;

        progresso.style.width = `${porcentagem}%`;

        // Botão anterior
        anterior.disabled = etapaAtual === 0;

        // Botão próximo
        if (etapaAtual === etapas.length - 1) {

            proximo.textContent = "Concluir ✓";

        } else {

            proximo.textContent = "Próxima →";

        }

        // Atualiza bolinhas
        bolinhas.forEach((bolinha, indice) => {

            bolinha.classList.toggle(
                "ativa",
                indice === etapaAtual
            );

            bolinha.setAttribute(
                "aria-current",
                indice === etapaAtual ? "step" : "false"
            );

        });

    }

    // PRÓXIMA ETAPA
    proximo.addEventListener("click", () => {

        if (etapaAtual < etapas.length - 1) {

            mostrarEtapa(etapaAtual + 1);

        } else {

            // Ao concluir, encaminha para os modos
            window.location.href = "modos.html";

        }

    });

    // ETAPA ANTERIOR
    anterior.addEventListener("click", () => {

        mostrarEtapa(etapaAtual - 1);

    });

    // NAVEGAÇÃO PELAS BOLINHAS
    bolinhas.forEach((bolinha, indice) => {

        bolinha.addEventListener("click", () => {

            mostrarEtapa(indice);

        });

    });

    // NAVEGAÇÃO PELO TECLADO
    document.addEventListener("keydown", (evento) => {

        // Não interfere em campos de texto
        if (
            evento.target.matches("input, textarea, select")
        ) {
            return;
        }

        if (evento.key === "ArrowRight") {

            if (etapaAtual < etapas.length - 1) {
                mostrarEtapa(etapaAtual + 1);
            }

        }

        if (evento.key === "ArrowLeft") {

            if (etapaAtual > 0) {
                mostrarEtapa(etapaAtual - 1);
            }

        }

    });

    // INICIALIZA
    mostrarEtapa(0);

});
