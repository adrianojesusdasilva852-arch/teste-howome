//-------variavel das cenas-------\\
const menu = document.getElementById('menu');
const jogo = document.getElementById('jogo');
const telaApoiar = document.getElementById('telaApoiar');
const teladeperteu = document.getElementById('teladeperteu');

const botaoApoiar = document.getElementById('botaoApoiar');

//----variavel da mensagem----\\
let mensagem = document.getElementById('mensagem');
let mess = window.innerWidth <= 768
    ? "[CLIQUE NA TELA]"
    : "clique no [ESPAÇO] ou no [BOTÃO ESQUERDO DO MOUSE]";
mensagem.textContent = mess;

//------função------\\
function carregarsite() {
    menu.style.display = "block";
    jogo.style.display = "none";
    teladeperteu.style.display = "none";
    botaoApoiar.style.display = "block";
    telaApoiar.style.display = "none";
    mensagem.style.display = "none";
}

function regaregaosite() {
    fazersom();
    // BUG 1 CORRIGIDO: limpa todos os loops antes de recarregar
    clearInterval(animLoop);
    clearInterval(intervaloContador);
    animLoop = null;
    setTimeout(() => {
        location.reload();
    }, 200);
}

// ─── Variáveis de física ───────────────────────────────────
const jogador = document.querySelector('.jogador');
const pai = jogador.parentElement; // div .playjogo

let posY = 0;
let velY = 0;
let isHolding = false;
let animLoop = null;
// BUG 2 CORRIGIDO: colisão já ativa impedida de disparar de novo
let morreu = false;

const GRAVITY = 0.1;
const IMPULSO = -1.5;
const HOLD_FORCE = -0.8;
const VEL_MAX_CIMA = -2;
const VEL_MAX_BAIXO = 12;

// BUG 3 CORRIGIDO: listeners adicionados UMA única vez fora de comecarjogo
// (antes ficavam se acumulando a cada chamada de comecarjogo)
document.addEventListener("keydown", function(event) {
    if (event.code === "Space") {
        event.preventDefault();
        if (jogo.style.display !== "none") {
            tocarSomNave(); // direto no evento do usuário
            if (!isHolding) movimentaDoJogandor();
            isHolding = true;
        }
    }
});
document.addEventListener("mousedown", function(event) {
    if (event.button === 0 && jogo.style.display !== "none") {
        tocarSomNave(); // direto no evento do usuário
        if (!isHolding) movimentaDoJogandor();
        isHolding = true;
    }
});
document.addEventListener("keyup", function(event) {
    if (event.code === "Space") isHolding = false;
});
document.addEventListener("mouseup", function(event) {
    if (event.button === 0) isHolding = false;
});
// BUG 4 CORRIGIDO: suporte a touch (celular) — toque inicia o impulso
document.addEventListener("touchstart", function(event) {
    if (jogo.style.display !== "none") {
        tocarSomNave(); // dispara som direto no gesto do usuário
        if (!isHolding) movimentaDoJogandor();
        isHolding = true;
    }
}, { passive: true });
document.addEventListener("touchend", function() {
    isHolding = false;
});

function comecarjogo() {
    fazersom();
    // BUG 5 CORRIGIDO: reseta estado ao começar novo jogo
    morreu = false;
    mensagemEscondida = false;
    contador = 0;
    velY = 0;
    posY = 0;
    isHolding = false;
    clearInterval(animLoop);
    animLoop = null;
    clearInterval(intervaloContador);
    intervaloContador = null;

    mensagem.style.display = "block";
    // Atualiza mensagem conforme tela (caso mude de orientação)
    mensagem.textContent = window.innerWidth <= 768
        ? "[CLIQUE NA TELA]"
        : "clique no [ESPAÇO] ou no [BOTÃO ESQUERDO DO MOUSE]";

    menu.style.display = "none";
    jogo.style.display = "flex";
    botaoApoiar.style.display = "block";
    telaApoiar.style.display = "none";
    teladeperteu.style.display = "none";

    // Centraliza jogador após o jogo aparecer na tela
    requestAnimationFrame(() => {
        posY = (pai.offsetHeight / 2) - (jogador.offsetHeight / 2);
        jogador.style.top = posY + "px";
        jogador.style.transform = "translate(-50%, 0)";
        // BUG 6 CORRIGIDO: remove classe 'sumido' caso tenha sobrado da partida anterior
        jogador.classList.remove('sumido');
        // Limpa partículas antigas da explosão
        pai.querySelectorAll('.p').forEach(p => p.remove());
    });
}

// ─── Tela de apoiar ───────────────────────────────────────
function teladeapoiar() {
    fazersom();
    menu.style.display = "none";
    jogo.style.display = "none";
    botaoApoiar.style.display = "none";
    telaApoiar.style.display = "block";
    mensagem.style.display = "none";
    teladeperteu.style.display = "none";
    clearInterval(intervaloContador);
}

// ─── Copiar chave pix ─────────────────────────────────────
function copiarTexto() {
    const texto = "6b55101a-ef13-4796-b1d1-ef045d4792c0";
    navigator.clipboard.writeText(texto)
        .then(() => { alert("Chave pix copiada!"); });
}

// ─── Movimentação ─────────────────────────────────────────
let mensagemEscondida = false;

// Som da nave — toca toda vez que o jogador clica/aperta
const audioNave = new Audio("audio/somdanave.wav");

function tocarSomNave() {
    if (morreu) return;
    audioNave.currentTime = 0;
    audioNave.play().catch(() => {});
}

