import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../operator.html', import.meta.url), 'utf8');
const controller = readFileSync(new URL('../js/operatorController.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/operator.css', import.meta.url), 'utf8');

assert.match(html, /class="upcoming-preview"/, 'operator console includes a next-scene preview section');
for (const id of ['upcoming-image', 'upcoming-act', 'upcoming-title', 'upcoming-subtitle', 'upcoming-cue']) {
  assert.match(html, new RegExp(`id="${id}"`), `operator console includes ${id}`);
}
assert.match(controller, /const upcoming = scenes\[index \+ 1\]/, 'preview uses the scene immediately following the active scene');
assert.match(controller, /upcoming\.background/, 'preview displays the upcoming scene background when available');
assert.match(css, /\.upcoming-card/, 'upcoming preview has a dedicated visual card');
assert.match(html, /prelude-phone-readability2/, 'deployed operator page cache-busts updated controller and styles');
console.log('Operator next-scene visual preview and cache-busting verified.');
