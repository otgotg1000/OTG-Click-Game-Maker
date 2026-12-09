import type {
  ImageFitOption,
  ImageOrientation,
  ImagePositionOption,
  ImageRoundedOption,
} from '../engine/logic';

interface ImageDisplayControlsProps {
  orientation: ImageOrientation;
  rounded: ImageRoundedOption;
  imageFit?: ImageFitOption;
  imagePosition?: ImagePositionOption;
  imageWidth?: number;
  imageHeight?: number;
  defaultSizeHint?: string;
  onChangeOrientation: (value: ImageOrientation) => void;
  onChangeRounded: (value: ImageRoundedOption) => void;
  onChangeFit: (value: ImageFitOption) => void;
  onChangePosition: (value: ImagePositionOption) => void;
  onChangeSize: (patch: { imageWidth?: number; imageHeight?: number }) => void;
}

const ORIENTATION_OPTIONS: Array<{ value: ImageOrientation; label: string; box: string }> = [
  { value: 'portrait', label: 'Portrait', box: 'w-2.5 h-3.5' },
  { value: 'landscape', label: 'Landscape', box: 'w-4 h-2.5' },
  { value: 'square', label: 'Square', box: 'w-3 h-3' },
];

const ROUNDED_OPTIONS: Array<{ value: ImageRoundedOption; label: string; radiusClass: string }> = [
  { value: 'none', label: 'Sharp', radiusClass: 'rounded-none' },
  { value: 'md', label: 'Soft', radiusClass: 'rounded-[3px]' },
  { value: 'xl', label: 'Rounded', radiusClass: 'rounded-md' },
  { value: 'full', label: 'Circle', radiusClass: 'rounded-full' },
];

const FIT_OPTIONS: Array<{ value: ImageFitOption; label: string; title: string }> = [
  { value: 'cover', label: 'Fill (Cover)', title: 'Fill the frame completely (crops overflow)' },
  { value: 'contain', label: 'Fit All (Contain)', title: 'Show the entire image/logo without cropping' },
];

const POSITION_OPTIONS: Array<{ value: ImagePositionOption; label: string }> = [
  { value: 'top', label: 'Top / Face' },
  { value: 'center', label: 'Center' },
  { value: 'bottom', label: 'Bottom' },
];

export function ImageDisplayControls({
  orientation,
  rounded,
  imageFit = 'cover',
  imagePosition = 'center',
  imageWidth,
  imageHeight,
  defaultSizeHint = 'preset size',
  onChangeOrientation,
  onChangeRounded,
  onChangeFit,
  onChangePosition,
  onChangeSize,
}: ImageDisplayControlsProps) {
  const hasCustomSize =
    (typeof imageWidth === 'number' && imageWidth > 0) ||
    (typeof imageHeight === 'number' && imageHeight > 0);

  return (
    <div
      data-testid="image-display-controls"
      className="space-y-5 py-4 border-y border-slate-200/80 dark:border-slate-800"
    >
      <div>
        <div className="font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Image Display
        </div>
        <div
          className="grid grid-cols-3 gap-2"
          role="group"
          aria-label="Image display orientation"
        >
          {ORIENTATION_OPTIONS.map((opt) => {
            const active = orientation === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                data-testid={`image-orientation-${opt.value}`}
                onClick={() => onChangeOrientation(opt.value)}
                className={`inline-flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-200 font-semibold'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block rounded-[2px] border-[1.5px] ${opt.box} ${
                    active
                      ? 'border-blue-600 dark:border-blue-400 bg-blue-500/20'
                      : 'border-current opacity-65'
                  }`}
                />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <div className="font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Rounded Image Corners
        </div>
        <div
          className="grid grid-cols-2 gap-2"
          role="group"
          aria-label="Image rounded corners"
        >
          {ROUNDED_OPTIONS.map((opt) => {
            const active = rounded === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                data-testid={`image-rounded-${opt.value}`}
                onClick={() => onChangeRounded(opt.value)}
                className={`inline-flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-200 font-semibold'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-2.5 w-2.5 border-[1.5px] shrink-0 ${opt.radiusClass} ${
                    active
                      ? 'border-blue-600 dark:border-blue-400 bg-blue-500/20'
                      : 'border-current opacity-65'
                  }`}
                />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <div className="font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
          Image Fit &amp; Crop Focus
        </div>
        <div className="space-y-3">
          <div>
            <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Fit Mode
            </div>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Image fit mode">
              {FIT_OPTIONS.map((opt) => {
                const active = imageFit === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.title}
                    aria-pressed={active}
                    data-testid={`image-fit-${opt.value}`}
                    onClick={() => onChangeFit(opt.value)}
                    className={`px-2 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-200 font-semibold'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Crop Focus
            </div>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Image crop focus">
              {POSITION_OPTIONS.map((opt) => {
                const active = imagePosition === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    data-testid={`image-pos-${opt.value}`}
                    onClick={() => onChangePosition(opt.value)}
                    className={`px-1.5 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-200 font-semibold'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center justify-between mb-2">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Custom Image Size (px)
          </span>
          {hasCustomSize && (
            <button
              type="button"
              data-testid="image-size-reset"
              onClick={() => onChangeSize({ imageWidth: undefined, imageHeight: undefined })}
              className="text-[10px] font-medium text-slate-400 hover:text-blue-500 cursor-pointer"
            >
              Reset Auto
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="insp-image-width"
              className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1"
            >
              Width (px)
            </label>
            <input
              id="insp-image-width"
              data-testid="insp-image-width"
              type="number"
              min={16}
              max={1200}
              placeholder="Auto"
              value={imageWidth ?? ''}
              onChange={(e) => {
                const raw = e.target.value.trim();
                onChangeSize({
                  imageWidth: raw === '' ? undefined : Math.max(16, Math.min(1200, Number(raw) || 16)),
                });
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="insp-image-height"
              className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1"
            >
              Height (px)
            </label>
            <input
              id="insp-image-height"
              data-testid="insp-image-height"
              type="number"
              min={16}
              max={800}
              placeholder="Auto"
              value={imageHeight ?? ''}
              onChange={(e) => {
                const raw = e.target.value.trim();
                onChangeSize({
                  imageHeight: raw === '' ? undefined : Math.max(16, Math.min(800, Number(raw) || 16)),
                });
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs tabular-nums"
            />
          </div>
        </div>
        <p className="mt-1.5 text-[10px] text-slate-500 dark:text-slate-400">
          Leave blank for {defaultSizeHint}, or enter custom px width/height.
        </p>
      </div>
    </div>
  );
}
