// ==========================================================
// script.js = LES ACTIONS du portfolio
// Ce fichier anime le schéma réseau de l'accueil.
// Sans lui, tout le reste du site fonctionne normalement.
// ==========================================================

// 1. On récupère les éléments de la page grâce à leur id
const paquet = document.querySelector("#paquet");
const message = document.querySelector("#message");
const bouton = document.querySelector("#envoyer");
const acl = document.querySelector("#acl");

// 2. Le trajet normal : une position (x, y) et une explication par étape
const trajet = [
  { x: 95,  y: 300, texte: "PC1 (VLAN 10) prépare un paquet pour PC2. L'adresse est dans un autre réseau : il l'envoie à sa passerelle." },
  { x: 220, y: 175, texte: "Le switch reçoit la trame. Il ne relie pas deux VLAN : il l'étiquette « VLAN 10 » et la transmet sur le trunk." },
  { x: 220, y: 50,  texte: "R1 reçoit le paquet sur sa sous-interface VLAN 10, consulte sa table de routage et choisit le VLAN 20." },
  { x: 220, y: 175, texte: "La trame redescend par le même câble, avec l'étiquette « VLAN 20 » cette fois." },
  { x: 345, y: 300, texte: "PC2 reçoit le paquet. C'est le routage inter-VLAN en « Router-on-a-Stick »." }
];

// 3. Le trajet avec une ACL : les deux premières étapes, puis le blocage
const trajetBloque = [
  trajet[0],
  trajet[1],
  { x: 220, y: 50, rejet: true, texte: "R1 applique son ACL : la règle « deny » correspond, le paquet est rejeté. PC2 ne reçoit rien." }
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
    message.textContent = etape.texte;
    if (etape.rejet) paquet.classList.add("rejete");
    await attendre(3200);               // le temps de lire l'explication
  }

  bouton.disabled = false;
  acl.disabled = false;
  bouton.textContent = "Recommencer";
}

// 6. On écoute le clic sur le bouton
bouton.addEventListener("click", envoyerPaquet);
