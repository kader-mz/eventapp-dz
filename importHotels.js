import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import hotels from "./data/hotels.json" with { type: "json" };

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
  console.log(`Import hotels: ${hotels.length}`);
  for (const h of hotels) {
    const id = makeId(h.name);
    await db.collection("hotels").doc(id).set({
      ...h,
      createdAt: new Date().toISOString(),
    });
    console.log("OK:", id);
  }
  console.log("DONE hotels");
}

run().catch((e) => console.error("ERROR:", e));
