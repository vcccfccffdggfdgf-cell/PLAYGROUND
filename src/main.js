import './style.css';

// PLAYGROUND stays deliberately light: native HTML controls, CSS visuals and no
// continuously running canvas, large 3D engine or mandatory external API.
document.documentElement.classList.add('journal-ready');

const worldTabs = [...document.querySelectorAll('[data-page]')];
const worldSections = [...document.querySelectorAll('main > section[data-world]')];
function showWorld(world) {
  worldTabs.forEach((tab) => {
    const active = tab.dataset.page === world;
    tab.classList.toggle('is-active', active);
    if (tab.matches('button')) tab.setAttribute('aria-pressed', String(active));
  });
  worldSections.forEach((section) => {
    section.hidden = section.dataset.world !== world;
  });
  document.body.dataset.currentWorld = world;
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  history.replaceState(null, '', world === 'home' ? location.pathname : '#world-' + world);
}
worldTabs.forEach((tab) => tab.addEventListener('click', () => showWorld(tab.dataset.page)));
worldTabs.filter((tab) => tab.matches('button')).forEach((tab) => tab.setAttribute('aria-pressed', String(tab.classList.contains('is-active'))));

document.querySelectorAll('img').forEach((image) => {
  image.loading = image.closest('.feature-image') ? 'eager' : 'lazy';
  image.decoding = 'async';
  image.addEventListener('error', () => image.closest('a, .wide-image, .nebula-image')?.classList.add('image-unavailable'), { once: true });
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', link.getAttribute('href'));
  });
});

// Brine-pool layer explorer
const zoneData = {
  open: { kicker:'ABOVE THE LAKE', title:'Ordinary seawater.', description:'The surrounding ocean water is less dense than the concentrated brine below. The two fluids can remain visibly separated instead of mixing immediately.', measure:'~35‰', label:'Typical ocean salinity (approx.)' },
  edge: { kicker:'THE VISIBLE INTERFACE', title:'A shoreline underwater.', description:'At the boundary, the difference in density creates a distinct interface. In some brine pools, the surface can look like the edge of a lake, even though it is deep below the sea.', measure:'Interface', label:'A visible boundary between fluids' },
  brine: { kicker:'INSIDE A BRINE POOL', title:'A different kind of water.', description:'Brine is so salt-rich that it is denser than ordinary seawater. Some pools also contain methane and support unusual microbial communities around their edges. The chemistry differs from pool to pool.', measure:'Hypersaline', label:'Far saltier than surrounding seawater' }
};
function selectZone(zone) {
  const data = zoneData[zone];
  if (!data) return;
  document.querySelectorAll('[data-zone]').forEach((el) => el.classList.toggle('is-active', el.dataset.zone === zone));
  document.querySelector('#zone-kicker').textContent = data.kicker;
  document.querySelector('#zone-title').textContent = data.title;
  document.querySelector('#zone-description').textContent = data.description;
  document.querySelector('#zone-measure').textContent = data.measure;
  document.querySelector('#zone-measure-label').textContent = data.label;
  document.querySelector('.brine-basin')?.classList.toggle('zone-highlight', zone === 'brine');
  const scene = document.querySelector('.field-visual');
  if (scene) scene.dataset.activeZone = zone;
}
document.querySelectorAll('[data-zone]').forEach((el) => el.addEventListener('click', () => selectZone(el.dataset.zone)));

