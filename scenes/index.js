import prologue from './prologue.js?v=chat-message-anchor5';
import actOne from './scene01.js?v=chat-message-anchor5';
import actTwo from './scene02.js?v=chat-message-anchor5';
import actThree from './scene03.js?v=chat-message-anchor5';
import actFour from './scene04.js?v=chat-message-anchor5';
import actFive from './scene05.js?v=chat-message-anchor5';
import actSix from './scene06.js?v=chat-message-anchor5';
import actSeven from './scene07.js?v=chat-message-anchor5';
import actEight from './scene08.js?v=chat-message-anchor5';
import actNine from './scene09.js?v=chat-message-anchor5';
import { withAudio } from './audioPlan.js?v=chat-message-anchor5';
const all = [...prologue, ...actOne, ...actTwo, ...actThree, ...actFour, ...actFive, ...actSix, ...actSeven, ...actEight, ...actNine];
function defaultMotion(scene) {
  if (scene.background.includes('penang-bills')) return { preset: 'rain-left', intensity: .85 };
  if (scene.background.includes('penang-bedroom')) return { preset: 'rain-right', intensity: scene.dim ? .65 : 1 };
  if (scene.background.includes('penang-bench')) return { preset: 'bench', intensity: .65 + (scene.warmth || 0) * .5 };
  return { preset: 'street', intensity: .8 };
}
export const scenes = all.map(scene => withAudio({ ...scene, motion: scene.motion || defaultMotion(scene) }));
