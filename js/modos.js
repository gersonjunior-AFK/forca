
/* =========================================
   FORCA ARENA - SELEÇÃO DE MODOS
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const modos = {

        classico: {
            nome: "Modo Clássico",
            icone: "🎯",
            descricao:
                "Escolha um tema, jogue com 30 segundos por palavra e dispute um lugar no Top 10 local."
        },

        duelo: {
            nome: "Modo Duelo",
            icone: "⚔️",
            descricao:
                "Dois jogadores, 60 segundos para cada um e uma disputa pelo maior número de acertos."
        },

        tempo: {
            nome: "Contra o Tempo",
            icone: "⏱️",
            descricao:
                "Comece com 15 segundos e ganhe mais 15 segundos a cada palavra correta."
        }

    };

    // ELEMENTOS
    const cards = document.querySelectorAll(".modo-card");

    const nomeEscolhido =
        document.getElementById("nome-escolhido");

    const descricaoEscolhida =
        document.getElementById("descricao-escolhida");

    const iconeEscolhido =
        document.getElementById("icone-escolhido");

    const botaoIniciar =
        document.getElementById("btn-iniciar");

    let modoSelecionado = null;

    // SELECIONAR MODO
    function selecionarModo(modo, card) {

        if (!modos[modo]) return;

        modoSelecionado = modo;

        // Remove seleção anterior
        cards.forEach(item => {

            item.classList.remove("selecionado");

            const botao = item.querySelector(".btn-selecionar");

            if (botao) {
                botao.textContent = `Escolher ${modoNome(item.dataset.modo)} →`;
            }

        });

        // Destaca cartão escolhido
        card.classList.add("selecionado");

        // Atualiza confirmação
        nomeEscolhido.textContent = modos[modo].nome;

        descricaoEscolhida.textContent =
            modos[modo].descricao;

        iconeEscolhido.textContent =
            modos[modo].icone;

        // Atualiza botão
        botaoIniciar.disabled = false;

        botaoIniciar.textContent =
            "Continuar para o jogo →";

        // Atualiza texto do cartão
        const botaoCard = card.querySelector(".btn-selecionar");

        if (botaoCard) {
            botaoCard.textContent = "✓ Modo selecionado";
        }

        // Guarda a escolha durante a navegação
        try {
            sessionStorage.setItem("forcaModoSelecionado", modo);
        } catch (erro) {
            console.warn("Não foi possível salvar a seleção.", erro);
        }

    }

    // NOME DOS MODOS
    function modoNome(modo) {

        const nomes = {
            classico: "Clássico",
            duelo: "Duelo",
            tempo: "Contra o Tempo"
        };

        return nomes[modo] || "Modo";

    }

    // EVENTOS DOS CARTÕES
    cards.forEach(card => {

        const botao = card.querySelector(".btn-selecionar");

        if (!botao) return;

        botao.addEventListener("click", () => {

            selecionarModo(card.dataset.modo, card);

        });

    });

    // INICIAR PARTIDA
    botaoIniciar.addEventListener("click", () => {

        if (!modoSelecionado) return;

        const destinos = {
            classico: "jogo-classico.html",
            duelo: "jogo-duelo.html",
            tempo: "jogo-contra-o-tempo.html"
        };

        window.location.href = destinos[modoSelecionado];

    });

    // ACESSIBILIDADE: ENTER E ESPAÇO NOS CARTÕES
    cards.forEach(card => {

        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "group");

        card.addEventListener("keydown", evento => {

            if (
                evento.target === card &&
                (evento.key === "Enter" || evento.key === " ")
            ) {

                evento.preventDefault();

                const botao = card.querySelector(".btn-selecionar");

                if (botao) botao.click();

            }

        });

    });

    // INICIALIZAÇÃO
    botaoIniciar.disabled = true;

});
