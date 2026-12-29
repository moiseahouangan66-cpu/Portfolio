// ===== LANGUE, THÈME, FORMULAIRE =====
const racine = document.documentElement;
const anglais = racine.lang === 'en';   // la langue est celle de la page ouverte
// Indique si le thème affiché est sombre (choix du visiteur, sinon réglage de l'appareil)
const sombre = () => racine.dataset.theme ? racine.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
try { const t = localStorage.getItem('theme'); if (t) racine.dataset.theme = t; } catch (e) {}
document.getElementById('theme').onclick = () => {
  racine.dataset.theme = sombre() ? 'light' : 'dark';
  try { localStorage.setItem('theme', racine.dataset.theme); } catch (e) {}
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
    const texte = encodeURIComponent((anglais ? 'Hello Moïse' : 'Bonjour Moïse') + (champ('nom') ? ', ' + (anglais ? 'this is ' : "c'est ") + champ('nom') : '') + '.\n' + (champ('besoin') ? champ('besoin') + '\n' : '') + champ('message'));
    lien.href = mail ? 'mailto:ahouangansehouegnon@gmail.com?subject=' + encodeURIComponent(champ('besoin') || (anglais ? 'Project enquiry' : 'Demande de projet')) + '&body=' + texte : 'https://wa.me/2290141535659?text=' + texte;
  });
}
preparer(document.getElementById('par-wa'), false);
preparer(document.getElementById('par-mail'), true);
document.getElementById('formulaire').onsubmit = e => e.preventDefault();

// ===== APPARITION AU DÉFILEMENT =====
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Seuls les blocs encore hors de l'écran attendent : la page reste complète sans script
if (!calme && 'IntersectionObserver' in window) {
  const guetteur = new IntersectionObserver(vus => vus.forEach(v => {
    if (v.isIntersecting) { v.target.classList.remove('attend'); guetteur.unobserve(v.target); }
  }), { rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('main section:not(#accueil) > .w > *').forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('apparait', 'attend'); guetteur.observe(el); }
  });
}

