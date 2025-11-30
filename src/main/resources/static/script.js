// ============================================================
//  1. REFERÊNCIAS DOS ELEMENTOS DOM
// ============================================================

// Telas Principais
const telaInicial = document.getElementById('tela-inicial');
const telaVeiculos = document.getElementById('tela-veiculos');
const telaGerenciar = document.getElementById('tela-gerenciar');
const telaReservas = document.getElementById('tela-reservas');

// Listas
const listaCarros = document.getElementById('lista-carros');
const listaMotos = document.getElementById('lista-motos');
const listaReservas = document.getElementById('lista-minhas-reservas');

// Formulário
const formVeiculo = document.getElementById('form-veiculo');
const btnAcao = document.getElementById('btn-acao');
const campoId = document.getElementById('group-id');

// Blocos Específicos
const specCarro1 = document.getElementById('spec-carro-1');
const specCarro2 = document.getElementById('spec-carro-2');
const specMoto1 = document.getElementById('spec-moto-1');
const specMoto2 = document.getElementById('spec-moto-2');

// Modais
const modalDetalhes = document.getElementById('modal-detalhes');
const modalAuth = document.getElementById('modal-auth');
const painelEstoque = document.getElementById('painel-estoque');

// ============================================================
//  2. ESTADO DA APLICAÇÃO
// ============================================================
let currentMode = 'cadastrar';
let currentType = 'carro';
let modoAuth = 'login';
let usuarioLogado = null;
let veiculoAtualId = null;
let veiculoAtualTipo = null;
const API_URL = "/api";

// Inicialização: Verifica se já existe login salvo
document.addEventListener("DOMContentLoaded", () => {
    const salvo = localStorage.getItem("usuarioCarros");
    if (salvo) {
        usuarioLogado = JSON.parse(salvo);
    }
    atualizarInterfaceLogado();
});

// ============================================================
//  3. NAVEGAÇÃO
// ============================================================

function esconderTudo() {
    telaInicial.classList.add('hidden');
    telaVeiculos.classList.add('hidden');
    telaGerenciar.classList.add('hidden');
    telaReservas.classList.add('hidden');
}

function voltarHome() {
    esconderTudo();
    telaInicial.classList.remove('hidden');
}

function abrirVeiculos() {
    esconderTudo();
    telaVeiculos.classList.remove('hidden');
    const primeiraAba = document.querySelector('.filter-tabs .tab');
    if(primeiraAba) primeiraAba.click();
    window.scrollTo(0, 0);
    carregarVeiculos();
}

function abrirCadastro() {
    // Segurança: Só Admin pode entrar
    if (!usuarioLogado || usuarioLogado.tipo !== 'ADMIN') {
        document.getElementById('modal-aviso').classList.remove('hidden');
        return;
    }
    esconderTudo();
    telaGerenciar.classList.remove('hidden');
    const primeiraAbaAcao = document.querySelector('.action-tab');
    const primeiroBotaoTipo = document.querySelector('.btn-type');
    if(primeiraAbaAcao) setMode('cadastrar', primeiraAbaAcao);
    if(primeiroBotaoTipo) setType('carro', primeiroBotaoTipo);
    formVeiculo.reset();
    window.scrollTo(0, 0);
}

function abrirMinhasReservas() {
    esconderTudo();
    telaReservas.classList.remove('hidden');
    window.scrollTo(0, 0);
    carregarMinhasReservas();
}

// ============================================================
//  4. API: LISTAGEM E RESERVAS
// ============================================================

