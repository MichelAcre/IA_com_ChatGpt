// Selecionando os elementos do HTML
const fraseTeste = document.querySelector("#fraseTeste");
const tiposResultado = document.querySelectorAll("input[name='tipoResultado']");
const textoEsperado = document.querySelector("#textoEsperado");
const transcricao = document.querySelector("#transcricao");
const erroSimulado = document.querySelector("#erroSimulado");
const usarTranscricao = document.querySelector("#usarTranscricao");

const texto = document.querySelector("#texto");
const contador = document.querySelector("#contador");
const voz = document.querySelector("#voz");
const idioma = document.querySelector("#idioma");
const velocidade = document.querySelector("#velocidade");
const tom = document.querySelector("#tom");
const volume = document.querySelector("#volume");
const valorVelocidade = document.querySelector("#valorVelocidade");
const valorTom = document.querySelector("#valorTom");
const valorVolume = document.querySelector("#valorVolume");

const falar = document.querySelector("#falar");
const pausar = document.querySelector("#pausar");
const continuar = document.querySelector("#continuar");
const interromper = document.querySelector("#interromper");
const copiar = document.querySelector("#copiar");

const alertaSensivel = document.querySelector("#alertaSensivel");
const statusMensagem = document.querySelector("#status");
const previewLeitura = document.querySelector("#previewLeitura");

const historicoLista = document.querySelector("#historico");
const exportarHistorico = document.querySelector("#exportarHistorico");

const alternarTema = document.querySelector("#alternarTema");

// ========================================
// Parte 1 - Simulador de STT
// ========================================

const testes = [
    {
        esperado: "Analise o método CalcularTotal",
        correto: "Analise o método CalcularTotal",
        omissao: "Analise o método",
        substituicao: "Analise o método calcular total",
        insercao: "Analise agora o método CalcularTotal"
    },
    {
        esperado: "Crie uma classe chamada Produto",
        correto: "Crie uma classe chamada Produto",
        omissao: "Crie uma classe chamada",
        substituicao: "Crie uma classe chamada Produtos",
        insercao: "Crie logo uma classe chamada Produto"
    },
    {
        esperado: "Explique o erro NullReferenceException",
        correto: "Explique o erro NullReferenceException",
        omissao: "Explique o erro",
        substituicao: "Explique o erro Null Reference Exception",
        insercao: "Explique também o erro NullReferenceException"
    },
    {
        esperado: "Adicione CancellationToken no Endpoint da API",
        correto: "Adicione CancellationToken no Endpoint da API",
        omissao: "Adicione CancellationToken no Endpoint",
        substituicao: "Adicione Cancel Token no Endpoint da API",
        insercao: "Adicione por favor CancellationToken no Endpoint da API"
    },
    {
        esperado: "Refatore a função BuscarUsuario no Repositório",
        correto: "Refatore a função BuscarUsuario no Repositório",
        omissao: "Refatore a função BuscarUsuario",
        substituicao: "Refatore a função ProcurarUsuario no Repositório",
        insercao: "Refatore a função antiga BuscarUsuario no Repositório"
    },
    {
        esperado: "Escreva um teste unitário para o método ValidarEmail",
        correto: "Escreva um teste unitário para o método ValidarEmail",
        omissao: "Escreva um teste unitário para o",
        substituicao: "Escreva um teste unitario para o metodo validar email",
        insercao: "Escreva já um teste unitário para o método ValidarEmail"
    },
    {
        esperado: "Corrija a conexão com o banco de dados",
        correto: "Corrija a conexão com o banco de dados",
        omissao: "Corrija a conexão com o banco",
        substituicao: "Conserte a conexão com o banco de dados",
        insercao: "Corrija hoje a conexão com o banco de dados"
    },
    {
        esperado: "Documente o endpoint de cadastro de clientes",
        correto: "Documente o endpoint de cadastro de clientes",
        omissao: "Documente o endpoint de cadastro",
        substituicao: "Documente o endpoint de registro de clientes",
        insercao: "Documente também o endpoint de cadastro de clientes"
    }
];

const nomesErros = {
    correto: "Sem erros: transcrição correta",
    omissao: "Erro simulado: omissão de palavra",
    substituicao: "Erro simulado: substituição de palavra",
    insercao: "Erro simulado: inserção de palavra"
};

