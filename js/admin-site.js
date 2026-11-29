import {
  collectionGroup,
  doc,
  getDocsFromServer,
  runTransaction,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { db } from "../config/firebase-config.js";

export const siteResponses = collectionGroup(db, "rsvpPessoas");
export const siteMetadata = collectionGroup(db, "rsvpMetadados");
export async function siteMetadataForFamily(id) {
  const snapshot = await getDocsFromServer(siteMetadata);
  return snapshot.docs.filter((record) => record.data().familiaId === id);
}
const responseFields = ["nome", "classificacao", "status"];
const privateFields = ["familiaId", "observacoes"];
const metadataRef = (response) => doc(response, "rsvpMetadados", "dados");

export class SiteResponseError extends Error {}

function select(data, fields) {
  return Object.fromEntries(fields.map((field) => [field, data[field]]));
}

function privateState(data) {
  return { familiaId: data?.familiaId ?? null, observacoes: data?.observacoes ?? "" };
}

export function joinSiteResponses(responses, metadata) {
  return responses.map((record) => {
    const response = record.data();
    const privateData = metadata?.get(record.ref.path);
    return {
      ...response,
      ...privateState(privateData),
      id: record.ref.path,
      ref: record.ref,
      origem: "Site",
      versaoPrivada: privateData?.versao ?? 0,
      primeiraRespostaEm: response.criadoEm,
      ultimaAlteracaoRespostaEm:
        privateData?.atualizadoEm &&
        privateData.atualizadoEm.toMillis() > response.atualizadoEm.toMillis()
          ? privateData.atualizadoEm
          : response.atualizadoEm,
    };
  });
}

function changeResponse(transaction, ref, previous, changes) {
  const estado = { ...changes, versao: previous.versao + 1 };
  const eventoId = crypto.randomUUID();
  const now = serverTimestamp();
  transaction.update(ref, { ...estado, eventoId, atualizadoEm: now });
  transaction.set(doc(ref, "historico", eventoId), {
    tipo: "alteracao",
    origem: "administracao",
    em: now,
    estado,
  });
}

function changeMetadata(transaction, ref, previous, changes) {
  const estado = { ...changes, versao: (previous?.versao ?? 0) + 1 };
  const eventoId = crypto.randomUUID();
  const now = serverTimestamp();
  transaction.set(ref, { ...estado, eventoId, atualizadoEm: now });
  transaction.set(doc(ref, "historico", eventoId), {
    tipo: previous ? "alteracao" : "criacao",
    em: now,
    estado,
  });
}

export function editSiteResponse(guest, values) {
  const metaRef = metadataRef(guest.ref);
  return runTransaction(db, async (transaction) => {
    const [record, metadata] = await Promise.all([
      transaction.get(guest.ref),
      transaction.get(metaRef),
    ]);
    const response = record.data();
    const previous = metadata.data();
    if (!response) throw new SiteResponseError("Esta resposta já foi excluída.");
    if (response.versao !== guest.versao || (previous?.versao ?? 0) !== guest.versaoPrivada) {
      throw new SiteResponseError(
        "A resposta mudou. Feche esta janela e abra o registro novamente.",
      );
    }
    if (values.familiaId && values.familiaId !== previous?.familiaId) {
      const group = doc(db, "familias", values.familiaId);
      if (!(await transaction.get(group)).exists())
        throw new SiteResponseError("Este grupo foi excluído. Escolha outro grupo.");
      transaction.update(group, { vinculosAtualizadosEm: serverTimestamp() });
    }
    if (responseFields.some((field) => values[field] !== response[field])) {
      changeResponse(transaction, guest.ref, response, select(values, responseFields));
    }
    const oldPrivate = privateState(previous);
    if (privateFields.some((field) => values[field] !== oldPrivate[field])) {
      changeMetadata(transaction, metaRef, previous, select(values, privateFields));
    }
  });
}

export function deleteSiteResponse(guest) {
  const metaRef = metadataRef(guest.ref);
  return runTransaction(db, async (transaction) => {
    const [record, metadata] = await Promise.all([
      transaction.get(guest.ref),
      transaction.get(metaRef),
    ]);
    const data = record.data();
    if (!data) throw new SiteResponseError("Esta resposta já foi excluída.");
    if (data.versao !== guest.versao || (metadata.data()?.versao ?? 0) !== guest.versaoPrivada) {
      throw new SiteResponseError(
        "A resposta mudou. Feche esta janela e confirme a exclusão novamente.",
      );
    }
    const em = serverTimestamp();
    transaction.delete(guest.ref);
    transaction.set(doc(guest.ref, "historico", "exclusao"), {
      tipo: "exclusao",
      origem: "administracao",
      em,
      estado: select(data, [...responseFields, "versao"]),
    });
    if (metadata.exists()) {
      transaction.delete(metaRef);
      transaction.set(doc(metaRef, "historico", "exclusao"), {
        tipo: "exclusao",
        em,
        estado: select(metadata.data(), [...privateFields, "versao"]),
      });
    }
  });
}

export async function unlinkSiteFamily(id) {
  // Gravações auditadas são divididas por causa do limite de consultas das regras por lote.
  const linked = await siteMetadataForFamily(id);
  if (linked.length >= 500)
    throw new SiteResponseError(
      "Desvincule alguns convidados do Site individualmente e tente novamente.",
    );
  let unlinked = 0;
  for (let start = 0; start < linked.length; start += 4) {
    const refs = linked.slice(start, start + 4).map(({ ref }) => ref);
    try {
      unlinked += await runTransaction(db, async (transaction) => {
        const records = await Promise.all(refs.map((ref) => transaction.get(ref)));
        const current = records.filter((item) => item.data()?.familiaId === id);
        for (const item of current) {
          changeMetadata(transaction, item.ref, item.data(), {
            ...privateState(item.data()),
            familiaId: null,
          });
        }
        return current.length;
      });
    } catch {
      throw new SiteResponseError(
        `${unlinked} convidados do Site foram desvinculados. Tente novamente para concluir.`,
      );
    }
  }
  return unlinked;
}
