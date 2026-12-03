// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Declared in the
// manifest `scene_actions`, registered by index.js with `onSceneAction`.
// A throwing handler fails THIS action only.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { INPUTS, KEYS, SOUND_MODES } from './soundbar.js';
import { getSoundbar } from './devices/soundbar.js';

const logger = createLogger({ name: 'scenes' });

function pick(table, value, what) {
  if (!Object.hasOwn(table, value)) {
    throw new Error(`Unknown ${what}: ${value}`);
  }
  return table[value];
}

export const SCENE_ACTIONS = {
  async set_volume(gladys, { fields, config }) {
    logger.info(`Scene action set_volume <- ${fields.volume}`);
    const volume = await getSoundbar(config).setVolume(fields.volume);
    return { volume };
  },

  async select_input(gladys, { fields, config }) {
    logger.info(`Scene action select_input <- ${fields.input}`);
    await getSoundbar(config).sendKey(pick(INPUTS, fields.input, 'input'));
    return { done: true };
  },

  async set_sound_mode(gladys, { fields, config }) {
    logger.info(`Scene action set_sound_mode <- ${fields.mode}`);
    await getSoundbar(config).sendKey(pick(SOUND_MODES, fields.mode, 'sound mode'));
    return { done: true };
  },

  // The bar only has a power TOGGLE key: it is sent as is.
  async toggle_power(gladys, { config }) {
    logger.info('Scene action toggle_power');
    await getSoundbar(config).sendKey(KEYS.POWER);
    return { done: true };
  },
};