function preencherFrases() {
    testes.forEach((teste, indice) => {
        const opcao = document.createElement("option");

        opcao.value = indice;
        opcao.textContent = teste.esperado;

        fraseTeste.appendChild(opcao);
    });
}

function tipoSelecionado() {
    for (const tipo of tiposResultado) {
        if (tipo.checked) {
            return tipo.value;
        }
    }

    return "correto";
}

function simularReconhecimento() {
    const teste = testes[fraseTeste.value];
    const tipo = tipoSelecionado();

    // Exibe o texto esperado e a transcrição simulada
    textoEsperado.textContent = teste.esperado;
    transcricao.value = teste[tipo];

    // Informa visualmente qual erro foi simulado
    erroSimulado.textContent = nomesErros[tipo];
    erroSimulado.className = `badge ${tipo}`;
}

fraseTeste.addEventListener("change", simularReconhecimento);

tiposResultado.forEach((tipo) => {
    tipo.addEventListener("change", simularReconhecimento);
});

// Permite a revisão manual antes de enviar
usarTranscricao.addEventListener("click", () => {
    texto.value = transcricao.value.trim();

    atualizarContador();

    statusMensagem.textContent =
        "Transcrição enviada para o painel de TTS.";
});

// ========================================
// Parte 2 - Painel de TTS
// ========================================

const sinteseDisponivel = "speechSynthesis" in window;
const vozes = [];

let textoPreparado = "";
let indicePausa = 0;
let inicioTrecho = 0;
let estaPausando = false;
let foiInterrompido = false;
let ehRetomada = false;

function carregarVozes() {
    if (!sinteseDisponivel) {
        return;
    }

    const lista = speechSynthesis.getVoices();

    vozes.length = 0;
    vozes.push(...lista);

    if (vozes.length === 0) {
        voz.disabled = true;
        idioma.disabled = true;
        falar.disabled = true;

        return;
    }

    preencherIdiomas();

    voz.disabled = false;
    idioma.disabled = false;
    falar.disabled = false;
}

function preencherIdiomas() {
    const idiomasUnicos =
        [...new Set(vozes.map((item) => item.lang))].sort();

    idioma.innerHTML = "";

    idiomasUnicos.forEach((sigla) => {
        const opcao = document.createElement("option");

        opcao.value = sigla;
        opcao.textContent = sigla;

        idioma.appendChild(opcao);
    });

    // Começa em português quando existir
    const portugues = idiomasUnicos.find((sigla) =>
        sigla.startsWith("pt")
    );

    idioma.value = portugues || idiomasUnicos[0];

    preencherVozes();
}

function preencherVozes() {
    const vozesDoIdioma = vozes.filter(
        (item) => item.lang === idioma.value
    );

    voz.innerHTML = "";

    vozesDoIdioma.forEach((item) => {
        const opcao = document.createElement("option");

        opcao.value = item.voiceURI;
        opcao.textContent = item.name;

        voz.appendChild(opcao);
    });
}

idioma.addEventListener("change", preencherVozes);

velocidade.addEventListener("input", () => {
    valorVelocidade.textContent = velocidade.value;
});

tom.addEventListener("input", () => {
    valorTom.textContent = tom.value;
});

volume.addEventListener("input", () => {
    valorVolume.textContent = volume.value;
});

function atualizarBotoes(estado) {
    pausar.disabled = estado !== "falando";

    continuar.disabled = estado !== "pausado";

    interromper.disabled = estado === "parado";
}

// ========================================
// Parte 3 - Validação e segurança
// ========================================

const LIMITE_CARACTERES = 500;

const palavrasSensiveis =
    /(senha|token|secret|apikey|api\s?key|password)/i;

function prepararTexto(conteudo) {
    // Remove URLs antes da leitura: com protocolo,
    // começando com www. ou domínio com extensão conhecida
    return conteudo
        .replace(/\b(?:https?:\/\/|www\.)\S+/gi, "link removido")
        .replace(
            /\b[\w-]+\.(?:com|net|org|br|io|dev|gov|edu|app)(?:\.br)?(?:\/\S*)?\b/gi,
            "link removido"
        )
        .slice(0, LIMITE_CARACTERES);
}