async function carregarVeiculos() {
    try {
        const resposta = await fetch(`${API_URL}/veiculos`);
        const veiculos = await resposta.json();
        listaCarros.innerHTML = "";
        listaMotos.innerHTML = "";

        veiculos.forEach(v => {
            const tipo = v.numeroPortas !== undefined ? 'carro' : 'moto';

            // Ícones SVG para estilo "Clean"
            const iconCarro = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>`;
            const iconMoto = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.15 8a2 2 0 0 0-1.72-1H15V5a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-4h5v4a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-1.18a3 3 0 0 0 2.66-4.44l-1.51-2.38zM6 16a2 2 0 1 1 2-2 2.002 2.002 0 0 1-2 2zm13 0a2 2 0 1 1 2-2 2.002 2.002 0 0 1-2 2z"/></svg>`;

            const cardHTML = `
                <article class="vehicle-card">
                    <div class="card-icon-bg">${tipo === 'carro' ? iconCarro : iconMoto}</div>
                    <div class="card-header">
                        <p class="vehicle-brand">${v.marca}</p>
                        <h3 class="vehicle-name">${v.modelo}</h3>
                        <p class="vehicle-year">${v.ano} • ${v.cor}</p>
                    </div>
                    <div class="card-footer-veiculo">
                        <span class="card-price">R$ ${v.valor.toLocaleString('pt-BR')}</span>
                        <a href="javascript:void(0)" onclick="verDetalhes(${v.id}, '${tipo}')" class="btn-ver-mais">Detalhes</a>
                    </div>
                </article>`;

            if (tipo === 'carro') {
                listaCarros.innerHTML += cardHTML;
            } else {
                listaMotos.innerHTML += cardHTML;
            }
        });
    } catch (erro) { console.error(erro); }
}

