// The screen gallery: every interface screen from the registry, one at a time.
// Left and right arrows step through; D shows the design picture beside the drawing when the
// page is served by `npm run dev`.
import { SCREENS } from './screens/registry.ts';

const list = document.getElementById('list')!;
const stage = document.getElementById('stage')!;
const design = document.getElementById('design') as HTMLImageElement;
let current = Math.max(0, SCREENS.findIndex((s) => `#${s.id}` === location.hash));
let showDesign = false;

function show(i: number): void {
  current = (i + SCREENS.length) % SCREENS.length;
  const s = SCREENS[current]!;
  stage.innerHTML = s.render();
  design.src = `design/${s.design}`;
  design.hidden = !showDesign;
  history.replaceState(null, '', `#${s.id}`);
  Array.from(list.children).forEach((b, k) => b.classList.toggle('on', k === current));
}

SCREENS.forEach((s, i) => {
  const b = document.createElement('button');
  b.textContent = s.title;
  b.onclick = () => show(i);
  list.append(b);
});

addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') show(current + 1);
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') show(current - 1);
  else if (e.key === 'd' || e.key === 'D') { showDesign = !showDesign; show(current); }
});

show(current);
