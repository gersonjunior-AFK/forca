"use strict";

/* =====================================================
   JOGO DA FORCA - script.js (com modos de jogo)
   Modo escolhido pela URL: jogo.html?modo=classico
                            jogo.html?modo=duelo
                            jogo.html?modo=tempo
   ===================================================== */

/* ---------- Configurações gerais ---------- */
const MAX_ERROS = 6;
const PASTA_IMAGENS = "../img/";
const CHAVE_SOM = "forca:som:v2";
const CHAVE_STATS = "forca:stats:v3:";   // + id do modo (recorde separado por modo)
const TEMPO_AVISO = 2600;

const TEMPO_CLASSICO_MS = 30000;   // Clássico: tempo para cada palavra
const TEMPO_INICIAL_MS = 15000;    // Contra o Tempo: tempo inicial
const BONUS_TEMPO_MS = 15000;      // Contra o Tempo: ganho por acerto
const TEMPO_DUELO_MS = 60000;      // Duelo: tempo de cada jogador
const PULOS_DUELO = 1;             // Duelo: pulos por jogador
const PALAVRAS_DUELO = 40;         // Duelo: tamanho do conjunto sorteado

const DESCRICOES_FORCA = [
    "Forca vazia, nenhum erro ainda",
    "Forca com a cabeça do boneco",
    "Forca com cabeça e tronco",
    "Forca com cabeça, tronco e um braço",
    "Forca com cabeça, tronco e os dois braços",
    "Forca com cabeça, tronco, braços e uma perna",
    "Boneco completo, fim de jogo"
];

/* ---------- Modos de jogo ---------- */
const MODOS = {
    classico: {
        nome: "Clássico",
        emoji: "🎯",
        subtitulo: "Escolha um tema, descubra as palavras em 30 segundos e suba no ranking.",
        duelo: false,
        dica: true,
        pular: false,
        tempoInicial: TEMPO_CLASSICO_MS,
        rotuloTempo: "Tempo da palavra",
        rotulosPlacar: ["Pontos", "Palavras", "Combo", "Recorde"],
        regras: [
            "Escolha uma categoria ou jogue com todos os temas.",
            "Você tem 30 segundos para descobrir cada palavra.",
            "Acertou? A próxima palavra aparece e o cronômetro reinicia.",
            "Letra errada, palavra errada ou tempo esgotado custam 1 vida (são 6).",
            "Acertos seguidos formam combos; mais rapidez vale mais pontos.",
            "Os 10 melhores resultados ficam salvos neste navegador."
        ]
    },
    duelo: {
        nome: "Duelo",
        emoji: "⚔️",
        subtitulo: "Dois jogadores, 60 segundos cada. Quem acertar mais palavras vence!",
        duelo: true,
        dica: false,
        pular: true,
        tempoInicial: TEMPO_DUELO_MS,
        rotuloTempo: "Tempo do jogador",
        rotulosPlacar: ["Jogador 1", "Jogador 2", "Vez", "Pulos"],
        regras: [
            "Cada jogador tem 60 segundos, jogando um de cada vez no mesmo aparelho.",
            "Os dois recebem o mesmo conjunto de palavras, de temas aleatórios.",
            "Cada jogador pode pular 1 palavra. Sem dicas neste modo.",
            "Se errar 6 vezes na mesma palavra, ela é perdida e vem a próxima.",
            "Cada acerto vale 1 ponto. Empatou? Vence quem errou menos."
        ]
    },
    tempo: {
        nome: "Contra o Tempo",
        emoji: "⏱️",
        subtitulo: "Cada acerto dá +15 segundos. Não deixe o relógio zerar!",
        duelo: false,
        dica: true,
        pular: false,
        tempoInicial: TEMPO_INICIAL_MS,
        rotuloTempo: "Tempo restante",
        rotulosPlacar: ["Pontos", "Palavras", "Combo", "Recorde"],
        regras: [
            "A partida começa com 15 segundos.",
            "Cada palavra correta adiciona 15 segundos ao relógio.",
            "Erros consomem 1 vida (são 6) e o cronômetro não para.",
            "A partida acaba quando o tempo ou as vidas acabarem.",
            "Combos de acertos sem erro valem mais pontos."
        ]
    }
};

const parametros = new URLSearchParams(window.location.search);
const modoSolicitado = parametros.get("modo") || document.body.dataset.modo;
const idModo = MODOS[modoSolicitado] ? modoSolicitado : "classico";
const modo = { id: idModo, ...MODOS[idModo] };

document.body.dataset.modo = modo.id;
document.title = `Forca | ${modo.nome}`;

/* ---------- Banco de palavras ----------
   Formato: ["PALAVRA", "dica"]
   Use MAIÚSCULAS e pode usar acentos, espaços e hífen.
   Para adicionar palavras, basta incluir novos itens. */
