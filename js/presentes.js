import { fotosOriginais } from "./presentes-imagens.js";
import { listaPresentes, cores as COR, precoPresente as brl } from "./presentes-catalogo.js";
// Identidade da página e dados de contato e Pix dos noivos.
const CFG = {
  mono: ["A", "G"],
  noivos: "Ana Claudia & Gabriel",
  data: "6 de fevereiro de 2027 · 16h (horário de Brasília)",
  mensagem:
    "Sua presença já é o nosso maior presente mas se quiser nos ajudar a montar nosso cantinho, trouxemos um guia com algumas sugestões. Para facilitar deixamos alguns links de lojas online, valores de referência para pix, sugestões de cores para comprar de forma presencial e participar da maneira que preferir. Leve o presente no nosso grande dia para deixar tudo ainda mais especial.",
  pixChave: "61984855987",
  pixNome: "Ana Claudia de Araujo Santana",
  pixBanco: "Caixa Econômica Federal",
  zap: "5561984855987",
};

let PRODUTOS = listaPresentes();
const $ = (id) => document.getElementById(id);
$("mono").innerHTML =
  `<svg viewBox="0 0 120 120" width="132" height="132" role="img" aria-label="Monograma ${CFG.mono[0]} e ${CFG.mono[1]}" style="color:var(--ink)"><circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="60" cy="60" r="52" fill="none" stroke="var(--bambu)" stroke-width=".8"/><g fill="currentColor" font-family="Cormorant Garamond,Georgia,serif" font-weight="600" text-anchor="middle"><text x="41" y="76" font-size="54">${CFG.mono[0]}</text><text x="80" y="76" font-size="54">${CFG.mono[1]}</text><text x="60" y="98" font-size="8" letter-spacing="3" font-weight="700">2027</text></g><line x1="67" y1="26" x2="53" y2="88" stroke="var(--bambu)" stroke-width="1.6" stroke-linecap="round"/></svg>`;
$("names").textContent = CFG.noivos;
$("date").textContent = CFG.data;
$("msg").innerHTML = CFG.mensagem
  .split(/\.\s+/)
  .map((t, i, a) => '<span class="ln">' + (i < a.length - 1 ? t + "." : t) + "</span>")
  .join("");
document.title = "Lista de presentes · " + CFG.noivos;
const cats = () => ["Todos", ...new Set(PRODUTOS.map((p) => p.cat))];
let cat = "Todos",
  cor = null,
  termo = "";
const norm = (t) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function sw() {
  $("sw").innerHTML = "";
  COR.forEach((c) => {
    const b = document.createElement("button");
    b.setAttribute("aria-pressed", cor === c);
    b.innerHTML = `<span class="dot c-${c}"></span>${c}`;
    b.onclick = () => {
      cor = cor === c ? null : c;
      sw();
      grid();
    };
    $("sw").appendChild(b);
  });
}
function bar() {
  $("bar").innerHTML = "";
  cats().forEach((c) => {
    const b = document.createElement("button");
    b.textContent = c;
    b.setAttribute("aria-pressed", c === cat);
    b.onclick = () => {
      cat = c;
      bar();
      grid();
    };
    $("bar").appendChild(b);
  });
}
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
function https(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}
const indisponivel = (p) => p.status !== "disponivel";
// Renderiza os estados do catálogo sem inserir conteúdo remoto diretamente no HTML.
function grid() {
  $("grid").innerHTML = "";
  const list = PRODUTOS.map((p, i) => ({ p, i })).filter(({ p }) =>
    aba === "ganhos"
      ? p.status === "recebido"
      : termo
        ? norm(p.nome + " " + p.desc + " " + p.cat).includes(termo)
        : (cat === "Todos" || p.cat === cat) && (!cor || p.cor === cor),
  );
  if (aba !== "ganhos") list.sort((x, y) => indisponivel(x.p) - indisponivel(y.p));
  contar();
  if (!list.length)
    $("grid").innerHTML =
      aba === "ganhos"
        ? '<p class="empty">Os presentes que já recebemos aparecem aqui. Obrigado pelo carinho! 💜</p>'
        : '<p class="empty">Não encontramos esse item na lista. Apague a busca para ver as outras opções ou use o Pix em “Contribuição livre”.</p>';
  list.forEach(({ p, i }) => {
    const a = (url, title) =>
      https(url)
        ? `<a href="${esc(https(url))}" target="_blank" rel="noopener sponsored">${title}</a>`
        : "";
    const el = document.createElement("article");
    const gone = indisponivel(p);
    const received = p.status === "recebido";
    el.className = gone ? "card gone" : "card";
    const act = gone
      ? `<div class="badge">${received ? "Presente recebido" : "Presente reservado"}</div>`
      : `<div class="shops">${a(p.ml, "Mercado Livre")}${a(p.shopee, "Shopee")}${a(p.amazon, "Amazon")}${a(p.magalu, "Magazine Luiza")}<button class="pix" data-i="${i}">Dar o valor via Pix</button></div>
         ${p.ilimitado ? "" : `<button class="conf" data-c="${i}" ${p.publicado && reserveGift ? "" : "disabled"}>Reservar presente</button>`}`;
    const foto =
      https(p.imagem) ||
      (Object.hasOwn(fotosOriginais, p.fotoOriginal) ? fotosOriginais[p.fotoOriginal] : "");
    const color = COR.includes(p.cor) ? p.cor : "Branco";
    el.innerHTML = `<div class="pic${foto ? " has" : ""}">${foto ? `<img src="${esc(foto)}" alt="${esc(p.nome)}">` : `<span aria-hidden="true">${esc(p.emoji || "🎁")}</span>`}
      ${gone ? `<span class="rib">${received ? "Já ganhamos" : "Reservado"}</span>` : ""}</div>
      <div class="body"><div class="tag"><i class="c-${color}"></i>${color}</div><h3>${esc(p.nome)}</h3>${p.preco ? "" : `<p class="d">${esc(p.desc)}</p>`}<div class="price">${brl(p.preco)}</div>${act}</div>`;
    $("grid").appendChild(el);
  });
  document.querySelectorAll(".pix[data-i]").forEach(
    (b) =>
      (b.onclick = () => {
        const p = PRODUTOS[b.dataset.i];
        $("dItem").textContent = p.nome;
        $("dVal").textContent = brl(p.preco);
        $("dKey").textContent = CFG.pixChave;
        $("dOwner").textContent =
          "Chave Pix (celular) · Em nome de " + CFG.pixNome + " · " + CFG.pixBanco;
        $("copy").textContent = "Copiar chave Pix";
        $("dlg").showModal();
      }),
  );
  document.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => openConf(+b.dataset.c)));
}
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(CFG.pixChave);
    $("copy").textContent = "Chave copiada!";
  } catch (e) {
    const r = document.createRange();
    r.selectNodeContents($("dKey"));
    const s = getSelection();
    s.removeAllRanges();
    s.addRange(r);
    $("copy").textContent = "Selecionada: copie com Ctrl+C";
  }
};
$("close").onclick = () => $("dlg").close();
$("dlg").addEventListener("click", (e) => {
  if (e.target === $("dlg")) $("dlg").close();
});
let reserveGift,
  selected,
  reserving = false;