function reproduzir(conteudo, inicio) {
    inicioTrecho = inicio || 0;

    const mensagem =
        new SpeechSynthesisUtterance(conteudo);

    const vozEncontrada = vozes.find(
        (item) => item.voiceURI === voz.value
    );

    if (vozEncontrada) {
        mensagem.voice = vozEncontrada;
    }

    mensagem.lang = idioma.value || "pt-BR";
    mensagem.rate = Number(velocidade.value);
    mensagem.pitch = Number(tom.value);
    mensagem.volume = Number(volume.value);

    mensagem.onstart = () => {
        statusMensagem.textContent =
            "Reproduzindo o texto...";

        atualizarBotoes("falando");

        // Registra no histórico apenas a reprodução completa
        if (!ehRetomada) {
            adicionarAoHistorico(
                textoPreparado,
                vozEncontrada ? vozEncontrada.name : "Voz padrão do navegador",
                velocidade.value
            );
        }
    };

    // Guarda a posição da fala para permitir pausar em qualquer voz
    mensagem.onboundary = (evento) => {
        indicePausa = inicioTrecho + evento.charIndex;
    };

    mensagem.onend = () => {
        if (estaPausando) {
            return;
        }

        atualizarBotoes("parado");

        statusMensagem.textContent = foiInterrompido
            ? "Reprodução interrompida."
            : "Reprodução finalizada.";

        foiInterrompido = false;
    };

    mensagem.onerror = () => {
        if (estaPausando) {
            return;
        }

        atualizarBotoes("parado");

        statusMensagem.textContent =
            "Não foi possível reproduzir o texto.";
    };

    speechSynthesis.speak(mensagem);
}

falar.addEventListener("click", () => {
    const conteudo = texto.value.trim();

    // Impede a reprodução de um campo vazio
    if (conteudo === "") {
        statusMensagem.textContent =
            "Digite ou envie uma transcrição antes de reproduzir.";

        previewLeitura.textContent = "";

        return;
    }

    alertaSensivel.classList.add("oculto");    // Detecta palavras potencialmente sensíveis
    if (palavrasSensiveis.test(conteudo)) {
        alertaSensivel.textContent =
            "Atenção: o texto contém informações potencialmente sensíveis (senha, token, secret, apiKey ou password).";

        alertaSensivel.classList.remove("oculto");

        // Pede confirmação quando houver conteúdo sensível
        const confirmado = window.confirm(
            "O texto parece conter informações sensíveis. Deseja reproduzi-lo mesmo assim?"
        );

        if (!confirmado) {
            statusMensagem.textContent =
                "Reprodução cancelada.";

            return;
        }
    }

    textoPreparado = prepararTexto(conteudo);

    // Mostra exatamente o que será lido em voz alta
    previewLeitura.textContent =
        `Será lido: ${textoPreparado}`;

    indicePausa = 0;
    estaPausando = false;
    foiInterrompido = false;
    ehRetomada = false;

    // Interrompe qualquer áudio anterior
    speechSynthesis.cancel();

    reproduzir(textoPreparado, 0);
});

// Alguns navegadores ignoram o pause nativo; por isso
// interrompemos e guardamos onde a fala parou
pausar.addEventListener("click", () => {
    estaPausando = true;

    speechSynthesis.cancel();

    statusMensagem.textContent = "Reprodução pausada.";

    atualizarBotoes("pausado");
});

continuar.addEventListener("click", () => {
    const restante = textoPreparado.slice(indicePausa);

    if (restante.trim() === "") {
        atualizarBotoes("parado");

        statusMensagem.textContent = "Reprodução finalizada.";

        return;
    }

    estaPausando = false;
    ehRetomada = true;
    foiInterrompido = false;

    reproduzir(restante, indicePausa);
});

interromper.addEventListener("click", () => {
    foiInterrompido = true;

    speechSynthesis.cancel();

    atualizarBotoes("parado");

    statusMensagem.textContent = "Reprodução interrompida.";
});

// Botão para copiar o texto
copiar.addEventListener("click", () => {
    if (texto.value.trim() === "") {
        statusMensagem.textContent =
            "Não há texto para copiar.";

        return;
    }

    navigator.clipboard.writeText(texto.value)
        .then(() => {
            statusMensagem.textContent =
                "Texto copiado para a área de transferência.";
        })
        .catch(() => {
            statusMensagem.textContent =
                "Não foi possível copiar o texto.";
        });
});

