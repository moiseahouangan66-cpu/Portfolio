// ===== LANGUE, THÈME, FORMULAIRE =====
const racine = document.documentElement;
const anglais = racine.lang === 'en';   // la langue est celle de la page ouverte
// Indique si le thème affiché est sombre (choix du visiteur, sinon réglage de l'appareil)
const sombre = () => racine.dataset.theme ? racine.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
try { const t = localStorage.getItem('theme'); if (t) racine.dataset.theme = t; } catch (e) {}
document.getElementById('theme').onclick = () => {
  racine.dataset.theme = sombre() ? 'light' : 'dark';
  try { localStorage.setItem('theme', racine.dataset.theme); } catch (e) {}
  dispatchEvent(new Event('identite'));
};

// ===== SPOTS : une seule vidéo à la fois =====
document.querySelectorAll('.spots video').forEach(v => v.addEventListener('play', () => document.querySelectorAll('.spots video').forEach(x => x !== v && x.pause())));

// ===== MÉTHODE : étapes cliquables =====
const onglets = [...document.querySelectorAll('[role="tab"]')];
// Affiche l'étape n et avance le fil doré
function etape(n) {
  onglets.forEach((o, i) => { o.setAttribute('aria-selected', i === n); document.getElementById('p' + i).hidden = i !== n; });
  document.getElementById('jauge').style.width = (n + 1) / onglets.length * 100 + '%';
  onglets[n].parentNode.scrollTo({ left: onglets[n].offsetLeft - 60, behavior: 'smooth' });
}
onglets.forEach((o, i) => o.onclick = () => etape(i));
document.getElementById('suite').onclick = () => etape((onglets.findIndex(o => o.getAttribute('aria-selected') === 'true') + 1) % onglets.length);

// ===== ENVOI DU MESSAGE =====
const champ = id => document.getElementById(id).value.trim();
// Prépare le texte et le place dans le lien cliqué ; bloque l'envoi si le message est vide
function preparer(lien, mail) {
  lien.addEventListener('click', e => {
    const retour = document.getElementById('retour');
    if (!champ('message')) {
      e.preventDefault();
      retour.textContent = anglais ? 'Please write your message first.' : "Écrivez d'abord votre message.";
      document.getElementById('message').focus(); return;
    }
    retour.textContent = '';
    const texte = encodeURIComponent((anglais ? 'Hello Moïse' : 'Bonjour Moïse') + (champ('nom') ? ', ' + (anglais ? 'this is ' : "c'est ") + champ('nom') : '') + '.\n' + champ('besoin') + '\n' + champ('message'));
    lien.href = mail ? 'mailto:ahouangansehouegnon@gmail.com?subject=' + encodeURIComponent(champ('besoin')) + '&body=' + texte : 'https://wa.me/2290141535659?text=' + texte;
  });
}
preparer(document.getElementById('par-wa'), false);
preparer(document.getElementById('par-mail'), true);
document.getElementById('formulaire').onsubmit = e => e.preventDefault();

// ===== ACCUEIL ET 3D =====
const zone = document.getElementById('accueil'), etapes = [...zone.querySelectorAll('.etape')];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Avancement du défilement dans l'accueil, de 0 (haut) à 1 (fin)
const avance = () => Math.min(1, Math.max(0, -zone.getBoundingClientRect().top / (zone.offsetHeight - innerHeight)));
function majTextes(p) {
  const n = p < .18 ? 0 : p < .46 ? 1 : p < .72 ? 2 : 3;
  etapes.forEach((el, i) => el.classList.toggle('on', i === n));
  document.getElementById('indice').hidden = p > .05;
}
addEventListener('scroll', () => majTextes(avance()), { passive: true });
// Le bouton WhatsApp flottant apparaît après l'accueil, pour ne pas couvrir ses boutons
addEventListener('scroll', () => document.querySelector('.wa').hidden = zone.getBoundingClientRect().bottom > innerHeight * .6, { passive: true });