async function carregarMinhasReservas() {
    if (!usuarioLogado) return;
    try {
        const resp = await fetch(`${API_URL}/minhas-reservas/${usuarioLogado.id}`);
        const reservas = await resp.json();
        listaReservas.innerHTML = "";
        const aviso = document.getElementById('aviso-sem-reservas');

        if (reservas.length === 0) {
            aviso.classList.remove('hidden');
        } else {
            aviso.classList.add('hidden');
            reservas.forEach(v => {
                const tipo = v.numeroPortas !== undefined ? 'carro' : 'moto';
                const icon = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg>`;
                const cardHTML = `
                    <article class="vehicle-card" style="border-left: 6px solid #27ae60;">
                        <div class="card-icon-bg" style="color: #27ae60;">${icon}</div>
                        <div class="card-header">
                            <p class="vehicle-brand" style="color: #27ae60;">RESERVADO</p>
                            <h3 class="vehicle-name">${v.modelo}</h3>
                            <p class="vehicle-year">${v.marca} • ${v.cor}</p>
                        </div>
                        <div class="card-footer-veiculo">
                            <span class="card-price">R$ ${v.valor.toLocaleString('pt-BR')}</span>
                            <a href="javascript:void(0)" onclick="cancelarReserva(${v.id}, '${tipo}')" class="btn-ver-mais" style="background-color: #c0392b;">Cancelar</a>
                        </div>
                    </article>`;
                listaReservas.innerHTML += cardHTML;
            });
        }
    } catch (e) { console.error(e); }
}

async function cancelarReserva(id, tipo) {
    if(!confirm("Deseja cancelar esta reserva? O veículo voltará para o estoque.")) return;
    try {
        const resp = await fetch(`${API_URL}/cancelar/${tipo}/${id}`, { method: 'POST' });
        if(resp.ok) { alert("Reserva cancelada!"); carregarMinhasReservas(); }
        else { alert("Erro ao cancelar."); }
    } catch(e) { console.error(e); }
}

// ============================================================
//  5. DETALHES E AÇÃO DE RESERVAR
// ============================================================

async function verDetalhes(id, tipo) {
    try {
        const resp = await fetch(`${API_URL}/veiculos/${tipo}/${id}`);
        if(!resp.ok) throw new Error("Erro");
        const dados = await resp.json();
        const v = dados.veiculo;
        veiculoAtualId = id;
        veiculoAtualTipo = tipo;

        // Preenche Modal
        document.getElementById('det-modelo').innerText = v.modelo;
        document.getElementById('det-marca').innerText = v.marca;
        document.getElementById('det-valor').innerText = `R$ ${v.valor.toLocaleString('pt-BR')}`;
        document.getElementById('det-ano').innerText = v.ano;
        document.getElementById('det-cor').innerText = v.cor;
        document.getElementById('det-km').innerText = v.km;

        const pC = document.getElementById('group-portas');
        const pComb = document.getElementById('group-combustivel');
        const pCC = document.getElementById('group-cilindradas');

        if (tipo === 'carro') {
            pC.classList.remove('hidden'); pComb.classList.remove('hidden'); pCC.classList.add('hidden');
            document.getElementById('det-portas').innerText = v.numeroPortas;
            document.getElementById('det-combustivel').innerText = v.combustivel;
        } else {
            pC.classList.add('hidden'); pComb.classList.add('hidden'); pCC.classList.remove('hidden');
            document.getElementById('det-cc').innerText = v.cilindradas || '-';
        }
        modalDetalhes.classList.remove('hidden');
    } catch (e) { console.error(e); }
}

async function reservarVeiculoAtual() {
    if (!usuarioLogado) {
        alert("Você precisa fazer login para reservar!");
        fecharDetalhes();
        abrirModalAuth('login');
        return;
    }
    if(!confirm("Deseja confirmar a reserva?")) return;

    try {
        const resp = await fetch(`${API_URL}/reservar/${veiculoAtualTipo}/${veiculoAtualId}/${usuarioLogado.id}`, { method: 'POST' });
        if (resp.ok) {
            alert("Reserva realizada com sucesso!");
            fecharDetalhes();
            carregarVeiculos();
        } else { alert("Erro ao reservar."); }
    } catch (e) { console.error(e); }
}

function fecharDetalhes(event) {
    if (event && event.target !== modalDetalhes && event.target.className !== 'close-btn') return;
    modalDetalhes.classList.add('hidden');
}

// ============================================================
//  6. CRUD (CADASTRAR, EDITAR, EXCLUIR)
// ============================================================

async function buscarParaEditar() {
    const id = document.getElementById('id-veiculo').value;
    if (!id) return;
    try {
        const response = await fetch(`${API_URL}/veiculos/${currentType}/${id}`);
        if (!response.ok) { alert("Veículo não encontrado!"); formVeiculo.reset(); return; }

        const dados = await response.json();
        const v = dados.veiculo;

        document.getElementById('modelo').value = v.modelo;
        document.getElementById('marca').value = v.marca;
        document.getElementById('ano').value = v.ano;
        document.getElementById('valor').value = v.valor;
        document.getElementById('cor').value = v.cor;
        document.getElementById('km').value = v.km;

        if (currentType === 'carro') {
            document.getElementById('portas').value = v.numeroPortas;
            document.getElementById('combustivel').value = v.combustivel;
        } else {
            document.getElementById('cilindradas').value = v.cilindradas;
            document.getElementById('altura').value = v.altura || '';
        }
    } catch (error) { console.error(error); }
}

async function processarFormulario() {
    const veiculo = {
        modelo: document.getElementById('modelo').value,
        marca: document.getElementById('marca').value,
        ano: parseInt(document.getElementById('ano').value),
        valor: parseFloat(document.getElementById('valor').value),
        cor: document.getElementById('cor').value,
        km: parseInt(document.getElementById('km').value) || 0,
        vendido: false
    };

    const id = document.getElementById('id-veiculo').value;
    let url = `${API_URL}/${currentType === 'carro' ? 'carros' : 'motos'}`;
    let method = "POST";

    if (currentMode === 'atualizar') { url += `/${id}`; method = "PUT"; }
    else if (currentMode === 'excluir') { if (!confirm("Excluir?")) return; url += `/${id}`; method = "DELETE"; }

    if (currentType === 'carro') {
        veiculo.numeroPortas = document.getElementById('portas').value;
        veiculo.combustivel = document.getElementById('combustivel').value;
    } else {
        veiculo.cilindradas = document.getElementById('cilindradas').value;
        veiculo.altura = document.getElementById('altura').value;
    }

    try {
        const response = await fetch(url, { method: method, headers: { "Content-Type": "application/json" }, body: method === 'DELETE' ? null : JSON.stringify(veiculo) });
        if (response.ok) { alert("Operação realizada com sucesso!"); voltarHome(); }
        else { alert("Erro no servidor."); }
    } catch (error) { console.error(error); }
}

// ADMIN: Consultar Estoque
async function verificarEstoqueAdmin() {
    const termo = document.getElementById('consulta-termo').value;
    if(!termo) { alert("Digite algo!"); return; }
    try {
        const resp = await fetch(`${API_URL}/estoque/consultar?tipo=${currentType}&termo=${termo}`);
        const veiculos = await resp.json();

        const container = document.getElementById('tabela-estoque-container');
        const corpoTabela = document.getElementById('lista-estoque-body');
        const contador = document.getElementById('qtd-estoque');

        corpoTabela.innerHTML = "";
        contador.innerText = veiculos.length;

        if (veiculos.length > 0) {
            container.classList.remove('hidden');
            veiculos.forEach(v => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>#${v.id}</td>
                    <td style="font-weight:bold; color:#2A2A2A;">${v.modelo}</td>
                    <td>${v.marca}</td>
                    <td>${v.cor}</td>
                    <td>${v.ano}</td>
                    <td style="color:#D49600; font-weight:bold;">R$ ${v.valor.toLocaleString('pt-BR')}</td>
                    <td>
                        <button class="btn-mini btn-editar-mini" onclick="carregarParaEditarDoEstoque(${v.id})">Editar</button>
                        <button class="btn-mini btn-excluir-mini" onclick="excluirDoEstoque(${v.id})">Excluir</button>
                    </td>`;
                corpoTabela.appendChild(tr);
            });
        } else {
            alert("Nenhum encontrado.");
            container.classList.add('hidden');
        }
    } catch (e) { console.error(e); }
}