const CATEGORIAS = {
    "Frutas": { emoji: "🍓", palavras: [
        ["ABACAXI", "Fruta tropical com uma coroa de folhas"],
        ["MELANCIA", "Verde por fora, vermelha e suculenta por dentro"],
        ["MORANGO", "Pequena, vermelha e cheia de sementes por fora"],
        ["MARACUJÁ", "Muito usada em sucos, mousses e sobremesas"],
        ["JABUTICABA", "Nasce direto no tronco da árvore"],
        ["GOIABA", "Polpa rosada com muitas sementes pequenas"],
        ["MAMÃO", "Alaranjado, comum no café da manhã"],
        ["ABACATE", "Cremoso, é a base do guacamole"],
        ["LARANJA", "Cítrica, dela se faz um suco famoso"],
        ["ACEROLA", "Pequena, vermelha e rica em vitamina C"],
        ["PITAYA", "Fruta de casca rosa e polpa cheia de sementes"],
        ["KIWI", "Fruta pequena de casca marrom e polpa verde"],
        ["PERA", "Fruta doce que costuma ser mais larga na base"],
        ["UVA", "Fruta que cresce em cachos"]
    ]},
    "Animais": { emoji: "🐾", palavras: [
        ["ELEFANTE", "O maior animal terrestre do mundo"],
        ["GIRAFA", "Tem o pescoço mais longo entre os animais"],
        ["TARTARUGA", "Carrega a própria casa nas costas"],
        ["JACARÉ", "Réptil de boca grande que vive em rios e pântanos"],
        ["GOLFINHO", "Mamífero marinho muito inteligente e brincalhão"],
        ["PAPAGAIO", "Ave colorida que imita a voz humana"],
        ["CAMALEÃO", "Muda de cor para se camuflar"],
        ["MORCEGO", "O único mamífero que voa de verdade"],
        ["ONÇA-PINTADA", "Maior felino das Américas"],
        ["BORBOLETA", "Antes de ter asas, foi uma lagarta"],
        ["LEÃO", "Felino conhecido como rei da selva"],
        ["TIGRE", "Grande felino com listras pelo corpo"],
        ["PINGUIM", "Ave que não voa e vive em regiões frias"],
        ["CAPIVARA", "Maior roedor do mundo, comum perto de rios"]
    ]},
    "Países": { emoji: "🌍", palavras: [
        ["BRASIL", "Maior país da América do Sul"],
        ["PORTUGAL", "País europeu onde também se fala português"],
        ["ARGENTINA", "Terra do tango, vizinha do Brasil"],
        ["JAPÃO", "Conhecido como a terra do sol nascente"],
        ["CANADÁ", "Famoso pela folha de bordo e pelo frio"],
        ["MÉXICO", "País dos tacos, dos mariachis e das pirâmides astecas"],
        ["EGITO", "Lar das pirâmides e do rio Nilo"],
        ["AUSTRÁLIA", "País-continente dos cangurus"],
        ["ESPANHA", "País da paella e do flamenco"],
        ["ÁFRICA DO SUL", "País na ponta mais ao sul do continente africano"],
        ["CHILE", "País comprido na costa oeste da América do Sul"],
        ["COLÔMBIA", "País sul-americano famoso pelo café"],
        ["FRANÇA", "País europeu cuja capital é Paris"],
        ["ITÁLIA", "País europeu com formato de bota"]
    ]},
    "Tecnologia": { emoji: "💻", palavras: [
        ["COMPUTADOR", "Máquina que processa informações"],
        ["TECLADO", "Usamos para digitar textos"],
        ["NAVEGADOR", "Programa usado para acessar sites"],
        ["JAVASCRIPT", "Linguagem que dá vida às páginas da web"],
        ["PROGRAMAÇÃO", "A arte de escrever instruções para o computador"],
        ["ALGORITMO", "Passo a passo para resolver um problema"],
        ["SERVIDOR", "Computador que responde aos pedidos de outros pela rede"],
        ["APLICATIVO", "Programa instalado no celular"],
        ["BANCO DE DADOS", "Local organizado para guardar informações"],
        ["INTERNET", "Rede mundial de computadores"],
        ["SMARTPHONE", "Celular com acesso à internet e aplicativos"],
        ["ROBÔ", "Máquina que pode executar tarefas automaticamente"],
        ["SENHA", "Código secreto usado para proteger uma conta"],
        ["SATÉLITE", "Equipamento que orbita a Terra e pode transmitir sinais"]
    ]},
    "Esportes": { emoji: "⚽", palavras: [
        ["FUTEBOL", "O esporte mais popular do Brasil"],
        ["BASQUETE", "Vence quem acerta mais cestas"],
        ["NATAÇÃO", "Praticado dentro da piscina"],
        ["VÔLEI", "Jogado com rede, sem deixar a bola cair"],
        ["ATLETISMO", "Reúne corridas, saltos e arremessos"],
        ["GINÁSTICA", "Esporte de acrobacias, equilíbrio e flexibilidade"],
        ["CICLISMO", "Esporte praticado sobre duas rodas"],
        ["XADREZ", "Jogo de estratégia com rei, rainha e peões"],
        ["JUDÔ", "Arte marcial de origem japonesa"],
        ["ESCALADA", "Subir paredes e montanhas com cordas"],
        ["TÊNIS", "Esporte de raquete jogado em uma quadra"],
        ["SURFE", "Esporte praticado deslizando sobre as ondas"],
        ["BOXE", "Luta esportiva disputada em um ringue"],
        ["HANDEBOL", "Esporte coletivo em que se arremessa a bola com as mãos"]
    ]},
    "Comidas": { emoji: "🍕", palavras: [
        ["FEIJOADA", "Prato com feijão preto e carnes variadas"],
        ["PÃO DE QUEIJO", "Salgadinho típico de Minas Gerais"],
        ["BRIGADEIRO", "Docinho de chocolate das festas de aniversário"],
        ["COXINHA", "Salgado em formato de gota recheado com frango"],
        ["PASTEL", "Massa fina frita e recheada, famoso nas feiras"],
        ["TAPIOCA", "Feita com goma de mandioca"],
        ["ACARAJÉ", "Bolinho baiano frito no azeite de dendê"],
        ["CHURRASCO", "Carne assada na brasa"],
        ["LASANHA", "Massa em camadas com molho e queijo"],
        ["AÇAÍ", "Fruta roxa servida gelada em tigela"],
        ["MOQUECA", "Ensopado de peixe ou frutos do mar muito popular na Bahia"],
        ["PAMONHA", "Comida feita de milho, envolvida na própria palha"],
        ["HAMBÚRGUER", "Sanduíche com um disco de carne no meio"],
        ["CUSCUZ", "Prato de milho muito consumido no Nordeste brasileiro"]
    ]},
    "Natureza": { emoji: "🌳", palavras: [
        ["MONTANHA", "Grande elevação natural do terreno"],
        ["OCEANO", "Enorme extensão de água salgada"],
        ["FLORESTA", "Área coberta por muitas árvores"],
        ["CACHOEIRA", "Queda de água de um rio"],
        ["VULCÃO", "Montanha que pode expelir lava"],
        ["DESERTO", "Região muito seca, com pouca chuva"],
        ["ARCO-ÍRIS", "Surge quando o sol aparece depois da chuva"],
        ["TROVÃO", "Barulho forte que vem depois do raio"],
        ["PANTANAL", "Maior planície alagável do planeta"],
        ["AMAZÔNIA", "A maior floresta tropical do mundo"],
        ["GELEIRA", "Grande massa de gelo que se move lentamente"],
        ["ILHA", "Porção de terra cercada de água por todos os lados"],
        ["RECIFE", "Formação marinha que abriga muitos seres vivos"],
        ["CAVERNA", "Cavidade natural que se forma em rochas"]
    ]},
    "Profissões": { emoji: "👷", palavras: [
        ["MÉDICO", "Cuida da saúde dos pacientes"],
        ["PROFESSOR", "Ensina os alunos na escola"],
        ["ENGENHEIRO", "Projeta pontes, prédios e máquinas"],
        ["BOMBEIRO", "Combate incêndios e faz resgates"],
        ["ARQUITETO", "Desenha casas e edifícios"],
        ["JORNALISTA", "Conta as notícias ao público"],
        ["ADVOGADO", "Defende pessoas na Justiça"],
        ["ELETRICISTA", "Cuida da instalação elétrica"],
        ["ASTRONAUTA", "Viaja para o espaço"],
        ["PADEIRO", "Acorda cedo para assar o pão"],
        ["ENFERMEIRO", "Cuida de pacientes junto à equipe de saúde"],
        ["DENTISTA", "Profissional que cuida dos dentes"],
        ["COZINHEIRO", "Prepara refeições em casas ou restaurantes"],
        ["VETERINÁRIO", "Profissional que cuida da saúde dos animais"]
    ]},
    "Objetos": { emoji: "🔑", palavras: [
        ["GUARDA-CHUVA", "Protege você da chuva"],
        ["RELÓGIO", "Marca as horas"],
        ["ÓCULOS", "Ajuda a enxergar melhor"],
        ["GELADEIRA", "Mantém os alimentos frios"],
        ["TRAVESSEIRO", "Apoia a cabeça na hora de dormir"],
        ["LANTERNA", "Ilumina lugares escuros"],
        ["ESPELHO", "Mostra o seu reflexo"],
        ["CADEADO", "Tranca com chave ou senha"],
        ["MOCHILA", "Carregada nas costas com o material da escola"],
        ["VENTILADOR", "Refresca o ambiente nos dias quentes"],
        ["BICICLETA", "Veículo de duas rodas movido pelos pedais"],
        ["FONE DE OUVIDO", "Acessório para ouvir áudio sem incomodar outras pessoas"],
        ["TESOURA", "Objeto com duas lâminas usado para cortar"],
        ["CONTROLE REMOTO", "Aparelho usado para comandar a televisão à distância"]
    ]},
    "Filmes": { emoji: "🎬", palavras: [
        ["TITANIC", "Filme sobre um navio famoso que naufragou"],
        ["AVATAR", "Filme de ficção científica ambientado em Pandora"],
        ["MATRIX", "Filme em que Neo descobre que vive em uma realidade simulada"],
        ["COCO", "Animação da Pixar sobre música e família no México"],
        ["UP", "Animação em que uma casa viaja presa a balões"],
        ["GLADIADOR", "Filme épico estrelado por um guerreiro romano"],
        ["JURASSIC PARK", "Filme em que dinossauros são recriados em um parque"],
        ["O REI LEÃO", "Animação sobre Simba e o ciclo da vida"],
        ["PROCURANDO NEMO", "Animação sobre um peixe-palhaço que procura o filho"],
        ["DIVERTIDA MENTE", "Animação que personifica emoções dentro da mente"],
        ["KARATE KID", "Filme em que um jovem aprende artes marciais com um mestre"],
        ["DE VOLTA PARA O FUTURO", "Filme de viagem no tempo com um carro chamado DeLorean"]
    ]},
    "Séries": { emoji: "📺", palavras: [
        ["FRIENDS", "Comédia sobre seis amigos que vivem em Nova York"],
        ["CHAVES", "Série de comédia ambientada em uma vila"],
        ["STRANGER THINGS", "Série com um grupo de amigos e um mundo invertido"],
        ["BREAKING BAD", "Série sobre um professor de química que entra para o crime"],
        ["GAME OF THRONES", "Série de fantasia com disputas pelo Trono de Ferro"],
        ["THE OFFICE", "Comédia filmada como um falso documentário em um escritório"],
        ["LA CASA DE PAPEL", "Série espanhola sobre um grande assalto à Casa da Moeda"],
        ["ROUND 6", "Série sul-coreana sobre jogos com um prêmio milionário"],
        ["WANDINHA", "Série sobre a filha da Família Addams em uma escola especial"],
        ["COBRA KAI", "Série que continua a rivalidade de Karate Kid"],
        ["DARK", "Série alemã de mistério envolvendo viagens no tempo"],
        ["THE LAST OF US", "Série sobre sobreviventes em um mundo devastado por uma infecção"]
    ]}
};

