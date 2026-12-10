import type { NotificationSettings } from '@/entities/subscription';

import {
  DEFAULT_ALERTS,
  fromSettings,
  leadLabel,
  toSettings,
  type AlertPreferences,
} from './preferences';

describe('fromSettings', () => {
  it('uses the defaults when the server has no settings', () => {
    expect(fromSettings(null)).toEqual(DEFAULT_ALERTS);
  });

  it('keeps the first supported lead', () => {
    expect(
      fromSettings({
        queue: '2.1',
        notifyBefore: [15, 60],
        notifyOnChange: false,
        isActive: true,
      } as unknown as NotificationSettings),
    ).toEqual({
      outageEnabled: true,
      notifyBefore: 60,
      changeEnabled: false,
    });
  });

  it('turns the outage alert off when it is inactive or has no lead', () => {
    expect(
      fromSettings({
        queue: '2.1',
        notifyBefore: [60],
        notifyOnChange: true,
        isActive: false,
      }).outageEnabled,
    ).toBe(false);

    expect(
      fromSettings({
        queue: '2.1',
        notifyBefore: [],
        notifyOnChange: true,
        isActive: true,
      }),
    ).toMatchObject({ outageEnabled: false, notifyBefore: 30 });
  });
});

describe('toSettings', () => {
  it('stores one lead while the outage alert is on', () => {
    const preferences: AlertPreferences = {
      outageEnabled: true,
      notifyBefore: 120,
      changeEnabled: false,
    };

    expect(toSettings('3.2', preferences)).toEqual({
      queue: '3.2',
      notifyBefore: [120],
      notifyOnChange: false,
      isActive: true,
    });
  });

  it('keeps the subscription active when only schedule changes are requested', () => {
    expect(
      toSettings('1.1', {
        outageEnabled: false,
        notifyBefore: 30,
        changeEnabled: true,
      }),
    ).toMatchObject({
      notifyBefore: [],
      notifyOnChange: true,
      isActive: true,
    });
  });

  it('deactivates the subscription when both alerts are off', () => {
    expect(
      toSettings('1.1', {
        outageEnabled: false,
        notifyBefore: 30,
        changeEnabled: false,
      }).isActive,
    ).toBe(false);
  });
});

describe('leadLabel', () => {
  it('describes each supported lead', () => {
    expect(leadLabel(30)).toBe('За 30 хвилин до відключення');
    expect(leadLabel(60)).toBe('За 1 годину до відключення');
    expect(leadLabel(120)).toBe('За 2 години до відключення');
  });
});

describe('settings round-trip', () => {
  it('keeps the same alerts after saving and reading them back', () => {
    const preferences: AlertPreferences = {
      outageEnabled: true,
      notifyBefore: 60,
      changeEnabled: true,
    };

    expect(fromSettings(toSettings('4.2', preferences))).toEqual(preferences);
  });
});
