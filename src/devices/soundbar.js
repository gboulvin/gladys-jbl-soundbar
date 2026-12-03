// -----------------------------------------------------------------------------
// Device type: JBL SOUNDBAR
// One soundbar per integration: volume, mute and a power toggle. Inputs and
// sound modes have no Gladys feature type: they are scene actions and
// dashboard buttons (see src/scenes.js and src/widgets.js).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { KEYS, createSoundbar, defaultRequest } from '../soundbar.js';

const DEVICE_TYPE = 'soundbar';
const logger = createLogger({ name: DEVICE_TYPE });

// The bar gives no serial over its local API and its IP can change, so the
// external id is a fixed one: it must never change once published.
const PLATFORM_DEVICE_ID = 'main';

const FEATURE = { VOLUME: 'volume', MUTE: 'mute', POWER: 'power' };

export const VOLUME_CHANGED_TRIGGER = 'volume_changed';
export const CONNECTION_CHANGED_TRIGGER = 'connection_changed';

// Network layer, replaceable by the tests.
let requestImpl = defaultRequest;
export function useRequest(fn) {
  requestImpl = fn ?? defaultRequest;
}

// Last state known, to tell a real change from a repeated reading.
const known = { volume: undefined, muted: undefined, online: undefined };
export function resetKnownState() {
  Object.assign(known, { volume: undefined, muted: undefined, online: undefined });
}

/** The client for the current configuration. */
export function getSoundbar(config) {
  return createSoundbar(
    { host: config.host, cert: config.client_cert, key: config.client_key },
    requestImpl,
  );
}

async function publishReading(gladys, ids, { volume, muted }) {
  await gladys.publishState(ids.feature(FEATURE.VOLUME), volume);
  await gladys.publishState(ids.feature(FEATURE.MUTE), muted ? 1 : 0);
}

export const soundbar = {
  key: DEVICE_TYPE,
  sceneTriggers: [VOLUME_CHANGED_TRIGGER, CONNECTION_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'JBL Soundbar',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Volume',
          external_id: ids.feature(FEATURE.VOLUME),
          category: DEVICE_FEATURE_CATEGORIES.MUSIC,
          type: DEVICE_FEATURE_TYPES.MUSIC.VOLUME,
          unit: DEVICE_FEATURE_UNITS.PERCENT,
          min: 0,
          max: 100,
          read_only: false,
          has_feedback: true,
          keep_history: false,
        },
        {
          name: 'Mute',
          external_id: ids.feature(FEATURE.MUTE),
          category: DEVICE_FEATURE_CATEGORIES.MUSIC,
          type: DEVICE_FEATURE_TYPES.MUSIC.MUTE,
          min: 0,
          max: 1,
          read_only: false,
          has_feedback: true,
          keep_history: false,
        },
        {
          // The bar only has a power TOGGLE key and does not report its
          // power state: a click button is the honest representation.
          name: 'Power (toggle)',
          external_id: ids.feature(FEATURE.POWER),
          category: DEVICE_FEATURE_CATEGORIES.BUTTON,
          type: DEVICE_FEATURE_TYPES.BUTTON.CLICK,
          min: 0,
          max: 1,
          read_only: false,
          has_feedback: false,
          keep_history: false,
        },
      ],
    };
  },

  // Read the bar, publish its state and fire the scene triggers on a change.
  async onPoll(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    let reading;
    try {
      reading = await getSoundbar(config).getInfo();
    } catch (err) {
      // Typically a bar in standby or off the network.
      await setOnline(gladys, ids, false);
      throw err;
    }
    await setOnline(gladys, ids, true);
    const volumeChanged = known.volume !== undefined && known.volume !== reading.volume;
    Object.assign(known, reading);
    await publishReading(gladys, ids, reading);
    if (volumeChanged) {
      await gladys.publishSceneEvent(VOLUME_CHANGED_TRIGGER, {
        device: ids.device,
        volume: reading.volume,
      });
    }
  },

  // Manifest actions, registered by index.js.
  actions: {
    test_connection: (gladys, { config }) => testConnection(config),
  },

  async onSetValue(gladys, { feature, value, config }) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    const bar = getSoundbar(config);
    if (feature.external_id === ids.feature(FEATURE.VOLUME)) {
      const volume = await bar.setVolume(value);
      known.volume = volume;
      await gladys.publishState(feature.external_id, volume);
    } else if (feature.external_id === ids.feature(FEATURE.MUTE)) {
      // The bar only toggles: press the key when the wish differs from reality.
      const { muted } = await bar.getInfo();
      if (muted !== (value === 1)) {
        await bar.sendKey(KEYS.MUTE);
      }
      known.muted = value === 1;
      await gladys.publishState(feature.external_id, value === 1 ? 1 : 0);
    } else if (feature.external_id === ids.feature(FEATURE.POWER)) {
      logger.info('Power toggle');
      await bar.sendKey(KEYS.POWER);
    } else {
      throw new Error(`Unknown feature ${feature.external_id}`);
    }
  },
};

async function setOnline(gladys, ids, online) {
  const changed = known.online !== undefined && known.online !== online;
  known.online = online;
  if (changed) {
    await gladys.publishSceneEvent(CONNECTION_CHANGED_TRIGGER, {
      device: ids.device,
      online: online ? 1 : 0,
    });
  }
}

/** Read the bar once and tell the user whether the setup works. */
export async function testConnection(config) {
  if (!config.host) {
    return {
      en: 'Enter the soundbar address first.',
      fr: "Saisissez d'abord l'adresse de la barre de son.",
      de: 'Geben Sie zuerst die Adresse der Soundbar ein.',
      es: 'Introduzca primero la dirección de la barra de sonido.',
    };
  }
  try {
    const { volume } = await getSoundbar(config).getInfo();
    return {
      en: `Soundbar reachable, volume ${volume}%.`,
      fr: `Barre de son joignable, volume ${volume} %.`,
      de: `Soundbar erreichbar, Lautstärke ${volume} %.`,
      es: `Barra de sonido accesible, volumen ${volume} %.`,
    };
  } catch {
    return {
      en: 'The soundbar does not answer: is it on, and is the address right?',
      fr: "La barre de son ne répond pas : est-elle allumée, l'adresse est-elle correcte ?",
      de: 'Die Soundbar antwortet nicht: Ist sie eingeschaltet, stimmt die Adresse?',
      es: 'La barra de sonido no responde: ¿está encendida y es correcta la dirección?',
    };
  }
}
