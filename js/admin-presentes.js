import { db } from "../config/firebase-config.js";
import {
  catalogoComStatus,
  listaPresentes,
  precoPresente,
  statusPresentes,
} from "./presentes-catalogo.js";
import { importCatalog, saveGift, watchCatalog, watchReservations } from "./presentes-store.js";
import { normalizeName } from "./names.js";

const $ = (id) => document.getElementById(id);
const dialog = $("gift-dialog");
const form = $("gift-form");
const field = (name) => form.elements.namedItem(name);
let session;
let editing;

export function stopGiftAdmin() {
  session?.stop.forEach((stop) => stop());
  session = editing = undefined;
  dialog.close();
  form.reset();
  $("gift-rows").replaceChildren();
  for (const status of Object.keys(statusPresentes)) $("gifts-" + status).textContent = "—";
  $("gifts-message").textContent = "";
  $("gift-form-message").textContent = "";
  $("gift-filter").value = $("gift-search").value = "";
  $("gifts-import").disabled = $("gift-add").disabled = true;
  $("gift-save").disabled = $("gift-close").disabled = false;
}

export function startGiftAdmin() {
  const active = { stop: [], catalog: null, reservations: null, busy: false };
  session = active;
  for (const [listen, key] of [
    [watchCatalog, "catalog"],
    [watchReservations, "reservations"],
  ]) {
    active.stop.push(
      listen(
        db,
        (snapshot) => {
          if (session !== active || snapshot.metadata.hasPendingWrites) return;
          active[key] = snapshot.metadata.fromCache ? null : snapshot;
          renderGifts();
        },
        () => {
          if (session !== active) return;
          active[key] = null;
          $("gifts-message").textContent =
            "Não foi possível consultar o catálogo no Firestore. Verifique as regras e a conexão.";
          renderGifts();
        },
      ),
    );
  }
  renderGifts();
}

function ready(active) {
  return active?.catalog && active.reservations && !active.busy;
}

function button(label, run, disabled) {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = label;
  element.disabled = disabled;
  element.addEventListener("click", run);
  return element;
}

function renderGifts() {
  if (!session) return;
  const gifts = listaPresentes(session.catalog);
  const reservations = new Map(
    (session.reservations?.docs ?? []).map((record) => [record.id, record.data().nome]),
  );
  const usable = Boolean(ready(session));
  const published = new Set(session.catalog?.docs.map(({ id }) => id));
  $("gift-add").disabled = !usable;
  $("gifts-import").disabled = !usable || catalogoComStatus().every(({ id }) => published.has(id));
  for (const status of Object.keys(statusPresentes)) {
    $("gifts-" + status).textContent = gifts.filter(
      (item) => !item.ilimitado && item.status === status,
    ).length;
  }

  const query = normalizeName($("gift-search").value);
  const status = $("gift-filter").value;
  const filtered = gifts.filter(
    (item) =>
      (!status || item.status === status) &&
      normalizeName(item.nome + " " + item.cat).includes(query),
  );
  const rows = filtered.map((item) => {
    const row = document.createElement("tr");
    const name = reservations.get(item.id) ?? "";
    const cells = [
      ["", item.nome],
      ["Categoria", item.cat],
      ["Preço", precoPresente(item.preco)],
      [
        "Status",
        item.ilimitado
          ? "Contribuição livre"
          : !item.publicado && item.status === "disponivel"
            ? "Aguardando importação"
            : statusPresentes[item.status],
      ],
      ["Reserva", name || "—"],
    ];
    for (const [label, value] of cells) {
      const cell = row.insertCell();
      if (label) cell.dataset.label = label;
      cell.textContent = value;
    }
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(button("Editar", () => openGift(item, name), !usable));
    if (item.status === "reservado")
      actions.append(
        button(
          "Cancelar reserva",
          () => {
            if (confirm(`Cancelar a reserva de “${item.nome}”?`)) {
              void changeStatus(
                item,
                name,
                "disponivel",
                "Reserva cancelada. O presente voltou a ficar disponível.",
              );
            }
          },
          !usable,
        ),
      );
    if (!item.ilimitado && item.status !== "recebido")
      actions.append(
        button(
          "Marcar recebido",
          () => {
            void changeStatus(item, name, "recebido", "Presente marcado como recebido.");
          },
          !usable,
        ),
      );
    actions.append(
      button(
        "Excluir",
        () => {
          if (confirm(`Excluir “${item.nome}” da lista pública?`))
            void changeStatus(item, name, "arquivado", "Presente excluído.");
        },
        !usable,
      ),
    );
    row.insertCell().append(actions);
    return row;
  });
  $("gift-rows").replaceChildren(...rows);
}

