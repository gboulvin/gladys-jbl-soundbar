// -----------------------------------------------------------------------------
// Dashboard widget: live volume of the soundbar, its connection, and shortcuts.
// Each entry of WIDGETS is keyed by the manifest widget `key`; index.js
// registers `get` and `action` with the SDK.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  WIDGET_COLORS,
} from '@gladysassistant/integration-sdk';
import { INPUTS, KEYS } from './soundbar.js';
import { soundbar, getSoundbar } from './devices/soundbar.js';

const logger = createLogger({ name: 'widgets' });

export const SOUNDBAR_WIDGET = 'soundbar_remote';

// Keys of the `button` actions of the widget (the core keeps 4 buttons at most).
const ACTIONS = {
  POWER: 'power',
  VOLUME_UP: 'volume_up',
  VOLUME_DOWN: 'volume_down',
  INPUT_TV: 'input_tv',
};

const KEY_OF_ACTION = {
  [ACTIONS.POWER]: KEYS.POWER,
  [ACTIONS.VOLUME_UP]: KEYS.VOLUME_UP,
  [ACTIONS.VOLUME_DOWN]: KEYS.VOLUME_DOWN,
  [ACTIONS.INPUT_TV]: INPUTS.tv,
};

const button = (key, label, icon, style = 'secondary') => ({
  type: 'button',
  label,
  icon,
  style,
  action: { key, params: {} },
});

export const WIDGETS = {
  [SOUNDBAR_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${SOUNDBAR_WIDGET}`);
      const device = soundbar.buildDevice(gladys, config);
      const volume = device.features.find((f) => f.category === DEVICE_FEATURE_CATEGORIES.MUSIC);
      return {
        // Computed parts only change with the config: nudged on config update.
        ttl_seconds: 300,
        components: [
          // LIVE tile: follows the published volume.
          {
            type: 'value',
            label: {
              en: 'Volume',
              fr: 'Volume',
              de: 'Lautstärke',
              es: 'Volumen',
            },
            icon: 'volume-2',
            device_feature: volume.external_id,
          },
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Soundbar',
                  fr: 'Barre de son',
                  de: 'Soundbar',
                  es: 'Barra de sonido',
                },
                icon: 'wifi',
                value: config.host || {
                  en: 'Not configured',
                  fr: 'Non configurée',
                  de: 'Nicht konfiguriert',
                  es: 'No configurada',
                },
                color: config.host ? WIDGET_COLORS.NEUTRAL : WIDGET_COLORS.WARNING,
              },
            ],
          },
          button(
            ACTIONS.POWER,
            { en: 'Power', fr: 'Marche/arrêt', de: 'Ein/Aus', es: 'Encender/apagar' },
            'power',
            'primary',
          ),
          button(
            ACTIONS.VOLUME_DOWN,
            { en: 'Volume -', fr: 'Volume -', de: 'Leiser', es: 'Volumen -' },
            'volume-1',
          ),
          button(
            ACTIONS.VOLUME_UP,
            { en: 'Volume +', fr: 'Volume +', de: 'Lauter', es: 'Volumen +' },
            'volume-2',
          ),
          button(
            ACTIONS.INPUT_TV,
            { en: 'TV input', fr: 'Entrée TV', de: 'TV-Eingang', es: 'Entrada TV' },
            'tv',
          ),
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${SOUNDBAR_WIDGET}.${actionKey}`);
      if (!Object.hasOwn(KEY_OF_ACTION, actionKey)) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await getSoundbar(config).sendKey(KEY_OF_ACTION[actionKey]);
      return { en: 'Done.', fr: 'Fait.', de: 'Erledigt.', es: 'Hecho.' };
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
