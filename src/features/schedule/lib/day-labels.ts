import { toMinutes } from '@/shared/lib/time/time-formatter';
import type { OutageInterval } from '@/entities/schedule';

const DAY_MINUTES = 24 * 60;
const LABEL_GAP = 8;

export type DayLabel = {
  key: string;
  text: string;
  left: number;
  width: number;
};

export function layoutDayLabels(
  outages: OutageInterval[],
  width: number,
): DayLabel[] {
  if (width <= 0) {
    return [];
  }

  const drafts: { key: string; text: string; anchor: number; width: number }[] =
    [];

  for (const item of outages) {
    const start = toMinutes(item.start);
    const end = toMinutes(item.end);

    if (end <= start) {
      continue;
    }

    const startX = (start / DAY_MINUTES) * width;
    const endX = (end / DAY_MINUTES) * width;
    const range = `${item.start}–${item.end}`;
    const rangeWidth = measure(range);

    if (endX - startX >= rangeWidth) {
      drafts.push({
        key: `${item.start}-start`,
        text: item.start,
        anchor: startX,
        width: measure(item.start),
      });
      drafts.push({
        key: `${item.end}-end-${item.start}`,
        text: item.end,
        anchor: endX,
        width: measure(item.end),
      });
      continue;
    }

    drafts.push({
      key: `${item.start}-${item.end}`,
      text: range,
      anchor: (startX + endX) / 2,
      width: rangeWidth,
    });
  }

  const lefts = drafts.map((draft) =>
    Math.min(Math.max(draft.anchor - draft.width / 2, 0), width - draft.width),
  );

  for (let index = 1; index < lefts.length; index += 1) {
    const min = lefts[index - 1] + drafts[index - 1].width + LABEL_GAP;
    if (lefts[index] < min) {
      lefts[index] = min;
    }
  }

  if (lefts.length > 0) {
    const last = lefts.length - 1;
    const overflow = lefts[last] + drafts[last].width - width;

    if (overflow > 0) {
      for (let index = last; index >= 0; index -= 1) {
        lefts[index] = Math.max(0, lefts[index] - overflow);
        if (index < last) {
          const max = lefts[index + 1] - drafts[index].width - LABEL_GAP;
          lefts[index] = Math.min(lefts[index], max);
        }
      }
    }
  }

  return drafts.map((draft, index) => ({
    key: draft.key,
    text: draft.text,
    left: lefts[index],
    width: draft.width,
  }));
}

function measure(value: string): number {
  return Math.ceil(value.length * 7.1);
}

export function dayShare(minutes: number): number {
  return Math.min(Math.max(minutes, 0), DAY_MINUTES) / DAY_MINUTES;
}

export function intervalShare(
  start: string,
  end: string,
): { left: string; width: string } | null {
  const from = toMinutes(start);
  const to = toMinutes(end);

  if (to <= from) {
    return null;
  }

  return {
    left: `${(from / DAY_MINUTES) * 100}%`,
    width: `${((to - from) / DAY_MINUTES) * 100}%`,
  };
}
