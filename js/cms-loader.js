/* =====================================================
   CMS LOADER
   Lit les fichiers JSON du dossier /contenu et injecte
   le contenu dans les pages HTML.
   
   C'est ce qui fait le pont entre :
   - Ce que le client modifie dans /admin
   - Ce qui s'affiche sur le site
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {
  chargerPlatsDuJour();
  chargerHoraires();
  chargerCarte();
});

/* ---------- PLATS DU JOUR (page d'accueil) ---------- */
async function chargerPlatsDuJour() {
  const container = document.getElementById('plats-du-jour');
  if (!container) return;

  try {
    const res = await fetch('contenu/plats-du-jour.json');
    const data = await res.json();
    
    container.innerHTML = data.plats.map(plat => `
      <article class="plat-card">
        ${plat.photo ? `<div class="plat-card-image" style="background-image: url('${plat.photo}')" role="img" aria-label="${plat.alt || plat.nom}"></div>` : ''}
        <div class="plat-card-content">
          <h3>${plat.nom}</h3>
          <p>${plat.description}</p>
          <span class="prix">${plat.prix}€</span>
        </div>
      </article>
    `).join('');
  } catch (e) {
    console.warn('Plats du jour non chargés', e);
  }
}

/* ---------- HORAIRES & INFOS (page d'accueil) ---------- */
async function chargerHoraires() {
  const list = document.getElementById('horaires-list');
  if (!list) return;

  try {
    const res = await fetch('contenu/infos-resto.json');
    const data = await res.json();
    
    list.innerHTML = data.horaires.map(h => `
      <li><strong>${h.jour}</strong> — ${h.midi} / ${h.soir}</li>
    `).join('');

    // Mise à jour téléphone et email si présents
    const tel = document.getElementById('telephone-link');
    if (tel && data.telephone) {
      tel.textContent = data.telephone;
      tel.href = `tel:${data.telephone.replace(/\s/g, '')}`;
    }
    const email = document.getElementById('email-link');
    if (email && data.email) {
      email.textContent = data.email;
      email.href = `mailto:${data.email}`;
    }
  } catch (e) {
    console.warn('Horaires non chargés', e);
  }
}

/* ---------- CARTE COMPLÈTE (page carte) ---------- */
async function chargerCarte() {
  const container = document.getElementById('carte-content');
  if (!container) return;

  try {
    // On récupère la liste des plats (en réalité, sur Netlify on listera les fichiers du dossier)
    // Pour le démarrage, on peut commencer avec un fichier index
    const res = await fetch('contenu/carte-index.json');
    const data = await res.json();

    const categories = ['Entrées', 'Plats', 'Desserts', 'Boissons'];
    
    container.innerHTML = categories.map(cat => {
      const platsCat = data.plats
        .filter(p => p.categorie === cat)
        .sort((a, b) => (a.ordre || 99) - (b.ordre || 99));
      
      if (platsCat.length === 0) return '';
      
      return `
        <div class="categorie-section">
          <h2 class="categorie-titre">${cat}</h2>
          ${platsCat.map(plat => `
            <div class="plat-ligne">
              <div class="plat-info">
                <div class="plat-nom">${plat.nom}</div>
                <div class="plat-description">${plat.description}</div>
              </div>
              <div class="plat-prix">${plat.prix}€</div>
            </div>
          `).join('')}
        </div>
      `;
    }).join('');
  } catch (e) {
    console.warn('Carte non chargée', e);
  }
}
