import React, { useLayoutEffect, useRef } from 'react';

export interface AutoFitCardTextProps {
  text: string;
  maxPx: number;
  minPx?: number;
  allowWrapAtMin?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: 'div' | 'span' | 'p';
  'data-testid'?: string;
}

/**
 * Automatically shrinks card text font-size (via fast DOM binary search + ResizeObserver)
 * so long names, roles, subtitles, or metadata fit cleanly inside the card without
 * awkward truncation or touching padding edges. If the string still exceeds the card width
 * even at `minPx`, it wraps cleanly within the card bounds when `allowWrapAtMin` is enabled.
 */
export const AutoFitCardText: React.FC<AutoFitCardTextProps> = ({
  text,
  maxPx,
  minPx,
  allowWrapAtMin = true,
  className = '',
  style,
  as = 'div',
  'data-testid': testId,
}) => {
  const outerRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const effectiveMin = minPx ?? Math.max(8, Math.round(maxPx * 0.58 * 2) / 2);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const fit = () => {
      const box = outerRef.current;
      const span = innerRef.current;
      if (!box || !span) return;

      const cs = window.getComputedStyle(box);
      const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const available = box.clientWidth - padX;
      if (available <= 4) return;

      // Measure single-line exact text width using the inline-block span
      span.style.display = 'inline-block';
      span.style.whiteSpace = 'nowrap';
      span.style.overflowWrap = 'normal';
      span.style.wordBreak = 'normal';
      box.style.fontSize = `${maxPx}px`;
      box.style.lineHeight = style?.lineHeight != null ? String(style.lineHeight) : '';

      if (span.getBoundingClientRect().width <= available + 0.5) {
        box.dataset.autofitPx = String(maxPx);
        box.dataset.autofitWrapped = 'false';
        return;
      }

      let lo = effectiveMin;
      let hi = maxPx;
      let best = effectiveMin;
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        box.style.fontSize = `${mid}px`;
        if (span.getBoundingClientRect().width <= available + 0.5) {
          best = mid;
          lo = mid;
        } else {
          hi = mid;
        }
      }

      const snapped = Math.max(effectiveMin, Math.floor(best * 2) / 2);
      box.style.fontSize = `${snapped}px`;

      if (span.getBoundingClientRect().width > available + 0.5 && allowWrapAtMin) {
        span.style.display = 'block';
        span.style.whiteSpace = 'normal';
        span.style.overflowWrap = 'anywhere';
        box.style.lineHeight = '1.2';
        box.dataset.autofitWrapped = 'true';
      } else {
        box.dataset.autofitWrapped = 'false';
      }
      box.dataset.autofitPx = String(snapped);
    };

    fit();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        fit();
      });
      ro.observe(outer);
      if (outer.parentElement) ro.observe(outer.parentElement);
      return () => ro.disconnect();
    }
    return undefined;
  }, [text, maxPx, effectiveMin, allowWrapAtMin, style?.lineHeight]);

  const Tag = as;
  return (
    <Tag
      ref={outerRef as React.RefObject<any>}
      data-testid={testId}
      className={`min-w-0 max-w-full overflow-hidden ${className}`}
      style={{
        ...style,
        fontSize: `${maxPx}px`,
      }}
    >
      <span ref={innerRef} className="inline-block align-middle whitespace-nowrap">
        {text}
      </span>
    </Tag>
  );
};
