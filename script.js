const abaData = document.getElementById('data');
const abaHora = document.getElementById('hora');
const inputNome = document.getElementById('nome-cliente');
const selectPrioridade = document.getElementById('prioridade');
const seletorGuiche = document.getElementById('guiche');
const btnGerar = document.getElementById('btn-gerar');
const btnLimpar = document.getElementById('btn-limpar');
const displaySenha = document.getElementById('numero-senha');
const displayNome = document.getElementById('nome-exibicao');
const displayTipo = document.getElementById('tipo-exibicao');
const listaHistorico = document.getElementById('lista-senhas');
const gridUltimas = document.getElementById('ultimas-senhas-grid');

let contadorSenha = 0;
let ultimasSenhas = [];

function atualizarRelogio() {
    const agora = new Date();
    abaData.textContent = agora.toLocaleDateString('pt-BR');
    abaHora.textContent = agora.toLocaleTimeString('pt-BR');
}
setInterval(atualizarRelogio, 1000);

function somEvoz(senha, nome, prioridade, guiche, cor) {
    displaySenha.textContent = senha;
    displayNome.textContent = nome;
    displayTipo.textContent = prioridade.toUpperCase();
    document.querySelector('.senha-principal').style.borderColor = cor;
    displaySenha.style.color = cor;

    const principal = document.querySelector('.senha-principal');
    principal.classList.remove('chamando');
    void principal.offsetWidth;
    principal.classList.add('chamando');

    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);

    setTimeout(() => {
        const voz = new SpeechSynthesisUtterance(`Senha ${prioridade}, número ${senha.split('').join(' ')}, guichê ${guiche}`);
        voz.lang = 'pt-BR';
        window.speechSynthesis.speak(voz);
    }, 600);
}

function registrarNoPainel(senha, guiche, cor) {
    const existe = ultimasSenhas.findIndex(s => s.senha === senha);
    if (existe !== -1) ultimasSenhas.splice(existe, 1);
    
    ultimasSenhas.unshift({ senha, guiche, cor });
    if (ultimasSenhas.length > 5) ultimasSenhas.pop();
    
    gridUltimas.innerHTML = ultimasSenhas.map(s => `
        <div class="mini-card" style="border-left-color: ${s.cor}">
            <strong>${s.senha}</strong>
            <span>Guichê ${s.guiche}</span>
        </div>
    `).join('');
}

btnGerar.addEventListener('click', () => {
    const nome = inputNome.value.trim() || "Cliente";
    const prioridade = selectPrioridade.value;
    const guiche = seletorGuiche.value;
    const cor = selectPrioridade.options[selectPrioridade.selectedIndex].dataset.color;
    
    contadorSenha++;
    const senhaFormatada = String(contadorSenha).padStart(3, '0');
    
    const li = document.createElement('li');
    li.style.borderLeftColor = cor;
    li.innerHTML = `
        <div>
            <span>${nome}</span><br>
            <strong>#${senhaFormatada} (${prioridade})</strong>
        </div>
        <div>
            <button class="btn-acao atender">ATENDER</button>
            <button class="btn-acao rechamar" style="display:none">RECHAMAR</button>
        </div>
    `;

    const btnAtender = li.querySelector('.atender');
    const btnRechamar = li.querySelector('.rechamar');

    const acaoChamada = () => {
        somEvoz(senhaFormatada, nome, prioridade, guiche, cor);
        registrarNoPainel(senhaFormatada, guiche, cor);
        btnAtender.textContent = "CHAMAR NOVAMENTE";
        btnAtender.classList.add('rechamar');
    };

    btnAtender.addEventListener('click', acaoChamada);

    listaHistorico.prepend(li);
    inputNome.value = "";
    inputNome.focus();
});

btnLimpar.addEventListener('click', () => {
    if(confirm("Limpar dados?")) {
        listaHistorico.innerHTML = "";
        gridUltimas.innerHTML = "";
        ultimasSenhas = [];
        contadorSenha = 0;
        displaySenha.textContent = "000";
    }
});