// A bare courtyard by the sea: enough light and air to start from. Change everything.
import { drift, pushIn } from './lib/mc-core.js';
import { floor, archWall, water, motes } from './lib/mc-shapes.js';
import { palm, pottedPlant } from './lib/mc-props.js';

export const settings = { title: 'Untitled place', time: 'noon', console: 'pixel', seconds: 12, lens: 50 };

export default function scene(s) {
  s.add(floor([16, 20], { tex: 'tiles', color: '#d9c7a0' }));
  s.add(archWall([16, 6, 0.8], { tex: 'plaster', color: '#f0dfbf', at: [0, 0, -8], arches: [{ x: -5, w: 2.4, h: 3.4 }, { x: 0, w: 3.6, h: 4.4 }, { x: 5, w: 2.4, h: 3.4 }] }));
  water(s, { size: [260, 240], at: [0, -0.3, -70] });
  s.add(palm({ at: [5.6, 0, -4.5], h: 7, seed: 2 })); s.add(pottedPlant({ at: [-4.6, 0, -5.8] }));
  motes(s, { kind: 'pollen', n: 60 });
  s.shot('wide', { from: [1.2, 1.5, 7], to: [0, 2.2, -8], lens: 52, move: drift(1) });
  s.shot('sea', { from: [0, 1.6, -3.5], to: [0, 1.9, -30], lens: 46, move: pushIn(0.8) });
}
