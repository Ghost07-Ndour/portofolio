// ==========================================================
// langue.js = FRANÇAIS / ANGLAIS
// Dans index.html, le texte visible est en français et sa
// traduction est écrite dans l'attribut data-en :
//   <h2 data-en="Skills">Compétences</h2>
// Ce fichier échange les deux quand on clique sur FR ou EN.
// Un texte sans data-en reste en français.
// ==========================================================

// La langue actuelle : "fr" ou "en"
let langue = "fr";

// Choisit entre deux textes selon la langue. Utilisée par terminal.js.
function t(fr, en) {
  return langue === "en" ? en : fr;
}

// Écrit un texte dans un élément et garde les deux versions en mémoire.
// Utilisée par script.js.
function ecrire(element, fr, en) {
  element.dataset.fr = fr;
  element.dataset.en = en;
  element.textContent = t(fr, en);
}

function changerLangue(nouvelle) {
  langue = nouvelle;
  document.documentElement.lang = langue;    // informe Google et les lecteurs d'écran
  document.title = "Pape Made Ndour | " + t(
    "Étudiant en Systèmes, Réseaux et Télécommunications",
    "Systems, Networks and Telecommunications student"
  );

  // Tous les éléments qui possèdent une traduction
  document.querySelectorAll("[data-en]").forEach(element => {
    // La première fois, on sauvegarde le texte français de la page
    if (!element.dataset.fr) {
      element.dataset.fr = element.textContent.replace(/\s+/g, " ").trim();
    }
    element.textContent = element.dataset[langue];
  });

  // Met en évidence le bouton actif
  document.querySelectorAll("[data-langue]").forEach(bouton => {
    bouton.setAttribute("aria-pressed", bouton.dataset.langue === langue);
  });

  // Retient le choix pour la prochaine visite, si le navigateur l'autorise
  try { localStorage.setItem("langue", langue); } catch (erreur) {}

  // Prévient les autres fichiers que la langue a changé
  document.dispatchEvent(new Event("langue"));
}

document.querySelectorAll("[data-langue]").forEach(bouton => {
  bouton.addEventListener("click", () => changerLangue(bouton.dataset.langue));
});

// Au chargement : l'adresse d'abord (…vercel.app/?lang=en), puis le dernier choix
let choix = new URLSearchParams(location.search).get("lang");
try { choix = choix || localStorage.getItem("langue"); } catch (erreur) {}
if (choix === "en") changerLangue("en");
