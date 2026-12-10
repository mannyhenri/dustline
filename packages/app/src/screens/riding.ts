// Riding: the everyday view. Design: Gameplay-screenshot-of-Dustline-an-op.png
import { compass, horsePanel, logoPlaque, objectiveCard, riderBack, svgDoc } from '@dustline/render';
import { bigMesa, vistaForeground, vistaHillside, vistaLand, vistaSky } from './vista.ts';

/** The riding view without any interface, reused behind the pause screen. */
export function ridingScene(): string {
  return vistaSky() + vistaLand() + bigMesa() + vistaHillside() + vistaForeground() + riderBack(790, 1108, 1);
}

export function render(): string {
  return svgDoc([
    ridingScene(),
    logoPlaque(),
    compass(),
    objectiveCard('REACH RIVERDALE', 'Follow the trail to town.'),
    horsePanel({ stamina: 0.86, gait: 'Canter' }),
  ]);
}
