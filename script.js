// ==========================================================
// script.js = LE SCHÉMA RÉSEAU ANIMÉ de l'accueil
// Il utilise ecrire(), une fonction définie dans langue.js.
// ==========================================================

// 1. On récupère les éléments de la page grâce à leur id
const paquet = document.querySelector("#paquet");
const message = document.querySelector("#message");
const bouton = document.querySelector("#envoyer");
const acl = document.querySelector("#acl");

// 2. Le trajet normal : une position (x, y) et une explication par étape,
//    en français (fr) et en anglais (en)
const trajet = [
  { x: 95, y: 300,
    fr: "PC1 (VLAN 10) prépare un paquet pour PC2. L'adresse est dans un autre réseau : il l'envoie à sa passerelle.",
    en: "PC1 (VLAN 10) prepares a packet for PC2. The address is on another network, so it goes to the default gateway." },
  { x: 220, y: 175,
    fr: "Le switch reçoit la trame. Il ne relie pas deux VLAN : il l'étiquette « VLAN 10 » et la transmet sur le trunk.",
    en: "The switch receives the frame. It does not connect two VLANs: it tags the frame “VLAN 10” and forwards it on the trunk." },
  { x: 220, y: 50,
    fr: "R1 reçoit le paquet sur sa sous-interface VLAN 10, consulte sa table de routage et choisit le VLAN 20.",
    en: "R1 receives the packet on its VLAN 10 subinterface, checks its routing table and selects VLAN 20." },
  { x: 220, y: 175,
    fr: "La trame redescend par le même câble, avec l'étiquette « VLAN 20 » cette fois.",
    en: "The frame comes back down the same cable, this time tagged “VLAN 20”." },
  { x: 345, y: 300,
    fr: "PC2 reçoit le paquet. C'est le routage inter-VLAN en « Router-on-a-Stick ».",
    en: "PC2 receives the packet. This is inter-VLAN routing with a router-on-a-stick." }
];

// 3. Le trajet avec une ACL : les deux premières étapes, puis le blocage
const trajetBloque = [
  trajet[0],
  trajet[1],
  { x: 220, y: 50, rejet: true,
    fr: "R1 applique son ACL : la règle « deny » correspond, le paquet est rejeté. PC2 ne reçoit rien.",
    en: "R1 applies its ACL: the “deny” rule matches and the packet is dropped. PC2 receives nothing." }
];

// 4. Une petite fonction pour attendre un certain temps (en millisecondes)
function attendre(duree) {
  return new Promise(resolve => setTimeout(resolve, duree));
}

// 5. La fonction principale : elle joue les étapes l'une après l'autre
async function envoyerPaquet() {
  bouton.disabled = true;               // évite de lancer deux animations à la fois
  acl.disabled = true;
  paquet.classList.remove("visible", "rejete");
  paquet.style.transform = "translate(95px, 300px)";   // retour au départ
  await attendre(850);
  paquet.classList.add("visible");

  const etapes = acl.checked ? trajetBloque : trajet;

  for (const etape of etapes) {
    paquet.style.transform = `translate(${etape.x}px, ${etape.y}px)`;
    ecrire(message, etape.fr, etape.en);
    if (etape.rejet) paquet.classList.add("rejete");
    await attendre(3200);               // le temps de lire l'explication
  }

  bouton.disabled = false;
  acl.disabled = false;
  ecrire(bouton, "Recommencer", "Play again");
}

// 6. On écoute le clic sur le bouton
bouton.addEventListener("click", envoyerPaquet);