const BANCO = Object.entries(CATEGORIAS).flatMap(([categoria, info]) =>
    info.palavras.map(([palavra, dica]) => ({
        palavra,
        dica,
        categoria,
        emoji: info.emoji
    }))
);

const LINHAS_TECLADO = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

/* Sons: [frequência, atraso (s), duração (s), tipo de onda] */
const SONS = {
    acerto:  [[660, 0, 0.12, "sine"], [880, 0.08, 0.16, "sine"]],
    erro:    [[220, 0, 0.18, "sawtooth"], [160, 0.1, 0.24, "sawtooth"]],
    dica:    [[520, 0, 0.1, "triangle"], [520, 0.14, 0.12, "triangle"]],
    palavra: [[660, 0, 0.1, "sine"], [880, 0.08, 0.1, "sine"], [1175, 0.16, 0.18, "sine"]],
    tic:     [[900, 0, 0.05, "square"]],
    vitoria: [[523, 0, 0.16, "sine"], [659, 0.16, 0.16, "sine"], [784, 0.32, 0.16, "sine"], [1047, 0.48, 0.4, "sine"]],
    derrota: [[392, 0, 0.26, "triangle"], [330, 0.26, 0.26, "triangle"], [262, 0.52, 0.26, "triangle"], [196, 0.78, 0.5, "triangle"]]
};

/* ---------- Elementos da página ---------- */
function obter(id) {
    const elemento = document.getElementById(id);
    if (!elemento) {
        console.error(`[Forca] Elemento #${id} não foi encontrado no jogo.html.`);
    }
    return elemento;
}

const el = {
    imagem: obter("forca"),
    avisoImagem: obter("aviso-imagem"),
    caixa: obter("caixa-forca"),
    vidas: document.querySelectorAll("#vidas .vida"),
    erros: obter("erros"),
    errosRotulo: obter("erros-rotulo"),
    categoriaChip: obter("categoria-chip"),
    categoria: document.getElementById("categoria"),
    comboChip: obter("combo-chip"),
    rankingLista: document.getElementById("ranking-list"),
    rankingVazio: document.getElementById("ranking-empty"),
    dica: obter("dica"),
    palavra: obter("palavra"),
    chute: obter("chute"),
    chuteNota: obter("chute-nota"),
    btnChutar: obter("btn-chutar"),
    btnDica: obter("btn-dica"),
    btnPular: obter("btn-pular"),
    pularRestantes: obter("pular-restantes"),
    erradas: obter("letras-erradas"),
    mensagem: obter("mensagem"),
    teclado: obter("teclado"),
    reiniciar: obter("reiniciar"),
    btnSom: obter("btn-som"),
    btnZerar: obter("btn-zerar"),
    subtitulo: obter("modo-subtitulo"),

    tiles: [1, 2, 3, 4].map((n) => ({
        item: obter(`placar-${n}`).closest(".placar__item"),
        valor: obter(`placar-${n}`),
        rotulo: obter(`placar-${n}-rotulo`)
    })),

    hud: obter("hud"),
    hudModo: obter("hud-modo"),
    hudRotulo: obter("hud-rotulo"),
    tempoValor: obter("tempo-valor"),
    tempoBarra: obter("tempo-barra"),

    modalInicio: obter("modal-inicio"),
    inicioEmoji: obter("inicio-emoji"),
    inicioTitulo: obter("inicio-titulo"),
    inicioTexto: obter("inicio-texto"),
    inicioRegras: obter("inicio-regras"),
    inicioComecar: obter("inicio-comecar"),

    modal: obter("modal-fim"),
    modalEmoji: obter("modal-emoji"),
    modalTitulo: obter("modal-titulo"),
    modalTexto: obter("modal-texto"),
    modalPalavra: obter("modal-palavra"),
    modalValores: [obter("modal-v1"), obter("modal-v2"), obter("modal-v3")],
    modalRotulos: [obter("modal-r1"), obter("modal-r2"), obter("modal-r3")],
    historicoDuelo: document.getElementById("modal-historico-jogadores"),
    modalJogar: obter("modal-jogar"),
    modalFechar: obter("modal-fechar")
};

/* ---------- Estado do jogo ---------- */
const estado = {
    // palavra atual
    item: null,
    letras: [],
    base: [],
    reveladas: [],
    casas: [],
    teclas: {},
    usadas: new Set(),
    erradas: [],
    palavrasErradas: new Set(),
    palavraInteiraAcertada: false,
    registroPalavra: false,
    errosPalavra: 0,
    usouDica: false,

    // partida
    vidas: MAX_ERROS,
    pontos: 0,
    palavras: 0,
    combo: 0,
    melhorCombo: 0,
    errosTotais: 0,
    jogadoMs: 0,
    ativo: false,        // true enquanto a partida/turno está rodando
    travado: false,      // true nas pausas entre palavras
    acabou: false,
    fila: [],
    ultimaPalavra: "",
    categoria: "",

    // relógio
    relogio: false,
    restante: 0,
    ref: 1,
    ultimoTick: 0,
    ultimoSeg: -1,

    // duelo
    jogadorAtual: 0,
    jogadores: []
};

let stats = lerStats();
let somLigado = lerSom();
let audioCtx = null;
let timerAviso = null;
let timerModal = null;
let timerTransicao = null;

/* =====================================================
   UTILITÁRIOS
   ===================================================== */

// Remove acentos e deixa em maiúsculas: "ç" -> "C", "ã" -> "A"
function normalizar(texto) {
    return String(texto)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase();
}

function embaralhar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

// Reinicia uma animação CSS adicionando a classe de novo
function animar(elemento, classe, duracao) {
    elemento.classList.remove(classe);
    void elemento.offsetWidth;
    elemento.classList.add(classe);
    setTimeout(() => elemento.classList.remove(classe), duracao);
}

function formatarTempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const resto = segundos % 60;
    return minutos > 0 ? `${minutos}min ${resto}s` : `${resto}s`;
}

function jogadorAtual() {
    return estado.jogadores[estado.jogadorAtual] || null;
}

function podeJogar() {
    return estado.ativo && !estado.travado && !estado.acabou;
}

function agendar(funcao, ms) {
    clearTimeout(timerTransicao);
    timerTransicao = setTimeout(funcao, ms);
}

function limparTimers() {
    clearTimeout(timerAviso);
    clearTimeout(timerModal);
    clearTimeout(timerTransicao);
}

/* =====================================================
   RECORDES E SOM (salvos no navegador, por modo)
   ===================================================== */
function lerStats() {
    const padrao = { recorde: 0, partidas: 0, maxPalavras: 0, ranking: [] };
    try {
        const bruto = localStorage.getItem(CHAVE_STATS + modo.id);
        if (!bruto) return padrao;
        const dados = JSON.parse(bruto);
        const ranking = Array.isArray(dados.ranking)
            ? dados.ranking
                .filter((item) =>
                    item &&
                    Number.isFinite(Number(item.pontos)) &&
                    typeof item.categoria === "string" &&
                    Number.isFinite(Number(item.tempoMs))
                )
                .map((item) => ({
                    pontos: Number(item.pontos),
                    categoria: item.categoria,
                    tempoMs: Math.max(0, Number(item.tempoMs)),
                    palavras: Math.max(0, Number(item.palavras) || 0)
                }))
                .sort((a, b) => b.pontos - a.pontos || a.tempoMs - b.tempoMs)
                .slice(0, 10)
            : [];

        return {
            recorde: Number(dados.recorde) || 0,
            partidas: Number(dados.partidas) || 0,
            maxPalavras: Number(dados.maxPalavras) || 0,
            ranking
        };
    } catch (erro) {
        return padrao;
    }
}