function excluirDoEstoque(id) {
    if(confirm("Excluir item #" + id + "?")) {
        document.getElementById('id-veiculo').value = id;
        currentMode = 'excluir';
        processarFormulario();
    }
}

function carregarParaEditarDoEstoque(id) {
    document.querySelector('.action-tabs .action-tab:nth-child(2)').click();
    document.getElementById('id-veiculo').value = id;
    buscarParaEditar();
}

// ============================================================
//  7. AUTENTICAÇÃO E VISUAL
// ============================================================

function abrirModalAuth(modo) {
    modoAuth = modo;
    const modal = document.getElementById('modal-auth');
    const titulo = document.getElementById('modal-title');
    const btn = document.getElementById('btn-auth-confirm');
    const areaAdmin = document.getElementById('area-admin-check');
    modal.classList.remove('hidden');
    if (modo === 'login') { titulo.innerText = "Entrar"; btn.innerText = "Entrar"; areaAdmin.classList.add('hidden'); }
    else { titulo.innerText = "Cadastre-se"; btn.innerText = "Cadastrar"; areaAdmin.classList.remove('hidden'); }
}

function fecharModalAuth(event) {
    if (event && event.target !== modalAuth) return;
    document.getElementById('modal-auth').classList.add('hidden');
}

function toggleInputCodigo() {
    const check = document.getElementById('check-admin');
    const boxCodigo = document.getElementById('box-codigo');
    if (check.checked) boxCodigo.classList.remove('hidden'); else boxCodigo.classList.add('hidden');
}

function toggleSenha(idCampo) {
    const input = document.getElementById(idCampo);
    input.type = input.type === "password" ? "text" : "password";
}

async function processarAuth() {
    const login = document.getElementById('auth-login').value;
    const senha = document.getElementById('auth-senha').value;
    if (!login || !senha) { alert("Preencha tudo!"); return; }

    if (modoAuth === 'cadastro') {
        let tipoUsuario = "CLIENTE";
        if (document.getElementById('check-admin').checked) {
            if (document.getElementById('auth-codigo-adm').value === "adm1234") tipoUsuario = "ADMIN";
            else { alert("Código inválido!"); return; }
        }
        try {
            await fetch('/auth/cadastro', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ login, senha, tipo: tipoUsuario }) });
            alert("Cadastro OK! Faça login."); abrirModalAuth('login');
        } catch (e) { alert("Erro ao cadastrar."); }
    } else {
        try {
            const resp = await fetch('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ login, senha }) });
            const usuario = await resp.json();
            if (usuario) {
                usuarioLogado = usuario;
                localStorage.setItem("usuarioCarros", JSON.stringify(usuario));
                atualizarInterfaceLogado();
                fecharModalAuth();
            } else { alert("Dados inválidos."); }
        } catch (e) { alert("Erro no login."); }
    }
}