// ========================================
// Contador de caracteres
// ========================================

function atualizarContador() {
    contador.textContent =
        `${texto.value.length}/500 caracteres`;
}

texto.addEventListener("input", atualizarContador);

// ========================================
// Parte 4 - Histórico
// ========================================

const CHAVE_HISTORICO = "historicoTTS";
const LIMITE_HISTORICO = 5;

let historico = [];

function carregarHistoricoSalvo() {
    const salvo = localStorage.getItem(CHAVE_HISTORICO);

    if (!salvo) {
        return [];
    }

    try {
        return JSON.parse(salvo);
    } catch {
        return [];
    }
}

function salvarHistorico() {
    localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico));
}

function adicionarAoHistorico(textoFalado, nomeVoz, velocidadeUsada) {
    historico.unshift({
        texto: textoFalado,
        voz: nomeVoz,
        velocidade: velocidadeUsada,
        dataHora: new Date().toLocaleString("pt-BR")
    });

    // Mantém apenas as últimas cinco reproduções
    if (historico.length > LIMITE_HISTORICO) {
        historico.length = LIMITE_HISTORICO;
    }

    salvarHistorico();
    renderizarHistorico();
}

function renderizarHistorico() {
    historicoLista.innerHTML = "";

    if (historico.length === 0) {
        const item = document.createElement("li");

        item.className = "historico-vazio";
        item.textContent = "Nenhuma reprodução registrada ainda.";

        historicoLista.appendChild(item);

        return;
    }

    historico.forEach((registro) => {
        const item = document.createElement("li");
        item.className = "historico-item";

        const linhaTexto = document.createElement("p");
        linhaTexto.className = "historico-texto";
        linhaTexto.textContent = registro.texto;

        const detalhes = document.createElement("p");
        detalhes.className = "historico-detalhes";
        detalhes.textContent =
            `Voz: ${registro.voz} | Velocidade: ${registro.velocidade} | ${registro.dataHora}`;

        const utilizar = document.createElement("button");
        utilizar.textContent = "Utilizar novamente";

        utilizar.addEventListener("click", () => {
            texto.value = registro.texto;

            atualizarContador();

            statusMensagem.textContent =
                "Texto do histórico carregado.";
        });

        item.appendChild(linhaTexto);
        item.appendChild(detalhes);
        item.appendChild(utilizar);

        historicoLista.appendChild(item);
    });
}

// Exportação do histórico em JSON
exportarHistorico.addEventListener("click", () => {
    if (historico.length === 0) {
        statusMensagem.textContent =
            "O histórico está vazio.";

        return;
    }

    const dados = JSON.stringify(historico, null, 2);
    const blob = new Blob([dados], { type: "application/json" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "historico-tts.json";
    link.click();

    URL.revokeObjectURL(link.href);

    statusMensagem.textContent =
        "Histórico exportado em JSON.";
});

// ========================================
// Tema claro e escuro
// ========================================

const CHAVE_TEMA = "temaPreferido";

function aplicarTema(tema) {
    if (tema === "escuro") {
        document.body.classList.add("escuro");
        alternarTema.textContent = "Tema claro";
    } else {
        document.body.classList.remove("escuro");
        alternarTema.textContent = "Tema escuro";
    }

    localStorage.setItem(CHAVE_TEMA, tema);
}

alternarTema.addEventListener("click", () => {
    const novoTema = document.body.classList.contains("escuro")
        ? "claro"
        : "escuro";

    aplicarTema(novoTema);
});

// ========================================
// Estado inicial
// ========================================

if (!sinteseDisponivel) {
    falar.disabled = true;
    pausar.disabled = true;
    continuar.disabled = true;
    interromper.disabled = true;

    statusMensagem.textContent =
        "Este navegador não suporta síntese de fala.";
} else {
    speechSynthesis.onvoiceschanged = carregarVozes;
    carregarVozes();
}

preencherFrases();
simularReconhecimento();
aplicarTema(localStorage.getItem(CHAVE_TEMA) || "claro");
atualizarBotoes("parado");
atualizarContador();

historico = carregarHistoricoSalvo();
renderizarHistorico();
