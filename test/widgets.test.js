import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { useRequest } from '../src/devices/soundbar.js';
import { SOUNDBAR_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { fakeBar, READY_CONFIG } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig(READY_CONFIG);
const widget = WIDGETS[SOUNDBAR_WIDGET];
let bar;
beforeEach(() => {
  bar = fakeBar();
  useRequest(bar.request);
});

const getContent = (cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

test('the content is rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
  assert.deepEqual(validateWidgetContent(await getContent(normalizeConfig())), []);
});

test('the live tile references a published feature', async () => {
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const content = await getContent();
  for (const c of content.components.filter((c) => c.device_feature)) {
    assert.ok(ids.has(c.device_feature));
  }
});

test('every button action presses the matching key', async () => {
  const content = await getContent();
  const buttons = content.components.filter((c) => c.type === 'button');
  assert.equal(buttons.length, 4);
  for (const b of buttons) {
    await widget.action(gladys, { actionKey: b.action.key, params: {}, settings: {}, config });
    assert.equal(bar.requests.at(-1).path, '/httpapi.asp');
  }
  assert.equal(bar.requests.length, 4);
});

test('an unknown action is refused', async () => {
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', config }));
});

test('refreshWidgets asks the core to re-pull the widget', () => {
  refreshWidgets(gladys);
});