// Depth explorer: simplified hydrostatic estimate, about 1 extra atmosphere per 10 m.
const depthRange = document.querySelector('#depth-range');
const depthBands = [
  { max:200, light:'Sunlit', title:'The sunlit ocean.', text:'Sunlight reaches this upper layer. Phytoplankton use light for photosynthesis, supporting much of the marine food web.' },
  { max:1000, light:'Twilight', title:'The twilight zone.', text:'Sunlight fades rapidly. Photosynthesis is no longer possible below the sunlit layer, and many animals migrate vertically through this region.' },
  { max:4000, light:'Midnight', title:'The midnight zone.', text:'Sunlight does not reach this zone. It is cold and dark, and animals rely on falling organic matter, predation or chemical energy pathways.' },
  { max:6000, light:'Abyssal', title:'The abyssal plain.', text:'Vast areas of the deep seafloor lie here. Water is near freezing, pressure is enormous, and life is adapted to scarce food.' },
  { max:11000, light:'Hadal', title:'The hadal depths.', text:'The deepest ocean trenches reach this zone. It is one of the least explored environments on Earth, yet specialised organisms have been documented there.' }
];
function updateDepth() {
  if (!depthRange) return;
  const depth = Number(depthRange.value);
  const band = depthBands.find((b) => depth <= b.max) || depthBands.at(-1);
  const pressure = 1 + depth / 10;
  document.querySelector('#depth-value').textContent = depth.toLocaleString() + ' m';
  document.querySelector('#pressure-value').textContent = Math.round(pressure).toLocaleString() + ' atm';
  document.querySelector('#light-value').textContent = band.light;
  document.querySelector('#depth-title').textContent = band.title;
  document.querySelector('#depth-description').textContent = band.text;
  const scene = document.querySelector('#depth-scene');
  const darkness = Math.min(.95, depth / 11500);
  scene.style.background = 'linear-gradient(180deg, rgb(' + Math.round(122*(1-darkness)) + ',' + Math.round(183*(1-darkness)) + ',' + Math.round(208*(1-darkness)) + ') 0%, #102331 65%, #070d12 100%)';
  scene.querySelector('.depth-sunlight').style.opacity = String(Math.max(0, 1-depth/1100));
  scene.querySelector('.depth-sub').style.top = (18 + depth/11000*66) + '%';
}
depthRange?.addEventListener('input', updateDepth);
updateDepth();

// Hydrothermal vent temperature model. It changes the illustration and explanation,
// not the temperature of a real vent.
const ventRange = document.querySelector('#vent-range');
function updateVent() {
  if (!ventRange) return;
  const t = Number(ventRange.value);
  document.querySelector('#vent-value').textContent = t + '°C';
  document.querySelector('#vent-gauge-fill').style.width = ((t-2)/398*100) + '%';
  const plume = document.querySelector('.vent-plume');
  plume.style.opacity = String(.12 + t/500);
  plume.style.transform = 'scale(' + (.5 + t/420) + ')';
  let title, text;
  if (t < 40) {
    title = 'Cold deep-sea water.';
    text = 'At around 2°C, deep ocean water is close to freezing. It can seep into cracks in the ocean crust and begin to warm as it circulates near hot rock.';
  } else if (t < 200) {
    title = 'Water warming underground.';
    text = 'As seawater moves through hot crust, it reacts with surrounding rocks and can pick up dissolved minerals and gases. This is a conceptual temperature range, not a reading from one specific vent.';
  } else {
    title = 'Superheated vent fluid.';
    text = 'Some hydrothermal fluids can reach roughly 350–400°C. At the immense pressure of the deep ocean, they do not boil as water would in an open pot.';
  }
  document.querySelector('#vent-title').textContent = title;
  document.querySelector('#vent-description').textContent = text;
}
ventRange?.addEventListener('input', updateVent);
updateVent();

