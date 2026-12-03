// -----------------------------------------------------------------------------
// Client of the JBL soundbar local API (the one the JBL One app uses).
//
// Two channels, both on the home network:
//   - HTTPS `/httpapi.asp` on port 443: key presses (power, inputs, sound
//     modes...). The bar only answers a client presenting the JBL One app
//     certificate, which the user provides in the configuration;
//   - UPnP/SOAP over plain HTTP on port 59152: read the state (volume, mute)
//     and set the volume.
//
// Network access goes through an injectable `request` function so the tests
// never touch the network.
// -----------------------------------------------------------------------------

import http from 'node:http';
import https from 'node:https';

const REQUEST_TIMEOUT_MS = 10_000;
const UPNP_PORT = 59152;

// Key presses accepted by `command=sendAppController`.
export const KEYS = {
  POWER: 'power',
  MUTE: 'mute',
  VOLUME_UP: 'volumeUp',
  VOLUME_DOWN: 'volumeDown',
  PLAY_PAUSE: 'musicPlayPause',
};

// Input sources and sound modes: the value is the key sent to the bar.
export const INPUTS = {
  hdmi: 'source-hdmi-switch',
  tv: 'source-tv',
  bluetooth: 'bluetooth',
};
export const SOUND_MODES = {
  surround: 'surround',
  bass_boost: 'bassboost',
  atmos: 'keyAtmosLevel',
  rear: 'keyRear',
};

/**
 * Real transport: one HTTP(S) request, resolved with `{ status, body }`.
 * @param {{ protocol: 'http'|'https', host: string, port?: number, method: string,
 *   path: string, headers?: Record<string,string>, body?: string,
 *   cert?: string, key?: string }} options
 */
export function defaultRequest(options) {
  return new Promise((resolve, reject) => {
    const { protocol, cert, key, body, ...rest } = options;
    const lib = protocol === 'https' ? https : http;
    const tls =
      protocol === 'https'
        ? // The bar presents a self-signed certificate: only the client
          // certificate matters, and only on the local network.
          { cert, key, rejectUnauthorized: false }
        : {};
    const req = lib.request(
      { ...rest, hostname: rest.host, ...tls, timeout: REQUEST_TIMEOUT_MS },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () =>
          resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }),
        );
      },
    );
    req.on('timeout', () => req.destroy(new Error('Request timed out')));
    req.on('error', reject);
    req.end(body);
  });
}

// PEM pasted in a single-line field arrives with literal "\n" sequences.
function normalizePem(pem) {
  return String(pem ?? '')
    .replace(/\\n/g, '\n')
    .trim();
}

function soapEnvelope(service, action, args) {
  const inner = Object.entries(args)
    .map(([name, value]) => `<${name}>${value}</${name}>`)
    .join('');
  return (
    '<?xml version="1.0" encoding="utf-8"?>' +
    '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" ' +
    's:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"><s:Body>' +
    `<u:${action} xmlns:u="urn:schemas-upnp-org:service:${service}:1">${inner}</u:${action}>` +
    '</s:Body></s:Envelope>'
  );
}

function xmlValue(xml, tag) {
  const match = xml.match(new RegExp(`<${tag}>([^<]*)</${tag}>`));
  return match ? match[1] : undefined;
}

/**
 * @param {{ host: string, cert?: string, key?: string }} settings
 * @param {typeof defaultRequest} [request]
 */
export function createSoundbar(settings, request = defaultRequest) {
  const host = String(settings.host ?? '').trim();
  const cert = normalizePem(settings.cert);
  const key = normalizePem(settings.key);

  function assertConfigured() {
    if (!host) {
      throw new Error('The soundbar address is not configured.');
    }
  }

  async function soap(path, service, action, args) {
    assertConfigured();
    const res = await request({
      protocol: 'http',
      host,
      port: UPNP_PORT,
      method: 'POST',
      path,
      headers: {
        'Content-Type': 'text/xml; charset="utf-8"',
        SOAPACTION: `"urn:schemas-upnp-org:service:${service}:1#${action}"`,
      },
      body: soapEnvelope(service, action, args),
    });
    if (res.status !== 200) {
      throw new Error(`The soundbar answered HTTP ${res.status}`);
    }
    return res.body;
  }

  return {
    host,

    /** Press a key of the remote (power, input, sound mode...). */
    async sendKey(keyPressed) {
      assertConfigured();
      if (!cert || !key) {
        throw new Error('The JBL One client certificate is not configured.');
      }
      const body = new URLSearchParams({
        command: 'sendAppController',
        payload: JSON.stringify({ key_pressed: keyPressed }),
      }).toString();
      const res = await request({
        protocol: 'https',
        host,
        port: 443,
        method: 'POST',
        path: '/httpapi.asp',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        cert,
        key,
      });
      if (res.status !== 200) {
        throw new Error(`The soundbar answered HTTP ${res.status}`);
      }
    },

    /** Read the volume (0-100) and the mute state. */
    async getInfo() {
      const xml = await soap('/upnp/control/rendertransport1', 'AVTransport', 'GetInfoEx', {
        InstanceID: 0,
      });
      const volume = Number(xmlValue(xml, 'CurrentVolume'));
      const mute = xmlValue(xml, 'CurrentMute');
      if (!Number.isFinite(volume)) {
        throw new Error('The soundbar sent an unreadable state.');
      }
      return { volume, muted: mute === '1' };
    },

    async setVolume(volume) {
      const level = Math.min(100, Math.max(0, Math.round(Number(volume))));
      await soap('/upnp/control/rendercontrol1', 'RenderingControl', 'SetVolume', {
        InstanceID: 0,
        Channel: 'Single',
        DesiredVolume: level,
      });
      return level;
    },
  };
}
