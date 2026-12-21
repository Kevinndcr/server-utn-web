// Server UTN — la web de descarga
const SERVER = 'massive-jade-bandicoot.shockbyte.gg:26382';
// el .zip con el instalador: el último Release del repositorio (al subir uno nuevo, el enlace no cambia)
const DOWNLOAD = { url: 'https://github.com/Kevinndcr/server-utn-web/releases/latest/download/Server-UTN-Setup.zip', size: '119 MB' };

// ---------- descarga ----------
for (const id of ['download', 'download2']) {
  const a = document.getElementById(id);
  if (DOWNLOAD.url) { a.href = DOWNLOAD.url; a.setAttribute('download', ''); }
}
if (DOWNLOAD.size) document.getElementById('dlSize').textContent = `.zip · ${DOWNLOAD.size}`;

// ---------- mods destacados ----------
const MODS = [
  ['iceandfire', 'Ice and Fire', 'Dragones de fuego, hielo y rayo que crecen, vuelan y se pueden montar.'],
  ['cataclysm', "L_Ender's Cataclysm", 'Jefes enormes en estructuras propias, con armas legendarias.', 'C'],
  ['alexsmobs', "Alex's Mobs", 'Más de 80 animales y criaturas nuevas por todo el mundo.'],
  ['mowziesmobs', "Mowzie's Mobs", 'Jefes con animaciones de otro nivel: el Ferrous Wroughtnaut, el Frostmaw…', 'M'],
  ['twilightforest', 'Twilight Forest', 'Una dimensión entera de bosques, laberintos y jefes.'],
  ['biomesoplenty', "Biomes O' Plenty", 'Decenas de biomas nuevos para explorar.'],
  ['biomeswevegone', "Oh The Biomes We've Gone", 'Más biomas, árboles y bloques para construir.'],
  ['tectonic', 'Tectonic', 'Montañas gigantes, valles y ríos: el terreno se ve épico.'],
  ['dungeons_arise', 'When Dungeons Arise', 'Estructuras inmensas: castillos, barcos, fortalezas en el cielo.'],
  ['betterdungeons', "YUNG's Better Dungeons", 'Mazmorras, fortalezas y el End rehechos.'],
  ['aquamirae', 'Aquamirae', 'El océano helado, sus barcos fantasma y lo que vive en el fondo.'],
  ['mutantmonsters', 'Mutant Monsters', 'Las versiones mutantes de los mobs de siempre. Cuidado.'],
  ['born_in_chaos_v1', 'Born in Chaos', 'Criaturas de pesadilla que salen de noche.'],
  ['magistuarmory', 'Epic Knights', 'Armaduras y armas medievales de verdad.'],
  ['knightquest', 'Knight Quest', 'Más armaduras, escudos y equipo de caballero.'],
  ['immersive_armors', 'Immersive Armors', 'Armaduras con habilidades propias.'],
  ['immersive_aircraft', 'Immersive Aircraft', 'Aviones, dirigibles y helicópteros para cruzar el mapa.'],
  ['paraglider', 'Paraglider', 'Un parapente para saltar de las montañas.'],
  ['waystones', 'Waystones', 'Piedras para teletransportarse entre lugares descubiertos.'],
  ['travelersbackpack', "Traveler's Backpack", 'Mochilas con tanques, sacos de dormir y más espacio.'],
  ['refurbished_furniture', 'Refurbished Furniture', 'Muebles que funcionan: cocinas, televisores, luces.'],
  ['securitycraft', 'SecurityCraft', 'Cámaras, puertas con clave, minas y torretas.'],
  ['refinedstorage', 'Refined Storage', 'Almacenamiento digital para no perder nada.'],
  ['voicechat', 'Simple Voice Chat', 'Chat de voz por cercanía: te oyen los que están cerca.'],
  ['playerrevive', 'Player Revive', 'Al caer, un compañero te puede levantar.'],
  ['corpse', 'Corpse', 'Tus cosas se quedan en tu cuerpo al morir.'],
  ['guardvillagers', 'Guard Villagers', 'Las aldeas tienen guardias que las defienden.'],
  ['illagerinvasion', 'Illager Invasion', 'Nuevos illagers, magos y saqueadores.'],
  ['goblintraders', 'Goblin Traders', 'Mercaderes goblin escondidos bajo tierra.'],
  ['skyvillages', 'Sky Villages', 'Aldeas flotando entre las nubes.'],
  ['weather2', 'Weather 2', 'Tormentas, tornados y viento de verdad.', 'W'],
  ['carryon', 'Carry On', 'Levanta cofres y animales y llévalos en brazos.'],
];
const PIXEL = new Set(['waystones', 'magistuarmory', 'refurbished_furniture', 'tectonic']);
const grid = document.getElementById('modGrid');
for (const [id, name, desc, letter] of MODS) {
  const el = document.createElement('article');
  el.className = 'mod';
  const ic = letter
    ? `<div class="ic"><span>${letter}</span></div>`
    : `<div class="ic${PIXEL.has(id) ? ' px' : ''}"><img src="assets/mods/${id}.png" alt="" loading="lazy"></div>`;
  el.innerHTML = `${ic}<h4></h4><p></p>`;
  el.querySelector('h4').textContent = name;
  el.querySelector('p').textContent = desc;
  grid.appendChild(el);
}

// ---------- estado del server (servicio público de mcsrvstat.us) ----------
async function serverStatus() {
  const top = document.getElementById('status'), state = document.getElementById('srvState');
  try {
    const r = await fetch(`https://api.mcsrvstat.us/3/${SERVER}`, { cache: 'no-store' });
    const j = await r.json();
    if (j.online) {
      const n = (j.players && j.players.online) || 0, max = (j.players && j.players.max) || 0;
      const txt = n ? `En línea · ${n}/${max} jugando` : `En línea · ${max} lugares libres`;
      top.innerHTML = `<i class="dot on"></i><span>${txt}</span>`;
      state.innerHTML = `<i class="dot on"></i><span>En línea</span>`;
      const heads = document.getElementById('heads'); heads.textContent = '';
      const CAST = ['SneakClaw', 'BlopixVS', 'itsPilotKito'];   // sus caras de verdad; los demás, del servicio público
      for (const p of (j.players && j.players.list) || []) {
        const img = new Image(); img.alt = img.title = p.name;
        img.src = CAST.includes(p.name) ? `assets/cast/${p.name}_cara.png` : `https://mc-heads.net/avatar/${encodeURIComponent(p.name)}/32`;
        heads.appendChild(img);
      }
    } else {
      top.innerHTML = `<i class="dot off"></i><span>El server está apagado ahora</span>`;
      state.innerHTML = `<i class="dot off"></i><span>Apagado</span>`;
    }
  } catch {
    top.innerHTML = `<i class="dot wait"></i><span>No se pudo consultar el server</span>`;
    state.innerHTML = `<i class="dot wait"></i><span>Sin datos</span>`;
  }
}
serverStatus();
setInterval(serverStatus, 60000);

// ---------- copiar la dirección ----------
document.getElementById('copyIp').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(SERVER); document.getElementById('copied').textContent = 'Copiada ✓'; } catch {}
});

// ---------- aparecer al bajar ----------
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