function salvarStats() {
    try {
        localStorage.setItem(CHAVE_STATS + modo.id, JSON.stringify(stats));
    } catch (erro) {
        /* sem armazenamento disponível: o jogo continua normalmente */
    }
}

function renderizarRanking() {
    if (!el.rankingLista || !el.rankingVazio) return;

    el.rankingLista.textContent = "";
    el.rankingVazio.hidden = stats.ranking.length > 0;

    stats.ranking.forEach((resultado, indice) => {
        const item = document.createElement("li");
        item.className = "ranking__item";

        const posicao = document.createElement("span");
        posicao.className = "ranking__posicao";
        posicao.textContent = `${indice + 1}º`;

        const detalhes = document.createElement("span");
        detalhes.className = "ranking__detalhes";
        detalhes.textContent =
            `${resultado.categoria} · ${resultado.palavras} ${resultado.palavras === 1 ? "palavra" : "palavras"}`;

        const resultadoTexto = document.createElement("strong");
        resultadoTexto.className = "ranking__resultado";
        resultadoTexto.textContent =
            `${resultado.pontos} pts · ${formatarTempo(Math.ceil(resultado.tempoMs / 1000))}`;

        item.append(posicao, detalhes, resultadoTexto);
        el.rankingLista.appendChild(item);
    });
}

function lerSom() {
    try {
        return localStorage.getItem(CHAVE_SOM) !== "off";
    } catch (erro) {
        return true;
    }
}

function salvarSom() {
    try {
        localStorage.setItem(CHAVE_SOM, somLigado ? "on" : "off");
    } catch (erro) {
        /* ignora */
    }
}

function renderizarSom() {
    el.btnSom.textContent = somLigado ? "🔊" : "🔇";
    el.btnSom.setAttribute("aria-pressed", String(somLigado));
}

function tocarTom(frequencia, atraso, duracao, tipo) {
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();

        const oscilador = audioCtx.createOscillator();
        const ganho = audioCtx.createGain();
        const inicio = audioCtx.currentTime + atraso;

        oscilador.type = tipo;
        oscilador.frequency.value = frequencia;
        ganho.gain.setValueAtTime(0.06, inicio);
        ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

        oscilador.connect(ganho);
        ganho.connect(audioCtx.destination);
        oscilador.start(inicio);
        oscilador.stop(inicio + duracao);
    } catch (erro) {
        /* navegador sem suporte a áudio: ignora */
    }
}

function som(nome) {
    if (!somLigado) return;
    (SONS[nome] || []).forEach(([frequencia, atraso, duracao, tipo]) => {
        tocarTom(frequencia, atraso, duracao, tipo);
    });
}

/* =====================================================
   MONTAGEM DA TELA
   ===================================================== */
function montarTeclado() {
    el.teclado.textContent = "";
    estado.teclas = {};

    LINHAS_TECLADO.forEach((linha) => {
        const divLinha = document.createElement("div");
        divLinha.className = "teclado__linha";

        for (const letra of linha) {
            const botao = document.createElement("button");
            botao.type = "button";
            botao.className = "tecla";
            botao.dataset.letra = letra;
            botao.textContent = letra;
            botao.setAttribute("aria-label", `Letra ${letra}`);
            divLinha.appendChild(botao);
            estado.teclas[letra] = botao;
        }

        el.teclado.appendChild(divLinha);
    });
}

function precarregarImagens() {
    for (let i = 0; i <= MAX_ERROS; i++) {
        const imagem = new Image();
        imagem.src = `${PASTA_IMAGENS}${i === MAX_ERROS ? "forca-final.svg" : `forca-${i}.svg`}`;
    }
}

function criarGrupo() {
    const grupo = document.createElement("div");
    grupo.className = "palavra__grupo";
    return grupo;
}

// Cria as casinhas da palavra (uma vez por palavra)
function montarPalavra() {
    el.palavra.textContent = "";
    estado.casas = [];

    let grupo = criarGrupo();

    estado.letras.forEach((caractere, i) => {
        if (caractere === " ") {
            el.palavra.appendChild(grupo);
            grupo = criarGrupo();
            estado.casas[i] = null;
            return;
        }

        const casa = document.createElement("span");
        casa.className = "casa";

        if (caractere === "-") {
            casa.classList.add("casa--hifen");
            casa.textContent = "-";
        }

        grupo.appendChild(casa);
        estado.casas[i] = casa;
    });

    el.palavra.appendChild(grupo);
}

/* =====================================================
   ATUALIZAÇÃO DA TELA
   ===================================================== */

// revelarTudo = true mostra as letras que faltavam (usado quando perde a palavra)
function atualizarPalavra(revelarTudo = false) {
    const leitura = [];

    estado.letras.forEach((caractere, i) => {
        if (caractere === " ") {
            leitura.push("espaço");
            return;
        }
        if (caractere === "-") {
            leitura.push("hífen");
            return;
        }

        const casa = estado.casas[i];

        if (estado.reveladas[i]) {
            if (!casa.classList.contains("casa--revelada")) {
                casa.textContent = caractere;
                casa.classList.add("casa--revelada");
            }
            leitura.push(caractere);
        } else if (revelarTudo) {
            casa.textContent = caractere;
            casa.classList.add("casa--perdida");
            leitura.push(caractere);
        } else {
            leitura.push("lacuna");
        }
    });

    el.palavra.setAttribute("aria-label", `Palavra: ${leitura.join(", ")}`);
}

// Clássico/Tempo: o boneco mostra as vidas perdidas na partida.
// Duelo: o boneco mostra os erros da palavra atual.
function nivelForca() {
    const nivel = modo.duelo ? estado.errosPalavra : MAX_ERROS - estado.vidas;
    return Math.max(0, Math.min(nivel, MAX_ERROS));
}

function atualizarForca() {
    const nivel = nivelForca();

    el.imagem.src = `${PASTA_IMAGENS}${nivel === MAX_ERROS ? "forca-final.svg" : `forca-${nivel}.svg`}`;
    el.imagem.alt = DESCRICOES_FORCA[nivel];
    el.caixa.dataset.nivel = String(nivel);

    el.errosRotulo.textContent = modo.duelo ? "Erros da palavra" : "Vidas";
    el.erros.textContent = String(modo.duelo ? nivel : estado.vidas);

    el.vidas.forEach((vida, indice) => {
        vida.classList.toggle("perdida", indice < nivel);
    });
}

function atualizarErradas() {
    el.erradas.textContent = "";

    const itens = [...estado.erradas, ...estado.palavrasErradas];

    if (itens.length === 0) {
        const vazio = document.createElement("span");
        vazio.className = "erradas__vazio";
        vazio.textContent = "nenhum até agora";
        el.erradas.appendChild(vazio);
        return;
    }

    itens.forEach((texto) => {
        const chip = document.createElement("span");
        chip.className = "chip-erro";
        chip.textContent = texto;
        el.erradas.appendChild(chip);
    });
}

function atualizarBotoes() {
    const livre = podeJogar();

    el.btnDica.hidden = !modo.dica;
    el.btnDica.disabled = !modo.dica || !livre || estado.vidas <= 1;

    el.btnPular.hidden = !modo.pular;
    if (modo.pular) {
        const jogador = jogadorAtual();
        const pulos = jogador ? jogador.pulos : 0;
        el.btnPular.disabled = !livre || pulos <= 0;
        el.pularRestantes.textContent = `(${pulos} ${pulos === 1 ? "pulo" : "pulos"})`;
    }
}

function renderizarPlacar() {
    let valores;

    if (modo.duelo) {
        const [j1, j2] = estado.jogadores;
        const atual = jogadorAtual();
        valores = [
            j1 ? j1.pontos : 0,
            j2 ? j2.pontos : 0,
            `J${estado.jogadorAtual + 1}`,
            atual ? atual.pulos : 0
        ];
    } else {
        valores = [
            estado.pontos,
            estado.palavras,
            estado.combo,
            Math.max(stats.recorde, estado.pontos)
        ];
    }

    el.tiles.forEach((tile, i) => {
        tile.rotulo.textContent = modo.rotulosPlacar[i];
        tile.valor.textContent = valores[i];
        tile.item.classList.toggle(
            "placar__item--ativo",
            modo.duelo && estado.ativo && i === estado.jogadorAtual
        );
    });
}

