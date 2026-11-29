import { publicDb, connect } from "./rsvp-publico-store.js";
import { giftName, reserveGift, watchCatalog } from "./presentes-store.js";

export const watchGifts = (next, error) => watchCatalog(publicDb, next, error);
export async function reserve(id, input) {
  const nome = giftName(input);
  await reserveGift(publicDb, id, await connect(), nome);
  return nome;
}
