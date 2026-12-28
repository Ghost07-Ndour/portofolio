// ==========================================================
// terminal.js = LE TERMINAL INTERACTIF
// C'est une simulation : les réponses sont écrites ici, rien
// n'est envoyé sur un vrai réseau ni exécuté sur un vrai système.
// t("français", "anglais") vient de langue.js et choisit la langue.
// Les accolades { } isolent ce fichier de script.js.
// ==========================================================
{
  // ---------- 1. Les éléments de la page ----------
  const sortie = document.querySelector("#sortie");
  const formulaire = document.querySelector("#ligne");
  const champ = document.querySelector("#commande");
  const caseAcl = document.querySelector("#acl");      // la case du schéma d'accueil

  // ---------- 2. Lire les textes déjà présents dans la page ----------
  // Quand vous modifiez index.html, le terminal se met à jour tout seul.
  const texte = element => element.textContent.replace(/\s+/g, " ").trim();
  const lire = selecteur => [...document.querySelectorAll(selecteur)].map(texte);

  const fichiers = {
    "profil.txt": () => lire(".intro"),
    "parcours.txt": () => [...document.querySelectorAll("#parcours .lignes li")]
      .map(li => texte(li.querySelector(".date")) + " : " + texte(li.querySelector("h4"))),
    "competences.txt": () => [...document.querySelectorAll(".competences div")]
      .map(div => texte(div.querySelector("dt")) + " : " + texte(div.querySelector("dd"))),
    "projets.txt": () => lire("#projets article h3").map(titre => "- " + titre),
    "contact.txt": () => [...document.querySelectorAll("#contact a")]
      .map(lien => lien.href.replace("mailto:", ""))
  };

  // ---------- 3. Les définitions de la commande « man » ----------
  const manuel = {
    vlan: () => t(
      "Un VLAN découpe un switch en plusieurs réseaux logiques. Deux machines de VLAN différents ne communiquent pas sans routage.",
      "A VLAN splits a switch into several logical networks. Two machines in different VLANs cannot communicate without routing."),
    trunk: () => t(
      "Un trunk transporte plusieurs VLAN sur un seul lien. La norme 802.1Q ajoute une étiquette à la trame pour indiquer son VLAN.",
      "A trunk carries several VLANs over a single link. The 802.1Q standard adds a tag to the frame to identify its VLAN."),
    acl: () => t(
      "Une ACL est une liste de règles permit ou deny, lues dans l'ordre. La première règle qui correspond s'applique. Sur Cisco, tout le reste est refusé.",
      "An ACL is a list of permit or deny rules, read in order. The first matching rule applies. On Cisco devices, everything else is denied."),
    ospf: () => t(
      "OSPF est un protocole de routage à état de liens. Les routeurs échangent leur vision du réseau, puis chacun calcule les chemins les moins coûteux.",
      "OSPF is a link-state routing protocol. Routers share their view of the network, then each one computes the lowest-cost paths."),
    lacp: () => t(
      "LACP regroupe plusieurs liens physiques en un seul lien logique, pour plus de débit et une continuité en cas de panne. Chez Huawei, on parle d'Eth-Trunk.",
      "LACP bundles several physical links into one logical link, for more bandwidth and resilience. Huawei calls it Eth-Trunk."),
    sip: () => t(
      "SIP établit, modifie et termine les appels en VoIP. La voix elle-même circule généralement avec RTP.",
      "SIP sets up, modifies and ends VoIP calls. The voice itself usually travels over RTP.")
  };

  // ---------- 4. Les commandes ----------
  // nom: arguments => réponse. Une réponse est une liste de lignes.
  // Pour ajouter une commande, copiez une entrée et changez son nom.
  const commandes = {
    help: () => [
      t("PROFIL", "PROFILE"),
      "  whoami             " + t("qui je suis", "who I am"),
      "  ls                 " + t("liste des fichiers", "list files"),
      "  cat projets.txt    " + t("lire un fichier", "read a file"),
      t("RÉSEAU", "NETWORK"),
      "  ip a               " + t("adresse de PC1", "PC1 address"),
      "  ping pc2           " + t("tester la liaison", "test the link"),
      "  traceroute pc2     " + t("voir le chemin", "show the path"),
      "  acl on | acl off   " + t("filtrer le trafic", "filter traffic"),
      "  show vlan brief    " + t("VLAN du switch", "switch VLANs"),
      "  show ip route      " + t("routes de R1", "R1 routes"),
      "  man ospf           " + t("définition", "definition"),
      t("DIVERS", "OTHER"),
      "  lang fr | lang en, history, date, clear"
    ],

    whoami: () => ["Pape Made Ndour", ...fichiers["profil.txt"]()],
    pwd: () => ["/home/pape"],
    date: () => [new Date().toLocaleString(t("fr-FR", "en-GB"))],
    ls: () => Object.keys(fichiers),
    history: () => historique.map((ligne, i) => `${i + 1}  ${ligne}`),
    sudo: () => [t(
      "Permission refusée : ici, le principe du moindre privilège s'applique.",
      "Permission denied: the principle of least privilege applies here.")],

    lang: ([choix]) => {
      if (choix !== "fr" && choix !== "en") return ["Usage : lang fr | lang en"];
      changerLangue(choix);                            // efface aussi le terminal
      return [t("Langue : français", "Language: English")];
    },

    cat: ([nom]) => {
      if (!nom) return ["Usage : cat projets.txt"];
      // Object.hasOwn vérifie que le nom existe vraiment dans la liste
      return Object.hasOwn(fichiers, nom)
        ? fichiers[nom]()
        : [`cat: ${nom}: ` + t("fichier introuvable. Tapez ls.", "no such file. Type ls.")];
    },

    man: ([sujet]) => Object.hasOwn(manuel, sujet || "")
      ? [manuel[sujet]()]
      : [t("Sujets disponibles : ", "Available topics: ") + Object.keys(manuel).join(", ")],

    ip: ([option]) => /^a(ddr(ess)?)?$/.test(option || "")
      ? ["2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP>", "    inet 192.168.10.10/24", "    " + t("passerelle : ", "gateway: ") + "192.168.10.1 (R1)"]
      : ["Usage : ip a"],

    acl: ([etat]) => {
      if (etat !== "on" && etat !== "off") {
        return ["ACL " + (caseAcl.checked ? "active" : "inactive") + ". Usage : acl on | acl off"];
      }
      caseAcl.checked = etat === "on";                 // coche aussi la case du schéma
      return etat === "on"
        ? [t("ACL activée sur R1 :", "ACL enabled on R1:"),
           "  deny ip 192.168.10.0 0.0.0.255 192.168.20.0 0.0.0.255",
           "  permit ip any any",
           t("Essayez maintenant : ping pc2", "Now try: ping pc2")]
        : [t("ACL désactivée. Le ping vers PC2 fonctionne de nouveau.", "ACL disabled. Pinging PC2 works again.")];
    },

    ping: ([cible]) => {
      if (!cible) return ["Usage : ping pc2"];
      const machine = trouver(cible);
      if (!machine) return [`ping: ${cible}: ` + t("hôte inconnu. Essayez pc2 ou r1.", "unknown host. Try pc2 or r1.")];
      const lignes = [`PING ${machine.ip} 56(84) bytes of data.`];
      const bloque = machine.nom === "pc2" && caseAcl.checked;
      for (let n = 1; n <= 3; n++) {
        lignes.push(bloque
          ? `From 192.168.10.1 icmp_seq=${n} Packet filtered`
          : `64 bytes from ${machine.ip}: icmp_seq=${n} ttl=${machine.ttl} time=0.${3 + n} ms`);
      }
      lignes.push(bloque
        ? t("3 transmis, 0 reçu, 100 % de perte. L'ACL de R1 bloque le trafic.", "3 transmitted, 0 received, 100% packet loss. R1's ACL blocks the traffic.")
        : t("3 transmis, 3 reçus, 0 % de perte", "3 transmitted, 3 received, 0% packet loss"));
      return lignes;
    },

    traceroute: ([cible]) => {
      const machine = trouver(cible);
      if (!machine) return ["Usage : traceroute pc2"];
      if (machine.nom === "pc1") return [" 1  192.168.10.10 (PC1)"];
      if (machine.nom === "r1") return [" 1  192.168.10.1 (R1)"];
      return caseAcl.checked
        ? [" 1  192.168.10.1 (R1)  !X", t("Arrêt : R1 refuse le paquet (ACL).", "Stopped: R1 rejects the packet (ACL).")]
        : [" 1  192.168.10.1 (R1)", " 2  192.168.20.10 (PC2)"];
    },

    show: arguments_ => {
      const demande = arguments_.join(" ");
      if (demande === "vlan" || demande === "vlan brief") {
        return ["VLAN  Name      Status   Ports", "----  --------  -------  -----", "1     default   active   Fa0/3", "10    VLAN0010  active   Fa0/1", "20    VLAN0020  active   Fa0/2"];
      }
      if (demande === "ip route") {
        return ["C  192.168.10.0/24  Gi0/0.10", "L  192.168.10.1/32  Gi0/0.10", "C  192.168.20.0/24  Gi0/0.20", "L  192.168.20.1/32  Gi0/0.20", t("C = connecté, L = adresse locale", "C = connected, L = local address")];
      }
      return ["Usage : show vlan brief | show ip route"];
    }
  };

  // Les machines du schéma. Le TTL passe de 64 à 63 après un routeur.
  function trouver(cible) {
    return [
      { nom: "pc1", ip: "192.168.10.10", ttl: 64 },
      { nom: "r1", ip: "192.168.10.1", ttl: 255 },
      { nom: "pc2", ip: "192.168.20.10", ttl: 63 }
    ].find(machine => machine.nom === cible || machine.ip === cible);
  }

  // ---------- 5. Afficher une ligne ----------
  // textContent affiche le texte tel quel : si quelqu'un tape du HTML,
  // il n'est pas exécuté. C'est la protection de base contre les failles XSS.
  function afficher(contenu, classe) {
    const ligne = document.createElement("div");
    ligne.textContent = contenu;
    if (classe) ligne.className = classe;
    sortie.append(ligne);
  }

  function accueillir() {
    champ.placeholder = t("Tapez help", "Type help");
    sortie.replaceChildren();
    afficher(t("Bienvenue. Vous êtes sur PC1, dans le VLAN 10.", "Welcome. You are on PC1, in VLAN 10."));
    afficher(t("Tapez help, ou essayez un exemple ci-dessous.", "Type help, or try an example below."));
  }

  // ---------- 6. Exécuter une commande ----------
  const historique = [];
  let position = 0;

  function executer(saisie) {
    const propre = saisie.trim();
    if (!propre) return;
    historique.push(propre);
    position = historique.length;

    const [nom, ...arguments_] = propre.toLowerCase().split(/\s+/);
    if (nom === "clear") {
      sortie.replaceChildren();
      return;
    }

    const reponse = Object.hasOwn(commandes, nom)
      ? commandes[nom](arguments_)
      : [`${nom}: ` + t("commande introuvable. Tapez help.", "command not found. Type help.")];
    afficher("pape@srt:~$ " + propre, "saisie");
    reponse.forEach(ligne => afficher(ligne));
    sortie.scrollTop = sortie.scrollHeight;            // descend jusqu'à la dernière ligne
  }

  // ---------- 7. Les événements ----------
  // Touche Entrée ou bouton « Exécuter »
  formulaire.addEventListener("submit", evenement => {
    evenement.preventDefault();                        // évite de recharger la page
    executer(champ.value);
    champ.value = "";
  });

  // Flèches haut et bas : retrouver les commandes précédentes
  champ.addEventListener("keydown", evenement => {
    if (evenement.key !== "ArrowUp" && evenement.key !== "ArrowDown") return;
    evenement.preventDefault();
    position += evenement.key === "ArrowUp" ? -1 : 1;
    position = Math.max(0, Math.min(position, historique.length));
    champ.value = historique[position] || "";
  });

  // Boutons d'exemple
  document.querySelector("#exemples").addEventListener("click", evenement => {
    const commande = evenement.target.dataset.commande;
    if (commande) executer(commande);
  });

  // Message d'accueil, réaffiché quand la langue change
  document.addEventListener("langue", accueillir);
  accueillir();
}