// Construit l'ordinateur et les trois couches, puis les anime selon le défilement
function lancer3D() {
  const toile = document.getElementById('toile');
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true });
  rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2826, .55));
  const soleil = new THREE.DirectionalLight(0xffffff, .7); soleil.position.set(3, 5, 4); scene.add(soleil);
  const pc = new THREE.Group(); scene.add(pc);
  // Reflets : une pièce simple avec quelques panneaux lumineux, visible dans le métal
  const studio = new THREE.Scene(); studio.background = new THREE.Color(0x45464a);
  [[0, 6, 0, 8, .2, 8], [-6, 2, 2, .2, 4, 5], [6, 3, -2, .2, 3, 4]].forEach(d => {
    const lampe = new THREE.Mesh(new THREE.BoxGeometry(d[3], d[4], d[5]), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    lampe.position.set(d[0], d[1], d[2]); studio.add(lampe);
  });
  scene.environment = new THREE.PMREMGenerator(rendu).fromScene(studio, .04).texture;
  const metal = new THREE.MeshStandardMaterial({ color: 0xc4c4c2, metalness: .9, roughness: .34 });
  const noir = new THREE.MeshStandardMaterial({ color: 0x0d0f12, metalness: .2, roughness: .55 });
  // Plaque aux coins arrondis : largeur, hauteur, épaisseur, rayon
  function plaque(w, h, e, ray, m, x, y, z, parent) {
    const f = new THREE.Shape(), a = -w / 2, b = -h / 2;
    f.moveTo(a + ray, b); f.lineTo(a + w - ray, b); f.quadraticCurveTo(a + w, b, a + w, b + ray);
    f.lineTo(a + w, b + h - ray); f.quadraticCurveTo(a + w, b + h, a + w - ray, b + h);
    f.lineTo(a + ray, b + h); f.quadraticCurveTo(a, b + h, a, b + h - ray);
    f.lineTo(a, b + ray); f.quadraticCurveTo(a, b, a + ray, b);
    const geo = new THREE.ExtrudeGeometry(f, { depth: e, bevelEnabled: true, bevelSize: .015, bevelThickness: .012, bevelSegments: 3, curveSegments: 10 });
    geo.translate(0, 0, -e / 2);
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o;
  }
  plaque(3.4, 2.3, .09, .14, metal, 0, 0, 0, pc).rotation.x = -Math.PI / 2;            // socle
  plaque(3.04, 1.2, .006, .05, noir, 0, .058, -.37, pc).rotation.x = -Math.PI / 2;     // creux du clavier
  // Clavier : cinq rangées de touches avec leurs lettres
  const touche = new THREE.MeshStandardMaterial({ color: 0x191c21, roughness: .6 });
  const rangees = [['esc','1','2','3','4','5','6','7','8','9','0','⌫'], ['⇥','A','Z','E','R','T','Y','U','I','O','P','⏎'], ['⇪','Q','S','D','F','G','H','J','K','L','M','*'], ['⇧','W','X','C','V','B','N',',',';',':','!','⇧'], ['ctrl','fn','alt','cmd',' ','cmd','alt','◀','▼','▶']];
  rangees.forEach((rang, l) => {
    let x = -1.47;
    rang.forEach(lettre => {
      const w = lettre === ' ' ? .71 : .215;
      const c = document.createElement('canvas'); c.width = lettre === ' ' ? 360 : 64; c.height = 64; const g = c.getContext('2d');
      g.fillStyle = '#d7dbe0'; g.font = '600 ' + (lettre.length > 1 ? 20 : 28) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lettre, c.width / 2, 32);
      const z = -.84 + l * .235;
      const k = new THREE.Mesh(new THREE.BoxGeometry(w, .03, .2), touche); k.position.set(x + w / 2, .072, z); pc.add(k);
      const t = new THREE.Mesh(new THREE.PlaneGeometry(w, .2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
      t.rotation.x = -Math.PI / 2; t.position.set(x + w / 2, .0885, z); pc.add(t);
      x += w + .033;
    });
  });
  plaque(1.15, .68, .004, .06, new THREE.MeshStandardMaterial({ color: 0x9aa0a9, metalness: .8, roughness: .25 }), 0, .06, .66, pc).rotation.x = -Math.PI / 2; // pavé tactile
  const charniere = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.7, 24), noir); charniere.rotation.z = Math.PI / 2; charniere.position.set(0, .05, -1.14); pc.add(charniere);
  // Ombre douce sous l'ordinateur
  const oc = document.createElement('canvas'); oc.width = oc.height = 256; const og = oc.getContext('2d');
  const gr = og.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); og.fillStyle = gr; og.fillRect(0, 0, 256, 256);
  const ombre = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(oc), transparent: true, depthWrite: false }));
  ombre.rotation.x = -Math.PI / 2; ombre.position.y = -.11; pc.add(ombre);
  const capot = new THREE.Group(); capot.position.set(0, .07, -1.15); pc.add(capot);
  plaque(3.4, 2.24, .05, .12, metal, 0, 1.12, -.05, capot);
  plaque(3.3, 2.14, .012, .09, noir, 0, 1.12, -.012, capot);                            // cadre de l'écran
  const webcam = new THREE.Mesh(new THREE.CircleGeometry(.018, 16), new THREE.MeshBasicMaterial({ color: 0x2b3a55 })); webcam.position.set(0, 2.145, .01); capot.add(webcam);
  // ----- Les trois écrans : une demande de visite sur Le Havre Bénin (exemple) -----
  const BLEU = '#8FB0F0', VERT = '#7FC8B4', DORE = '#D8B26A', CLAIR = '#F1EEE7', GRIS = '#9CA4B4';
  const police = (taille, gras) => (gras ? '700 ' : '500 ') + taille + 'px Manrope, sans-serif';
  // Texte [français, anglais] placé en x, y
  function ecrire(g, textes, x, y, taille, couleur, gras) {
    g.fillStyle = couleur; g.font = police(taille, gras); g.fillText(textes[anglais ? 1 : 0], x, y);
  }
  // Rectangle arrondi plein
  function bloc(g, x, y, w, h, r, couleur) {
    g.fillStyle = couleur; g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill();
  }
  // Dessine une couche sur une image 2D qui sert de surface à un panneau
  function panneau(couleur, dessin) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d');
    const peindre = () => {
      g.fillStyle = '#10151b'; g.fillRect(0, 0, 1024, 640);
      g.strokeStyle = couleur; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 626);
      ecrire(g, ['Le Havre Bénin', 'Le Havre Bénin'], 48, 82, 40, couleur, true);
      bloc(g, 802, 44, 174, 54, 27, '#262E3F'); ecrire(g, ['Exemple', 'Example'], 826, 82, 32, CLAIR, false);
      dessin(g);
    };
    peindre();
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.14, 1.96), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: true }));
    m.position.set(0, 1.1, .02); capot.add(m);
    // Repeint le panneau quand les polices sont chargées ou que le thème change
    addEventListener('identite', () => { peindre(); t.needsUpdate = true; });
    return m;
  }
  // 1. La fiche du logement et la demande de visite
  const front = panneau(BLEU, g => {
    bloc(g, 48, 130, 340, 300, 18, '#1d2638');
    g.fillStyle = BLEU; g.beginPath(); g.moveTo(218, 180); g.lineTo(338, 272); g.lineTo(98, 272); g.fill();   // toit
    g.fillRect(128, 272, 180, 110); g.fillStyle = '#10151b'; g.fillRect(193, 310, 50, 72);                      // murs et porte
    ecrire(g, ['Chambre salon', 'One-bedroom'], 424, 192, 62, CLAIR, true);
    ecrire(g, ['Cotonou', 'Cotonou'], 424, 254, 44, GRIS);
    ecrire(g, ['Visite souhaitée', 'Preferred visit'], 424, 342, 40, GRIS);
    ecrire(g, ['Samedi, 10 h', 'Saturday, 10 am'], 424, 408, 54, CLAIR, true);
    bloc(g, 48, 478, 928, 120, 60, BLEU);
    g.textAlign = 'center'; ecrire(g, ['Demander une visite', 'Request a visit'], 512, 556, 54, '#10151b', true); g.textAlign = 'left';
  });
  // 2. Ce qui se passe après le clic
  const back = panneau(VERT, g => {
    [['Ticket de visite réglé', 'Visit ticket paid'], ['Propriétaire prévenu', 'Owner notified'], ['Visite confirmée', 'Visit confirmed']].forEach((texte, i) => {
      const y = 215 + i * 150;
      if (i < 2) { g.fillStyle = VERT; g.fillRect(105, y + 45, 8, 60); }
      g.fillStyle = VERT; g.beginPath(); g.arc(109, y, 46, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#10151b'; g.lineWidth = 11; g.beginPath(); g.moveTo(86, y + 2); g.lineTo(103, y + 19); g.lineTo(134, y - 17); g.stroke();   // coche
      ecrire(g, texte, 195, y + 22, 62, CLAIR, true);
    });
  });
  // 3. Le dossier gardé par la plateforme
  const donnees = panneau(DORE, g => {
    [[['Logement', 'Home'], ['Chambre salon', 'One-bedroom']], [['Visite', 'Visit'], ['Samedi, 10 h', 'Saturday, 10 am']],
     [['Statut', 'Status'], ['Confirmée', 'Confirmed']], [['Ensuite', 'Next'], ['Bail et loyers', 'Lease and rent']]].forEach((ligne, i) => {
      const y = 130 + i * 122;
      bloc(g, 48, y, 928, 104, 14, '#1b2230');
      ecrire(g, ligne[0], 80, y + 68, 44, GRIS);
      ecrire(g, ligne[1], 400, y + 70, 54, i === 2 ? DORE : CLAIR, true);
    });
  });
  const couches = [donnees, back, front];
  const doux = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  let p = calme ? 0 : avance(), sx = 0, l = 0, h = 0;
  addEventListener('pointermove', e => sx = e.clientX / innerWidth - .5, { passive: true });
  function image(temps) {
    if (toile.clientWidth !== l || toile.clientHeight !== h) {
      l = toile.clientWidth; h = toile.clientHeight; rendu.setSize(l, h, false); cam.aspect = l / h; cam.updateProjectionMatrix();
    }
    p += ((calme ? 0 : avance()) - p) * .1;                  // souplesse du suivi : .1
    const ouvre = doux(p / .2), eclate = doux((p - .14) / .3), large = l > 860;
    const actif = p < .46 ? 2 : p < .72 ? 1 : 0;
    capot.rotation.x = -.28 + (1 - ouvre) * .35 + .28 * eclate;
    couches.forEach((m, i) => {
      const rang = (i - actif + 3) % 3;                       // 0 : au premier plan, 1 et 2 : en retrait
      const avant = [1.9, 1.1, .45][rang];                    // profondeur de chaque rang
      const cible = new THREE.Vector3(rang * (large ? -.42 : -.16) * eclate, 1.1 + rang * .3 * eclate, .02 + i * .004 + avant * eclate);
      m.position.lerp(cible, .14);                            // vitesse de l'échange entre les écrans : .14
      m.scale.setScalar(1 + (rang === 0 && !large ? .16 * eclate : 0));   // écran agrandi sur téléphone : .16
      const voile = rang === 0 || eclate < .6 ? 1 : rang === 1 ? .2 : .1;  // effacement des écrans en retrait
      m.material.opacity += (voile - m.material.opacity) * .14;
      m.material.depthWrite = rang === 0;
      m.visible = i === 2 || eclate > .01;
    });
    pc.rotation.y = -.42 - .18 * eclate + (calme ? 0 : sx * .22 + Math.sin(temps / 2400) * .03);
    cam.position.set(0, 3.1, large ? 8.6 + eclate * 1.2 : (9.4 + eclate * 2) / Math.min(1, cam.aspect * 1.25));
    cam.lookAt(0, .95, 0);
    const vue = cam.position.z * .63;                        // hauteur visible à l'écran
    pc.position.set(large ? vue * cam.aspect * .2 : 0, large ? -.1 : vue * .17, 0);
    rendu.render(scene, cam);
    if (zone.getBoundingClientRect().bottom > 0) requestAnimationFrame(image); else attente = true;
  }
  let attente = false;
  addEventListener('scroll', () => { if (attente && zone.getBoundingClientRect().bottom > 0) { attente = false; requestAnimationFrame(image); } }, { passive: true });
  requestAnimationFrame(image);
}
document.fonts.ready.then(() => dispatchEvent(new Event('identite')));
try { lancer3D(); }
catch (e) {   // Sans 3D, les trois couches restent visibles à plat
  document.getElementById('toile').insertAdjacentHTML('afterend', '<div class="secours"><div style="--c:var(--front)">ce que vous voyez</div><div style="--c:var(--back)">ce qui le fait marcher</div><div style="--c:var(--data)">ce qu\'il retient</div></div>');
}
if (calme) zone.style.height = 'auto';
majTextes(calme ? 0 : avance());
