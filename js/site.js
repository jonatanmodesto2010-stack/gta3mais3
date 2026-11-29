// GTA 6 Brasil: menu do celular e checklists com progresso salvo no navegador (localStorage).
(function () {
  "use strict";

  // menu do celular
  var botao = document.querySelector(".menu-botao");
  var menu = document.getElementById("menu");
  if (botao && menu) {
    botao.addEventListener("click", function () {
      var aberto = menu.classList.toggle("aberto");
      botao.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
  }

  // checklist
  var lista = document.querySelector("[data-checklist]");
  if (!lista) return;
  var chave = "gta6brasil:" + lista.getAttribute("data-checklist");
  var salvo = {};
  try { salvo = JSON.parse(localStorage.getItem(chave) || "{}"); } catch (e) { salvo = {}; }

  var caixas = Array.prototype.slice.call(lista.querySelectorAll('input[type="checkbox"]'));
  var contagem = document.querySelector("[data-contagem]");
  var barra = document.querySelector("[data-barra]");
  var busca = document.querySelector("[data-busca]");
  var filtros = Array.prototype.slice.call(document.querySelectorAll("[data-filtro]"));
  var zerar = document.querySelector("[data-zerar]");
  var filtroAtual = "todos";

  function guardar() {
    try { localStorage.setItem(chave, JSON.stringify(salvo)); } catch (e) { /* navegador sem espaço ou modo privado */ }
  }

  function atualizar() {
    var feitos = 0;
    caixas.forEach(function (c) {
      var li = c.closest(".item");
      li.classList.toggle("feito", c.checked);
      if (c.checked) feitos++;
    });
    var total = caixas.length;
    var pct = total ? Math.round((feitos / total) * 100) : 0;
    if (contagem) contagem.innerHTML = feitos + " de " + total + " <span>(" + pct + "%)</span>";
    if (barra) barra.style.width = pct + "%";
    filtrar();
  }

  function filtrar() {
    var termo = busca ? busca.value.trim().toLowerCase() : "";
    caixas.forEach(function (c) {
      var li = c.closest(".item");
      var texto = li.textContent.toLowerCase();
      var ok = (!termo || texto.indexOf(termo) !== -1) &&
        (filtroAtual === "todos" || (filtroAtual === "feitos" && c.checked) || (filtroAtual === "faltando" && !c.checked));
      li.hidden = !ok;
    });
  }

  caixas.forEach(function (c) {
    c.checked = !!salvo[c.value];
    c.addEventListener("change", function () {
      if (c.checked) salvo[c.value] = 1; else delete salvo[c.value];
      guardar();
      atualizar();
    });
  });

  if (busca) busca.addEventListener("input", filtrar);
  filtros.forEach(function (f) {
    f.addEventListener("click", function () {
      filtroAtual = f.getAttribute("data-filtro");
      filtros.forEach(function (o) { o.setAttribute("aria-pressed", o === f ? "true" : "false"); });
      filtrar();
    });
  });
  if (zerar) zerar.addEventListener("click", function () {
    if (!window.confirm("Apagar todo o progresso desta lista neste navegador?")) return;
    salvo = {};
    caixas.forEach(function (c) { c.checked = false; });
    guardar();
    atualizar();
  });

  atualizar();
})();
