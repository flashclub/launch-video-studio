import { registerRoot } from 'remotion';
import { RemotionRoot } from './Root';

// Guard against macOS CVDisplayLink pausing requestAnimationFrame & HTMLImageElement.decode()
// in headless-shell when the physical display is asleep, locked, or headless on a server/CI runner.
if (typeof window !== 'undefined') {
  if (typeof window.requestAnimationFrame === 'function') {
    const nativeRaf = window.requestAnimationFrame.bind(window);
    const nativeCancel = window.cancelAnimationFrame.bind(window);
    const timers = new Map<number, number>();
    let nextId = 1_000_000;

    window.requestAnimationFrame = (callback: FrameRequestCallback): number => {
      let fired = false;
      const syntheticId = ++nextId;
      const nativeId = nativeRaf((ts) => {
        if (fired) return;
        fired = true;
        const t = timers.get(syntheticId);
        if (t !== undefined) {
          window.clearTimeout(t);
          timers.delete(syntheticId);
        }
        callback(ts);
      });
      const fallbackTimer = window.setTimeout(() => {
        if (fired) return;
        fired = true;
        timers.delete(syntheticId);
        nativeCancel(nativeId);
        callback(performance.now());
      }, 48);
      timers.set(syntheticId, fallbackTimer);
      return syntheticId;
    };

    window.cancelAnimationFrame = (id: number): void => {
      const t = timers.get(id);
      if (t !== undefined) {
        window.clearTimeout(t);
        timers.delete(id);
      }
      nativeCancel(id);
    };
  }

  if (typeof HTMLImageElement !== 'undefined' && typeof HTMLImageElement.prototype.decode === 'function') {
    const nativeDecode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = function decodeWithSleepGuard(): Promise<void> {
      const img = this;
      return new Promise<void>((resolve, reject) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const fail = (err: unknown) => {
          if (settled) return;
          settled = true;
          reject(err);
        };

        nativeDecode.call(img).then(finish).catch((err) => {
          if (img.complete && img.naturalWidth > 0) finish();
          else fail(err);
        });

        const checkLoaded = () => {
          if (img.complete && img.naturalWidth > 0) {
            window.setTimeout(finish, 32);
          }
        };
        if (img.complete && img.naturalWidth > 0) {
          window.setTimeout(finish, 32);
        } else {
          img.addEventListener('load', checkLoaded, { once: true });
          img.addEventListener('error', () => fail(new Error('Image load failed')), { once: true });
        }
      });
    };
  }
}

registerRoot(RemotionRoot);
