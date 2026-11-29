import assert from "node:assert/strict";
import test from "node:test";
import { catalogoComStatus } from "../js/presentes-catalogo.js";

const port = Number(process.env.FIRESTORE_EMULATOR_PORT ?? "8809");
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535);
const host = `http://127.0.0.1:${port}`;
const project = "demo-presentes";
const database = `projects/${project}/databases/(default)`;
const documents = database + "/documents";
const path = host + "/v1/" + documents;
const owner = "owner";

function token(uid, provider = "anonymous") {
  const now = Math.floor(Date.now() / 1000);
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return (
    encode({ alg: "none", typ: "JWT" }) +
    "." +
    encode({
      sub: uid,
      user_id: uid,
      iat: now,
      exp: now + 3600,
      aud: project,
      iss: `https://securetoken.google.com/${project}`,
      firebase: { sign_in_provider: provider },
    }) +
    "."
  );
}

function fields(record) {
  return Object.fromEntries(
    Object.entries(record).map(([field, value]) => [
      field,
      value === null
        ? { nullValue: null }
        : typeof value === "number"
          ? { doubleValue: value }
          : typeof value === "boolean"
            ? { booleanValue: value }
            : { stringValue: value },
    ]),
  );
}

function request(suffix, auth, method = "GET", body) {
  const headers = { "content-type": "application/json" };
  if (auth) headers.Authorization = "Bearer " + auth;
  return fetch(path + suffix, { method, headers, body: body && JSON.stringify(body) });
}

async function expect(result, status) {
  const response = await result;
  const content = await response.json().catch(() => null);
  assert.equal(response.status, status, JSON.stringify(content));
  return content;
}

function update(doc, record, timestamp, merge = false) {
  return {
    update: { name: documents + "/" + doc, fields: fields(record) },
    updateTransforms: [{ fieldPath: timestamp, setToServerValue: "REQUEST_TIME" }],
    ...(merge
      ? { updateMask: { fieldPaths: Object.keys(record) }, currentDocument: { exists: true } }
      : {}),
  };
}

const commit = (auth, writes) => request(":commit", auth, "POST", { writes });
const admin = token("admin", "password");

test("catálogo e reservas auditados no emulador oficial", async () => {
  const reset = await fetch(host + "/emulator/v1/" + database + "/documents", { method: "DELETE" });
  assert.ok(reset.ok);
  await expect(
    request("/administradores/admin", owner, "PATCH", {
      fields: fields({ ativo: true, role: "admin" }),
    }),
    200,
  );
  const base = catalogoComStatus();
  assert.equal(base.length, 76);
  assert.equal(new Set(base.map(({ id }) => id)).size, 76);
  const item = (gift) => {
    const { id, ...data } = gift;
    return update("catalogoPresentes/" + id, { magalu: "", ...data }, "atualizadoEm");
  };
  for (let i = 0; i < base.length; i += 10)
    await expect(commit(admin, base.slice(i, i + 10).map(item)), 200);
  const list = await expect(request("/catalogoPresentes?pageSize=100"), 200);
  assert.equal(list.documents.length, 76);
  const [gift] = base;
  const publicPath = "catalogoPresentes/" + gift.id;
  const privatePath = "reservasPresentes/" + gift.id;
  const reserve = (uid, nome, id = gift.id) => [
    update("catalogoPresentes/" + id, { status: "reservado" }, "atualizadoEm", true),
    {
      ...update("reservasPresentes/" + id, { nome, uid }, "criadaEm"),
      currentDocument: { exists: false },
    },
  ];
  await expect(commit(undefined, reserve("ana", "ANA TESTE")), 403);
  await expect(commit(token("bia"), reserve("ana", "ANA TESTE")), 403);
  await expect(commit(token("ana"), reserve("ana", "ANA 2")), 403);
  await expect(commit(token("ana"), reserve("ana", "ANA TESTE").slice(0, 1)), 403);
  await expect(commit(token("ana"), reserve("ana", "ANA TESTE").slice(1)), 403);
  await expect(
    commit(token("ana"), reserve("ana", "ANA TESTE", base.find((g) => g.ilimitado).id)),
    403,
  );
  const results = await Promise.all([
    commit(token("ana"), reserve("ana", "ANA TESTE")),
    commit(token("bia"), reserve("bia", "BIA TESTE")),
  ]);
  assert.equal(results.filter((response) => response.ok).length, 1);
  for (const credential of [undefined, token("ana"), token("bia")]) {
    await expect(request("/" + privatePath, credential), 403);
    await expect(request("/reservasPresentes", credential), 403);
  }
  const reserved = await expect(request("/" + publicPath), 200);
  assert.equal(reserved.fields.status.stringValue, "reservado");
  assert.equal(reserved.fields.uid, undefined);
  assert.equal(reserved.fields.nome.stringValue, gift.nome);
  const reservation = await expect(request("/" + privatePath, admin), 200);
  assert.match(reservation.fields.nome.stringValue, /^(ANA|BIA) TESTE$/);
  await expect(
    commit(admin, [update(publicPath, { status: "recebido" }, "atualizadoEm", true)]),
    200,
  );
  await expect(request("/" + privatePath, admin), 200);
  await expect(
    commit(admin, [update(publicPath, { status: "disponivel" }, "atualizadoEm", true)]),
    403,
  );
  await expect(
    commit(admin, [
      update(publicPath, { status: "disponivel" }, "atualizadoEm", true),
      { delete: documents + "/" + privatePath },
    ]),
    200,
  );
  await expect(request("/" + privatePath, admin), 404);
  await expect(commit(token("bia"), reserve("bia", "BIA TESTE")), 200);
  await expect(
    commit(admin, [
      update(publicPath, { status: "arquivado" }, "atualizadoEm", true),
      { delete: documents + "/" + privatePath },
    ]),
    200,
  );
  await expect(commit(token("ana"), reserve("ana", "ANA TESTE")), 403);
  await expect(
    commit(admin, [update(publicPath, { nomeReservou: "ANA TESTE" }, "atualizadoEm", true)]),
    403,
  );
});
