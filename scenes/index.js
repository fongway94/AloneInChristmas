import prologue from './prologue.js?v=act2-voice-range6';
import actOne from './scene01.js?v=act2-voice-range6';
import actTwo from './scene02.js?v=act2-voice-range6';
import actThree from './scene03.js?v=act3-grief-caption7';
import actFour from './scene04.js?v=act2-voice-range6';
import actFive from './scene05.js?v=scene05-caption6';
import actSix from './scene06.js?v=act2-voice-range6';
import actSeven from './scene07.js?v=act2-voice-range6';
import actEight from './scene08.js?v=act2-voice-range6';
import actNine from './scene09.js?v=act2-voice-range6';
import { withAudio } from './audioPlan.js?v=act2-voice-range6';
const all = [...prologue, ...actOne, ...actTwo, ...actThree, ...actFour, ...actFive, ...actSix, ...actSeven, ...actEight, ...actNine];
function defaultMotion(scene) {
  if (scene.background.includes('penang-bills')) return { preset: 'rain-left', intensity: .85 };
  if (scene.background.includes('penang-bedroom')) return { preset: 'rain-right', intensity: scene.dim ? .65 : 1 };
  if (scene.background.includes('penang-bench')) return { preset: 'bench', intensity: .65 + (scene.warmth || 0) * .5 };
  return { preset: 'street', intensity: .8 };
}
export const scenes = all.map(scene => withAudio({ ...scene, motion: scene.motion || defaultMotion(scene) }));