let aba = "lista";
function openConf(i) {
  selected = PRODUTOS[i];
  $("cItem").textContent = selected.nome;
  $("cNome").value = "";
  $("cNome").disabled = false;
  $("cSend").hidden = false;
  $("reserve-contact").hidden = true;
  $("reserve-contact").removeAttribute("href");
  $("reserve-message").textContent = "";
  $("dlg2").showModal();
}
$("cClose").onclick = () => $("dlg2").close();
$("dlg2").addEventListener("cancel", (event) => {
  if (reserving) event.preventDefault();
});
$("reserve-form").onsubmit = async (event) => {
  event.preventDefault();
  if (reserving || !selected || !reserveGift) return;
  reserving = $("cSend").disabled = $("cClose").disabled = true;
  $("reserve-message").textContent = "Reservando…";
  try {
    const nome = await reserveGift(selected.id, $("cNome").value);
    $("reserve-message").textContent = "Presente reservado. Obrigado pelo carinho!";
    const msg = `Oi, Ana Claudia e Gabriel! Aqui é ${nome}. Reservei o presente ${selected.nome}.`;
    $("reserve-contact").href = "https://wa.me/" + CFG.zap + "?text=" + encodeURIComponent(msg);
    $("reserve-contact").hidden = false;
    $("cNome").value = "";
    $("cNome").disabled = $("cSend").hidden = true;
  } catch (error) {
    $("reserve-message").textContent =
      error.message === "unavailable"
        ? "Este presente já está indisponível. Escolha outro."
        : error.name === "GiftNameError"
          ? error.message
          : "Não foi possível confirmar. Verifique a disponibilidade antes de tentar novamente.";
  } finally {
    reserving = $("cSend").disabled = $("cClose").disabled = false;
  }
};
// A lista local continua visível enquanto a disponibilidade do servidor é carregada.
import("./presentes-publico.js")
  .then(({ watchGifts, reserve }) => {
    watchGifts(
      (snapshot) => {
        reserveGift = snapshot.metadata.fromCache ? undefined : reserve;
        PRODUTOS = listaPresentes(snapshot);
        const pending = PRODUTOS.some(
          (item) => !item.publicado && !item.ilimitado && item.status === "disponivel",
        );
        $("gift-connection").textContent =
          !reserveGift || !snapshot.size
            ? "As reservas estão indisponíveis. Você ainda pode consultar os presentes e as opções de Pix."
            : pending
              ? "Alguns presentes ainda estão sendo cadastrados e não podem ser reservados."
              : "";
        if (!cats().includes(cat)) cat = "Todos";
        bar();
        grid();
      },
      () => {
        reserveGift = undefined;
        $("gift-connection").textContent = "As reservas estão indisponíveis no momento.";
        grid();
      },
    );
  })
  .catch(() => {
    $("gift-connection").textContent = "As reservas estão indisponíveis no momento.";
  });
function contar() {
  const n = PRODUTOS.filter((p) => p.status === "recebido").length;
  $("nGan").textContent = n ? "(" + n + ")" : "";
}
function setAba(a, rolar) {
  aba = a;
  document.body.classList.toggle("ganhos", a === "ganhos");
  $("t1").setAttribute("aria-selected", a === "lista");
  $("t2").setAttribute("aria-selected", a === "ganhos");
  grid();
  if (rolar) window.scrollTo({ top: 0, behavior: "smooth" });
}
$("t1").onclick = () => setAba("lista", true);
$("t2").onclick = () => setAba("ganhos", true);
$("busca").oninput = (e) => {
  termo = norm(e.target.value.trim());
  grid();
};
sw();
bar();
setAba("lista", false);
