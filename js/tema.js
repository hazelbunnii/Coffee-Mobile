// ==========================================================
// tema.js - modo escuro automático + alternância manual
// Padrão = "auto": o app segue o modo claro/escuro do celular.
// O botão do topo alterna: automático -> claro -> escuro -> automático.
// A escolha manual fica salva no localStorage.
// ==========================================================

const CHAVE_TEMA = "tema-v3";

// matchMedia pergunta ao sistema se o celular está no modo escuro
const consultaSistema = window.matchMedia("(prefers-color-scheme: dark)");

// "auto" | "claro" | "escuro"
function preferenciaTema() {
  const salvo = localStorage.getItem(CHAVE_TEMA);
  return salvo === "claro" || salvo === "escuro" ? salvo : "auto";
}

function temaDoSistema() {
  return consultaSistema.matches ? "escuro" : "claro";
}

// O tema que está realmente aparecendo na tela
function temaAtual() {
  const preferencia = preferenciaTema();
  return preferencia === "auto" ? temaDoSistema() : preferencia;
}

function aplicarTema() {
  const preferencia = preferenciaTema();
  const tema = temaAtual();

  // O CSS lê este atributo no <html> para trocar as cores
  document.documentElement.setAttribute("data-tema", tema);

  // Atualiza a cor da barra do navegador / do app instalado (PWA)
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", tema === "escuro" ? "#241a14" : "#6f4e37");
  }

  // Ícone mostra o modo atual: contraste (auto), sol (claro) ou lua (escuro)
  const botao = document.querySelector("#btn-tema");
  if (botao) {
    if (preferencia === "auto") {
      botao.innerHTML = icone("auto");
      botao.dataset.preferencia = "auto";
      botao.setAttribute("aria-label", "Tema automático (segue o celular). Toque para escolher o tema claro");
      botao.title = "Automático: seguindo o celular";
    } else if (preferencia === "claro") {
      botao.innerHTML = icone("sol");
      botao.dataset.preferencia = "claro";
      botao.setAttribute("aria-label", "Tema claro. Toque para escolher o tema escuro");
      botao.title = "Tema claro (manual)";
    } else {
      botao.innerHTML = icone("lua");
      botao.dataset.preferencia = "escuro";
      botao.setAttribute("aria-label", "Tema escuro. Toque para voltar ao tema automático");
      botao.title = "Tema escuro (manual)";
    }
  }
}

document.querySelector("#btn-tema").addEventListener("click", function () {
  const preferencia = preferenciaTema();
  let proxima;

  if (preferencia === "auto") {
    proxima = "claro";
  } else if (preferencia === "claro") {
    proxima = "escuro";
  } else {
    proxima = "auto";
  }

  localStorage.setItem(CHAVE_TEMA, proxima);
  aplicarTema();

  // Explica o modo automático na primeira vez que ele volta
  if (proxima === "auto" && typeof mostrarAviso === "function") {
    mostrarAviso("Tema automático: seguindo o celular");
  }
});

// Se o celular trocar de modo (ou o horário automático mudar) enquanto
// o app está aberto, o tema acompanha — mas só quando está em "auto".
function aoMudarSistema() {
  if (preferenciaTema() === "auto") {
    aplicarTema();
  }
}

if (consultaSistema.addEventListener) {
  consultaSistema.addEventListener("change", aoMudarSistema);
} else if (consultaSistema.addListener) {
  consultaSistema.addListener(aoMudarSistema); // navegadores antigos
}

// Mantém duas abas abertas do app em sincronia
window.addEventListener("storage", function (evento) {
  if (evento.key === CHAVE_TEMA) {
    aplicarTema();
  }
});

aplicarTema();