function openGift(item, reservation = "") {
  if (!ready(session)) return;
  editing = { item, reservation };
  form.reset();
  $("gift-dialog-title").textContent = item ? "Editar presente" : "Novo presente";
  $("gift-form-message").textContent = "";
  for (const key of [
    "nome",
    "cat",
    "cor",
    "preco",
    "desc",
    "imagem",
    "ml",
    "shopee",
    "amazon",
    "magalu",
    "status",
  ]) {
    if (item && item[key] != null) field(key).value = item[key];
  }
  if (!item) field("preco").value = "0";
  field("status").disabled = Boolean(item?.ilimitado);
  field("reserva").disabled = Boolean(item?.ilimitado);
  field("reserva").value = reservation;
  dialog.showModal();
}

async function operate(work, success, message, close = false) {
  const active = session;
  if (!ready(active)) return;
  active.busy = true;
  $("gift-save").disabled = $("gift-close").disabled = true;
  renderGifts();
  message.textContent = "Salvando…";
  try {
    const result = await work();
    if (session !== active) return;
    if (close) dialog.close();
    $("gifts-message").textContent = typeof success === "function" ? success(result) : success;
  } catch (error) {
    if (session === active)
      message.textContent = error.code
        ? "Não foi possível salvar. Verifique a conexão e as regras do Firestore."
        : error.message;
  } finally {
    if (session === active) {
      active.busy = false;
      $("gift-save").disabled = $("gift-close").disabled = false;
      renderGifts();
    }
  }
}

function changeStatus(item, reservation, status, message) {
  return operate(
    () =>
      saveGift(
        db,
        { ...item, status },
        reservation,
        item.publicado ? item.status : undefined,
        reservation,
        item.atualizadoEm,
      ),
    message,
    $("gifts-message"),
  );
}

$("gifts-import").onclick = () => {
  const active = session;
  const message = $("gifts-message");
  void operate(
    () =>
      importCatalog(db, ({ checked, total }) => {
        if (session === active)
          message.textContent = `Importação: ${checked} de ${total} itens verificados.`;
      }),
    (count) => `Catálogo original sincronizado. Novos itens importados: ${count}.`,
    message,
  );
};
$("gift-add").onclick = () => openGift();
$("gift-close").onclick = () => dialog.close();
dialog.addEventListener("cancel", (event) => {
  if (session?.busy) event.preventDefault();
});
$("gift-search").addEventListener("input", renderGifts);
$("gift-filter").addEventListener("change", renderGifts);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const { item, reservation } = editing;
  const { reserva = "", ...values } = Object.fromEntries(new FormData(form));
  const data = {
    ...item,
    ...values,
    nome: values.nome.trim(),
    cat: values.cat.trim(),
    preco: Number(values.preco),
    ilimitado: item?.ilimitado ?? false,
    status: values.status ?? item?.status ?? "disponivel",
  };
  if (!data.nome || !data.cat) {
    $("gift-form-message").textContent = "Informe o nome e a categoria do presente.";
    return;
  }
  void operate(
    () =>
      saveGift(
        db,
        data,
        reserva.trim(),
        item?.publicado ? item.status : undefined,
        reservation,
        item?.atualizadoEm,
      ),
    "Presente salvo.",
    $("gift-form-message"),
    true,
  );
});
