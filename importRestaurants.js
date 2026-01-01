import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import restaurants from "./data/restaurants.json" with { type: "json" };

import serviceAccount from "./serviceAccountKey.json" with { type: "json" };

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

function makeId(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .substring(0, 60);
}

async function run() {
  console.log(`Import restaurants: ${restaurants.length}`);
  for (const r of restaurants) {
    const id = makeId(r.name);
    await db.collection("restaurants").doc(id).set({
      ...r,
      createdAt: new Date().toISOString(),
    });
    console.log("OK:", id);
  }
  console.log("DONE restaurants");
}

run().catch((e) => console.error("ERROR:", e));