function renderizarCombo() {
    const mostrar = !modo.duelo && estado.combo >= 1;
    el.comboChip.hidden = !mostrar;
    if (mostrar) el.comboChip.textContent = `🔥 Combo ×${estado.combo}`;
}

function renderizarHud() {
    el.hudModo.textContent = `${modo.emoji} ${modo.nome}`;

    if (modo.duelo) {
        const numero = estado.jogadorAtual + 1;
        el.hud.dataset.jogador = String(numero);
        el.hudRotulo.textContent = estado.acabou
            ? "Fim do duelo"
            : `Vez do Jogador ${numero}`;
    } else {
        delete el.hud.dataset.jogador;
        el.hudRotulo.textContent = modo.rotuloTempo;
    }
}

function renderizarRelogio() {
    const restante = Math.max(0, estado.restante);
    const segundos = Math.ceil(restante / 1000);

    el.tempoValor.textContent = String(segundos);
    el.tempoBarra.style.width = `${Math.min(1, restante / estado.ref) * 100}%`;
    el.hud.classList.toggle("perigo", estado.ativo && segundos <= 5 && restante > 0);

    if (estado.relogio && segundos !== estado.ultimoSeg) {
        estado.ultimoSeg = segundos;
        if (segundos <= 5 && segundos > 0) som("tic");
    }
}

function atualizarTela() {
    atualizarPalavra();
    atualizarForca();
    atualizarErradas();
    atualizarBotoes();
    renderizarPlacar();
    renderizarCombo();
    renderizarHud();
}

/* ---------- Mensagens ---------- */
function limparMensagem() {
    el.mensagem.className = "jogo__mensagem";
    el.mensagem.textContent = "";
}

function avisar(texto, tipo = "aviso", fixo = false) {
    clearTimeout(timerAviso);
    el.mensagem.className = `jogo__mensagem jogo__mensagem--${tipo}`;
    el.mensagem.textContent = texto;

    if (!fixo) {
        timerAviso = setTimeout(() => {
            if (!estado.acabou) limparMensagem();
        }, TEMPO_AVISO);
    }
}

function sinalizarInvalido() {
    animar(el.chute, "invalido", 400);
}

function tremerForca() {
    animar(el.caixa, "tremer", 450);
}

/* =====================================================
   RELÓGIO
   ===================================================== */
function retomarRelogio() {
    estado.ultimoTick = Date.now();
    estado.relogio = true;
}

function pausarRelogio() {
    estado.relogio = false;
}

function tick() {
    if (!estado.relogio) return;

    const agora = Date.now();
    const passou = agora - estado.ultimoTick;
    estado.ultimoTick = agora;

    estado.jogadoMs += passou;
    estado.restante -= passou;

    if (estado.restante <= 0) {
        estado.restante = 0;
        renderizarRelogio();
        tempoEsgotado();
        return;
    }

    renderizarRelogio();
}

/* =====================================================
   SORTEIO DAS PALAVRAS
   ===================================================== */

// Clássico e Contra o Tempo: sem repetir até acabar a lista
function proximoItem() {
    if (estado.fila.length === 0) {
        const banco = modo.id === "classico" && estado.categoria !== "todas"
            ? BANCO.filter((item) => item.categoria === estado.categoria)
            : BANCO;

        if (banco.length === 0) {
            throw new Error(`Nenhuma palavra encontrada para a categoria "${estado.categoria}".`);
        }

        estado.fila = embaralhar(banco);

        // evita repetir a mesma palavra logo depois de reembaralhar
        const ultimo = estado.fila[estado.fila.length - 1];
        if (estado.fila.length > 1 && ultimo.palavra === estado.ultimaPalavra) {
            estado.fila.unshift(estado.fila.pop());
        }
    }

    return estado.fila.pop();
}

function popularCategorias() {
    if (!el.categoria) return;

    Object.keys(CATEGORIAS).forEach((categoria) => {
        const opcao = document.createElement("option");
        opcao.value = categoria;
        opcao.textContent = categoria;
        el.categoria.appendChild(opcao);
    });

    el.categoria.value = "";
}

function novoJogador(ordem) {
    return { pontos: 0, palavras: 0, erros: 0, pulos: PULOS_DUELO, ordem, indice: 0, historico: [] };
}

function novaPalavra() {
    let item;

    if (modo.duelo) {
        const jogador = jogadorAtual();
        item = jogador.ordem[jogador.indice % jogador.ordem.length];
        jogador.indice++;
    } else {
        item = proximoItem();
    }

    iniciarPalavra(item);
}

/* =====================================================
   REGRAS DO JOGO
   ===================================================== */

// Revela todas as posições da letra e devolve quantas foram reveladas
function revelarLetra(letra) {
    let total = 0;
    estado.base.forEach((caractere, i) => {
        if (caractere === letra && !estado.reveladas[i]) {
            estado.reveladas[i] = true;
            total++;
        }
    });
    return total;
}

// Todo erro (letra, palavra) passa por aqui
function registrarErro() {
    estado.errosPalavra++;
    estado.errosTotais++;
    estado.combo = 0;

    if (modo.duelo) {
        jogadorAtual().erros++;
    } else {
        estado.vidas = Math.max(0, estado.vidas - 1);
    }

    tremerForca();
    som("erro");
}

function tentarLetra(entrada) {
    if (!podeJogar()) return false;

    const letra = normalizar(String(entrada).trim());

    if (!/^[A-Z]$/.test(letra)) {
        sinalizarInvalido();
        avisar("Digite uma letra de A a Z.", "aviso");
        return false;
    }

    if (estado.usadas.has(letra)) {
        sinalizarInvalido();
        avisar(`Você já tentou a letra ${letra}.`, "aviso");
        return false;
    }

    estado.usadas.add(letra);

    const tecla = estado.teclas[letra];
    const acertos = revelarLetra(letra);

    tecla.disabled = true;

    if (acertos > 0) {
        tecla.classList.add("acerto");
        som("acerto");
        avisar(
            acertos === 1
                ? `Boa! Existe 1 letra ${letra}.`
                : `Boa! Existem ${acertos} letras ${letra}.`,
            "ok"
        );
    } else {
        estado.erradas.push(letra);
        tecla.classList.add("erro");
        registrarErro();
        avisar(`Não existe a letra ${letra}.`, "erro");
    }

    atualizarTela();
    verificarEstado();
    return true;
}

function arriscarPalavra(entrada) {
    if (!podeJogar()) return false;

    const tentativa = normalizar(entrada).replace(/[^A-Z]/g, "");
    const alvo = estado.base.join("").replace(/[^A-Z]/g, "");

    // Tamanho diferente: avisa sem tirar vida (provável erro de digitação)
    if (tentativa.length !== alvo.length) {
        sinalizarInvalido();
        avisar(`A palavra tem ${alvo.length} letras. Confira o que digitou.`, "aviso");
        return false;
    }

    if (estado.palavrasErradas.has(tentativa)) {
        sinalizarInvalido();
        avisar("Você já tentou essa palavra.", "aviso");
        return false;
    }

    if (tentativa === alvo) {
        estado.palavraInteiraAcertada = true;
        estado.reveladas.fill(true);
        atualizarTela();
        verificarEstado();
        return true;
    }

    estado.palavrasErradas.add(tentativa);
    registrarErro();
    avisar(
        modo.duelo
            ? `"${tentativa}" não é a palavra. Você errou.`
            : `"${tentativa}" não é a palavra. Você perdeu 1 vida.`,
        "erro"
    );
    atualizarTela();
    verificarEstado();
    return true;
}

function revelarDica() {
    if (!podeJogar() || !modo.dica) return;

    if (estado.vidas <= 1) {
        avisar("Você não tem vidas suficientes para usar a dica.", "aviso");
        return;
    }

    const pendentes = [...new Set(estado.base.filter((c, i) => !estado.reveladas[i]))];
    if (pendentes.length === 0) return;

    const letra = pendentes[Math.floor(Math.random() * pendentes.length)];
    const tecla = estado.teclas[letra];

    estado.usadas.add(letra);
    revelarLetra(letra);
    estado.vidas--;
    estado.usouDica = true;
    estado.combo = 0;

    tecla.disabled = true;
    tecla.classList.add("acerto", "tecla--dica");

    som("dica");
    avisar(`Dica: a letra ${letra} foi revelada (−1 vida).`, "dica");

    atualizarTela();
    verificarEstado();
}

