import './style.css';

// Lightweight editorial interactions: no canvas, no animation loop, no 3D dependency.
document.documentElement.classList.add('journal-ready');
document.querySelectorAll('img').forEach((image) => {
  image.loading = image.closest('.feature-image') ? 'eager' : 'lazy';
  image.decoding = 'async';
  image.addEventListener('error', () => {
    image.closest('a, .wide-image, .nebula-image')?.classList.add('image-unavailable');
  }, { once: true });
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

const zoneData = {
  open: {
    kicker: 'ABOVE THE LAKE',
    title: 'Ordinary seawater.',
    description: 'The surrounding ocean water is less dense than the concentrated brine below. The two fluids can remain visibly separated instead of mixing immediately.',
    measure: '~35‰',
    label: 'Typical ocean salinity (approx.)'
  },
  edge: {
    kicker: 'THE VISIBLE INTERFACE',
    title: 'A shoreline underwater.',
    description: 'At the boundary, the difference in density creates a distinct interface. In some brine pools, the surface can look like the edge of a lake, even though it is deep below the sea.',
    measure: '3 m',
    label: 'Reported interface thickness at Lake Hephaestus'
  },
  brine: {
    kicker: 'INSIDE HEPHAESTUS',
    title: 'A different kind of water.',
    description: 'Lake Hephaestus contains magnesium-chloride-rich brine. Researchers reported a concentration of 4.72 molar. The brine itself was found to be devoid of life, while adapted microbial communities were found at the interface.',
    measure: '4.72 M',
    label: 'Magnesium chloride concentration reported in the study'
  }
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
  const basin = document.querySelector('.brine-basin');
  basin.classList.toggle('zone-highlight', zone === 'brine');
  document.querySelector('.field-visual').dataset.activeZone = zone;
}
document.querySelectorAll('[data-zone]').forEach((el) => el.addEventListener('click', () => selectZone(el.dataset.zone)));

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
