import { beforeEach, describe, expect, it, vi } from 'vitest';

const plugin = vi.hoisted(() => ({
  native: true,
  setEnabled: vi.fn(() => Promise.resolve()),
  logEvent: vi.fn(() => Promise.resolve()),
}));
vi.mock('@capacitor/core', () => ({
  registerPlugin: () => plugin,
  Capacitor: { isNativePlatform: () => plugin.native, getPlatform: () => (plugin.native ? 'android' : 'web') },
}));

import { measureEnd, measureVideo, measureWhere } from '../src/platform/measure';

describe('usage statistics', () => {
  beforeEach(() => {
    plugin.native = true;
    vi.clearAllMocks();
  });

  it('collects only where no consent is needed', () => {
    measureWhere('NOT_REQUIRED');
    expect(plugin.setEnabled).toHaveBeenLastCalledWith({ enabled: true });
    for (const status of ['REQUIRED', 'OBTAINED']) {
      measureWhere(status);
      expect(plugin.setEnabled).toHaveBeenLastCalledWith({ enabled: false });
    }
  });

  it('keeps the last answer when the consent service is unknown', () => {
    measureWhere('UNKNOWN');
    expect(plugin.setEnabled).not.toHaveBeenCalled();
  });

  it('logs the end of a level and hands the video result back', () => {
    measureEnd('stage', 3, true);
    expect(plugin.logEvent).toHaveBeenLastCalledWith({ name: 'level_end', params: { mode: 'stage', level: 3, success: 1 } });
    expect(measureVideo('double', false)).toBe(false);
    expect(plugin.logEvent).toHaveBeenLastCalledWith({ name: 'rewarded_video', params: { placement: 'double', watched: 0 } });
  });

  it('does nothing in the browser', () => {
    plugin.native = false;
    measureWhere('NOT_REQUIRED');
    measureEnd('stage', 1, false);
    expect(plugin.setEnabled).not.toHaveBeenCalled();
    expect(plugin.logEvent).not.toHaveBeenCalled();
  });
});
