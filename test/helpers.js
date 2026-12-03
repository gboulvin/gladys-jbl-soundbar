// Fake network: records the requests and answers like a soundbar.
export function fakeBar({ volume = 30, muted = false, fail = false } = {}) {
  const state = { volume, muted, requests: [], fail };
  state.request = async (options) => {
    state.requests.push(options);
    if (state.fail) throw new Error('ECONNREFUSED');
    if (options.path === '/httpapi.asp') return { status: 200, body: 'OK' };
    if (options.headers.SOAPACTION.includes('GetInfoEx')) {
      return {
        status: 200,
        body: `<s:Envelope><s:Body><u:GetInfoExResponse><CurrentVolume>${state.volume}</CurrentVolume><CurrentMute>${state.muted ? 1 : 0}</CurrentMute></u:GetInfoExResponse></s:Body></s:Envelope>`,
      };
    }
    if (options.headers.SOAPACTION.includes('SetVolume')) {
      state.volume = Number(options.body.match(/<DesiredVolume>(\d+)</)[1]);
      return { status: 200, body: '<ok/>' };
    }
    return { status: 500, body: '' };
  };
  return state;
}

export const READY_CONFIG = {
  host: '192.168.1.50',
  client_cert: '-----BEGIN CERTIFICATE-----\\nabc\\n-----END CERTIFICATE-----',
  client_key: '-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----',
};