// Duelo: cada jogador pode pular uma palavra, sem perder nada além da palavra
function pularPalavra() {
    if (!podeJogar() || !modo.pular) return;

    const jogador = jogadorAtual();

    if (jogador.pulos <= 0) {
        avisar("Você já usou seu pulo.", "aviso");
        return;
    }

    jogador.pulos--;
    registrarPalavraDuelo("pulada");
    som("dica");
    novaPalavra();
    avisar("Palavra pulada!", "dica");
}

/* ---------- Fim de palavra ---------- */
function verificarEstado() {
    if (!estado.ativo || estado.travado) return;

    if (estado.reveladas.every(Boolean)) {
        palavraResolvida();
        return;
    }

    const perdeu = modo.duelo ? estado.errosPalavra >= MAX_ERROS : estado.vidas <= 0;
    if (perdeu) palavraPerdida();
}

function seguirProximaPalavra() {
    if (estado.acabou || !estado.ativo) return;

    if (modo.id === "classico") estado.restante = TEMPO_CLASSICO_MS;

    estado.travado = false;
    novaPalavra();
    renderizarRelogio();
    retomarRelogio();
}

function palavraResolvida() {
    estado.travado = true;
    pausarRelogio();

    registrarPalavraDuelo("acertou");
    const perfeita = estado.errosPalavra === 0 && !estado.usouDica;
    const multiplicador = 1 + 0.25 * Math.min(estado.combo, 8);
    let pontos = 0;
    let texto;

    if (modo.id === "classico") {
        const segundos = Math.floor(estado.restante / 1000);
        pontos = Math.round((100 + 10 * segundos) * multiplicador);
        texto = `🎉 Acertou! +${pontos} pontos`;
    } else if (modo.id === "tempo") {
        pontos = Math.round(100 * multiplicador);
        estado.restante += BONUS_TEMPO_MS;
        estado.ref = Math.max(estado.ref, estado.restante);
        animar(el.hud, "bonus", 700);
        texto = `🎉 Acertou! +${pontos} pontos · +${BONUS_TEMPO_MS / 1000}s`;
    } else {
        const jogador = jogadorAtual();
        jogador.pontos++;
        jogador.palavras++;
        texto = "🎉 Acertou! +1 ponto";
    }

    if (!modo.duelo) {
        estado.pontos += pontos;
        estado.palavras++;
        estado.combo = perfeita ? estado.combo + 1 : 0;
        estado.melhorCombo = Math.max(estado.melhorCombo, estado.combo);

        if (perfeita && estado.combo >= 2) texto += ` (combo ×${estado.combo})`;
    }

    som("palavra");
    avisar(texto, "vitoria", true);
    atualizarTela();
    renderizarRelogio();

    agendar(seguirProximaPalavra, modo.id === "classico" ? 900 : 450);
}

function palavraPerdida() {
    // Clássico e Tempo: sem vidas, a partida acaba
    if (!modo.duelo) {
        finalizarPartida("vidas");
        return;
    }

    registrarPalavraDuelo("perdeu");

    // Duelo: a palavra é perdida e vem a próxima (sem ponto)
    estado.travado = true;
    pausarRelogio();

    atualizarTela();
    atualizarPalavra(true);
    avisar(`💀 Palavra perdida! Era ${estado.item.palavra}.`, "derrota", true);

    agendar(seguirProximaPalavra, 1200);
}

function tempoEsgotado() {
    pausarRelogio();

    if (modo.id === "tempo") {
        finalizarPartida("tempo");
        return;
    }

    if (modo.duelo) {
        encerrarTurno();
        return;
    }

    // Clássico: acabou o tempo da palavra, perde 1 vida
    estado.vidas = Math.max(0, estado.vidas - 1);
    estado.errosTotais++;
    estado.combo = 0;
    tremerForca();
    som("erro");

    if (estado.vidas <= 0) {
        finalizarPartida("vidas");
        return;
    }

    estado.travado = true;
    atualizarTela();
    atualizarPalavra(true);
    avisar(`⏰ Tempo esgotado! Era ${estado.item.palavra}. −1 vida.`, "erro", true);

    agendar(seguirProximaPalavra, 1400);
}

/* =====================================================
   CONTROLES
   ===================================================== */
function travarControles() {
    Object.values(estado.teclas).forEach((tecla) => {
        tecla.disabled = true;
    });
    el.chute.disabled = true;
    el.btnChutar.disabled = true;
    el.btnDica.disabled = true;
    el.btnPular.disabled = true;
}

function liberarControles() {
    Object.values(estado.teclas).forEach((tecla) => {
        tecla.className = "tecla";
        tecla.disabled = false;
    });
    el.chute.disabled = false;
    el.btnChutar.disabled = false;
}

/* =====================================================
   FIM DE PARTIDA / TURNO
   ===================================================== */
function finalizarPartida(motivo) {
    estado.ativo = false;
    estado.acabou = true;
    estado.travado = false;
    pausarRelogio();
    limparTimers();

    const novoRecorde = estado.pontos > 0 && estado.pontos > stats.recorde;
    stats.partidas++;
    if (novoRecorde) stats.recorde = estado.pontos;
    stats.maxPalavras = Math.max(stats.maxPalavras, estado.palavras);

    if (modo.id === "classico") {
        stats.ranking = [
            ...stats.ranking,
            {
                pontos: estado.pontos,
                categoria: estado.categoria === "todas" ? "Todos os temas" : estado.categoria,
                tempoMs: estado.jogadoMs,
                palavras: estado.palavras
            }
        ]
            .sort((a, b) => b.pontos - a.pontos || a.tempoMs - b.tempoMs)
            .slice(0, 10);
    }

    salvarStats();
    renderizarRanking();

    travarControles();
    atualizarTela();
    atualizarPalavra(true);
    renderizarRelogio();

    avisar(
        motivo === "tempo"
            ? `⏰ Tempo esgotado! A palavra era ${estado.item.palavra}.`
            : `💀 Suas vidas acabaram! A palavra era ${estado.item.palavra}.`,
        "derrota",
        true
    );

    som(novoRecorde ? "vitoria" : "derrota");
    if (novoRecorde) lancarConfete();

    timerModal = setTimeout(() => abrirModalSolo(motivo, novoRecorde), 1000);
}

// Duelo: acabou a vez de um jogador
function encerrarTurno() {
    registrarPalavraDuelo("tempo");
    estado.ativo = false;
    pausarRelogio();
    limparTimers();
    travarControles();
    som("derrota");

    if (estado.jogadorAtual === 0) {
        estado.jogadorAtual = 1;
        mostrarInicio();
    } else {
        finalizarDuelo();
    }
}

function finalizarDuelo() {
    estado.ativo = false;
    estado.acabou = true;
    pausarRelogio();
    limparTimers();

    const [a, b] = estado.jogadores;
    let vencedor = -1;
    let desempate = false;

    if (a.pontos !== b.pontos) {
        vencedor = a.pontos > b.pontos ? 0 : 1;
    } else if (a.erros !== b.erros) {
        vencedor = a.erros < b.erros ? 0 : 1;
        desempate = true;
    }

    stats.partidas++;
    stats.recorde = Math.max(stats.recorde, a.pontos, b.pontos);
    salvarStats();

    travarControles();
    atualizarTela();
    renderizarRelogio();

    const texto = vencedor === -1
        ? "🤝 Empate total!"
        : `🏆 Jogador ${vencedor + 1} venceu!`;
    avisar(texto, vencedor === -1 ? "aviso" : "vitoria", true);

    som("vitoria");
    if (vencedor !== -1) lancarConfete();

    timerModal = setTimeout(() => abrirModalDuelo(vencedor, desempate), 900);
}

/* =====================================================
   JANELAS (início e fim)
   ===================================================== */
function abrirDialog(dialogo) {
    if (dialogo.open) return;
    if (typeof dialogo.showModal === "function") {
        dialogo.showModal();
    } else {
        dialogo.setAttribute("open", "");
    }
}