function atualizarInterfaceLogado() {
    const btnText = document.querySelector('.btn-text');
    const menuCadastre = document.getElementById('menu-cadastre');
    const menuEntrar = document.getElementById('menu-entrar');
    const menuDiv1 = document.getElementById('menu-div-1');
    const menuReservas = document.getElementById('menu-reservas');
    const menuDiv2 = document.getElementById('menu-div-2');
    const menuSair = document.getElementById('menu-sair');

    if (usuarioLogado) {
        btnText.innerText = `Olá, ${usuarioLogado.login}`;
        menuCadastre.classList.add('hidden');
        menuEntrar.classList.add('hidden');
        menuDiv1.classList.add('hidden');
        menuReservas.classList.remove('hidden');
        menuDiv2.classList.remove('hidden');
        menuSair.classList.remove('hidden');
    } else {
        btnText.innerText = "Entrar";
        menuCadastre.classList.remove('hidden');
        menuEntrar.classList.remove('hidden');
        menuDiv1.classList.remove('hidden');
        menuReservas.classList.add('hidden');
        menuDiv2.classList.add('hidden');
        menuSair.classList.add('hidden');
    }
}

function logout() {
    localStorage.removeItem("usuarioCarros");
    usuarioLogado = null;
    window.location.reload();
}

// --- AUXILIARES ---
function filtrarTipo(tipo, el) {
    document.querySelectorAll('.filter-tabs .tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    listaCarros.classList.add('hidden'); listaMotos.classList.add('hidden');
    if (tipo === 'carros') listaCarros.classList.remove('hidden'); else listaMotos.classList.remove('hidden');
}

function setMode(mode, el) {
    currentMode = mode;
    document.querySelectorAll('.action-tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    btnAcao.classList.remove('btn-delete', 'btn-update');

    if (mode === 'estoque') {
        formVeiculo.classList.add('hidden');
        painelEstoque.classList.remove('hidden');
    } else {
        formVeiculo.classList.remove('hidden');
        painelEstoque.classList.add('hidden');
        if (mode === 'cadastrar') { btnAcao.innerText = "Confirmar Cadastro"; campoId.classList.add('hidden'); toggleInputs(true); }
        else if (mode === 'atualizar') { btnAcao.innerText = "Salvar Alterações"; btnAcao.classList.add('btn-update'); campoId.classList.remove('hidden'); toggleInputs(true); }
        else { btnAcao.innerText = "Confirmar Exclusão"; btnAcao.classList.add('btn-delete'); campoId.classList.remove('hidden'); toggleInputs(false); }
    }
}

function setType(type, el) {
    currentType = type;
    document.querySelectorAll('.btn-type').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    if (type === 'carro') {
        specCarro1.classList.remove('hidden'); specCarro2.classList.remove('hidden');
        specMoto1.classList.add('hidden'); specMoto2.classList.add('hidden');
    } else {
        specCarro1.classList.add('hidden'); specCarro2.classList.add('hidden');
        specMoto1.classList.remove('hidden'); specMoto2.classList.remove('hidden');
    }
}

function toggleInputs(enable) {
    const inputs = formVeiculo.querySelectorAll('input:not(#group-id input), select');
    inputs.forEach(i => {
        if(enable) { i.removeAttribute('disabled'); i.style.opacity = '1'; i.style.cursor = 'text'; }
        else { i.setAttribute('disabled', 'true'); i.style.opacity = '0.6'; i.style.cursor = 'not-allowed'; }
    });
}