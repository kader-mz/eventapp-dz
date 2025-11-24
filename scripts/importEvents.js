// scripts/importEvents.js
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import eventsData from "../data/events.json" with { type: "json" };

// CHARGE LA CLÉ PRIVÉE
const serviceAccount = await import("../serviceAccountKey.json", { with: { type: "json" } });

// INITIALISE AVEC PRIVILÈGES ADMIN
initializeApp({
  credential: cert(serviceAccount.default),
});

const db = getFirestore();

console.log("Connexion Admin à Firebase... OK");
console.log(`Projet : ${serviceAccount.default.project_id}`);

async function importEvents() {
  console.log("\nDÉBUT DE L'IMPORT : 30 événements\n");

  let success = 0;
  let errors = 0;

  for (const event of eventsData) {
    const eventId = event.title
      .replace(/[^a-zA-Z0-9]/g, "_")
      .toLowerCase()
      .substring(0, 50);

    try {
      await db.collection("events").doc(eventId).set({
        ...event,
        availableSeats: event.capacity,
      });
      console.log(`[OK] ${event.title}`);
      success++;
    } catch (error) {
      console.error(`[ERREUR] ${event.title} →`, error.message);
      errors++;
    }
  }

  console.log("\nFIN DE L'IMPORT");
  console.log(`Succès : ${success} | Échecs : ${errors}`);
  if (success === 30) {
    console.log("TOUS LES 30 ÉVÉNEMENTS SONT DANS FIRESTORE !");
  }
}

importEvents().catch(err => console.error("ERREUR :", err));