function fecharDialog(dialogo) {
    if (!dialogo.open) return;
    if (typeof dialogo.close === "function") {
        dialogo.close();
    } else {
        dialogo.removeAttribute("open");
    }
}

function limparTabuleiro() {
    estado.item = null;
    estado.letras = [];
    estado.base = [];
    estado.reveladas = [];
    estado.casas = [];
    estado.usadas = new Set();
    estado.erradas = [];
    estado.palavrasErradas = new Set();
    estado.errosPalavra = 0;

    el.palavra.textContent = "";
    el.categoriaChip.textContent = "—";
    el.dica.textContent = "—";
    el.chute.value = "";

    limparMensagem();
    liberarControles();
    travarControles();
    atualizarTela();
}

// Mostra as regras (ou a vez do jogador). O relógio só começa no clique.
function mostrarInicio() {
    estado.ativo = false;
    estado.travado = false;
    pausarRelogio();

    estado.restante = modo.tempoInicial;
    estado.ref = modo.tempoInicial;
    estado.ultimoSeg = -1;

    limparTabuleiro();
    renderizarRelogio();

    el.inicioEmoji.textContent = modo.emoji;

    if (modo.duelo) {
        const numero = estado.jogadorAtual + 1;
        el.inicioTitulo.textContent = `Vez do Jogador ${numero}`;
        el.inicioTexto.textContent = numero === 1
            ? "Jogador 1, prepare-se! O relógio só começa quando você clicar."
            : `Jogador 1 fez ${estado.jogadores[0].pontos} ${estado.jogadores[0].pontos === 1 ? "ponto" : "pontos"}. Passe o aparelho: agora é a vez do Jogador 2!`;
    } else {
        el.inicioTitulo.textContent = modo.nome;
        el.inicioTexto.textContent = "O relógio só começa quando você clicar em Começar.";
    }

    el.inicioRegras.textContent = "";
    modo.regras.forEach((regra) => {
        const item = document.createElement("li");
        item.textContent = regra;
        el.inicioRegras.appendChild(item);
    });

    el.inicioComecar.textContent = modo.duelo
        ? `Começar (Jogador ${estado.jogadorAtual + 1})`
        : "Começar";
    el.inicioComecar.disabled =
        modo.id === "classico" && (!el.categoria || !el.categoria.value);

    abrirDialog(el.modalInicio);
}

function comecarTurno() {
    if (modo.id === "classico") {
        if (!el.categoria || !el.categoria.value) {
            if (el.categoria) el.categoria.focus();
            return;
        }

        estado.categoria = el.categoria.value;
        estado.fila = [];
    }

    fecharDialog(el.modalInicio);

    estado.ativo = true;
    estado.travado = false;
    estado.restante = modo.tempoInicial;
    estado.ref = modo.tempoInicial;
    estado.ultimoSeg = -1;

    novaPalavra();
    renderizarRelogio();
    retomarRelogio();
}

function preencherModalFim({ emoji, titulo, texto, destaque, valores, rotulos, resultado }) {
    el.modal.dataset.resultado = resultado;
    el.modalEmoji.textContent = emoji;
    el.modalTitulo.textContent = titulo;
    el.modalTexto.textContent = texto;
    el.modalPalavra.textContent = destaque;

    valores.forEach((valor, i) => {
        el.modalValores[i].textContent = valor;
        el.modalRotulos[i].textContent = rotulos[i];
    });

    abrirDialog(el.modal);
}

function abrirModalSolo(motivo, novoRecorde) {
    const segundos = Math.max(1, Math.round(estado.jogadoMs / 1000));

    preencherModalFim({
        emoji: novoRecorde ? "🏆" : "💀",
        titulo: novoRecorde ? "Novo recorde!" : "Fim de jogo",
        texto: motivo === "tempo" ? "O tempo acabou." : "Suas vidas acabaram.",
        destaque: `${estado.pontos} ${estado.pontos === 1 ? "ponto" : "pontos"}`,
        valores: [estado.palavras, `×${estado.melhorCombo}`, formatarTempo(segundos)],
        rotulos: ["Palavras", "Melhor combo", "Tempo"],
        resultado: novoRecorde ? "vitoria" : "derrota"
    });
}

function abrirModalDuelo(vencedor, desempate) {
    const [a, b] = estado.jogadores;

    let titulo = "Empate!";
    let texto = "Mesma pontuação e mesmo número de erros. Que duelo!";

    if (vencedor !== -1) {
        titulo = `Jogador ${vencedor + 1} venceu!`;
        texto = desempate
            ? "Empate em pontos: venceu quem errou menos."
            : "Mais palavras descobertas no tempo de 60 segundos.";
    }

    preencherModalFim({
        emoji: vencedor === -1 ? "🤝" : "🏆",
        titulo,
        texto,
        destaque: `${a.pontos} × ${b.pontos}`,
        valores: [a.pontos, b.pontos, `${a.erros} × ${b.erros}`],
        rotulos: ["Jogador 1 · pontos", "Jogador 2 · pontos", "Erros"],
        resultado: vencedor === -1 ? "derrota" : "vitoria"
    });

    renderizarHistoricoDuelo();
}

function registrarPalavraDuelo(resultado) {
    const jogador = jogadorAtual();
    if (!modo.duelo || !jogador || !estado.item || estado.registroPalavra) return;

    jogador.historico.push({
        palavra: estado.item.palavra,
        categoria: estado.item.categoria,
        resultado,
        letrasTentadas: [...estado.usadas],
        letrasCertas: [...estado.usadas].filter((letra) => estado.base.includes(letra)),
        letrasErradas: [...estado.erradas],
        palavrasErradas: [...estado.palavrasErradas],
        acertouPalavraInteira: estado.palavraInteiraAcertada
    });
    estado.registroPalavra = true;
}

function renderizarHistoricoDuelo() {
    if (!el.historicoDuelo) return;

    el.historicoDuelo.textContent = "";
    estado.jogadores.forEach((jogador, indice) => {
        const painel = document.createElement("article");
        painel.className = "duelo-historico__jogador";

        const titulo = document.createElement("h4");
        titulo.className = "duelo-historico__jogador-titulo";
        titulo.textContent = `Jogador ${indice + 1}`;
        painel.appendChild(titulo);

        const puladas = jogador.historico.filter((registro) => registro.resultado === "pulada").length;
        const resumo = document.createElement("p");
        resumo.className = "duelo-historico__resumo";
        resumo.textContent = `${jogador.pontos} acertos · ${jogador.erros} erros · ${puladas} pulada${puladas === 1 ? "" : "s"}`;
        painel.appendChild(resumo);

        const lista = document.createElement("ul");
        lista.className = "duelo-historico__lista";
        if (jogador.historico.length === 0) {
            const vazio = document.createElement("li");
            vazio.className = "duelo-historico__vazio";
            vazio.textContent = "Nenhuma palavra jogada.";
            lista.appendChild(vazio);
        }

        jogador.historico.forEach((registro) => {
            const item = document.createElement("li");
            item.className = `duelo-historico__item duelo-historico__item--${registro.resultado}`;

            const cabecalho = document.createElement("div");
            cabecalho.className = "duelo-historico__palavra";
            const palavra = document.createElement("strong");
            palavra.textContent = registro.palavra;
            const resultado = document.createElement("span");
            resultado.textContent = {
                acertou: "Acertou",
                perdeu: "Errou",
                pulada: "Pulou",
                tempo: "Tempo acabou"
            }[registro.resultado];
            cabecalho.append(palavra, resultado);
            item.appendChild(cabecalho);

            const categoria = document.createElement("p");
            categoria.className = "duelo-historico__categoria";
            categoria.textContent = registro.categoria;
            item.appendChild(categoria);

            const tentativas = document.createElement("p");
            tentativas.className = "duelo-historico__tentativas";
            tentativas.textContent = `Letras tentadas: ${registro.letrasTentadas.join(", ") || "nenhuma"}`;
            item.appendChild(tentativas);

            const acertos = document.createElement("p");
            acertos.className = "duelo-historico__acerto";
            acertos.textContent = `Letras certas: ${registro.letrasCertas.join(", ") || "nenhuma"}`;
            item.appendChild(acertos);

            const erros = [];
            if (registro.letrasErradas.length) erros.push(`letras: ${registro.letrasErradas.join(", ")}`);
            if (registro.palavrasErradas.length) erros.push(`palavras: ${registro.palavrasErradas.join(", ")}`);
            const errosTexto = document.createElement("p");
            errosTexto.className = "duelo-historico__erros";
            errosTexto.textContent = `Tentativas erradas: ${erros.join(" · ") || "nenhuma"}`;
            item.appendChild(errosTexto);

            if (registro.resultado === "acertou") {
                const formaAcerto = document.createElement("p");
                formaAcerto.className = "duelo-historico__acerto";
                formaAcerto.textContent = registro.acertouPalavraInteira
                    ? "Acertou chutando a palavra inteira."
                    : "Acertou descobrindo pelas letras.";
                item.appendChild(formaAcerto);
            }

            lista.appendChild(item);
        });

        painel.appendChild(lista);
        el.historicoDuelo.appendChild(painel);
    });
}

