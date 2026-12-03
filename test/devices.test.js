import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { soundbar, useRequest, resetKnownState } from '../src/devices/soundbar.js';
import { normalizeConfig } from '../src/config.js';
import { createSoundbar } from '../src/soundbar.js';
import { fakeBar, READY_CONFIG } from './helpers.js';

const config = normalizeConfig(READY_CONFIG);
let gladys;
let bar;

beforeEach(() => {
  gladys = createFakeGladys();
  bar = fakeBar();
  useRequest(bar.request);
  resetKnownState();
});

const featureOf = (name) =>
  soundbar.buildDevice(gladys, config).features.find((f) => f.external_id.endsWith(`:${name}`));

test('Gladys accepts the discovery payload', async () => {
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const f of device.features) {
      for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(f[column], undefined, `${f.external_id}: ${column}`);
      }
    }
  }
});

test('the soundbar is polled once a minute', () => {
  const device = soundbar.buildDevice(gladys, config);
  assert.equal(device.should_poll, true);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
});

test('findBlueprintByDevice routes the external_id to the soundbar', () => {
  const device = soundbar.buildDevice(gladys, config);
  assert.equal(findBlueprintByDevice(gladys, device), soundbar);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'x' }), undefined);
});

test('a poll publishes the volume and mute states', async () => {
  bar.volume = 42;
  bar.muted = true;
  await soundbar.onPoll(gladys, config);
  const states = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id, s.state]),
  );
  assert.equal(states[featureOf('volume').external_id], 42);
  assert.equal(states[featureOf('mute').external_id], 1);
});

test('a volume change seen by a poll fires volume_changed, once', async () => {
  await soundbar.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first reading is no change');
  bar.volume = 55;
  await soundbar.onPoll(gladys, config);
  await soundbar.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, 'volume_changed');
  assert.equal(gladys.fake.sceneEvents[0].data.volume, 55);
});

test('going offline then online fires connection_changed', async () => {
  await soundbar.onPoll(gladys, config);
  bar.fail = true;
  await assert.rejects(soundbar.onPoll(gladys, config));
  bar.fail = false;
  await soundbar.onPoll(gladys, config);
  const events = gladys.fake.sceneEvents.filter((e) => e.key === 'connection_changed');
  assert.deepEqual(
    events.map((e) => e.data.online),
    [0, 1],
  );
});

test('setting the volume reaches the bar, is clamped and published', async () => {
  const feature = featureOf('volume');
  await soundbar.onSetValue(gladys, { feature, value: 250, config });
  assert.equal(bar.volume, 100);
  assert.equal(gladys.fake.states.at(-1).state, 100);
  // Our own command must not look like an external change at the next poll.
  await soundbar.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('mute presses the toggle key only when the state differs', async () => {
  const feature = featureOf('mute');
  await soundbar.onSetValue(gladys, { feature, value: 0, config });
  assert.equal(bar.requests.filter((r) => r.path === '/httpapi.asp').length, 0);
  await soundbar.onSetValue(gladys, { feature, value: 1, config });
  assert.equal(bar.requests.filter((r) => r.path === '/httpapi.asp').length, 1);
});

test('the power button sends the power key', async () => {
  await soundbar.onSetValue(gladys, { feature: featureOf('power'), value: 1, config });
  const req = bar.requests.at(-1);
  assert.match(decodeURIComponent(req.body), /"key_pressed":"power"/);
});

test('an unknown feature is refused', async () => {
  await assert.rejects(
    soundbar.onSetValue(gladys, { feature: { external_id: 'nope' }, value: 1, config }),
  );
});

test('the poller skips reads that are not due', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const poll = createPoller();
  const device = soundbar.buildDevice(gladys, config);
  assert.equal(await poll(gladys, device, { ...config, poll_frequency: 300 }), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, { ...config, poll_frequency: 300 }), false);
  t.mock.timers.tick(250_000);
  assert.equal(await poll(gladys, device, { ...config, poll_frequency: 300 }), true);
});

test('the client explains a missing address or certificate', async () => {
  await assert.rejects(createSoundbar({}, bar.request).getInfo(), /address/);
  await assert.rejects(
    createSoundbar({ host: '1.2.3.4' }, bar.request).sendKey('power'),
    /certificate/,
  );
});

test('the client sends the PEM with real line breaks, over HTTPS on 443', async () => {
  await createSoundbar({ host: '1.2.3.4', cert: 'A\\nB', key: 'C\\nD' }, bar.request).sendKey(
    'source-tv',
  );
  const req = bar.requests[0];
  assert.equal(req.protocol, 'https');
  assert.equal(req.port, 443);
  assert.equal(req.cert, 'A\nB');
  assert.equal(req.key, 'C\nD');
});
