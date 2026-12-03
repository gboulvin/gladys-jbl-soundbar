import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { useRequest } from '../src/devices/soundbar.js';
import { normalizeConfig } from '../src/config.js';
import { fakeBar, READY_CONFIG } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig(READY_CONFIG);
const gladys = createFakeGladys();
let bar;
beforeEach(() => {
  bar = fakeBar();
  useRequest(bar.request);
});

const keyPressed = () => JSON.parse(new URLSearchParams(bar.requests.at(-1).body).get('payload'));

test('set_volume sets the volume and returns it', async () => {
  const out = await SCENE_ACTIONS.set_volume(gladys, { fields: { volume: 20 }, config });
  assert.deepEqual(out, { volume: 20 });
  assert.equal(bar.volume, 20);
});

test('select_input maps each input to its key', async () => {
  for (const [input, key] of [
    ['hdmi', 'source-hdmi-switch'],
    ['tv', 'source-tv'],
    ['bluetooth', 'bluetooth'],
  ]) {
    await SCENE_ACTIONS.select_input(gladys, { fields: { input }, config });
    assert.equal(keyPressed().key_pressed, key);
  }
  await assert.rejects(SCENE_ACTIONS.select_input(gladys, { fields: { input: 'x' }, config }));
});

test('set_sound_mode maps each mode to its key', async () => {
  await SCENE_ACTIONS.set_sound_mode(gladys, { fields: { mode: 'bass_boost' }, config });
  assert.equal(keyPressed().key_pressed, 'bassboost');
  await assert.rejects(SCENE_ACTIONS.set_sound_mode(gladys, { fields: { mode: 'x' }, config }));
});

test('toggle_power presses power', async () => {
  assert.deepEqual(await SCENE_ACTIONS.toggle_power(gladys, { config }), { done: true });
  assert.equal(keyPressed().key_pressed, 'power');
});

test('an action fails when the bar is not configured', async () => {
  await assert.rejects(SCENE_ACTIONS.toggle_power(gladys, { config: normalizeConfig() }));
});

test('the select options of the manifest are all handled', async () => {
  const options = (action, field) =>
    manifest.scene_actions
      .find((a) => a.key === action)
      .fields.find((f) => f.key === field)
      .options.map((o) => o.value);
  for (const input of options('select_input', 'input')) {
    await SCENE_ACTIONS.select_input(gladys, { fields: { input }, config });
  }
  for (const mode of options('set_sound_mode', 'mode')) {
    await SCENE_ACTIONS.set_sound_mode(gladys, { fields: { mode }, config });
  }
});
