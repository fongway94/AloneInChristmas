import prologue from './prologue.js?v=prelude-phone-smooth1';
import actOne from './scene01.js?v=act1-wording-self-reference14';
import actTwo from './scene02.js?v=prelude-phone-smooth1';
import actThree from './scene03.js?v=act3-grief-caption7';
import actFour from './scene04.js?v=prelude-phone-smooth1';
import actFive from './scene05.js?v=scene05-caption6';
import actSix from './scene06.js?v=act1-wording-self-reference14';
import actSeven from './scene07.js?v=act1-wording-self-reference14';
import actEight from './scene08.js?v=act1-wording-self-reference14';
import actNine from './scene09.js?v=prelude-phone-smooth1';
import { withAudio } from './audioPlan.js?v=final-recording10';
const all = [...prologue, ...actOne, ...actTwo, ...actThree, ...actFour, ...actFive, ...actSix, ...actSeven, ...actEight, ...actNine];
function defaultMotion(scene) {
  if (scene.background.includes('penang-bills')) return { preset: 'rain-left', intensity: .85 };
  if (scene.background.includes('penang-bedroom')) return { preset: 'rain-right', intensity: scene.dim ? .65 : 1 };
  if (scene.background.includes('penang-bench')) return { preset: 'bench', intensity: .65 + (scene.warmth || 0) * .5 };
  return { preset: 'street', intensity: .8 };
}
export const scenes = all.map(scene => withAudio({ ...scene, motion: scene.motion || defaultMotion(scene) }));
