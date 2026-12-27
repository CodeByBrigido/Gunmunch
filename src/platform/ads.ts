/**
 * Real rewarded video ads (Google AdMob) in the Android app, behind the same
 * AdService the web build simulates. Google's consent message (GDPR / US
 * states) is asked for first; ads are only requested once it allows them.
 */
import { AdMob, AdmobConsentStatus, RewardAdPluginEvents } from '@capacitor-community/admob';
import type { AdService } from '../ui/AdPlayer';
import { measureVideo, measureWhere } from './measure';

/** Gunmunch's rewarded ad unit (the AdMob app ID is in AndroidManifest.xml). */
export const REWARDED_UNIT = 'ca-app-pub-1380848367835628/3330683293';
/** Google's sample rewarded unit, for builds made with VITE_ADS_TEST=1. */
const TEST_UNIT = 'ca-app-pub-3940256099942544/5224354917';
const TESTING = import.meta.env.VITE_ADS_TEST === '1';
const LOAD_TIMEOUT = 8000;

export interface NativeAdHooks {
  /** A reward was earned (stats / quests). */
  watched(): void;
  /** The ad covers the game (true) or is gone (false). */
  showing(on: boolean): void;
  /** No ad could be loaded. */
  unavailable(): void;
}

export class NativeAds implements AdService {
  private ready = false;
  private loading: Promise<boolean> | null = null;
  private allowed = false;
  private busy = false;
  private privacyRequired = false;

  constructor(private readonly hooks: NativeAdHooks) {}

  /** Consent first, then the SDK, then the first ad. Safe to call once at launch. */
  async init(): Promise<void> {
    try {
      let info = await AdMob.requestConsentInfo();
      measureWhere(info.status);
      if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) info = await AdMob.showConsentForm();
      this.allowed = info.canRequestAds;
      this.privacyRequired = String(info.privacyOptionsRequirementStatus) === 'REQUIRED';
    } catch {
      // No consent info (offline): the SDK still decides; try anyway.
      this.allowed = true;
    }
    if (!this.allowed) return;
    await AdMob.initialize({ initializeForTesting: TESTING });
    void this.load();
  }

  /** Whether the game must offer the "Privacy settings" button (consent regions). */
  get hasPrivacyOptions(): boolean {
    return this.privacyRequired;
  }

  async openPrivacyOptions(): Promise<void> {
    try {
      await AdMob.showPrivacyOptionsForm();
      const info = await AdMob.requestConsentInfo();
      this.allowed = info.canRequestAds;
    } catch {
      // Form unavailable: nothing to change.
    }
  }

  private load(): Promise<boolean> {
    if (this.ready) return Promise.resolve(true);
    this.loading ??= AdMob.prepareRewardVideoAd({ adId: TESTING ? TEST_UNIT : REWARDED_UNIT, immersiveMode: true })
      .then(() => (this.ready = true))
      .catch(() => false)
      .finally(() => (this.loading = null));
    return this.loading;
  }

  async play(): Promise<boolean> {
    if (this.busy) return false;
    this.busy = true;
    try {
      if (!this.allowed) await this.init();
      const timeout = new Promise<boolean>((r) => window.setTimeout(() => r(false), LOAD_TIMEOUT));
      if (!this.allowed || !(await Promise.race([this.load(), timeout]))) {
        this.hooks.unavailable();
        return false;
      }
      this.ready = false;
      this.hooks.showing(true);
      const earned = await new Promise<boolean>((resolve) => {
        let got = false;
        const handles = [
          AdMob.addListener(RewardAdPluginEvents.Rewarded, () => (got = true)),
          AdMob.addListener(RewardAdPluginEvents.Dismissed, () => done()),
          AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => done()),
        ];
        const done = (): void => {
          for (const h of handles) void h.then((x) => x.remove());
          resolve(got);
        };
        AdMob.showRewardVideoAd().then(() => (got = true)).catch(() => done());
      });
      this.hooks.showing(false);
      if (earned) this.hooks.watched();
      measureVideo('video', earned);
      return earned;
    } finally {
      this.busy = false;
      void this.load(); // the next one is ready before it is needed
    }
  }
}
