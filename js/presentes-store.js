import { collection, doc, onSnapshot, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { catalogoComStatus } from "./presentes-catalogo.js";
import { formatGuestName } from "./names.js";

const giftRef = (db, id) => doc(db, "catalogoPresentes", id);
const reservationRef = (db, id) => doc(db, "reservasPresentes", id);
const links = ["ml", "shopee", "amazon", "magalu", "imagem"];
const publicFields = ["nome", "cat", "cor", "emoji", "desc", "preco", ...links, "fotoOriginal", "ilimitado", "status"];

export function giftName(value) {
  try { return formatGuestName(value); }
  catch (error) {
    error.name = "GiftNameError";
    throw error;
  }
}

function payload(item) {
  const result = Object.fromEntries(publicFields.map((field) => [field, item[field] ?? ""]));
  for (const field of links) {
    if (!result[field]) continue;
    try {
      if (new URL(result[field]).protocol === "https:") continue;
    } catch {
      // Exibe a mesma mensagem para endereços inválidos e protocolos não permitidos.
    }
    throw new Error("Use endereços HTTPS válidos para imagens e links.");
  }
  return result;
}

export function watchCatalog(db, onData, onError) {
  return onSnapshot(collection(db, "catalogoPresentes"), { includeMetadataChanges: true }, onData, onError);
}

export function watchReservations(db, onData, onError) {
  return onSnapshot(collection(db, "reservasPresentes"), { includeMetadataChanges: true }, onData, onError);
}

export function reserveGift(db, id, uid, nome) {
  return runTransaction(db, async (transaction) => {
    const item = giftRef(db, id);
    const current = (await transaction.get(item)).data();
    if (!current || current.status !== "disponivel" || current.ilimitado) throw new Error("unavailable");
    const now = serverTimestamp();
    transaction.update(item, { status: "reservado", atualizadoEm: now });
    transaction.set(reservationRef(db, id), { nome, uid, criadaEm: now });
  });
}

export async function importCatalog(db) {
  const initial = catalogoComStatus();
  for (let start = 0; start < initial.length; start += 10) {
    const items = initial.slice(start, start + 10);
    await runTransaction(db, async (transaction) => {
      const docs = await Promise.all(items.map(({ id }) => transaction.get(giftRef(db, id))));
      for (const [index, record] of docs.entries()) {
        if (!record.exists()) transaction.set(record.ref, { ...payload(items[index]), atualizadoEm: serverTimestamp() });
      }
    });
  }
}

export function saveGift(db, item, reservationName, expectedStatus, expectedReservation, expectedTimestamp) {
  const ref = item.id ? giftRef(db, item.id) : doc(collection(db, "catalogoPresentes"));
  const privateRef = reservationRef(db, ref.id);
  const publicData = payload(item);
  const nome = reservationName ? giftName(reservationName) : "";
  if (publicData.status === "reservado" && !nome) throw new Error("Informe o nome de quem reservou.");
  return runTransaction(db, async (transaction) => {
    const [record, reservation] = await Promise.all([transaction.get(ref), transaction.get(privateRef)]);
    const stored = record.data();
    const previous = reservation.data();
    if ((item.id && (stored?.status !== expectedStatus
      || stored?.atualizadoEm?.toMillis() !== expectedTimestamp?.toMillis()))
      || (previous?.nome ?? "") !== expectedReservation) {
      throw new Error("O presente mudou. Feche a edição e abra o registro atualizado.");
    }
    const now = serverTimestamp();
    transaction.set(ref, { ...publicData, atualizadoEm: now });
    if (["reservado", "recebido"].includes(publicData.status) && nome) {
      if (previous?.nome !== nome) transaction.set(privateRef, { nome, uid: null, criadaEm: now });
    } else if (reservation.exists()) {
      transaction.delete(privateRef);
    }
  });
}