function movimentaDoJogandor() {
    if (morreu) return;

    if (!mensagemEscondida) {
        mensagem.style.display = "none";
        mensagemEscondida = true;
    }
    // som tocado direto nos listeners de evento, não aqui
    conta();
    velY = IMPULSO;

    if (animLoop) return; // evita criar vários loops

    animLoop = setInterval(function() {
        if (isHolding) {
            velY += HOLD_FORCE;
        } else {
            velY += GRAVITY;
        }

        velY = Math.max(VEL_MAX_CIMA, Math.min(VEL_MAX_BAIXO, velY));
        posY += velY;

        const alturaJogador = jogador.offsetHeight;
        const alturaLimite  = pai.offsetHeight;

        if (posY < 0)                            { posY = 0; velY = 0; }
        if (posY > alturaLimite - alturaJogador) { posY = alturaLimite - alturaJogador; velY = 0; }

        const rotacao = Math.max(-30, Math.min(30, velY * 3));
        jogador.style.top = posY + "px";
        jogador.style.transform = `translate(-50%, 0%) rotate(${rotacao}deg)`;
        verificarColisao();
    }, 16);
}

// ─── Colisão ──────────────────────────────────────────────
const audioMorte = new Audio("audio/somdemorte_1_1.wav");

function verificarColisao() {
    // BUG 8 CORRIGIDO: impede que a colisão dispare várias vezes seguidas
    if (morreu) return;

    const arenaRect = pai.getBoundingClientRect();
    const jogRect   = jogador.getBoundingClientRect();

    const jTop    = jogRect.top    - arenaRect.top  + 6;
    const jBottom = jogRect.bottom - arenaRect.top  - 6;

    const espinhos = pai.querySelectorAll(".espinhodecima, .espinhodebaixo");

    for (const esp of espinhos) {
        const er     = esp.getBoundingClientRect();
        const eTop   = er.top    - arenaRect.top;
        const eBottom= er.bottom - arenaRect.top;

        if (jTop < eBottom && jBottom > eTop) {
            morreu = true; // trava novas colisões
            clearInterval(animLoop);
            animLoop = null;
            clearInterval(intervaloContador);
            isHolding = false;

            audioMorte.currentTime = 0;
            audioMorte.play();
            explodir();

            setTimeout(() => {
                menu.style.display = "none";
                jogo.style.display = "none";
                botaoApoiar.style.display = "none";
                telaApoiar.style.display = "none";
                mensagem.style.display = "none";
                teladeperteu.style.display = "block";
            }, 200);
            return;
        }
    }
}

// ─── Explosão ─────────────────────────────────────────────
const C = ['#EB564BFF','#BA6156FF','#C7D0FFFF','#4E65D3FF','#000000FF','#F38179FF','#DCE2FFFF'];

function explodir() {
    // BUG 9 CORRIGIDO: usa jogador por classe igual ao resto do código
    // (antes usava getElementById('jogado') que não existe — o id é 'jogado' no HTML mas o elemento é .jogador)
    const b = jogador;
    const container = pai;

    const r  = b.getBoundingClientRect();
    b.classList.add('sumido');
    const cr = container.getBoundingClientRect();

    const cx = r.left - cr.left + r.width  / 2;
    const cy = r.top  - cr.top  + r.height / 2;

    for (let i = 0; i < 40; i++) {
        const p = document.createElement('div');
        const t = (~~(Math.random() * 3) + 1) * 3;
        const a = Math.random() * 6.28;
        const d = Math.random() * 200 + 100;

        p.className = 'p';
        p.style.cssText = `width:${t}px;height:${t}px;background:${C[~~(Math.random()*C.length)]};left:${cx-t/2}px;top:${cy-t/2}px`;
        container.appendChild(p);

        p.animate(
            [{ transform: 'translate(0,0) scale(1)', opacity: 1 },
             { transform: `translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(0)`, opacity: 0 }],
            { duration: Math.random()*400+500, delay: Math.random()*120, easing: 'ease-out', fill: 'forwards' }
        );
    }
}

// ─── Contador ─────────────────────────────────────────────
let contador = 0;
let contadorSalvo = parseInt(localStorage.getItem("recorde")) || 0;
let intervaloContador = null;

const tdprecord = document.getElementById('tdprecord');
const tdpponto  = document.getElementById('tdpponto');
tdprecord.innerHTML = "RECORD:" + contadorSalvo.toString().padStart(12, "0");
tdpponto.innerHTML  = "PONTO:"  + contador.toString().padStart(12, "0");

if (contadorSalvo === 0) {
    document.getElementById("recorde").style.display = "none";
} else {
    document.getElementById("recorde").innerHTML =
        "RECORD:<br>" + contadorSalvo.toString().padStart(12, "0");
}

function conta() {
    if (intervaloContador) return;
    intervaloContador = setInterval(() => {
        contador++;
        document.getElementById("contador").textContent =
            contador.toString().padStart(12, "0");
        tdpponto.innerHTML = "PONTO:" + contador.toString().padStart(12, "0");

        if (contador > contadorSalvo) {
            contadorSalvo = contador;
            localStorage.setItem("recorde", contadorSalvo);
            document.getElementById("recorde").innerHTML =
                "RECORD:<br>" + contadorSalvo.toString().padStart(12, "0");
            tdprecord.innerHTML =
                "RECORD:" + contadorSalvo.toString().padStart(12, "0");
        }
    }, 700);
}

// ─── Som de botão ─────────────────────────────────────────
function fazersom() {
    let audio = new Audio("audio/somdecliquedebotão_1_1.m4a");
    audio.play();
}