// ===== MENU SUR TÉLÉPHONE =====
const boutonMenu = document.getElementById('menu'), liens = document.getElementById('liens');
// Ouvre ou ferme la liste des rubriques
function menu(ouvert) { liens.classList.toggle('ouvert', ouvert); boutonMenu.setAttribute('aria-expanded', ouvert); }
boutonMenu.onclick = () => menu(!liens.classList.contains('ouvert'));
liens.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('click', e => { if (!e.target.closest('header')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

// ===== ACCUEIL ET 3D =====
const zone = document.getElementById('accueil'), etapes = [...zone.querySelectorAll('.etape')];
const BASE = document.currentScript.src.replace(/js\/portfolio\.js.*$/, '');   // racine des fichiers du site
// Moments du défilement, de 0 à 1 : début du défilé des projets et durée de chacun
const DEFILE = .38, PART = .135;
// Avancement du défilement dans l'accueil
const avance = () => zone.classList.contains('fixe') ? 0 : Math.min(1, Math.max(0, -zone.getBoundingClientRect().top / (zone.offsetHeight - innerHeight)));
// Affiche le texte qui correspond au moment : nom, annonce, puis un texte par projet
function majTextes(p) {
  const n = p < .07 ? 0 : p < DEFILE ? 1 : 2 + Math.min(3, Math.floor((p - DEFILE) / PART));
  etapes.forEach((el, i) => el.classList.toggle('on', i === n));
  document.getElementById('indice').hidden = p > .04;
}
addEventListener('scroll', () => majTextes(avance()), { passive: true });
// Le bouton WhatsApp flottant s'affiche après l'accueil et se retire à partir du contact, pour ne pas répéter le numéro
addEventListener('scroll', () => document.querySelector('.wa').hidden =
  zone.getBoundingClientRect().bottom > innerHeight * .6 || document.getElementById('contact').getBoundingClientRect().top < innerHeight * .7, { passive: true });

// Construit l'ordinateur fermé, puis l'ouvre et fait défiler les projets sur son écran
function lancer3D() {
  const toile = document.getElementById('toile');
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true });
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
  const clavier = new THREE.Group(); pc.add(clavier);                                   // caché quand le capot est fermé
  plaque(3.04, 1.2, .006, .05, noir, 0, .058, -.37, clavier).rotation.x = -Math.PI / 2; // creux du clavier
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
      const k = new THREE.Mesh(new THREE.BoxGeometry(w, .03, .2), touche); k.position.set(x + w / 2, .072, z); clavier.add(k);
      const t = new THREE.Mesh(new THREE.PlaneGeometry(w, .2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
      t.rotation.x = -Math.PI / 2; t.position.set(x + w / 2, .0885, z); clavier.add(t);
      x += w + .033;
    });
  });
  // Pavé tactile : dessiné à ras du socle, avec un fin sillon autour
  const tc = document.createElement('canvas'); tc.width = 512; tc.height = 300; const tg = tc.getContext('2d');
  tg.beginPath(); tg.moveTo(28, 4); tg.arcTo(508, 4, 508, 296, 24); tg.arcTo(508, 296, 4, 296, 24); tg.arcTo(4, 296, 4, 4, 24); tg.arcTo(4, 4, 508, 4, 24); tg.closePath();
  tg.fillStyle = 'rgba(0,0,0,.07)'; tg.fill(); tg.lineWidth = 4; tg.strokeStyle = 'rgba(0,0,0,.42)'; tg.stroke();
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .64), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tc), transparent: true, depthWrite: false }));
  pave.rotation.x = -Math.PI / 2; pave.position.set(0, .0585, .63); clavier.add(pave);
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
  // ----- Logo doré au dos du capot -----
  const lc = document.createElement('canvas'); lc.width = lc.height = 256; const lg = lc.getContext('2d');
  const dore = lg.createLinearGradient(0, 0, 256, 256); dore.addColorStop(0, '#F6DC9C'); dore.addColorStop(.5, '#D2A24A'); dore.addColorStop(1, '#F1CF82');
  lg.scale(8, 8); lg.fillStyle = lg.strokeStyle = dore; lg.lineWidth = 2.6;
  lg.fill(new Path2D('M16 3l13 6-13 6L3 9z')); lg.stroke(new Path2D('M3 16l13 6 13-6')); lg.stroke(new Path2D('M3 23l13 6 13-6'));
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(.78, .78), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(lc), transparent: true, metalness: .65, roughness: .3, emissive: 0x3d2c0c }));
  logo.position.set(0, 1.12, -.09); logo.rotation.y = Math.PI; capot.add(logo);
  // ----- Écran : les captures des quatre projets, empilées -----
  const dalle = new THREE.Mesh(new THREE.PlaneGeometry(3.14, 1.96), new THREE.MeshBasicMaterial({ color: 0x07080a })); dalle.position.set(0, 1.1, .006); capot.add(dalle);
  const chargeur = new THREE.TextureLoader();
  const images = ['lh_d', 'go_d', 'wv_d', 'cl_d'].map((nom, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.14, 1.96), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    m.position.set(0, 1.1, .009 + i * .002); m.visible = false; capot.add(m);
    chargeur.load(BASE + 'media/' + nom + '.jpg', t => { t.anisotropy = 4; m.material.map = t; m.material.needsUpdate = true; demander(); });
    return m;
  });

  const doux = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const mele = (a, b, t) => a + (b - a) * t;
  const TAN = Math.tan(35 * Math.PI / 360), ECRAN = new THREE.Vector3(0, 1.17, -1.13), repere = new THREE.Vector3();
  let p = avance(), sx = 0, cible = 0, l = 0, h = 0, enCours = false;
  // L'image n'est recalculée que si quelque chose bouge : la batterie est épargnée
  function demander() { if (!enCours) { enCours = true; requestAnimationFrame(image); } }
  function image() {
    const large = toile.clientWidth > 860;
    if (toile.clientWidth !== l || toile.clientHeight !== h) {
      l = toile.clientWidth; h = toile.clientHeight;
      rendu.setPixelRatio(Math.min(devicePixelRatio, large ? 2 : 1.6));   // finesse limitée sur téléphone : 1.6
      rendu.setSize(l, h, false); cam.aspect = l / h; cam.updateProjectionMatrix();
    }
    const but = avance();
    p += (but - p) * .14;                  // souplesse du suivi : .14
    sx += (cible - sx) * .1;
    const tourne = doux((p - .06) / .2),   // l'ordinateur pivote vers le visiteur
          ouvre = doux((p - .08) / .17),   // le capot se lève
          allume = doux((p - .2) / .07),   // l'écran s'allume
          proche = doux((p - .27) / .11),  // la caméra entre dans l'écran
          sortie = doux((p - .93) / .07);  // recul avant la section Projets
    capot.rotation.x = mele(Math.PI / 2, -.28, ouvre) * (1 - proche);
    clavier.visible = ouvre > .02;
    logo.visible = proche < .5;
    pc.rotation.y = mele(mele(Math.PI - .55, -.42, tourne), 0, proche) + sx * .22 * (1 - proche);
    const q = (p - DEFILE) / PART;         // rang du projet affiché, avec sa fraction
    images.forEach((m, k) => {
      const voile = k === 0 ? allume : doux((q - k + .12) / .24);   // durée du fondu entre deux projets : .24
      m.material.opacity = voile; m.visible = voile > .01 && !!m.material.map;
    });
    // Vue d'ensemble : à droite du texte sur grand écran, au-dessus sur téléphone
    const recul = large ? 8.6 : 9.4 / Math.min(1, cam.aspect * 1.25), vue = recul * .63, centre = 1 - proche;
    // Sur téléphone, l'ordinateur fermé se place dans l'espace libre au-dessus du nom
    const libre = Math.max(.17, .54 - etapes[0].offsetTop / h / 2);
    pc.position.set((large ? vue * cam.aspect * mele(.2, .16, tourne) : 0) * centre, (large ? -.1 : vue * mele(libre, .17, tourne)) * centre, 0);
    // Vue de l'écran : à droite du texte sur grand écran (58% de la largeur), sur 89% de la largeur sur téléphone
    const d = Math.max(3.14 / (2 * TAN * cam.aspect * (large ? .58 : .89)), 1.96 / (2 * TAN * .62)) * (1 + sortie * .45);
    const haut = 2 * d * TAN;
    const milieuX = large ? .68 : .5, milieuY = large ? .48 : Math.max(.3, .4 - Math.max(0, 760 - h) * .0009);   // centre de l'écran, plus haut sur les petits téléphones
    const viseX = -(milieuX - .5) * haut * cam.aspect, viseY = ECRAN.y - (.5 - milieuY) * haut;
    cam.position.set(viseX * proche, mele(mele(5.2, 3.1, tourne), viseY, proche), mele(recul, ECRAN.z + d, proche));
    cam.lookAt(viseX * proche, mele(.95, viseY, proche), mele(0, ECRAN.z, proche));
    toile.style.opacity = 1 - sortie * .75;
    rendu.render(scene, cam);
    // Sur téléphone, place le texte du projet juste sous l'écran
    if (!large && proche > 0) {
      repere.set(0, 0, 1.17).project(cam);
      const sousSocle = (1 - repere.y) / 2 * h, sousEcran = (milieuY + 1.96 / haut / 2) * h;
      zone.style.setProperty('--sous', Math.round(Math.min(h - 190, Math.max(sousEcran + 22, sousSocle + 10))) + 'px');
    }
    if (Math.abs(but - p) > .0004 || Math.abs(cible - sx) > .002) requestAnimationFrame(image); else enCours = false;
  }
  addEventListener('scroll', () => { if (zone.getBoundingClientRect().bottom > 0) demander(); }, { passive: true });
  addEventListener('resize', demander);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && p < .3) { cible = e.clientX / innerWidth - .5; demander(); } }, { passive: true });
  demander();
}

// Sans 3D (mouvements réduits, économie de données ou appareil trop ancien) : une image fixe
function imageFixe() {
  if (zone.classList.contains('fixe')) return;
  zone.classList.add('fixe');
  document.getElementById('toile').insertAdjacentHTML('afterend', '<div class="secours"><img src="' + BASE + 'media/lh_d.jpg" width="1280" height="794" alt=""></div>');
  majTextes(0);
}
// La bibliothèque 3D est chargée après l'affichage de la page et du nom
if (calme || (navigator.connection && navigator.connection.saveData)) imageFixe();
else {
  const s = document.createElement('script');
  s.src = BASE + 'js/three.min.js';
  s.onload = () => { try { lancer3D(); } catch (e) { imageFixe(); } };
  s.onerror = imageFixe;
  document.body.appendChild(s);
}
majTextes(avance());
