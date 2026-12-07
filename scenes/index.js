import prologue from './prologue.js?v=prelude-phone-readability2';
import actOne from './scene01.js?v=prelude-phone-readability2';
import actTwo from './scene02.js?v=prelude-phone-readability2';
import actThree from './scene03.js?v=prelude-phone-readability2';
import actFour from './scene04.js?v=prelude-phone-readability2';
import actFive from './scene05.js?v=prelude-phone-readability2';
import actSix from './scene06.js?v=prelude-phone-readability2';
import actSeven from './scene07.js?v=prelude-phone-readability2';
import actEight from './scene08.js?v=prelude-phone-readability2';
import actNine from './scene09.js?v=prelude-phone-readability2';
import { withAudio } from './audioPlan.js?v=prelude-phone-readability2';
const all = [...prologue, ...actOne, ...actTwo, ...actThree, ...actFour, ...actFive, ...actSix, ...actSeven, ...actEight, ...actNine];
function defaultMotion(scene) {
  if (scene.background.includes('penang-bills')) return { preset: 'rain-left', intensity: .85 };
  if (scene.background.includes('penang-bedroom')) return { preset: 'rain-right', intensity: scene.dim ? .65 : 1 };
  if (scene.background.includes('penang-bench')) return { preset: 'bench', intensity: .65 + (scene.warmth || 0) * .5 };
  return { preset: 'street', intensity: .8 };
}
export const scenes = all.map(scene => withAudio({ ...scene, motion: scene.motion || defaultMotion(scene) }));
