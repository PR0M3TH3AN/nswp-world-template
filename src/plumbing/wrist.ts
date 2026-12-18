import type { Object3D } from "three";
import type { XrConsole } from "nswp-sdk/three";

type Grab = NonNullable<ReturnType<NonNullable<XrConsole["grabSlider"]>>>;

// Anchor the drag at the initial hit. Rotating the pointer or the other wrist
// should never steer the slider. Only one hand edits a value at a time.
export function wristSlider(section: () => string | undefined, set: (id: string, value: number) => void) {
  let drag: { hand: number; tab: string; sample: (final: boolean) => boolean } | undefined;
  const cancel = () => { drag = undefined; };
  const update = (final = false) => {
    if (!drag) return;
    if (section() !== drag.tab || !drag.sample(final) || final) cancel();
  };
  return {
    begin(hand: number, pose: Object3D, grab: Grab) {
      const tab = section();
      if (!tab || !pose.visible) return false;
      if (drag) return true; // Also consume a second press over a slider during a drag.
      const start = pose.getWorldPosition(grab.direction.clone());
      const delta = start.clone();
      let last = -1, next = 0;
      drag = { hand, tab, sample(final) {
        if (!pose.visible) return false;
        const now = performance.now();
        if (!final && now < next) return true;
        const distance = pose.getWorldPosition(delta).sub(start).dot(grab.direction);
        const fraction = grab.at + distance / Math.max(.1, grab.width);
        const value = Math.round(grab.max * Math.max(0, Math.min(1, fraction)));
        if (value !== last) {
          next = now + 60;
          last = value;
          set(grab.id, value);
        }
        return true;
      } };
      update();
      return true;
    },
    end(hand: number) { if (drag?.hand === hand) update(true); },
    update, cancel,
  };
}
