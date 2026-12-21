// Server UTN — la web de descarga
const SERVER = 'massive-jade-bandicoot.shockbyte.gg:26382';
// el .zip con el instalador: el último Release del repositorio (al subir uno nuevo, el enlace no cambia)
const DOWNLOAD = { url: 'https://github.com/Kevinndcr/server-utn-web/releases/latest/download/Server-UTN-Setup.zip', size: '119 MB' };
const CAST = ['SneakClaw', 'BlopixVS', 'itsPilotKito'];
const $ = (s) => document.querySelector(s);

// ---------- idioma (ES / EN): el elegido, o el del navegador la primera vez ----------
let lang = localStorage.getItem('lang') || (/^es\b/i.test(navigator.language || '') ? 'es' : 'en');
const t = (k, ...a) => { const v = I18N[lang][k] ?? I18N.es[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
let lastStatus = null;   // el último estado del server, para volver a escribirlo en el otro idioma

function setLang(l) {
  lang = l === 'en' ? 'en' : 'es';
  localStorage.setItem('lang', lang);
  document.documentElement.lang = lang;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  document.querySelectorAll('.lang button').forEach((b) => b.classList.toggle('on', b.dataset.lang === lang));
  $('#copyIp').title = t('srv.copy');
  renderMods();
  renderStatus();
}
document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

// ---------- descarga ----------
document.querySelectorAll('.dl').forEach((a) => { if (DOWNLOAD.url) { a.href = DOWNLOAD.url; a.setAttribute('download', ''); } });
if (DOWNLOAD.size) $('#dlSize').textContent = `.zip · ${DOWNLOAD.size}`;

// ---------- mods destacados ----------
const PIXEL = new Set(['waystones', 'magistuarmory', 'refurbished_furniture', 'tectonic']);
function renderMods() {
  const grid = $('#modGrid'); grid.textContent = '';
  for (const [id, name, es, en, letter] of MODS) {
    const el = document.createElement('article');
    el.className = 'mod';
    el.innerHTML = letter
      ? `<div class="ic"><span>${letter}</span></div><h4></h4><p></p>`
      : `<div class="ic${PIXEL.has(id) ? ' px' : ''}"><img src="assets/mods/${id}.png" alt="" loading="lazy"></div><h4></h4><p></p>`;
    el.querySelector('h4').textContent = name;
    el.querySelector('p').textContent = lang === 'en' ? en : es;
    grid.appendChild(el);
  }
}

// ---------- estado del server (servicio público de mcsrvstat.us) ----------
function renderStatus() {
  const top = $('#status'), state = $('#srvState'), heads = $('#heads');
  const s = lastStatus;
  if (!s) return;
  if (s.error) {
    top.innerHTML = `<i class="dot wait"></i><span>${t('st.error')}</span>`;
    state.innerHTML = `<i class="dot wait"></i><span>${t('st.noData')}</span>`;
    return;
  }
  if (!s.online) {
    top.innerHTML = `<i class="dot off"></i><span>${t('st.offline')}</span>`;
    state.innerHTML = `<i class="dot off"></i><span>${t('st.offlineShort')}</span>`;
    heads.textContent = '';
    return;
  }
  top.innerHTML = `<i class="dot on"></i><span>${s.n ? t('st.playing', s.n, s.max) : t('st.free', s.max)}</span>`;
  state.innerHTML = `<i class="dot on"></i><span>${t('st.online')}</span>`;
  heads.textContent = '';
  for (const name of s.names) {
    const img = new Image(); img.alt = img.title = name;   // los admins con su cara de verdad; los demás, del servicio público
    img.src = CAST.includes(name) ? `assets/cast/${name}_cara.png` : `https://mc-heads.net/avatar/${encodeURIComponent(name)}/32`;
    heads.appendChild(img);
  }
}
async function serverStatus() {
  try {
    const j = await (await fetch(`https://api.mcsrvstat.us/3/${SERVER}`, { cache: 'no-store' })).json();
    const p = j.players || {};
    lastStatus = { online: !!j.online, n: p.online || 0, max: p.max || 0, names: (p.list || []).map((x) => x.name) };
  } catch { lastStatus = { error: true }; }
  renderStatus();
}

// ---------- tráiler: portada con título; al darle play, el video con sonido ----------
const video = $('#trailerVideo'), cover = $('#trailerPlay');
function playTrailer() {
  cover.classList.add('gone');
  video.controls = true;
  video.play().catch(() => {});
}
cover.addEventListener('click', playTrailer);
document.querySelectorAll('[data-play]').forEach((a) => a.addEventListener('click', () => setTimeout(playTrailer, 500)));
video.addEventListener('ended', () => { cover.classList.remove('gone'); video.controls = false; video.load(); });

// ---------- copiar la dirección ----------
$('#copyIp').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(SERVER); $('#copied').textContent = t('srv.copied'); } catch {}
});

// ---------- aparecer al bajar ----------
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

setLang(lang);
serverStatus();
setInterval(serverStatus, 60000);