/* =====================================================
   CONFETE
   ===================================================== */
function lancarConfete() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cores = ["#38bdf8", "#818cf8", "#22c55e", "#facc15", "#f472b6", "#fb923c"];
    const camada = document.createElement("div");
    camada.className = "confete";
    camada.setAttribute("aria-hidden", "true");

    for (let i = 0; i < 80; i++) {
        const pedaco = document.createElement("span");
        pedaco.className = "confete__pedaco";
        pedaco.style.left = `${Math.random() * 100}%`;
        pedaco.style.background = cores[i % cores.length];
        pedaco.style.animationDelay = `${Math.random() * 0.8}s`;
        pedaco.style.animationDuration = `${2.4 + Math.random() * 1.8}s`;
        pedaco.style.setProperty("--giro", `${Math.random() * 720 - 360}deg`);
        pedaco.style.setProperty("--deriva", `${Math.random() * 160 - 80}px`);
        camada.appendChild(pedaco);
    }

    document.body.appendChild(camada);
    setTimeout(() => camada.remove(), 5200);
}

/* =====================================================
   NOVA PALAVRA / NOVA PARTIDA
   ===================================================== */
function iniciarPalavra(item) {
    estado.item = item;
    estado.ultimaPalavra = item.palavra;
    estado.letras = Array.from(item.palavra);
    estado.base = estado.letras.map((caractere) => normalizar(caractere));
    estado.reveladas = estado.base.map((caractere) => !/[A-Z]/.test(caractere));
    estado.usadas = new Set();
    estado.erradas = [];
    estado.palavrasErradas = new Set();
    estado.palavraInteiraAcertada = false;
    estado.registroPalavra = false;
    estado.errosPalavra = 0;
    estado.usouDica = false;

    el.categoriaChip.textContent = `${item.emoji} ${item.categoria}`;
    el.dica.textContent = item.dica;
    el.chute.value = "";

    limparMensagem();
    liberarControles();
    montarPalavra();
    atualizarTela();
}

function prepararPartida() {
    limparTimers();
    fecharDialog(el.modal);

    Object.assign(estado, {
        vidas: MAX_ERROS,
        pontos: 0,
        palavras: 0,
        combo: 0,
        melhorCombo: 0,
        errosTotais: 0,
        jogadoMs: 0,
        ativo: false,
        travado: false,
        acabou: false,
        fila: [],
        ultimaPalavra: "",
        jogadorAtual: 0,
        jogadores: []
    });

    if (modo.duelo) {
        // Mesmo conjunto de palavras para os dois, em ordens diferentes
        const conjunto = embaralhar(BANCO).slice(0, PALAVRAS_DUELO);
        estado.jogadores = [novoJogador(conjunto), novoJogador(embaralhar(conjunto))];
    }

    mostrarInicio();
}

function reiniciarPartida() {
    if (estado.ativo && !window.confirm("Reiniciar a partida? O progresso atual será perdido.")) {
        return;
    }
    prepararPartida();
}

/* =====================================================
   ENTRADAS DO JOGADOR
   ===================================================== */
function chutarDoCampo() {
    if (!podeJogar()) return;

    const valor = el.chute.value.trim();
    el.chute.value = "";

    const soLetras = normalizar(valor).replace(/[^A-Z]/g, "");

    if (soLetras.length === 0) {
        sinalizarInvalido();
        avisar("Digite uma letra ou a palavra inteira.", "aviso");
    } else if (soLetras.length === 1) {
        tentarLetra(soLetras);
    } else {
        arriscarPalavra(valor);
    }

    if (podeJogar()) el.chute.focus();
}

function registrarEventos() {
    if (el.categoria) {
        el.categoria.addEventListener("change", () => {
            estado.categoria = el.categoria.value;
            estado.fila = [];
            el.inicioComecar.disabled = !estado.categoria;
        });
    }

    // Teclado na tela
    el.teclado.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".tecla");
        if (botao && !botao.disabled) tentarLetra(botao.dataset.letra);
    });

    // Campo de chute
    el.btnChutar.addEventListener("click", chutarDoCampo);
    el.chute.addEventListener("keydown", (evento) => {
        if (evento.key === "Enter" && !evento.isComposing) {
            evento.preventDefault();
            chutarDoCampo();
        }
    });

    // Botões
    el.btnDica.addEventListener("click", revelarDica);
    el.btnPular.addEventListener("click", pularPalavra);
    el.reiniciar.addEventListener("click", reiniciarPartida);

    el.btnSom.addEventListener("click", () => {
        somLigado = !somLigado;
        salvarSom();
        renderizarSom();
        som("acerto");
    });

    el.btnZerar.addEventListener("click", () => {
        const confirmacao = modo.id === "classico"
            ? "Deseja zerar o recorde e o ranking do modo Clássico?"
            : `Deseja zerar os recordes do modo ${modo.nome}?`;

        if (window.confirm(confirmacao)) {
            stats = { recorde: 0, partidas: 0, maxPalavras: 0, ranking: [] };
            salvarStats();
            renderizarPlacar();
            renderizarRanking();
        }
    });

    // Janela de início: não fecha com ESC nem clicando fora
    el.inicioComecar.addEventListener("click", comecarTurno);
    el.modalInicio.addEventListener("cancel", (evento) => evento.preventDefault());

    // Janela de fim de jogo
    el.modalJogar.addEventListener("click", prepararPartida);
    el.modalFechar.addEventListener("click", () => fecharDialog(el.modal));
    el.modal.addEventListener("click", (evento) => {
        if (evento.target === el.modal) fecharDialog(el.modal);
    });

    // Teclado físico (aceita maiúsculas, minúsculas e acentos)
    document.addEventListener("keydown", (evento) => {
        if (evento.ctrlKey || evento.metaKey || evento.altKey || evento.isComposing) return;
        if (el.modal.open || el.modalInicio.open) return;
        if (!podeJogar()) return;

        const alvo = evento.target;
        if (alvo instanceof HTMLElement && alvo.matches("input, textarea, select")) return;

        if (/^[A-Za-zÀ-ÖØ-öø-ÿ]$/.test(evento.key)) {
            tentarLetra(evento.key);
        }
    });

    // Aviso se alguma imagem da forca não for encontrada
    el.imagem.addEventListener("error", () => {
        el.avisoImagem.hidden = false;
        el.avisoImagem.textContent = `Imagem não encontrada: ${el.imagem.getAttribute("src")}`;
    });
    el.imagem.addEventListener("load", () => {
        el.avisoImagem.hidden = true;
    });
}

/* =====================================================
   INÍCIO
   ===================================================== */
function iniciar() {
    montarTeclado();
    precarregarImagens();
    popularCategorias();
    renderizarSom();
    registrarEventos();
    renderizarRanking();

    el.subtitulo.textContent = modo.subtitulo;
    el.btnZerar.textContent = modo.id === "classico"
        ? "Zerar recorde e ranking"
        : "Zerar recorde";
    el.chuteNota.textContent = modo.duelo
        ? "Errar a palavra inteira conta como um erro."
        : "Errar a palavra inteira custa 1 vida.";

    setInterval(tick, 100);
    prepararPartida();
}

iniciar();