// Bioluminescence: switch between biological functions, then trigger a brief visual pulse.
const lightData = {
  signal: { kicker:'COMMUNICATION', title:'A flash in the darkness.', text:'Some animals produce brief flashes or patterns of light that may help them recognise members of their own species or communicate in dark water.', note:'The light pulse here is an illustration, not a recording of a particular animal.' },
  lure: { kicker:'HUNTING', title:'Light as a living lure.', text:'Some deep-sea predators use a glowing structure to attract curious prey closer. The anglerfish is a well-known example; light-producing bacteria help create the glow.', note:'The animated glow represents a lure. It does not reproduce an exact species.' },
  counter: { kicker:'CAMOUFLAGE', title:'Hide by matching the light.', text:'Some midwater animals produce light on their underside. From below, this can reduce the silhouette they cast against the faint light filtering down from above.', note:'This strategy is called counter-illumination.' }
};
let lightTimer;
function chooseLight(kind) {
  const d = lightData[kind];
  if (!d) return;
  document.querySelectorAll('[data-light]').forEach((el) => el.classList.toggle('is-active', el.dataset.light === kind));
  document.querySelector('#light-kicker').textContent = d.kicker;
  document.querySelector('#light-title').textContent = d.title;
  document.querySelector('#light-description').textContent = d.text;
  document.querySelector('#light-note').textContent = d.note;
  document.querySelector('#light-explorer').dataset.mode = kind;
  document.querySelector('#light-explorer').classList.remove('is-lit');
  document.querySelector('#light-toggle').setAttribute('aria-pressed','false');
}
document.querySelectorAll('[data-light]').forEach((el) => el.addEventListener('click', () => chooseLight(el.dataset.light)));
document.querySelector('#light-toggle')?.addEventListener('click', () => {
  const scene = document.querySelector('#light-explorer');
  const button = document.querySelector('#light-toggle');
  const active = !scene.classList.contains('is-lit');
  scene.classList.toggle('is-lit', active);
  button.setAttribute('aria-pressed', String(active));
  button.innerHTML = active ? 'LIGHT ACTIVE <span>✓</span>' : 'TRIGGER LIGHT <span>↗</span>';
  clearTimeout(lightTimer);
  if (active) lightTimer = setTimeout(() => {
    scene.classList.remove('is-lit');
    button.setAttribute('aria-pressed','false');
    button.innerHTML = 'TRIGGER LIGHT <span>↗</span>';
  }, 1800);
});

// Topic filters keep all studies on the same long-form page.
document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((el) => el.classList.toggle('is-active', el === button));
    document.querySelectorAll('.index-card').forEach((card) => {
      card.hidden = filter !== 'all' && !card.dataset.topic.split(' ').includes(filter);
    });
  });
});

// Contributor briefs are ready to copy and paste into the named tool.
document.querySelectorAll('.brief-copy').forEach((button) => {
  button.addEventListener('click', async () => {
    const original = button.textContent;
    try {
      await navigator.clipboard.writeText(button.dataset.brief);
      button.textContent = 'COPIED ✓';
    } catch {
      const area = document.createElement('textarea');
      area.value = button.dataset.brief;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      button.textContent = ok ? 'COPIED ✓' : 'SELECT & COPY';
    }
    setTimeout(() => { button.textContent = original; }, 1800);
  });
});

// Whale-fall stages
const whaleStages = [
  ['A sudden source of food.','A large animal sinks from surface waters to the deep seafloor. In an environment where food is limited, this creates an unusually rich patch of resources.'],
  ['Mobile scavengers arrive.','Sharks, hagfish, crabs and other scavengers feed on the soft tissue. The arrival of a large food source can attract animals from the surrounding deep-sea floor.'],
  ['The sediment changes.','As remains break down, organic compounds enrich the nearby sediment. Smaller animals and microbes take advantage of this temporary concentration of nutrients.'],
  ['A community uses the bones.','Specialized organisms, including Osedax bone-eating worms and their bacterial partners, use nutrients in the skeleton. The bones can support a distinct community long after the soft tissue is gone.']
];
document.querySelectorAll('[data-stage]').forEach((button) => {
  button.addEventListener('click', () => {
    const stage = Number(button.dataset.stage);
    const data = whaleStages[stage];
    if (!data) return;
    document.querySelectorAll('[data-stage]').forEach((el) => el.classList.toggle('is-active', el === button));
    document.querySelector('#whale-title').textContent = data[0];
    document.querySelector('#whale-description').textContent = data[1];
    const skeleton = document.querySelector('.whale-skeleton');
    skeleton.style.opacity = stage === 0 ? '.35' : stage === 1 ? '.6' : stage === 2 ? '.8' : '1';
    skeleton.style.transform = stage === 3 ? 'rotate(-2deg) scale(1.04)' : 'rotate(-5deg)';
  });
});
