import JSZip from 'jszip';
import { resolveAppAssetUrl } from './assets';
import { STOCK_BUTTON_ICON_MAP } from './buttonIcons';
import { resolveGameStageConfig, resolveStageViewportCssConfig } from './logic';
import type { DataRecord, GameProject, SceneWidget } from './types';

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'stagecraft-game'
  );
}

async function fetchAsDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith('data:') || url.startsWith('blob:') || url.includes('{{')) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : url);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

function isLocalAssetPath(url: string): boolean {
  return (
    url.startsWith('/assets/') ||
    url.startsWith('./assets/') ||
    url.startsWith('assets/') ||
    url.startsWith('/src/assets/')
  );
}

async function inlineProjectAssets(project: GameProject): Promise<GameProject> {
  const clone = JSON.parse(JSON.stringify(project)) as GameProject;
  const cache = new Map<string, string>();

  const resolveUrl = async (url?: string): Promise<string | undefined> => {
    if (!url || typeof url !== 'string') return url;
    if (!isLocalAssetPath(url)) return url;
    const stripped = url.startsWith('/src/assets/images/')
      ? url.replace('/src/assets/images/', 'assets/images/')
      : url;
    const normalized = resolveAppAssetUrl(stripped);
    if (cache.has(normalized)) return cache.get(normalized);
    const inlined = await fetchAsDataUrl(normalized);
    cache.set(normalized, inlined);
    return inlined;
  };

  const walkWidget = async (w: SceneWidget) => {
    if (w.props.imageUrl) w.props.imageUrl = await resolveUrl(w.props.imageUrl);
    if (w.props.buttonIconUrl) w.props.buttonIconUrl = await resolveUrl(w.props.buttonIconUrl);
    if (w.props.stageBgUrl) w.props.stageBgUrl = await resolveUrl(w.props.stageBgUrl);
    if (w.props.stageSlots) {
      for (const slot of w.props.stageSlots) {
        for (const [k, v] of Object.entries(slot.expressions ?? {})) {
          const resolved = await resolveUrl(v);
          if (resolved) slot.expressions[k] = resolved;
        }
      }
    }
    if (w.props.galleryItems) {
      for (const item of w.props.galleryItems) {
        if (item.imageUrl) item.imageUrl = (await resolveUrl(item.imageUrl)) || item.imageUrl;
      }
    }
    if (w.props.options) {
      for (const opt of w.props.options) {
        if (opt.imageUrl) opt.imageUrl = (await resolveUrl(opt.imageUrl)) || opt.imageUrl;
      }
    }
    if (w.children) {
      for (const child of w.children) await walkWidget(child);
    }
  };

  for (const scene of clone.scenes) {
    scene.backgroundImage = await resolveUrl(scene.backgroundImage);
    for (const w of scene.widgets) await walkWidget(w);
  }

  for (const prefab of clone.prefabs ?? []) {
    await walkWidget(prefab.rootWidget);
  }

  for (const script of clone.dialogueScripts ?? []) {
    for (const node of script.nodes) {
      if (node.portraitUrl) node.portraitUrl = await resolveUrl(node.portraitUrl);
    }
  }

  if (clone.exportPolish?.faviconUrl) {
    clone.exportPolish.faviconUrl = await resolveUrl(clone.exportPolish.faviconUrl);
  }

  for (const imgAsset of clone.imageAssets ?? []) {
    imgAsset.dataUrl = (await resolveUrl(imgAsset.dataUrl)) || imgAsset.dataUrl;
  }

  for (const arr of Object.values(clone.data.arrays)) {
    for (const row of arr) {
      for (const [k, v] of Object.entries(row)) {
        if (typeof v === 'string' && isLocalAssetPath(v)) {
          (row as DataRecord)[k] = await resolveUrl(v);
        }
      }
    }
  }

  for (const dict of Object.values(clone.data.dictionaries)) {
    for (const [k, v] of Object.entries(dict)) {
      if (typeof v === 'string' && isLocalAssetPath(v)) {
        dict[k] = (await resolveUrl(v)) ?? v;
      } else if (v && typeof v === 'object') {
        for (const [nk, nv] of Object.entries(v as Record<string, unknown>)) {
          if (typeof nv === 'string' && isLocalAssetPath(nv)) {
            (v as Record<string, unknown>)[nk] = (await resolveUrl(nv)) ?? nv;
          }
        }
      }
    }
  }

  for (const [k, v] of Object.entries(clone.data.variables)) {
    if (typeof v === 'string' && isLocalAssetPath(v)) {
      clone.data.variables[k] = (await resolveUrl(v)) ?? v;
    }
  }

  return clone;
}

function escapeJsonForHtmlScript(json: string): string {
  return json.replace(/<\/script/gi, '<\\/script');
}

export function generateStandaloneHtml(project: GameProject): string {
  const safeJson = escapeJsonForHtmlScript(JSON.stringify(project));
  const titleEscaped = project.title.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const polish = project.exportPolish ?? {
    splashEnabled: false,
    aspectRatioMode: 'responsive' as const,
  };
  let resolvedFavicon = polish.faviconUrl?.trim() || '';
  if (resolvedFavicon.startsWith('asset:')) {
    const aid = resolvedFavicon.slice(6).trim();
    resolvedFavicon = (project.imageAssets ?? []).find((a) => a.id === aid)?.dataUrl ?? '';
  }
  const faviconTag = resolvedFavicon
    ? `\n<link rel="icon" href="${resolvedFavicon.replace(/"/g, '&quot;')}" />`
    : '';
  const stageCfg = resolveGameStageConfig(project);
  const stageTargetW = stageCfg.width;
  const stageTargetH = stageCfg.height;
  const stageAspectRatio = stageCfg.aspectRatio;
  const stageScaleMode = stageCfg.scaleMode;
  const mobileLandscapeMode = polish.mobileLandscapeMode ?? 'responsive';
  const screenOrientationTag =
    !stageCfg.isPortrait && (mobileLandscapeMode === 'auto_rotate' || mobileLandscapeMode === 'rotate_prompt')
      ? `\n<meta name="screen-orientation" content="landscape" />`
      : '';
  const stageViewportCss = resolveStageViewportCssConfig(stageCfg);
  const htmlStageCss = stageViewportCss.htmlCss;
  const bodyStageCss = stageViewportCss.bodyCss;
  const frameStageCss = stageViewportCss.frameCss;
  const splashTitle = (polish.splashTitle || project.title).replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const splashSubtitle = (polish.splashSubtitle || project.description || 'Click below to launch with audio enabled.').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const splashButton = (polish.splashButtonLabel || 'Start Game').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const customFontCss = (project.customFonts ?? [])
    .filter((f) => f.fontFamily && f.dataUrl)
    .map(
      (f) =>
        `@font-face { font-family: '${f.fontFamily.replace(/'/g, "\\'")}'; src: url('${f.dataUrl}') format('${f.format}'); font-display: swap; }`,
    )
    .join('\n  ');

  const lockPinchZoom = polish.lockPinchZoom !== false;
  const viewportContent = lockPinchZoom
    ? 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
    : 'width=device-width, initial-scale=1.0';
  const touchLockCss = lockPinchZoom
    ? 'html, body, button, .btn, .hotspot-btn, .choice-btn, .item-card { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }\n  #stage-frame { touch-action: pan-x pan-y; }'
    : '';
  const hapticEnabled = Boolean(polish.hapticFeedback);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="${viewportContent}" />${screenOrientationTag}
<title>${titleEscaped}</title>${faviconTag}
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Lora:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  ${customFontCss}
  *, *::before, *::after { box-sizing: border-box; }
  ${touchLockCss}
  html { margin: 0; padding: 0; ${htmlStageCss} }
  body { margin: 0; padding: 0; min-height: 100vh; background: #0f172a; color: #0f172a; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; ${bodyStageCss} }
  #stage-frame { position: relative; isolation: isolate; ${frameStageCss} background: #f8fafc; overflow-x: hidden; overflow-y: auto; padding: 0; display: flex; flex-direction: column; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: rgba(148,163,184,0.45) transparent; }
  #stage-frame::-webkit-scrollbar { width: 5px; height: 5px; }
  #stage-frame::-webkit-scrollbar-track { background: transparent; }
  #stage-frame::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.45); border-radius: 999px; }
  .sc-mobile-rotated-landscape #stage-frame,
  .sc-custom-touch-scroll { touch-action: none !important; scrollbar-width: none !important; }
  .sc-mobile-rotated-landscape #stage-frame::-webkit-scrollbar,
  .sc-custom-touch-scroll::-webkit-scrollbar { display: none; width: 0; height: 0; }
  #sc-stage-scrollbar { position: fixed; display: none; z-index: 95; touch-action: none; user-select: none; border-radius: 999px; background: transparent; cursor: pointer; }
  #sc-stage-scrollbar-thumb { position: absolute; border-radius: 999px; background: rgba(148,163,184,0.46); box-shadow: 0 1px 2px rgba(0,0,0,0.22); opacity: 0.78; transition: background-color 120ms ease, opacity 120ms ease; }
  #sc-stage-scrollbar.dragging #sc-stage-scrollbar-thumb,
  #sc-stage-scrollbar:hover #sc-stage-scrollbar-thumb { background: rgba(248,250,252,0.88); opacity: 1; }
  #sc-splash-screen { position: fixed; inset: 0; z-index: 200; background: #0f172a; color: #f8fafc; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px; text-align: center; }
  #sc-splash-screen .splash-card { max-width: 440px; width: 100%; background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 28px 24px; display: flex; flex-direction: column; align-items: center; gap: 12px; box-shadow: 0 24px 60px rgba(0,0,0,0.45); }
  .stage-container { position: relative; width: 100%; border-radius: 12px; overflow: hidden; border: 1px solid #cbd5e1; background: #0f172a; color: #fff; }
  .stage-grid { position: relative; z-index: 2; height: 100%; display: grid; grid-template-columns: repeat(3, 1fr); align-items: end; gap: 10px; padding: 14px 16px 12px; }
  .stage-slot { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; transition: transform 180ms ease, opacity 180ms ease; }
  .stage-slot.speaking { transform: scale(1.04); opacity: 1; }
  .stage-slot.dimmed { transform: scale(0.95); opacity: 0.58; }
  .ach-card { border: 1px solid var(--sc-border, #e2e8f0); border-radius: 12px; padding: 12px; display: flex; align-items: flex-start; gap: 10px; background: var(--sc-surface, #f8fafc); color: var(--sc-text, #0f172a); }
  .ach-card.unlocked { border-color: #10b981; background: color-mix(in srgb, #10b981 14%, var(--sc-surface, #ecfdf5)); color: var(--sc-text, #0f172a); }
  h1 { margin: 0; font-size: calc(24px * var(--sc-font-scale, 1)); }
  h2 { margin: 0; font-size: calc(18px * var(--sc-font-scale, 1)); }
  h3 { margin: 0; font-size: calc(16px * var(--sc-font-scale, 1)); }
  p { margin: 0; font-size: calc(14px * var(--sc-font-scale, 1)); }
  .btn { cursor: pointer; border-radius: var(--sc-radius, 8px); padding: calc(10px * var(--sc-font-scale, 1)) calc(18px * var(--sc-font-scale, 1)); font-size: calc(14px * var(--sc-font-scale, 1)); font-weight: 600; border: 1px solid transparent; font-family: inherit; max-width: 100%; min-width: 0; }
  .btn-primary { background: var(--sc-accent, #2563eb); color: var(--sc-accent-ink, #fff); }
  .btn-secondary { background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); border-color: var(--sc-border, #cbd5e1); }
  .btn-danger { background: #dc2626; color: #fff; }
  .btn-ghost { background: transparent; color: var(--sc-text, #334155); border-color: var(--sc-border, transparent); }
  .panel { border-radius: var(--sc-radius, 12px); border: 1px solid var(--sc-border, #e2e8f0); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); display: flex; flex-direction: column; min-width: 0; max-width: 100%; }
  .panel-subtle { border-radius: var(--sc-radius, 12px); border: 1px solid var(--sc-border, #e2e8f0); background: var(--sc-surface, #f8fafc); color: var(--sc-text, #0f172a); display: flex; flex-direction: column; min-width: 0; max-width: 100%; }
  [data-text-wrap="wrap"] .sc-wrap-text { white-space: normal !important; overflow-wrap: break-word !important; word-break: normal !important; overflow: visible !important; text-overflow: clip !important; }
  [data-text-wrap="break_all"] .sc-wrap-text { white-space: normal !important; overflow-wrap: anywhere !important; word-break: break-word !important; overflow: visible !important; text-overflow: clip !important; }
  [data-text-wrap="nowrap"] .sc-wrap-text { white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
  .banner { position: relative; border-radius: var(--sc-radius, 12px); overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; color: #fff; background: #1e293b; min-width: 0; max-width: 100%; }
  .banner > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .banner-scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgba(15,23,42,0.88), rgba(15,23,42,0.35), transparent); }
  .banner-inner { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 8px; min-width: 0; max-width: 100%; }
  .field { display: flex; flex-direction: column; gap: 5px; width: 100%; min-width: 0; max-width: 100%; }
  .field.sc-field-in-hbox { width: auto; max-width: 100%; min-width: 0; flex: 0 1 auto; }
  .field label { font-size: calc(13px * var(--sc-font-scale, 1)); font-weight: 600; color: var(--sc-text, #334155); opacity: 0.85; }
  .field input, .field select, .field textarea { padding: calc(9px * var(--sc-font-scale, 1)) calc(12px * var(--sc-font-scale, 1)); border: 1px solid var(--sc-border, #cbd5e1); border-radius: 8px; font-family: inherit; font-size: calc(14px * var(--sc-font-scale, 1)); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); width: 100%; }
  .sc-select-trigger { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(9px * var(--sc-font-scale, 1)) calc(12px * var(--sc-font-scale, 1)); border: 1px solid var(--sc-border, #cbd5e1); border-radius: var(--sc-radius, 8px); font-family: inherit; font-size: calc(14px * var(--sc-font-scale, 1)); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); cursor: pointer; text-align: left; transition: border-color 140ms ease, box-shadow 140ms ease; max-width: 100%; min-width: 0; }
  .field.sc-field-in-hbox .sc-select-trigger { width: auto; min-width: 145px; max-width: 100%; }
  .sc-select-trigger:hover, .sc-select-trigger[aria-expanded="true"] { border-color: var(--sc-accent, #2563eb); box-shadow: 0 0 0 2px color-mix(in srgb, var(--sc-accent, #2563eb) 22%, transparent); }
  .sc-select-trigger-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; min-width: 0; }
  .sc-select-backdrop { position: fixed; inset: 0; width: 100%; height: 100%; background: rgba(2,6,23,0.62); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 18px; z-index: 10020; pointer-events: auto; }
  .sc-select-popup { width: 100%; max-width: 420px; max-height: 78%; display: flex; flex-direction: column; background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); border: 1px solid var(--sc-border, #cbd5e1); border-radius: var(--sc-radius, 12px); box-shadow: 0 24px 60px rgba(0,0,0,0.45); backdrop-filter: blur(var(--sc-glass-blur, 16px)) saturate(160%); -webkit-backdrop-filter: blur(var(--sc-glass-blur, 16px)) saturate(160%); overflow: hidden; }
  .sc-select-popup-head { padding: 11px 14px; border-bottom: 1px solid var(--sc-border, #e2e8f0); display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: calc(13px * var(--sc-font-scale, 1)); font-weight: 700; }
  .sc-select-popup-list { padding: 8px; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; }
  .sc-select-group-label { font-size: calc(11px * var(--sc-font-scale, 1)); font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.6; padding: 6px 12px 2px; }
  .sc-select-option { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(10px * var(--sc-font-scale, 1)) 12px; border: 1px solid transparent; border-radius: calc(var(--sc-radius, 10px) - 2px); background: transparent; color: var(--sc-text, #0f172a); font-family: inherit; font-size: calc(14px * var(--sc-font-scale, 1)); font-weight: 500; cursor: pointer; text-align: left; transition: background-color 120ms ease, border-color 120ms ease; }
  .sc-select-option:hover { background: color-mix(in srgb, var(--sc-accent, #2563eb) 14%, transparent); }
  .sc-select-option.selected { background: var(--sc-accent, #2563eb); color: var(--sc-accent-ink, #fff); font-weight: 700; }
  .sc-sr-only { position: absolute !important; width: 1px !important; height: 1px !important; padding: 0 !important; margin: -1px !important; overflow: hidden !important; clip: rect(0,0,0,0) !important; white-space: nowrap !important; border: 0 !important; }
  .sc-radio-seg-track { width: 100%; display: grid; gap: 4px; padding: 4px; border-radius: 12px; border: 1px solid var(--sc-border, #cbd5e1); background: var(--sc-surface, #1e293b); }
  .field label.sc-radio-seg-item { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 8px 14px; border-radius: 8px; font-size: calc(13px * var(--sc-font-scale, 1)); font-weight: 600; text-align: center; cursor: pointer; opacity: 0.78; transition: background-color 140ms ease, color 140ms ease, opacity 140ms ease, box-shadow 140ms ease; user-select: none; margin: 0; }
  .field label.sc-radio-seg-item:hover { opacity: 1; background: rgba(148,163,184,0.12); }
  .field label.sc-radio-seg-item.active { opacity: 1; box-shadow: 0 1px 3px rgba(0,0,0,0.2); }
  input[type="range"], input[type="checkbox"], input[type="radio"] { accent-color: var(--sc-accent, #2563eb); }
  .sc-table-wrap { width: 100%; max-width: 100%; min-width: 0; overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid var(--sc-border, #e2e8f0); border-radius: var(--sc-radius, 10px); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); }
  .sc-table-wrap table { width: 100%; border-collapse: collapse; font-size: calc(14px * var(--sc-font-scale, 1)); background: transparent; color: inherit; border: none; border-radius: 0; overflow: visible; font-variant-numeric: tabular-nums; }
  table { width: 100%; border-collapse: collapse; font-size: calc(14px * var(--sc-font-scale, 1)); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); border: 1px solid var(--sc-border, #e2e8f0); border-radius: 10px; overflow: hidden; font-variant-numeric: tabular-nums; }
  th, td { padding: calc(10px * var(--sc-font-scale, 1)) calc(12px * var(--sc-font-scale, 1)); border-bottom: 1px solid var(--sc-border, #e2e8f0); }
  .sc-table-wrap tr:last-child td { border-bottom: none; }
  th { color: var(--sc-text, #64748b); opacity: 0.72; font-size: calc(12px * var(--sc-font-scale, 1)); text-align: left; }
  .sc-table-rank, .sc-table-num { white-space: nowrap; }
  [data-viewport-mode="mobile_portrait"] .sc-scene-content { padding: 14px 12px !important; gap: 12px !important; }
  [data-viewport-mode="mobile_portrait"] .sc-table-wrap table { font-size: clamp(11px, calc(12px * var(--sc-font-scale, 1)), 14px); }
  [data-viewport-mode="mobile_portrait"] .sc-table-wrap th { font-size: clamp(10px, calc(10.5px * var(--sc-font-scale, 1)), 12px); padding: 7px 10px; }
  [data-viewport-mode="mobile_portrait"] .sc-table-wrap td { padding: 7px 10px; }
  [data-viewport-mode="mobile_portrait"] .sc-table-wrap:not([data-text-wrap="nowrap"]) th.sc-table-text,
  [data-viewport-mode="mobile_portrait"] .sc-table-wrap:not([data-text-wrap="nowrap"]) td.sc-table-text { min-width: 108px; white-space: normal; word-break: normal; overflow-wrap: break-word; }
  [data-viewport-mode="mobile_portrait"] .sc-table-thumb { max-width: 34px; max-height: 44px; }
  @media (max-width: 640px) {
    .sc-table-wrap table { font-size: clamp(11px, calc(12px * var(--sc-font-scale, 1)), 14px); }
    .sc-table-wrap th { font-size: clamp(10px, calc(10.5px * var(--sc-font-scale, 1)), 12px); padding: 7px 10px; }
    .sc-table-wrap td { padding: 7px 10px; }
    .sc-table-wrap:not([data-text-wrap="nowrap"]) th.sc-table-text,
    .sc-table-wrap:not([data-text-wrap="nowrap"]) td.sc-table-text { min-width: 108px; white-space: normal; word-break: normal; overflow-wrap: break-word; }
    .sc-table-thumb { max-width: 34px; max-height: 44px; }
  }
  .notice { background: var(--sc-accent-soft, #eff6ff); border: 1px solid var(--sc-accent, #bfdbfe); color: var(--sc-text, #1e40af); padding: 10px 14px; border-radius: 8px; font-size: calc(13px * var(--sc-font-scale, 1)); }
  .list-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border: none; border-radius: var(--sc-radius, 10px); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); cursor: pointer; text-align: left; width: 100%; font-family: inherit; font-size: calc(14px * var(--sc-font-scale, 1)); }
  .list-item.active { background: var(--sc-accent-soft, #eff6ff); }
  .tabs-bar { display: flex; flex-wrap: wrap; gap: 4px; border-bottom: 1px solid var(--sc-border, #e2e8f0); background: var(--sc-bg, #f8fafc); padding: 8px 12px 0; }
  .tab-btn { cursor: pointer; border: none; border-bottom: 2px solid transparent; background: transparent; padding: calc(8px * var(--sc-font-scale, 1)) calc(14px * var(--sc-font-scale, 1)); font-size: calc(13px * var(--sc-font-scale, 1)); font-weight: 600; color: var(--sc-text, #64748b); opacity: 0.72; font-family: inherit; }
  .tab-btn.active { border-bottom-color: var(--sc-accent, #2563eb); color: var(--sc-accent, #1d4ed8); opacity: 1; background: var(--sc-surface, #fff); border-radius: 6px 6px 0 0; }
  .modal-backdrop { position: fixed; inset: 0; width: 100vw; height: 100vh; background: rgba(2,6,23,0.72); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 9999; }
  .modal-card { width: 100%; max-width: 520px; max-height: 88vh; display: flex; flex-direction: column; background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); border-radius: 14px; border: 1px solid var(--sc-border, #e2e8f0); box-shadow: 0 24px 60px rgba(0,0,0,0.45); overflow: hidden; }
  .modal-head { padding: 12px 16px; border-bottom: 1px solid var(--sc-border, #e2e8f0); display: flex; align-items: center; justify-content: space-between; font-weight: 700; font-size: calc(14px * var(--sc-font-scale, 1)); }
  .sc-sidebar-stage-anchor { position: sticky; top: 0; left: 0; width: 100%; height: 0; overflow: visible; z-index: 80; flex-shrink: 0; pointer-events: none; }
  .sidebar-backdrop { position: absolute; top: 0; left: 0; width: 100%; height: var(--sc-stage-h, 100vh); overflow: hidden; background: rgba(2,6,23,0.62); display: flex; align-items: stretch; pointer-events: auto; }
  .sidebar-backdrop.no-dim { background: transparent; pointer-events: none; }
  .sidebar-panel { pointer-events: auto; height: 100%; max-width: 92%; display: flex; flex-direction: column; background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); box-shadow: 0 24px 60px rgba(0,0,0,0.45); overflow: hidden; }
  .sidebar-panel.side-left { border-right: 1px solid var(--sc-border, #e2e8f0); }
  .sidebar-panel.side-right { border-left: 1px solid var(--sc-border, #e2e8f0); }
  .sidebar-head { padding: 12px 16px; border-bottom: 1px solid var(--sc-border, #e2e8f0); display: flex; align-items: center; justify-content: space-between; gap: 10px; font-weight: 700; font-size: calc(14px * var(--sc-font-scale, 1)); flex-shrink: 0; }
  .sidebar-body { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; }
  .collapsible-box { width: 100%; min-width: 0; max-width: 100%; border: 1px solid var(--sc-border, #e2e8f0); border-radius: var(--sc-radius, 12px); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); overflow: hidden; }
  .collapsible-head { width: 100%; display: flex; align-items: center; gap: 10px; padding: 12px 16px; border: none; background: rgba(148,163,184,0.08); color: inherit; font-family: inherit; text-align: left; cursor: pointer; }
  .collapsible-head:hover { filter: brightness(0.96); }
  .collapsible-chevron { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; flex-shrink: 0; opacity: 0.8; font-size: 12px; transition: transform 160ms ease; }
  .collapsible-chevron.open { transform: rotate(90deg); }
  .collapsible-body { display: flex; flex-direction: column; min-width: 0; max-width: 100%; }
  .dialogue-box { border: 1px solid var(--sc-border, #e2e8f0); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); border-radius: var(--sc-radius, 12px); padding: 16px; cursor: pointer; }
  .dialogue-speaker { font-size: calc(12px * var(--sc-font-scale, 1)); font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--sc-accent, #1d4ed8); margin-bottom: 6px; }
  .stat-counter { border: 1px solid var(--sc-border, #e2e8f0); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); border-radius: var(--sc-radius, 12px); padding: 14px 16px; min-width: 0; max-width: 100%; }
  .stat-label { font-size: calc(12px * var(--sc-font-scale, 1)); font-weight: 600; text-transform: uppercase; opacity: 0.7; }
  .stat-val { font-size: calc(24px * var(--sc-font-scale, 1)); font-weight: 700; font-variant-numeric: tabular-nums; margin-top: 4px; color: var(--sc-text, #0f172a); }
  .image-map { position: relative; width: 100%; border-radius: 12px; overflow: hidden; border: 1px solid var(--sc-border, #e2e8f0); background: #0f172a; }
  .image-map > img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .hotspot-btn { position: absolute; border: 2px solid rgba(255,255,255,0.85); background: color-mix(in srgb, var(--sc-accent, #2563eb) 32%, transparent); color: #fff; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 2px; font-family: inherit; }
  .hotspot-btn:hover { background: color-mix(in srgb, var(--sc-accent, #2563eb) 55%, transparent); }
  .hotspot-tag { background: rgba(15,23,42,0.8); padding: 2px 6px; border-radius: 4px; font-size: calc(11px * var(--sc-font-scale, 1)); font-weight: 600; }
  .toast-stack { position: fixed; top: 18px; right: 18px; z-index: 120; display: flex; flex-direction: column; gap: 8px; width: 290px; pointer-events: none; }
  .toast-card { pointer-events: auto; background: #0f172a; color: #fff; border: 1px solid rgba(251,191,36,0.55); border-radius: 12px; padding: 12px 14px; box-shadow: 0 12px 30px rgba(0,0,0,0.35); }
  .choice-btn { width: 100%; text-align: left; padding: 12px 16px; border-radius: var(--sc-radius, 10px); border: 1px solid var(--sc-border, #cbd5e1); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); font-size: calc(14px * var(--sc-font-scale, 1)); font-weight: 600; cursor: pointer; font-family: inherit; display: flex; align-items: center; justify-content: space-between; }
  .choice-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .item-card { position: relative; border: none; border-radius: var(--sc-radius, 10px); background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); padding: 10px; display: flex; flex-direction: column; align-items: center; gap: 6px; cursor: pointer; font-family: inherit; text-align: center; }
  .item-qty { position: absolute; top: 6px; right: 6px; background: var(--sc-accent, #2563eb); color: var(--sc-accent-ink, #fff); border-radius: 5px; padding: 1px 6px; font-size: calc(10px * var(--sc-font-scale, 1)); font-weight: 700; font-family: monospace; }
  .portrait-card { position: relative; overflow: hidden; border: none; border-radius: 14px; display: flex; flex-direction: column; text-align: left; cursor: pointer; padding: 0; font-family: inherit; }
  .portrait-card-thumb { position: relative; width: 100%; overflow: hidden; background: rgba(15,23,42,0.45); flex-shrink: 0; }
  .portrait-card-body { padding: 14px; display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0; width: 100%; overflow-wrap: anywhere; }
  .portrait-card-badge { display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 2px 7px; border-radius: 5px; font-family: monospace; font-size: calc(10px * var(--sc-font-scale, 1)); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
  .sc-hover-lift-zoom, .sc-hover-zoom, .sc-hover-lift, .sc-hover-glow { transition: transform 520ms cubic-bezier(0.16,1,0.3,1), border-color 460ms ease, box-shadow 520ms cubic-bezier(0.16,1,0.3,1); will-change: transform; backface-visibility: hidden; }
  .sc-hover-img { transition: transform 720ms cubic-bezier(0.16,1,0.3,1); will-change: transform; backface-visibility: hidden; }
  .sc-hover-cta-arrow { display: inline-block; transition: transform 460ms cubic-bezier(0.16,1,0.3,1); }
  .sc-hover-lift-zoom:hover { transform: translateY(-6px); border-color: var(--sc-hover-accent, #38bdf8) !important; box-shadow: 0 18px 34px -10px rgba(0,0,0,0.45), 0 0 0 1px color-mix(in srgb, var(--sc-hover-accent, #38bdf8) 50%, transparent); }
  .sc-hover-lift-zoom:hover .sc-hover-img, .sc-hover-zoom:hover .sc-hover-img { transform: scale(1.06); }
  .sc-hover-lift-zoom:hover .sc-hover-cta-arrow, .sc-hover-lift:hover .sc-hover-cta-arrow, .sc-hover-glow:hover .sc-hover-cta-arrow { transform: translateX(4px); }
  .sc-hover-lift:hover { transform: translateY(-6px); box-shadow: 0 18px 34px -10px rgba(0,0,0,0.4); }
  .sc-hover-glow:hover { border-color: var(--sc-hover-accent, #38bdf8) !important; box-shadow: 0 0 22px -4px color-mix(in srgb, var(--sc-hover-accent, #38bdf8) 45%, transparent); }
  .sc-custom-hover-btn { transition: background-color 180ms ease, color 180ms ease, border-radius 180ms ease, transform 180ms cubic-bezier(0.16,1,0.3,1), box-shadow 180ms ease; }
  .sc-custom-hover-btn[data-has-hover-bg="true"]:hover:not(:disabled) { background: var(--sc-btn-hover-bg) !important; background-color: var(--sc-btn-hover-bg) !important; }
  .sc-custom-hover-btn[data-has-hover-text="true"]:hover:not(:disabled) { color: var(--sc-btn-hover-text) !important; }
  .sc-custom-hover-btn[data-has-hover-radius="true"]:hover:not(:disabled) { border-radius: var(--sc-btn-hover-radius) !important; }
  .sc-custom-hover-btn[data-has-hover-scale="true"]:hover:not(:disabled) { transform: scale(var(--sc-btn-hover-scale, 1)); }
  #stage-frame.sc-glass-theme .panel,
  #stage-frame.sc-glass-theme .panel-subtle,
  #stage-frame.sc-glass-theme .stat-counter,
  #stage-frame.sc-glass-theme .dialogue-box,
  #stage-frame.sc-glass-theme .list-item,
  #stage-frame.sc-glass-theme .choice-btn,
  #stage-frame.sc-glass-theme .item-card { backdrop-filter: blur(var(--sc-glass-blur, 16px)) saturate(160%); -webkit-backdrop-filter: blur(var(--sc-glass-blur, 16px)) saturate(160%); }
  @keyframes scFade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes scSlide { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes scPop { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
  @keyframes scUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes scSlideFromLeft { from { opacity: 0.4; transform: translateX(-100%); } to { opacity: 1; transform: translateX(0); } }
  @keyframes scSlideFromRight { from { opacity: 0.4; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }
  .sc-anim-fade { animation: scFade 220ms ease-out both; }
  .sc-anim-slide { animation: scSlide 260ms ease-out both; }
  .sc-anim-pop { animation: scPop 220ms ease-out both; }
  .sc-anim-slide-up { animation: scUp 240ms ease-out both; }
  .sc-anim-sidebar-left { animation: scSlideFromLeft 240ms cubic-bezier(0.16,1,0.3,1) both; }
  .sc-anim-sidebar-right { animation: scSlideFromRight 240ms cubic-bezier(0.16,1,0.3,1) both; }
  @keyframes scShakeLight { 0%,100%{transform:translate3d(0,0,0)} 20%{transform:translate3d(-3px,1px,0)} 40%{transform:translate3d(3px,-1px,0)} 60%{transform:translate3d(-2px,1px,0)} 80%{transform:translate3d(2px,0,0)} }
  @keyframes scShakeMedium { 0%,100%{transform:translate3d(0,0,0)} 15%{transform:translate3d(-6px,2px,0)} 30%{transform:translate3d(6px,-2px,0)} 45%{transform:translate3d(-5px,-1px,0)} 60%{transform:translate3d(5px,2px,0)} 75%{transform:translate3d(-3px,0,0)} }
  @keyframes scShakeHeavy { 0%,100%{transform:translate3d(0,0,0)} 12%{transform:translate3d(-10px,4px,0)} 25%{transform:translate3d(10px,-4px,0)} 38%{transform:translate3d(-8px,-3px,0)} 50%{transform:translate3d(8px,3px,0)} 65%{transform:translate3d(-6px,2px,0)} 80%{transform:translate3d(5px,-2px,0)} }
  @keyframes scScreenFlash { 0%{opacity:0.75} 100%{opacity:0} }
  .sc-shake-light { animation: scShakeLight 320ms ease-in-out; }
  .sc-shake-medium { animation: scShakeMedium 420ms ease-in-out; }
  .sc-shake-heavy { animation: scShakeHeavy 520ms ease-in-out; }
  .sc-flash-overlay { position: absolute; inset: 0; z-index: 150; pointer-events: none; animation: scScreenFlash 350ms ease-out forwards; }
  @keyframes scFloatUp { 0%{opacity:0;transform:translate(-50%,6px) scale(0.86)} 18%{opacity:1;transform:translate(-50%,-8px) scale(1.06)} 100%{opacity:0;transform:translate(-50%,-56px) scale(0.96)} }
  .sc-floating-text { position: fixed; z-index: 220; pointer-events: none; font-weight: 800; text-shadow: 0 2px 6px rgba(0,0,0,0.45); white-space: nowrap; animation: scFloatUp 900ms cubic-bezier(0.16,1,0.3,1) forwards; }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }
  #sc-particles-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 140; }
  #stage-frame.sc-dark-theme .ach-card { background: rgba(15,23,42,0.55); border-color: var(--sc-border, #334155); color: var(--sc-text, #f8fafc); }
  #stage-frame.sc-dark-theme .ach-card.unlocked { background: rgba(6,78,59,0.45); border-color: #10b981; color: #ecfdf5; }
  .cg-card { border: 1px solid var(--sc-border, #cbd5e1); border-radius: 10px; overflow: hidden; text-align: left; padding: 0; background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); cursor: pointer; font-family: inherit; display: flex; flex-direction: column; }
  .cg-card.locked { cursor: default; opacity: 0.72; }
  .jukebox-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border: 1px solid var(--sc-border, #cbd5e1); border-radius: 10px; background: var(--sc-surface, #fff); color: var(--sc-text, #0f172a); }
  .sc-high-contrast { filter: contrast(1.18); }
  .sc-high-contrast button, .sc-high-contrast input, .sc-high-contrast select { border-width: 2px !important; }
  .sc-reduced-motion *, .sc-reduced-motion *::before, .sc-reduced-motion *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  .sc-mobile-rotated-landscape #sc-modal-layer { position: fixed; left: 50%; top: 50%; width: 100vh; width: 100dvh; height: 100vw; transform-origin: center center; transform: translate(-50%, -50%) rotate(90deg); z-index: 9999; pointer-events: none; }
  .sc-mobile-rotated-landscape #sc-modal-layer .modal-backdrop,
  .sc-mobile-rotated-landscape #sc-modal-layer .sc-select-backdrop { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: auto; }
  .sc-mobile-rotated-landscape #sc-splash-screen,
  .sc-mobile-rotated-landscape #sc-offline-modal,
  .sc-mobile-rotated-landscape #sc-exit-modal { position: fixed; left: 50%; top: 50%; right: auto; bottom: auto; width: 100vh; width: 100dvh; height: 100vw; transform-origin: center center; transform: translate(-50%, -50%) rotate(90deg); }
  #sc-rotate-overlay { position: fixed; inset: 0; z-index: 99999; background: rgba(15, 23, 42, 0.96); color: #f8fafc; display: none; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 14px; padding: 24px; }
  #sc-rotate-overlay.visible { display: flex; }
</style>
</head>
<body>
${
  polish.splashEnabled
    ? `<div id="sc-splash-screen"><div class="splash-card"><h1 style="font-size:24px;font-weight:800;">${splashTitle}</h1><p style="font-size:14px;color:#cbd5e1;line-height:1.5;">${splashSubtitle}</p><button type="button" id="sc-splash-start" class="btn btn-primary" style="margin-top:6px;padding:12px 26px;font-size:15px;">${splashButton}</button></div></div>`
    : ''
}
<div id="stage-frame"></div>
<div id="sc-stage-scrollbar" aria-hidden="true"><div id="sc-stage-scrollbar-thumb"></div></div>
<div id="sc-modal-layer"></div>
${
  !stageCfg.isPortrait && mobileLandscapeMode === 'rotate_prompt'
    ? `<div id="sc-rotate-overlay" role="dialog" aria-modal="true"><div style="font-size:38px;line-height:1;" aria-hidden="true">&#128241; &#8635;</div><h2 style="font-size:20px;font-weight:800;margin:0;">Please Rotate Your Device to Landscape</h2><p style="font-size:13px;color:#cbd5e1;max-width:320px;line-height:1.5;margin:0;">This game uses a Landscape layout. Rotate your phone sideways for the best view.</p><button type="button" id="sc-rotate-lock-btn" class="btn btn-primary">Switch to Landscape Fullscreen</button></div>`
    : ''
}
<script>
(function() {
  const PROJECT = ${safeJson};
  const STOCK_ICONS = ${JSON.stringify(STOCK_BUTTON_ICON_MAP)};
  const SAVE_KEY = 'stagecraft_universal_saves_' + PROJECT.id;
  const SUFFIXES = [{v:1e15,s:'Qa'},{v:1e12,s:'T'},{v:1e9,s:'B'},{v:1e6,s:'M'},{v:1e3,s:'K'}];
  const M_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function buildImageFadeCss(p, fallbackColor) {
    const layers = [];
    const col = String(p.imageFadeColor || fallbackColor || '#0f172a');
    const str = Math.max(15, Math.min(85, Number(p.imageFadeStrength ?? 55)));
    const start = 100 - str;
    if (p.imageFadeBottom) layers.push('linear-gradient(to bottom, transparent ' + start + '%, ' + col + ' 100%)');
    if (p.imageFadeLeft) layers.push('linear-gradient(to left, transparent ' + start + '%, ' + col + ' 100%)');
    if (p.imageFadeRight) layers.push('linear-gradient(to right, transparent ' + start + '%, ' + col + ' 100%)');
    return layers.join(', ');
  }

  function listAlignCss(cols, gapPx, align) {
    const safeCols = Math.max(1, Math.min(9, Number(cols) || 1));
    const safeAlign = align === 'center' || align === 'right' ? align : 'left';
    if (safeAlign === 'left') {
      return {
        align: 'left',
        containerCss: 'display:grid;grid-template-columns:repeat(' + safeCols + ',minmax(0,1fr));gap:' + gapPx + 'px;width:100%;',
        itemCss: ''
      };
    }
    const just = safeAlign === 'center' ? 'center' : 'flex-end';
    const wExpr = safeCols === 1 ? '100%' : 'calc((100% - ' + ((safeCols - 1) * gapPx) + 'px) / ' + safeCols + ')';
    return {
      align: safeAlign,
      containerCss: 'display:flex;flex-wrap:wrap;justify-content:' + just + ';gap:' + gapPx + 'px;width:100%;',
      itemCss: 'width:' + wExpr + ';flex:0 0 ' + wExpr + ';min-width:0;'
    };
  }

  function todayIso() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }
  function formatMoney(amt) {
    const c = PROJECT.monetaryConfig, n = Number.isFinite(Number(amt)) ? Number(amt) : 0;
    const neg = n < 0 ? '-' : '', abs = Math.abs(n);
    if (c.abbreviateEnabled && abs >= c.abbreviationThreshold) {
      for (const t of SUFFIXES) if (abs >= t.v) return neg + c.currencySymbol + (abs/t.v).toFixed(c.decimals) + t.s;
    }
    return neg + c.currencySymbol + Math.round(abs).toLocaleString('en-US');
  }
  function parseDateParts(s) {
    const raw = String(s || '').trim();
    const iso = /^(\\d{4})[-/.](\\d{1,2})[-/.](\\d{1,2})/.exec(raw);
    if (iso) {
      const y = Number(iso[1]), m = Number(iso[2]), d = Number(iso[3]);
      if (m < 1 || m > 12 || d < 1 || d > 31) return null;
      return { y, m, d };
    }
    const dmy = /^(\\d{1,2})[-/.](\\d{1,2})[-/.](\\d{4})/.exec(raw);
    if (dmy) {
      const d = Number(dmy[1]), m = Number(dmy[2]), y = Number(dmy[3]);
      if (m < 1 || m > 12 || d < 1 || d > 31) return null;
      return { y, m, d };
    }
    return null;
  }
  function toHtmlDateVal(s) {
    const p = parseDateParts(s);
    if (!p) return String(s == null ? '' : s);
    return p.y + '-' + String(p.m).padStart(2,'0') + '-' + String(p.d).padStart(2,'0');
  }
  function toDdMmYyyy(s) {
    const p = parseDateParts(s);
    if (!p) return String(s == null ? '' : s);
    return String(p.d).padStart(2,'0') + '-' + String(p.m).padStart(2,'0') + '-' + p.y;
  }
  function formatDate(iso) {
    const p = parseDateParts(iso);
    if (!p) return iso || '';
    if (PROJECT.dateConfig.format === 'DD-MM-YYYY') return String(p.d).padStart(2,'0')+'-'+String(p.m).padStart(2,'0')+'-'+p.y;
    if (PROJECT.dateConfig.format === 'YYYY-MM-DD') return p.y+'-'+String(p.m).padStart(2,'0')+'-'+String(p.d).padStart(2,'0');
    return M_SHORT[p.m-1] + ' ' + p.d + ', ' + p.y;
  }
  function advanceDay(iso, days) {
    const p = parseDateParts(iso);
    if (!p) return todayIso();
    const dt = new Date(Date.UTC(p.y, p.m-1, p.d));
    dt.setUTCDate(dt.getUTCDate() + (days || 1));
    return dt.getUTCFullYear() + '-' + String(dt.getUTCMonth()+1).padStart(2,'0') + '-' + String(dt.getUTCDate()).padStart(2,'0');
  }
  function extractMonthDay(dateStr) {
    const s = String(dateStr || '').trim();
    if (!s) return null;
    const p = parseDateParts(s);
    if (p) {
      return String(p.m).padStart(2,'0') + '-' + String(p.d).padStart(2,'0');
    }
    const sm = /^(\\d{1,2})[-/.](\\d{1,2})$/.exec(s);
    if (!sm) return null;
    const first = Number(sm[1]), second = Number(sm[2]);
    const m = first > 12 ? second : first;
    const d = first > 12 ? first : second;
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    return String(m).padStart(2,'0') + '-' + String(d).padStart(2,'0');
  }
  function isBirthdayOnDate(dobStr, refIso) {
    const a = extractMonthDay(dobStr), b = extractMonthDay(refIso);
    return !!(a && b && a === b);
  }
  function calcAge(dobStr, refIso) {
    const d = parseDateParts(dobStr);
    const r = parseDateParts(refIso);
    if (!d || !r) return null;
    let age = r.y - d.y;
    if (r.m < d.m || (r.m === d.m && r.d < d.d)) age -= 1;
    return age >= 0 ? age : null;
  }
  function findBirthdayItems(arr, refIso, dobField) {
    if (!Array.isArray(arr) || !arr.length) return [];
    const fk = String(dobField || 'dob').trim() || 'dob';
    return arr.filter(x => x && typeof x === 'object' && isBirthdayOnDate(x[fk], refIso));
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  // Safe recursive-descent math parser (no eval)
  function evalMath(expr) {
    const toks = [];
    let i = 0, s = String(expr || '');
    while (i < s.length) {
      const ch = s[i];
      if (/\\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        let num = ''; while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++];
        toks.push({ k: 'n', v: Number(num) || 0 }); continue;
      }
      if (/[a-zA-Z_]/.test(ch)) {
        let id = ''; while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) id += s[i++];
        toks.push({ k: 'id', v: id.toLowerCase() }); continue;
      }
      if ('+-*/%(),'.indexOf(ch) >= 0) { toks.push({ k: ch, v: ch }); i++; continue; }
      i++;
    }
    let pos = 0;
    function pAdd() {
      let l = pMul();
      while (toks[pos] && (toks[pos].k === '+' || toks[pos].k === '-')) {
        const op = toks[pos++].k, r = pMul();
        l = op === '+' ? l + r : l - r;
      }
      return l;
    }
    function pMul() {
      let l = pUn();
      while (toks[pos] && '*/%'.indexOf(toks[pos].k) >= 0) {
        const op = toks[pos++].k, r = pUn();
        l = op === '*' ? l * r : op === '/' ? (r === 0 ? 0 : l / r) : (r === 0 ? 0 : l % r);
      }
      return l;
    }
    function pUn() {
      if (toks[pos] && (toks[pos].k === '-' || toks[pos].k === '+')) {
        const op = toks[pos++].k; return op === '-' ? -pUn() : pUn();
      }
      const t = toks[pos]; if (!t) return 0;
      if (t.k === 'n') { pos++; return t.v; }
      if (t.k === '(') { pos++; const v = pAdd(); if (toks[pos] && toks[pos].k === ')') pos++; return v; }
      if (t.k === 'id') {
        pos++; const fn = t.v, args = [];
        if (toks[pos] && toks[pos].k === '(') {
          pos++;
          while (toks[pos] && toks[pos].k !== ')') { args.push(pAdd()); if (toks[pos] && toks[pos].k === ',') pos++; else break; }
          if (toks[pos] && toks[pos].k === ')') pos++;
        }
        if (fn === 'min') return args.length ? Math.min.apply(null, args) : 0;
        if (fn === 'max') return args.length ? Math.max.apply(null, args) : 0;
        if (fn === 'clamp') {
          const val = args[0] || 0;
          const lo = args.length > 1 ? args[1] : val;
          const hi = args.length > 2 ? args[2] : val;
          const minB = Math.min(lo, hi);
          const maxB = Math.max(lo, hi);
          return Math.min(maxB, Math.max(minB, val));
        }
        if (fn === 'round') return Math.round(args[0] || 0);
        if (fn === 'floor') return Math.floor(args[0] || 0);
        if (fn === 'ceil') return Math.ceil(args[0] || 0);
        if (fn === 'abs') return Math.abs(args[0] || 0);
        return 0;
      }
      pos++; return 0;
    }
    const res = pAdd();
    return Number.isFinite(res) ? Math.round(res * 10000) / 10000 : 0;
  }

  function pickWeighted(choices) {
    if (!choices || !choices.length) return null;
    const total = choices.reduce((s, c) => s + Math.max(0, Number(c.weight) || 0), 0);
    if (total <= 0) return choices[0];
    let r = Math.random() * total;
    for (const c of choices) { const w = Math.max(0, Number(c.weight) || 0); if (r < w) return c; r -= w; }
    return choices[choices.length - 1];
  }

  function resolvePrefabs(widgets) {
    const prefabs = PROJECT.prefabs || [];
    function walk(w) {
      if (w.type === 'prefab_instance' && w.props && w.props.prefabId) {
        const pf = prefabs.find(x => x.id === w.props.prefabId);
        if (pf && pf.rootWidget) {
          const clone = JSON.parse(JSON.stringify(pf.rootWidget));
          clone.prefabInstanceId = w.id;
          if (clone.children) clone.children = clone.children.map(walk);
          return clone;
        }
      }
      if (w.children) return Object.assign({}, w, { children: w.children.map(walk) });
      return w;
    }
    return (widgets || []).map(walk);
  }

  const PRESET_THEMES = {
    light: { preset:'light', accentColor:'#2563eb', backgroundColor:'#f1f5f9', surfaceColor:'#ffffff', textColor:'#0f172a', borderRadius:'rounded' },
    dark: { preset:'dark', accentColor:'#3b82f6', backgroundColor:'#0f172a', surfaceColor:'#1e293b', textColor:'#f8fafc', borderRadius:'rounded' },
    warm: { preset:'warm', accentColor:'#b45309', backgroundColor:'#f5f0e6', surfaceColor:'#fffdf9', textColor:'#292524', borderRadius:'rounded' },
    cotton_candy: { preset:'cotton_candy', accentColor:'#db2777', backgroundColor:'#fdf2f8', surfaceColor:'#ffffff', textColor:'#2e1042', borderRadius:'pill' },
    cyberpunk_volt: { preset:'cyberpunk_volt', accentColor:'#d9ff00', backgroundColor:'#070812', surfaceColor:'#13162b', textColor:'#f8fafc', borderRadius:'sharp' },
    glass_frost: { preset:'glass_frost', accentColor:'#38bdf8', backgroundColor:'#070d1f', surfaceColor:'#16233d', textColor:'#f1f5f9', borderRadius:'rounded', glassmorphism:true, glassBlurPx:18 },
    glass_aurora: { preset:'glass_aurora', accentColor:'#2563eb', backgroundColor:'#dcecff', surfaceColor:'#ffffff', textColor:'#0f172a', borderRadius:'rounded', glassmorphism:true, glassBlurPx:16 },
    dark_edge: { preset:'dark_edge', accentColor:'#405273', secondaryAccentColor:'#6c81a1', backgroundColor:'#0a0c0e', surfaceColor:'#13171c', textColor:'#EEEEEE', borderRadius:'sharp' },
    twilight_amber: { preset:'twilight_amber', accentColor:'#F6B17A', secondaryAccentColor:'#424769', backgroundColor:'#2D3250', surfaceColor:'#424769', textColor:'#E2E6F5', borderRadius:'rounded' }
  };
  function hexLuminance(hex) {
    const c = String(hex || '').trim().replace(/^#/, '');
    let r, g, b;
    if (c.length === 3 && /^[0-9a-f]{3}$/i.test(c)) {
      r = parseInt(c[0]+c[0], 16); g = parseInt(c[1]+c[1], 16); b = parseInt(c[2]+c[2], 16);
    } else if (c.length === 6 && /^[0-9a-f]{6}$/i.test(c)) {
      r = parseInt(c.slice(0,2), 16); g = parseInt(c.slice(2,4), 16); b = parseInt(c.slice(4,6), 16);
    } else return null;
    const lin = v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }
  function getContrastInk(hex) {
    const lum = hexLuminance(hex);
    return (lum !== null && lum > 0.42) ? '#0f172a' : '#ffffff';
  }
  const BASE_THEME = Object.assign({}, PRESET_THEMES.dark, PROJECT.theme || {});
  let THEME = BASE_THEME;
  let IS_DARK_THEME = true;
  let IS_GLASS_THEME = false;
  let GLASS_BLUR_PX = 16;
  let THEME_RADIUS = '12px';
  let ACCENT_INK = '#ffffff';
  function glassSurfaceCss(baseCol) {
    const blur = Math.max(4, Math.min(32, Math.round(GLASS_BLUR_PX || 16)));
    const bg = baseCol ? applyBgOpacity(baseCol, IS_DARK_THEME ? 44 : 58) : (IS_DARK_THEME ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.58)');
    const bdr = IS_DARK_THEME ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.72)';
    const shd = IS_DARK_THEME ? '0 12px 32px -8px rgba(2,6,23,0.48), inset 0 1px 0 rgba(255,255,255,0.18)' : '0 10px 28px -8px rgba(15,23,42,0.14), inset 0 1px 0 rgba(255,255,255,0.85)';
    return 'background-color:' + bg + ';backdrop-filter:blur(' + blur + 'px) saturate(160%);-webkit-backdrop-filter:blur(' + blur + 'px) saturate(160%);border-color:' + bdr + ';box-shadow:' + shd + ';';
  }
  function syncActiveTheme() {
    const tid = String((state && state.settings && state.settings.activeThemeId) || '').trim();
    let resolved = BASE_THEME;
    if (tid) {
      const saved = (PROJECT.gameThemes || []).find(t => t.id === tid || String(t.name || '').toLowerCase() === tid.toLowerCase());
      if (saved && saved.theme) resolved = Object.assign({}, BASE_THEME, saved.theme);
      else if (PRESET_THEMES[tid]) resolved = PRESET_THEMES[tid];
    }
    THEME = resolved;
    const bgLum = hexLuminance(THEME.backgroundColor);
    IS_DARK_THEME = bgLum !== null ? bgLum < 0.35 : (THEME.preset === 'dark' || THEME.preset === 'cyberpunk_volt' || THEME.preset === 'glass_frost' || THEME.preset === 'dark_edge' || THEME.preset === 'twilight_amber');
    IS_GLASS_THEME = Boolean(THEME.glassmorphism || THEME.preset === 'glass_frost' || THEME.preset === 'glass_aurora');
    GLASS_BLUR_PX = Math.max(4, Math.min(32, Number(THEME.glassBlurPx || 16)));
    THEME_RADIUS = THEME.borderRadius === 'sharp' ? '4px' : THEME.borderRadius === 'pill' ? '18px' : '12px';
    ACCENT_INK = getContrastInk(THEME.accentColor);
    const secondaryAccent = THEME.secondaryAccentColor || THEME.accentColor;
    const secondaryMatchesSurface = Boolean(THEME.secondaryAccentColor) && String(THEME.secondaryAccentColor).toLowerCase() === String(THEME.surfaceColor || '').toLowerCase();
    const borderCol = IS_GLASS_THEME
      ? (IS_DARK_THEME ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.72)')
      : (THEME.secondaryAccentColor && !secondaryMatchesSurface)
        ? 'color-mix(in srgb, ' + THEME.secondaryAccentColor + ' ' + (IS_DARK_THEME ? '34%' : '26%') + ', transparent)'
        : 'color-mix(in srgb, ' + THEME.textColor + ' ' + (IS_DARK_THEME ? '26%' : '15%') + ', transparent)';
    const trackCol = 'color-mix(in srgb, ' + THEME.textColor + ' 16%, transparent)';
    const accentSoft = 'color-mix(in srgb, ' + (secondaryMatchesSurface ? THEME.accentColor : secondaryAccent) + ' 18%, transparent)';
    const stageEl = document.getElementById('stage-frame');
    if (stageEl) {
      stageEl.classList.toggle('sc-glass-theme', IS_GLASS_THEME);
      if (IS_GLASS_THEME) {
        const accent = THEME.accentColor || (IS_DARK_THEME ? '#38bdf8' : '#2563eb');
        const bg = THEME.backgroundColor || (IS_DARK_THEME ? '#070d1f' : '#dcecff');
        stageEl.style.background = IS_DARK_THEME
          ? 'radial-gradient(circle at 14% 12%, color-mix(in srgb, ' + accent + ' 42%, transparent) 0%, transparent 48%), radial-gradient(circle at 86% 18%, rgba(168,85,247,0.34) 0%, transparent 50%), radial-gradient(circle at 72% 88%, rgba(14,165,233,0.28) 0%, transparent 52%), linear-gradient(145deg, ' + bg + ' 0%, #0f172a 100%)'
          : 'radial-gradient(circle at 12% 14%, color-mix(in srgb, ' + accent + ' 32%, transparent) 0%, transparent 46%), radial-gradient(circle at 86% 16%, rgba(244,114,182,0.28) 0%, transparent 48%), radial-gradient(circle at 68% 88%, rgba(56,189,248,0.32) 0%, transparent 52%), linear-gradient(145deg, ' + bg + ' 0%, #f8fafc 100%)';
      } else {
        stageEl.style.background = THEME.backgroundColor;
      }
    }
    const modalEl = document.getElementById('sc-modal-layer');
    if (modalEl) {
      modalEl.classList.toggle('sc-dark-theme', IS_DARK_THEME);
      modalEl.classList.toggle('sc-glass-theme', IS_GLASS_THEME);
    }
    const targets = [document.documentElement, stageEl, modalEl];
    targets.forEach(el => {
      if (!el) return;
      el.style.setProperty('--sc-accent', THEME.accentColor);
      el.style.setProperty('--sc-accent-2', secondaryAccent);
      el.style.setProperty('--sc-accent-ink', ACCENT_INK);
      el.style.setProperty('--sc-bg', THEME.backgroundColor);
      el.style.setProperty('--sc-surface', IS_GLASS_THEME ? applyBgOpacity(THEME.surfaceColor, IS_DARK_THEME ? 44 : 58) : THEME.surfaceColor);
      el.style.setProperty('--sc-text', THEME.textColor);
      el.style.setProperty('--sc-radius', THEME_RADIUS);
      el.style.setProperty('--sc-border', borderCol);
      el.style.setProperty('--sc-track', trackCol);
      el.style.setProperty('--sc-accent-soft', accentSoft);
      el.style.setProperty('--sc-glass-blur', GLASS_BLUR_PX + 'px');
      el.style.colorScheme = IS_DARK_THEME ? 'dark' : 'light';
    });
  }

  function freshState() {
    const pol = PROJECT.exportPolish || {};
    const defSet = Object.assign({
      masterVolume: 80,
      bgmVolume: 70,
      sfxVolume: 85,
      fontSize: 'medium',
      fontFamily: 'Inter',
      textSpeed: 'normal',
      autoPlayDelaySec: 2.5,
      highContrast: false,
      reducedMotion: false
    }, PROJECT.defaultSettings);
    const inferResPreset = () => {
      const dr = String(defSet.resolution || '').trim().toLowerCase();
      if (
        dr === '960x540' || dr === '1280x720' || dr === '1920x1080' || dr === '2560x1440' ||
        dr === '540x960' || dr === '720x1280' || dr === '1080x1920' || dr === '1440x2560'
      ) return dr;
      if (dr === '1024x768') return '1280x720';
      if (dr === '1600x900') return '1920x1080';
      const pw = Number(PROJECT.itchWidth) || 0;
      const ph = Number(PROJECT.itchHeight) || 0;
      const isPortProj = PROJECT.screenOrientation === 'portrait' || pol.aspectRatioMode === '9:16' || (pw > 0 && ph > pw);
      if (pw > 0 && ph > 0) {
        const s = Math.min(pw, ph);
        if (isPortProj) {
          if (s <= 600) return '540x960';
          if (s >= 1350) return '1440x2560';
          if (s >= 980) return '1080x1920';
          return '720x1280';
        }
        if (s <= 600) return '960x540';
        if (s >= 1350) return '2560x1440';
        if (s >= 980) return '1920x1080';
      }
      return isPortProj ? '720x1280' : '1280x720';
    };
    const legacyScale = (defSet.resolution === 'fill' || defSet.resolution === 'stretch' || defSet.resolution === 'scale' || defSet.resolution === 'fit') ? defSet.resolution : '';
    defSet.screenScaleMode = (pol.screenScaleMode === 'fill' || pol.screenScaleMode === 'stretch' || pol.screenScaleMode === 'scale' || pol.screenScaleMode === 'fit')
      ? pol.screenScaleMode
      : ((defSet.screenScaleMode === 'fill' || defSet.screenScaleMode === 'stretch' || defSet.screenScaleMode === 'scale' || defSet.screenScaleMode === 'fit') ? defSet.screenScaleMode : (legacyScale || 'fit'));
    defSet.resolution = inferResPreset();
    if (!defSet.mobileUiScale && pol.mobileUiScale) defSet.mobileUiScale = pol.mobileUiScale;
    if (!defSet.desktopUiScale) defSet.desktopUiScale = pol.desktopUiScale || '1';
    return {
      currentSceneId: PROJECT.startSceneId,
      sceneHistory: [PROJECT.startSceneId],
      sceneHistoryIndex: 0,
      currentDateIso: PROJECT.dateConfig.mode === 'realtime' ? todayIso() : PROJECT.dateConfig.startDateIso,
      data: JSON.parse(JSON.stringify(PROJECT.data)),
      settings: defSet,
      widgetOverrides: {},
      activeTabs: {},
      openModals: {},
      openSidebars: {},
      openCollapsibles: {},
      unlockedAchievements: {},
      stageStates: {},
      dialogueStates: {},
      historyLog: []
    };
  }

  function navigateToScene(targetId) {
    if (!targetId) return;
    if (!Array.isArray(state.sceneHistory) || !state.sceneHistory.length) {
      state.sceneHistory = [state.currentSceneId || PROJECT.startSceneId];
      state.sceneHistoryIndex = 0;
    }
    let idx = typeof state.sceneHistoryIndex === 'number' ? state.sceneHistoryIndex : (state.sceneHistory.length - 1);
    idx = Math.max(0, Math.min(idx, state.sceneHistory.length - 1));
    if (targetId === '__prev_scene__') {
      if (idx > 0) {
        const prevId = state.sceneHistory[idx - 1];
        if (PROJECT.scenes.some(s => s.id === prevId)) {
          state.sceneHistoryIndex = idx - 1;
          state.currentSceneId = prevId;
          lastSceneId = null;
          notice = '';
        }
      }
      return;
    }
    if (targetId === '__next_scene__') {
      if (idx < state.sceneHistory.length - 1) {
        const nextId = state.sceneHistory[idx + 1];
        if (PROJECT.scenes.some(s => s.id === nextId)) {
          state.sceneHistoryIndex = idx + 1;
          state.currentSceneId = nextId;
          lastSceneId = null;
          notice = '';
        }
      }
      return;
    }
    if (!PROJECT.scenes.some(s => s.id === targetId)) return;
    if (targetId === state.currentSceneId) return;
    const trimmed = state.sceneHistory.slice(0, idx + 1);
    trimmed.push(targetId);
    const capped = trimmed.length > 50 ? trimmed.slice(trimmed.length - 50) : trimmed;
    state.sceneHistory = capped;
    state.sceneHistoryIndex = capped.length - 1;
    state.currentSceneId = targetId;
    lastSceneId = null;
    notice = '';
  }
  let state = freshState();
  let achFilters = {};
  let widgetSearchQueries = {};
  let widgetPages = {};
  let saveCodePanelOpen = false;
  let saveCodeDraft = '';
  let historyOpen = false;
  let a11yOpen = false;
  let lightboxItem = null;
  let openSelectMenu = null;
  let pendingConfirm = null;
  let pendingPrompt = null;
  let renderedSelectConfigs = {};
  let autoPlayDialogue = false;
  let skipDialogue = false;
  let autoAdvanceTimer = null;
  const lastDialogueBoxLines = {};
  let notice = '';
  let toasts = [];
  let countdownRemaining = {};
  let countdownTotals = {};
  let countdownRunning = {};
  let countdownFired = {};
  let lastSceneId = null;
  let gameStartFired = false;
  let isSceneEnterRender = true;
  let prevOpenSidebarIds = {};
  let prevOpenModalIds = {};
  let prevBuiltInModals = { history: false, a11y: false, lightbox: false, selectKey: null };
  let activeIntervals = [];
  let audioCtx = null, synthTimer = null, htmlAudio = null, currentTrackId = null;
  let shakeTimer = null, flashTimer = null, activeShakeClass = '', activeFlash = null;
  let particles = [], particleRaf = null, activeWeather = 'none';

  function pushHistory(kind, text, speaker) {
    if (!text) return;
    if (!state.historyLog) state.historyLog = [];
    const sc = PROJECT.scenes.find(s => s.id === state.currentSceneId);
    state.historyLog.push({
      id: 'h_' + Date.now() + Math.random(),
      kind: kind,
      speaker: speaker || '',
      text: String(text),
      sceneName: sc ? sc.name : '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    if (state.historyLog.length > 120) state.historyLog = state.historyLog.slice(-120);
  }

  const CONFETTI_PAL = ['#3b82f6','#f59e0b','#10b981','#ec4899','#8b5cf6','#ef4444'];
  function makeParticle(w, h, kind, burst, randY) {
    if (kind === 'rain') return { x: Math.random()*(w+80)-40, y: randY?Math.random()*h:-20, vx: -1.8, vy: 11+Math.random()*4, s: 14, r: 0, vr: 0, c: 'rgba(147,197,253,0.72)', a: 0.75, k: kind, b: burst };
    if (kind === 'snow') return { x: Math.random()*w, y: randY?Math.random()*h:-10, vx: (Math.random()-0.5)*0.8, vy: 1+Math.random()*1.5, s: 3+Math.random()*3, r: 0, vr: 0, c: '#ffffff', a: 0.85, k: kind, b: burst };
    if (kind === 'petals') return { x: Math.random()*w, y: randY?Math.random()*h:-14, vx: 0.8+Math.random(), vy: 1.2+Math.random()*1.2, s: 6+Math.random()*3, r: Math.random()*6, vr: 0.05, c: '#fbcfe8', a: 0.88, k: kind, b: burst };
    if (kind === 'sparkles') return { x: Math.random()*w, y: randY?Math.random()*h:h*(0.2+Math.random()*0.7), vx: (Math.random()-0.5)*0.5, vy: -0.7-Math.random()*0.8, s: 4+Math.random()*3, r: 0, vr: 0.04, c: '#fde047', a: 0.9, k: kind, b: burst };
    return { x: burst?w*(0.2+Math.random()*0.6):Math.random()*w, y: burst?h*0.35:-14, vx: burst?(Math.random()-0.5)*9:(Math.random()-0.5)*2, vy: burst?-6-Math.random()*5:2+Math.random()*2, s: 6+Math.random()*4, r: Math.random()*6, vr: 0.14, c: CONFETTI_PAL[Math.floor(Math.random()*CONFETTI_PAL.length)], a: 0.95, k: 'confetti', b: burst };
  }
  function triggerParticles(effect, durationMs) {
    if (state.settings && state.settings.reducedMotion) return;
    const root = document.getElementById('stage-frame');
    if (!root) return;
    const w = root.clientWidth || 800, h = root.clientHeight || 500;
    const count = effect === 'confetti' ? 60 : 38;
    for (let i = 0; i < count; i++) particles.push(makeParticle(w, h, effect || 'confetti', true, false));
    ensureParticleLoop();
  }
  function ensureParticleLoop() {
    if (state.settings && state.settings.reducedMotion) {
      particles = [];
      const cv = document.getElementById('sc-particles-canvas');
      if (cv) { const cx = cv.getContext('2d'); if (cx) cx.clearRect(0, 0, cv.width, cv.height); }
      return;
    }
    if (particleRaf) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    function step() {
      const root = document.getElementById('stage-frame');
      const canvas = document.getElementById('sc-particles-canvas');
      if (!root || !canvas || (state.settings && state.settings.reducedMotion) || (activeWeather === 'none' && particles.length === 0)) {
        if (canvas) { const cx = canvas.getContext('2d'); if (cx) cx.clearRect(0, 0, canvas.width, canvas.height); }
        particleRaf = null;
        return;
      }
      const w = root.clientWidth || 800, h = root.clientHeight || 500;
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) { particleRaf = null; return; }
      const want = activeWeather === 'none' ? 0 : activeWeather === 'rain' ? 60 : 36;
      let curAmb = 0;
      for (let i = particles.length - 1; i >= 0; i--) {
        if (!particles[i].b) {
          if (activeWeather === 'none' || particles[i].k !== activeWeather) particles.splice(i, 1);
          else curAmb++;
        }
      }
      for (let i = curAmb; i < want; i++) particles.push(makeParticle(w, h, activeWeather, false, curAmb === 0));
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx; pt.y += pt.vy; pt.r += pt.vr;
        if (pt.k === 'confetti' && pt.b) pt.vy += 0.24;
        if (pt.b) { pt.a -= 0.009; if (pt.a <= 0.02 || pt.y > h + 30) { particles.splice(i, 1); continue; } }
        else if (pt.y > h + 24 || pt.y < -40 || pt.x < -60 || pt.x > w + 60) { particles[i] = makeParticle(w, h, pt.k, false, false); continue; }
        ctx.save(); ctx.globalAlpha = pt.a; ctx.translate(pt.x, pt.y); ctx.rotate(pt.r);
        if (pt.k === 'rain') { ctx.strokeStyle = pt.c; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-2, pt.s); ctx.stroke(); }
        else if (pt.k === 'snow') { ctx.fillStyle = pt.c; ctx.beginPath(); ctx.arc(0,0,pt.s,0,Math.PI*2); ctx.fill(); }
        else { ctx.fillStyle = pt.c; ctx.fillRect(-pt.s/2, -pt.s*0.35, pt.s, pt.s*0.7); }
        ctx.restore();
      }
      particleRaf = requestAnimationFrame(step);
    }
    particleRaf = requestAnimationFrame(step);
  }

  function triggerShake(intensity, durationMs) {
    activeShakeClass = intensity === 'heavy' ? 'sc-shake-heavy' : intensity === 'light' ? 'sc-shake-light' : 'sc-shake-medium';
    const root = document.getElementById('stage-frame');
    if (root) {
      root.classList.remove('sc-shake-light', 'sc-shake-medium', 'sc-shake-heavy');
      void root.offsetWidth;
      root.classList.add(activeShakeClass);
    }
    if (shakeTimer) clearTimeout(shakeTimer);
    shakeTimer = setTimeout(() => {
      activeShakeClass = '';
      const r = document.getElementById('stage-frame');
      if (r) r.classList.remove('sc-shake-light', 'sc-shake-medium', 'sc-shake-heavy');
    }, Math.max(150, Number(durationMs) || 400));
  }

  function triggerFlash(color, durationMs) {
    activeFlash = { color: color || '#ffffff', durationMs: Math.max(120, Number(durationMs) || 300) };
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { activeFlash = null; render(); }, activeFlash.durationMs);
  }

  function playSfxPreset(preset) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const vol = Math.max(0, Math.min(1, (state.settings.masterVolume/100)*((state.settings.sfxVolume ?? 85)/100))) * 0.22;
      if (vol <= 0.001) return;
      const runTone = () => {
        try {
          const now = audioCtx.currentTime;
          const tone = (freq, start, dur, type, gainMul) => {
            const osc = audioCtx.createOscillator(), env = audioCtx.createGain();
            osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, now + start);
            env.gain.setValueAtTime(0.0001, now + start);
            env.gain.exponentialRampToValueAtTime(vol * (gainMul || 1), now + start + 0.012);
            env.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
            osc.connect(env); env.connect(audioCtx.destination);
            osc.start(now + start); osc.stop(now + start + dur + 0.02);
          };
          if (preset === 'sfx_coin') { tone(987.77, 0, 0.09, 'triangle', 1); tone(1318.51, 0.07, 0.22, 'triangle', 1); }
          else if (preset === 'sfx_levelup') { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.075, 0.22, 'triangle', 0.95)); }
          else if (preset === 'sfx_alert') { tone(440, 0, 0.12, 'sawtooth', 0.6); tone(349.23, 0.13, 0.16, 'sawtooth', 0.6); }
          else if (preset === 'sfx_whoosh') {
            const osc = audioCtx.createOscillator(), env = audioCtx.createGain();
            osc.type = 'sine'; osc.frequency.setValueAtTime(620, now); osc.frequency.exponentialRampToValueAtTime(160, now + 0.22);
            env.gain.setValueAtTime(0.0001, now); env.gain.exponentialRampToValueAtTime(vol * 0.8, now + 0.03); env.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
            osc.connect(env); env.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.25);
          } else {
            const osc = audioCtx.createOscillator(), env = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(720, now + 0.065);
            env.gain.setValueAtTime(0.0001, now);
            env.gain.exponentialRampToValueAtTime(vol, now + 0.008);
            env.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
            osc.connect(env); env.connect(audioCtx.destination);
            osc.start(now); osc.stop(now + 0.085);
          }
        } catch(e){}
      };
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().then(runTone).catch(function(){});
      } else {
        runTone();
      }
    } catch(e){}
  }

  function playSfxTrack(trackId, fallbackPreset) {
    const t = trackId ? (PROJECT.audioTracks || []).find(x => x.id === trackId) : null;
    if (t && t.kind === 'uploaded' && t.dataUrl) {
      try {
        const oneShot = new Audio(t.dataUrl);
        oneShot.volume = Math.max(0, Math.min(1, (state.settings.masterVolume/100)*((state.settings.sfxVolume ?? 85)/100)));
        oneShot.play().catch(function(){});
      } catch(e){}
      return;
    }
    playSfxPreset((t && t.sfxPreset) || fallbackPreset || 'sfx_click');
  }

  function stopAudio() {
    if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
    if (htmlAudio) { htmlAudio.pause(); htmlAudio = null; }
    currentTrackId = null;
  }
  function playTrack(trackId) {
    const t = PROJECT.audioTracks.find(x => x.id === trackId);
    if (!t) return;
    if (t.channel === 'sfx') { playSfxTrack(t.id, t.sfxPreset); return; }
    stopAudio(); currentTrackId = t.id;
    const vol = (state.settings.masterVolume/100)*(state.settings.bgmVolume/100);
    if (t.kind === 'uploaded' && t.dataUrl) {
      htmlAudio = new Audio(t.dataUrl); htmlAudio.loop = !!t.loop; htmlAudio.volume = Math.max(0, Math.min(1, vol));
      htmlAudio.play().catch(function(){}); return;
    }
    const notes = [261.63, 329.63, 392.0, 440.0, 392.0, 329.63]; let step = 0;
    function tick() {
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const g = Math.max(0, Math.min(1, (state.settings.masterVolume/100)*(state.settings.bgmVolume/100))) * 0.1;
        if (g <= 0.001) return;
        const osc = audioCtx.createOscillator(), env = audioCtx.createGain();
        osc.type = 'triangle'; osc.frequency.value = notes[step % notes.length];
        env.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        env.gain.exponentialRampToValueAtTime(g, audioCtx.currentTime + 0.03);
        env.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.45);
        osc.connect(env); env.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + 0.5); step++;
      } catch(e){}
    }
    tick(); synthTimer = setInterval(tick, 620);
  }

  function getNested(obj, parts) {
    let cur = obj;
    for (const p of parts) { if (cur == null || typeof cur !== 'object') return undefined; cur = cur[p]; }
    return cur;
  }
  function isViewportCondOp(op) {
    return op === 'is_desktop_landscape' || op === 'is_mobile_portrait';
  }
  function getRuntimeViewportMode() {
    try {
      if (document.body && document.body.classList.contains('sc-mobile-rotated-landscape')) {
        return 'desktop_landscape';
      }
      const root = document.getElementById('stage-frame');
      if (root) {
        const r = root.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) {
          return (r.height > r.width || r.width < 768) ? 'mobile_portrait' : 'desktop_landscape';
        }
      }
      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const vh = window.innerHeight || document.documentElement.clientHeight || 720;
      return (vh > vw || vw < 768) ? 'mobile_portrait' : 'desktop_landscape';
    } catch (e) {
      return PROJECT.screenOrientation === 'portrait' ? 'mobile_portrait' : 'desktop_landscape';
    }
  }
  function isRespVisible(mode) {
    if (!mode || mode === 'all') return true;
    const vp = getRuntimeViewportMode();
    if (mode === 'desktop_only') return vp === 'desktop_landscape';
    if (mode === 'mobile_only') return vp === 'mobile_portrait';
    return true;
  }
  function resolveStatusBadge(rawVal, rules, fallbackColor) {
    const text = String(rawVal == null ? '' : rawVal).trim();
    const norm = text.toLowerCase();
    const list = Array.isArray(rules) ? rules : [];
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      if (!r) continue;
      const mv = String(r.match != null ? r.match : (r.matchValue || '')).trim();
      if (mv !== '' && mv.toLowerCase() === norm) {
        const bg = String((r.bgColor || r.color || fallbackColor || THEME.accentColor)).trim();
        const tc = (r.textColor && String(r.textColor).trim()) || getContrastInk(bg);
        return {
          bgColor: bg,
          textColor: tc,
          displayLabel: (r.label && String(r.label).trim()) || text
        };
      }
    }
    const defBg = (fallbackColor && String(fallbackColor).trim()) || THEME.accentColor;
    return { bgColor: defBg, textColor: getContrastInk(defBg), displayLabel: text };
  }
  const MAX_LINKED_VAR_DEPTH = 6;
  const PURE_VAR_TOKEN_RE = /^\\{\\{\\s*([^{}]+?)\\s*\\}\\}$/;
  function varVisitKeys(p) {
    const clean = String(p || '').trim();
    if (!clean) return [];
    if (clean.startsWith('variables.')) {
      const sh = clean.slice(10).trim();
      return sh ? [clean, sh] : [clean];
    }
    if (!clean.includes('.') && !clean.includes(':') && !clean.includes('(')) return [clean, 'variables.' + clean];
    return [clean];
  }
  function expandLinkedVal(val, ctx, depth, visited) {
    if (typeof val !== 'string' || !val.includes('{{') || depth >= MAX_LINKED_VAR_DEPTH) return val;
    const pure = PURE_VAR_TOKEN_RE.exec(val.trim());
    if (pure) {
      const inner = pure[1].trim();
      const keys = varVisitKeys(inner);
      if (keys.some(k => visited.has(k))) return '';
      const nv = new Set(visited); keys.forEach(k => nv.add(k));
      return resolvePath(inner, ctx, depth + 1, nv);
    }
    return tpl(val, ctx, depth + 1, visited);
  }
  function resolvePath(path, ctx, depth, visited) {
    const d = depth || 0;
    const vis = visited || new Set();
    const c = String(path || '').trim();
    if (!c) return '';
    if (c === 'system.viewport') return getRuntimeViewportMode();
    if (c === 'date' || c === 'formattedDate') return formatDate(state.currentDateIso);
    if (c === 'isoDate') return state.currentDateIso;
    if (c === 'monthDay') return extractMonthDay(state.currentDateIso) || '';
    if (c === 'currentMonth') { const p = /^(\\d{4})-(\\d{2})-(\\d{2})/.exec(state.currentDateIso || ''); return p ? Number(p[2]) : 0; }
    if (c === 'currentDay') { const p = /^(\\d{4})-(\\d{2})-(\\d{2})/.exec(state.currentDateIso || ''); return p ? Number(p[3]) : 0; }
    if (c === 'currentYear') { const p = /^(\\d{4})-(\\d{2})-(\\d{2})/.exec(state.currentDateIso || ''); return p ? Number(p[1]) : 0; }
    if (c === 'playerAge') {
      const dob = String((state.data.dictionaries.playerProfile && state.data.dictionaries.playerProfile.dob) || state.data.variables.playerDob || '');
      const age = calcAge(dob, state.currentDateIso);
      return age !== null ? String(age) : '—';
    }
    if (c === 'money' || c === 'formattedMoney') return formatMoney(resolvePath('variables.money', ctx, d + 1, vis) || 0);
    if (c === '@clickedItem') return ctx && ctx.clickedItem;
    if (c.startsWith('@clickedItem.')) return getNested(ctx && ctx.clickedItem, c.slice(13).split('.'));
    if (c === '@item') return ctx && ctx.loopItem;
    if (c.startsWith('@item.')) return getNested(ctx && ctx.loopItem, c.slice(6).split('.'));
    if (c === '@hotspotId') return (ctx && ctx.hotspotId) || '';
    if (c === '@hotspotLabel') return (ctx && ctx.hotspotLabel) || '';
    if (c === '@key') return (ctx && ctx.pressedKey) || '';
    if (c === '@choiceId') return (ctx && ctx.choiceId) || '';
    if (c === '@choiceLabel') return (ctx && ctx.choiceLabel) || '';
    if (c === '@choiceValue') return (ctx && ctx.choiceValue) || '';
    if (c === '@inputValue') return (ctx && ctx.inputValue !== undefined) ? ctx.inputValue : '';
    if (c === '@repeatIndex') return (ctx && ctx.repeatIndex) || 0;
    if (c === '@achievementId') return (ctx && ctx.achievementId) || '';
    if (c === '@achievementTitle') return (ctx && ctx.achievementTitle) || '';
    if (c === '@changedVar') return (ctx && ctx.changedVariablePath) || '';
    if (c === '@previousValue') return (ctx && ctx.previousValue !== undefined) ? ctx.previousValue : '';
    if (c === '@newValue') return (ctx && ctx.newValue !== undefined) ? ctx.newValue : '';
    if (c.startsWith('t:')) {
      const tKey = c.slice(2).trim();
      const loc = PROJECT.localization;
      if (loc && loc.entries && loc.entries[tKey]) {
        const row = loc.entries[tKey];
        const lang = state.settings.language || loc.defaultLang || 'en';
        if (row[lang]) return row[lang];
        if (loc.defaultLang && row[loc.defaultLang]) return row[loc.defaultLang];
        const firstVal = Object.values(row).find(v => v);
        return firstVal || tKey;
      }
      return tKey;
    }
    if (c.startsWith('asset:')) {
      const aid = c.slice(6).trim();
      const aidLower = aid.toLowerCase();
      const found = (PROJECT.imageAssets || []).find(a => a.id === aid || a.name === aid || (a.name && a.name.toLowerCase() === aidLower));
      return found ? found.dataUrl : '';
    }
    if (c.startsWith('lookup:')) {
      const segs = c.slice(7).split(':');
      const key = String(resolvePath(segs[1], ctx, d + 1, vis) || '');
      const entry = (state.data.dictionaries[segs[0]] || {})[key];
      const rawLookup = segs.length > 2 ? getNested(entry, segs.slice(2).join('.').split('.')) : entry;
      const nv = new Set(vis); nv.add(c);
      return expandLinkedVal(rawLookup, ctx, d, nv);
    }
    if (c.startsWith('count(') && c.endsWith(')')) return (state.data.arrays[c.slice(6,-1).trim()] || []).length;
    if (c.startsWith('money(') && c.endsWith(')')) return formatMoney(resolvePath(c.slice(6,-1).trim(), ctx, d + 1, vis) || 0);
    if (c.startsWith('age(') && c.endsWith(')')) {
      const rawDob = String(resolvePath(c.slice(4,-1).trim(), ctx, d + 1, vis) || '');
      const age = calcAge(rawDob, state.currentDateIso);
      return age !== null ? String(age) : '—';
    }
    if (c.startsWith('birthdayNames(') && c.endsWith(')')) {
      const segs = c.slice(14,-1).trim().split(':');
      const arrName = (segs[0] || '').trim().replace(/^arrays\\./, '');
      const dobField = (segs[1] || 'dob').trim() || 'dob';
      return findBirthdayItems(state.data.arrays[arrName] || [], state.currentDateIso, dobField)
        .map(x => String(x.name || x.title || x.id || '').trim()).filter(Boolean).join(', ');
    }
    if (c.startsWith('birthdayCount(') && c.endsWith(')')) {
      const segs = c.slice(14,-1).trim().split(':');
      const arrName = (segs[0] || '').trim().replace(/^arrays\\./, '');
      const dobField = (segs[1] || 'dob').trim() || 'dob';
      return findBirthdayItems(state.data.arrays[arrName] || [], state.currentDateIso, dobField).length;
    }
    const nv = new Set(vis);
    varVisitKeys(c).forEach(k => nv.add(k));
    const parts = c.split('.');
    if (parts[0] === 'variables') return expandLinkedVal(getNested(state.data.variables, parts.slice(1)), ctx, d, nv);
    if (parts[0] === 'arrays') return getNested(state.data.arrays, parts.slice(1));
    if (parts[0] === 'dictionaries') return expandLinkedVal(getNested(state.data.dictionaries, parts.slice(1)), ctx, d, nv);
    if (parts[0] === 'settings') return getNested(state.settings, parts.slice(1));
    return expandLinkedVal(state.data.variables[c], ctx, d, nv);
  }
  function tpl(str, ctx, depth, visited) {
    if (!str) return '';
    const d = depth || 0;
    const vis = visited || new Set();
    const trimmed = String(str).trim();
    if (trimmed.startsWith('asset:') && !trimmed.includes('{{')) { const v = resolvePath(trimmed, ctx, d, vis); return v == null ? '' : String(v); }
    if (trimmed.startsWith('@') && !trimmed.includes('{{')) { const v = resolvePath(trimmed, ctx, d, vis); return v == null ? '' : String(v); }
    if (d >= MAX_LINKED_VAR_DEPTH) return String(str);
    const replaced = String(str).replace(/\\{\\{([^}]+)\\}\\}/g, (_, e) => {
      const te = e.trim();
      const keys = varVisitKeys(te);
      if (keys.some(k => vis.has(k))) return '';
      const nv = new Set(vis); keys.forEach(k => nv.add(k));
      const v = resolvePath(te, ctx, d + 1, nv);
      return v == null ? '' : String(v);
    });
    const tr = replaced.trim();
    if (tr.startsWith('asset:') && !tr.includes(' ')) { const av = resolvePath(tr, ctx, d + 1, vis); return av == null ? replaced : String(av); }
    return replaced;
  }
  function setPath(path, val) {
    const parts = String(path || '').trim().split('.');
    if (parts[0] === 'settings' && parts[1]) {
      state.settings[parts[1]] = ['masterVolume','bgmVolume','sfxVolume'].includes(parts[1]) ? Number(val) : val;
    } else if (parts[0] === 'variables' && parts[1]) {
      state.data.variables[parts[1]] = val;
    } else if (parts[0] === 'dictionaries' && parts.length >= 3) {
      if (!state.data.dictionaries[parts[1]]) state.data.dictionaries[parts[1]] = {};
      state.data.dictionaries[parts[1]][parts[2]] = val;
    }
  }
  function resolveSidebarWidth(raw, fallback) {
    const fb = Math.max(200, Math.min(600, Math.round(Number(fallback) || 300)));
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      return Math.max(200, Math.min(600, Math.round(raw)));
    }
    const trimmed = String(raw ?? '').trim();
    if (!trimmed) return fb;
    let resolved = trimmed;
    if (trimmed.includes('{{')) {
      resolved = tpl(trimmed, {});
    } else if (/^(variables|dictionaries|settings|arrays)\\./.test(trimmed)) {
      const pv = resolvePath(trimmed, {});
      resolved = pv == null ? '' : String(pv);
    }
    const stripped = String(resolved || '').trim().replace(/px$/i, '').trim();
    const n = Number(stripped);
    return Number.isFinite(n) ? Math.max(200, Math.min(600, Math.round(n))) : fb;
  }

  function arrayHasMatchingField(leftPath, rightVal) {
    const lp = String(leftPath || '').trim();
    const rv = String(rightVal || '').trim();
    let arrName = '';
    let field = '';
    let expected = '';
    const dotMatch = /^arrays\\.([^.]+)\\.(.+)$/.exec(lp);
    if (dotMatch) {
      arrName = dotMatch[1];
      field = dotMatch[2];
      expected = rv;
    } else {
      const arrMatch = /^arrays\\.([^.]+)$/.exec(lp);
      arrName = arrMatch ? arrMatch[1] : lp;
      const eqIdx = rv.indexOf('=');
      if (eqIdx === -1) return false;
      field = rv.slice(0, eqIdx).trim();
      expected = rv.slice(eqIdx + 1).trim();
    }
    const list = state.data.arrays[arrName];
    if (!Array.isArray(list) || !field) return false;
    const expLower = expected.toLowerCase();
    return list.some(row => row && typeof row === 'object' && String(row[field] ?? '').trim().toLowerCase() === expLower);
  }

  function evalSingleCond(c, ctx) {
    const l = resolvePath(c.leftPath, ctx);
    const rTrim = String(c.rightValue || '').trim();
    const isDirectPath = /^(variables|arrays|dictionaries|settings)\\./.test(rTrim) && !rTrim.includes('{{');
    const rResolved = isDirectPath ? resolvePath(rTrim, ctx) : tpl(c.rightValue, ctx);
    const r = rResolved == null ? '' : String(rResolved);
    if (c.operator === 'equals') return String(l ?? '') === r;
    if (c.operator === 'not_equals') return String(l ?? '') !== r;
    if (c.operator === 'contains') return String(l ?? '').toLowerCase().includes(r.toLowerCase());
    if (c.operator === 'not_contains') return !String(l ?? '').toLowerCase().includes(r.toLowerCase());
    if (c.operator === 'starts_with') return String(l ?? '').trim().toLowerCase().startsWith(r.trim().toLowerCase());
    if (c.operator === 'ends_with') return String(l ?? '').trim().toLowerCase().endsWith(r.trim().toLowerCase());
    if (c.operator === 'between') {
      const num = Number(l);
      if (!Number.isFinite(num)) return false;
      const rawR = r.trim();
      let aS = '', bS = '';
      const m1 = rawR.match(/^(.+?)\\s*(?:\\.\\.|,)\\s*(.+)$/);
      if (m1) { aS = m1[1].trim(); bS = m1[2].trim(); }
      else {
        const m2 = rawR.match(/^(-?\\d+(?:\\.\\d+)?)\\s*-\\s*(-?\\d+(?:\\.\\d+)?)$/);
        if (!m2) return false;
        aS = m2[1]; bS = m2[2];
      }
      const aN = Number(aS), bN = Number(bS);
      if (!Number.isFinite(aN) || !Number.isFinite(bN)) return false;
      return num >= Math.min(aN, bN) && num <= Math.max(aN, bN);
    }
    if (c.operator === 'gte') return Number(l ?? 0) >= Number(r);
    if (c.operator === 'lte') return Number(l ?? 0) <= Number(r);
    if (c.operator === 'gt') return Number(l ?? 0) > Number(r);
    if (c.operator === 'lt') return Number(l ?? 0) < Number(r);
    if (c.operator === 'not_empty') return !!(l && String(l).trim() !== '');
    if (c.operator === 'is_empty') return !l || String(l).trim() === '';
    if (c.operator === 'array_not_contains_id') return !Array.isArray(l) || !l.some(x => String(x.id) === r);
    if (c.operator === 'array_contains_id') return Array.isArray(l) && l.some(x => String(x.id) === r);
    if (c.operator === 'array_contains_field') return arrayHasMatchingField(c.leftPath, r);
    if (c.operator === 'array_not_contains_field') return !arrayHasMatchingField(c.leftPath, r);
    if (c.operator === 'array_length_gte') return Array.isArray(l) && l.length >= Number(r);
    if (c.operator === 'array_length_lte') return Array.isArray(l) && l.length <= Number(r);
    if (c.operator === 'array_is_empty') return !Array.isArray(l) || l.length === 0;
    if (c.operator === 'array_not_empty') return Array.isArray(l) && l.length > 0;
    if (c.operator === 'dict_has_key') return !!(l && typeof l === 'object' && r in l);
    if (c.operator === 'dict_not_has_key') return !(l && typeof l === 'object' && r in l);
    if (c.operator === 'achievement_unlocked') {
      const achId = String(c.leftPath || '').trim() || r;
      return !!(state.unlockedAchievements && state.unlockedAchievements[achId]);
    }
    if (c.operator === 'is_birthday_today') return isBirthdayOnDate(l, state.currentDateIso);
    if (c.operator === 'array_has_birthday_today') return findBirthdayItems(Array.isArray(l) ? l : [], state.currentDateIso, r || 'dob').length > 0;
    if (c.operator === 'is_desktop_landscape') return getRuntimeViewportMode() === 'desktop_landscape';
    if (c.operator === 'is_mobile_portrait') return getRuntimeViewportMode() === 'mobile_portrait';
    return true;
  }

  function evalConds(conds, ctx, logic) {
    if (!conds || conds.length === 0) return true;
    if (logic === 'any') return conds.some(c => evalSingleCond(c, ctx));
    return conds.every(c => evalSingleCond(c, ctx));
  }

  function isUnlockableUnlocked(rule) {
    if (!rule) return true;
    const hasAch = !!(rule.unlockAchievementId && String(rule.unlockAchievementId).trim());
    const hasCond = !!(rule.unlockConditionPath && String(rule.unlockConditionPath).trim());
    if (!hasAch && !hasCond) return true;
    if (hasAch && !(state.unlockedAchievements && state.unlockedAchievements[rule.unlockAchievementId])) return false;
    if (hasCond) {
      return evalSingleCond({
        leftPath: rule.unlockConditionPath,
        operator: rule.unlockConditionOp || 'gte',
        rightValue: rule.unlockConditionValue || ''
      }, {});
    }
    return true;
  }

  function renderReadingControlsHtml(embedded, opts) {
    const o = opts || {};
    const showAudio = o.showReadingAudio !== false;
    const showDisplay = o.showReadingDisplay !== false;
    const showAuto = o.showReadingAutoPlay !== false;
    const showContrast = o.showReadingContrast !== false;
    const fs = state.settings.fontSize || 'medium';
    const spd = state.settings.textSpeed || 'normal';
    const delay = Number(state.settings.autoPlayDelaySec ?? 2.5);
    const btnStyle = (active) => 'padding:5px 10px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (active ? THEME.accentColor : 'var(--sc-border,#cbd5e1)') + ';background:' + (active ? THEME.accentColor : 'transparent') + ';color:' + (active ? ACCENT_INK : 'inherit') + ';';
    const themes = Array.isArray(PROJECT.gameThemes) ? PROJECT.gameThemes : [];
    const themePickerHtml = themes.length > 1 ? '<div><div style="font-size:12px;font-weight:600;margin-bottom:6px;opacity:0.8;">Color Theme</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' +
      themes.map(gt => {
        const active = (state.settings.activeThemeId === gt.id) || (!state.settings.activeThemeId && gt.theme && gt.theme.accentColor === THEME.accentColor && gt.theme.backgroundColor === THEME.backgroundColor);
        return '<button type="button" data-a11y-theme="'+esc(gt.id)+'" style="display:inline-flex;align-items:center;gap:6px;'+btnStyle(active)+'"><span style="width:10px;height:10px;border-radius:99px;border:1px solid rgba(128,128,128,0.4);background:linear-gradient(135deg,'+esc(gt.theme.backgroundColor)+' 50%,'+esc(gt.theme.accentColor)+' 50%);"></span>'+esc(gt.name)+'</button>';
      }).join('') + '</div></div>' : '';
    const audioHtml = showAudio ? '<div style="display:flex;flex-direction:column;gap:8px;">' +
      [['masterVolume','Master Volume'],['bgmVolume','Music Volume'],['sfxVolume','Sound Effects Volume']].map(([k,l]) => {
        const v = Number(state.settings[k] ?? 80);
        return '<div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:2px;opacity:0.85;"><span>'+l+'</span><span style="font-family:monospace;">'+v+'</span></div><input type="range" min="0" max="100" step="1" value="'+v+'" data-a11y-vol="'+k+'" style="width:100%;" /></div>';
      }).join('') + '</div>' : '';
    const builtInFonts = [
      { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Display)' },
      { value: 'DM Sans', label: 'DM Sans (Clean UI)' },
      { value: 'Inter', label: 'Inter (Modern UI)' },
      { value: 'Space Grotesk', label: 'Space Grotesk (Geometric Tech)' },
      { value: 'Lora', label: 'Lora (Editorial Serif)' },
      { value: 'JetBrains Mono', label: 'JetBrains Mono (Monospace)' }
    ];
    const allFonts = builtInFonts.concat((PROJECT.customFonts || []).filter(cf => cf && cf.fontFamily).map(cf => ({ value: cf.fontFamily, label: (cf.name || cf.fontFamily) + ' (Custom)' })));
    const curFont = state.settings.fontFamily || 'Plus Jakarta Sans';
    const pol = PROJECT.exportPolish || {};
    const isPortStage = PROJECT.screenOrientation === 'portrait' || pol.aspectRatioMode === '9:16';
    const rawW0 = Number(PROJECT.itchWidth) || 0;
    const rawH0 = Number(PROJECT.itchHeight) || 0;
    const minStageDim = rawW0 > 0 && rawH0 > 0 ? Math.min(rawW0, rawH0) : 720;
    const baselineRes = isPortStage
      ? (minStageDim <= 600 ? '540x960' : (minStageDim >= 1350 ? '1440x2560' : (minStageDim >= 980 ? '1080x1920' : '720x1280')))
      : (minStageDim <= 600 ? '960x540' : (minStageDim >= 1350 ? '2560x1440' : (minStageDim >= 980 ? '1920x1080' : '1280x720')));
    const rawRes = String(state.settings.resolution || '').trim();
    const isScaleToken = (v) => v === 'fit' || v === 'fill' || v === 'stretch' || v === 'scale';
    const resOpts = [
      ['960x540','540p Landscape (960 × 540)','Landscape'],
      ['1280x720','720p Landscape (1280 × 720)','Landscape'],
      ['1920x1080','1080p Landscape (1920 × 1080)','Landscape'],
      ['2560x1440','2K Landscape (2560 × 1440)','Landscape'],
      ['540x960','540p Portrait (540 × 960)','Portrait'],
      ['720x1280','720p Portrait (720 × 1280)','Portrait'],
      ['1080x1920','1080p Portrait (1080 × 1920)','Portrait'],
      ['1440x2560','2K Portrait (1440 × 2560)','Portrait']
    ].map(([v,l,g]) => ({ value: v, label: l, group: g }));
    const isUntouchedLegacyPortraitDef = isPortStage && rawRes === '1280x720' && rawW0 > 0 && rawH0 > rawW0;
    const curRes = (!isUntouchedLegacyPortraitDef && resOpts.some(o => o.value === rawRes)) ? rawRes : baselineRes;
    const scaleOpts = [['fit','Fit Window'],['fill','Fill (Full Screen)'],['stretch','Stretch (Scale to Fill)'],['scale','Exact Virtual Scale (Keep Ratio)']].map(([v,l]) => ({ value: v, label: l }));
    const curScale = isScaleToken(state.settings.screenScaleMode)
      ? state.settings.screenScaleMode
      : (isScaleToken(rawRes) ? rawRes : (isScaleToken(pol.screenScaleMode) ? pol.screenScaleMode : 'fit'));
    const curMobSetting = String((state.settings && state.settings.mobileUiScale) || (pol.mobileUiScale) || 'auto').trim();
    const resWidthMatch = /^(\\d+)x(\\d+)$/.exec(curRes);
    const mobStageW = resWidthMatch
      ? Number(resWidthMatch[1])
      : (rawW0 || (isPortStage ? 540 : 1280));
    const autoMobVal = mobStageW >= 1600 ? 1.85 : (mobStageW >= 1100 ? 1.4 : 1.15);
    const isAutoMob = !curMobSetting || curMobSetting === 'auto';
    const curMobNum = isAutoMob ? autoMobVal : Math.min(2.5, Math.max(1, Number(curMobSetting) || autoMobVal));
    const mobZoomLabel = (Math.abs(curMobNum - 1) < 0.001 && !isAutoMob) ? '1.00× (Exact)' : (curMobNum.toFixed(2) + '×' + (isAutoMob ? ' (Auto)' : ''));
    const curDeskSetting = String((state.settings && state.settings.desktopUiScale) || pol.desktopUiScale || '1').trim();
    const parsedDeskVal = Number(curDeskSetting);
    const isDefaultDesk = !curDeskSetting || curDeskSetting === '1' || curDeskSetting === 'auto' || !Number.isFinite(parsedDeskVal) || parsedDeskVal <= 0 || Math.abs(parsedDeskVal - 1) < 0.001;
    const curDeskNum = isDefaultDesk ? 1 : Math.min(2.2, Math.max(0.8, parsedDeskVal));
    const deskZoomLabel = isDefaultDesk ? '1.00× (Default)' : (curDeskNum.toFixed(2) + '×');
    const resMatch = resOpts.find(o => o.value === curRes) || resOpts[1];
    const scaleMatch = scaleOpts.find(o => o.value === curScale) || scaleOpts[0];
    const fontMatch = allFonts.find(o => o.value === curFont) || allFonts[0];
    if (showDisplay) {
      renderedSelectConfigs['__a11y_res'] = { kind: 'a11y-res', title: 'Screen Resolution', value: curRes, options: resOpts };
      renderedSelectConfigs['__a11y_scale'] = { kind: 'a11y-scale', title: 'Screen Scaling', value: curScale, options: scaleOpts };
      renderedSelectConfigs['__a11y_font'] = { kind: 'a11y-font', title: 'Font Type', value: curFont, options: allFonts };
    }
    const chevSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;opacity:0.7;" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    const deskSliderHtml = '<div><div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;margin-bottom:4px;opacity:0.85;"><span>Desktop UI &amp; Font Zoom</span><span style="display:inline-flex;align-items:center;gap:8px;"><span data-a11y-deskscale-val="1" style="font-family:monospace;">'+esc(deskZoomLabel)+'</span>'+(!isDefaultDesk?'<button type="button" data-a11y-deskscale-reset="1" style="background:none;border:none;color:var(--sc-accent);font-size:11px;font-weight:700;cursor:pointer;padding:0;text-decoration:underline;">Reset</button>':'')+'</span></div><input type="range" min="0.8" max="2.2" step="0.05" value="'+curDeskNum.toFixed(2)+'" data-a11y-deskscale="1" aria-label="Desktop UI and Font Zoom" style="width:100%;cursor:pointer;" /><div style="display:flex;justify-content:space-between;font-size:10px;font-family:monospace;opacity:0.6;margin-top:2px;"><span>0.80×</span><span>1.00×</span><span>1.50×</span><span>2.20×</span></div></div>';
    const mobSliderHtml = '<div><div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;margin-bottom:4px;opacity:0.85;"><span>Mobile UI &amp; Font Zoom</span><span style="display:inline-flex;align-items:center;gap:8px;"><span data-a11y-mobscale-val="1" style="font-family:monospace;">'+esc(mobZoomLabel)+'</span>'+(!isAutoMob?'<button type="button" data-a11y-mobscale-reset="1" style="background:none;border:none;color:var(--sc-accent);font-size:11px;font-weight:700;cursor:pointer;padding:0;text-decoration:underline;">Auto</button>':'')+'</span></div><input type="range" min="1" max="2.5" step="0.05" value="'+curMobNum.toFixed(2)+'" data-a11y-mobscale="1" aria-label="Mobile UI and Font Zoom" style="width:100%;cursor:pointer;" /><div style="display:flex;justify-content:space-between;font-size:10px;font-family:monospace;opacity:0.6;margin-top:2px;"><span>1.00×</span><span>1.50×</span><span>2.00×</span><span>2.50×</span></div></div>';
    const displayHtml = showDisplay ? '<div style="display:flex;flex-direction:column;gap:10px;"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">' +
      '<div class="field"><label>Screen Resolution</label><button type="button" class="sc-select-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="'+((openSelectMenu&&openSelectMenu.key==='__a11y_res')?'true':'false')+'" data-sc-select-trigger="__a11y_res" data-a11y-res="1"><span class="sc-select-trigger-label">'+esc(resMatch?resMatch.label:curRes)+'</span>'+chevSvg+'</button></div>' +
      '<div class="field"><label>Screen Scaling</label><button type="button" class="sc-select-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="'+((openSelectMenu&&openSelectMenu.key==='__a11y_scale')?'true':'false')+'" data-sc-select-trigger="__a11y_scale" data-a11y-scale="1"><span class="sc-select-trigger-label">'+esc(scaleMatch?scaleMatch.label:curScale)+'</span>'+chevSvg+'</button></div>' +
      '<div class="field"><label>Font Type</label><button type="button" class="sc-select-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="'+((openSelectMenu&&openSelectMenu.key==='__a11y_font')?'true':'false')+'" data-sc-select-trigger="__a11y_font" data-a11y-font="1"><span class="sc-select-trigger-label">'+esc(fontMatch?fontMatch.label:curFont)+'</span>'+chevSvg+'</button></div></div>' +
      deskSliderHtml + mobSliderHtml + '</div>' : '';
    return '<div style="display:flex;flex-direction:column;gap:12px;">' +
      audioHtml +
      displayHtml +
      themePickerHtml +
      '<div><div style="font-size:12px;font-weight:600;margin-bottom:6px;opacity:0.8;">Text Size</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' +
      [['small','Small'],['medium','Normal'],['large','Large'],['xlarge','XL']].map(([k,l]) => '<button type="button" data-a11y-fontsize="'+k+'" style="'+btnStyle(fs===k)+'">'+l+'</button>').join('') +
      '</div></div>' +
      (showAuto ? '<div><div style="font-size:12px;font-weight:600;margin-bottom:6px;opacity:0.8;">Dialogue Text Speed</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' +
      [['slow','Slow'],['normal','Normal'],['fast','Fast'],['instant','Instant']].map(([k,l]) => '<button type="button" data-a11y-speed="'+k+'" style="'+btnStyle(spd===k)+'">'+l+'</button>').join('') +
      '</div></div>' +
      '<div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:4px;opacity:0.8;"><span>Auto-Play Advance Delay</span><span>'+delay.toFixed(1)+'s</span></div>' +
      '<input type="range" min="1" max="6" step="0.5" value="'+delay+'" data-a11y-delay="1" style="width:100%;" /></div>' : '') +
      (showContrast ? '<label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input type="checkbox" data-a11y-hc="1"'+(state.settings.highContrast?' checked':'')+'/> High-Contrast Mode (stronger borders &amp; contrast)</label>' +
      '<label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input type="checkbox" data-a11y-rm="1"'+(state.settings.reducedMotion?' checked':'')+'/> Reduced Motion &amp; Particles</label>' : '') +
      (embedded ? '' : '<div style="font-size:11px;opacity:0.7;">Tip: Use Auto and Skip buttons directly on Dialogue Runner widgets.</div>') +
      '</div>';
  }

  function runActions(actions, scene, ctx, depth) {
    if ((depth || 0) > 6) return;
    const list = actions || [];
    for (let idx = 0; idx < list.length; idx++) {
      const a = list[idx];
      if (a.type === 'wait') {
        const rest = list.slice(idx + 1);
        if (rest.length > 0) {
          setTimeout(() => {
            const activeSc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
            runActions(rest, activeSc, ctx, (depth || 0) + 1);
            render();
          }, Math.max(50, Math.round((Number(a.delaySec) || 1) * 1000)));
        }
        return;
      }
      if (a.type === 'confirm_dialog') {
        const rest = list.slice(idx + 1);
        pendingConfirm = {
          title: tpl(a.confirmTitle || 'Confirm Action', ctx) || 'Confirm Action',
          message: tpl(a.confirmMessage || 'Are you sure you want to continue?', ctx) || 'Are you sure you want to continue?',
          okLabel: tpl(a.confirmOkLabel || 'Confirm', ctx) || 'Confirm',
          cancelLabel: tpl(a.confirmCancelLabel || 'Cancel', ctx) || 'Cancel',
          onConfirm: () => {
            pendingConfirm = null;
            const activeSc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
            runActions(rest, activeSc, ctx, (depth || 0) + 1);
            render();
          },
          onCancel: () => {
            pendingConfirm = null;
            if (a.cancelEventName) {
              const activeSc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
              fireEvents(activeSc, 'on_custom_event', { eventName: a.cancelEventName }, ctx, (depth || 0) + 1);
            }
            render();
          }
        };
        return;
      }
      if (a.type === 'prompt_input_dialog') {
        const rest = list.slice(idx + 1);
        const defVal = a.valueExpr ? tpl(a.valueExpr, ctx) : '';
        pendingPrompt = {
          title: tpl(a.confirmTitle || 'Enter Value', ctx) || 'Enter Value',
          message: tpl(a.confirmMessage || '', ctx) || '',
          placeholder: tpl(a.promptPlaceholder || 'Type here...', ctx) || 'Type here...',
          defaultValue: defVal,
          okLabel: tpl(a.confirmOkLabel || 'Submit', ctx) || 'Submit',
          cancelLabel: tpl(a.confirmCancelLabel || 'Cancel', ctx) || 'Cancel',
          onSubmit: (typedVal) => {
            pendingPrompt = null;
            if (a.targetPath) setPath(a.targetPath, typedVal);
            const activeSc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
            runActions(rest, activeSc, Object.assign({}, ctx || {}, { inputValue: typedVal }), (depth || 0) + 1);
            evalAutoAchievements();
            render();
          },
          onCancel: () => {
            pendingPrompt = null;
            if (a.cancelEventName) {
              const activeSc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
              fireEvents(activeSc, 'on_custom_event', { eventName: a.cancelEventName }, ctx, (depth || 0) + 1);
            }
            render();
          }
        };
        return;
      }
      const applyActionLimits = (val, minV, maxV, defaultFloorZero) => {
        if (!Number.isFinite(val)) return 0;
        const hasMin = typeof minV === 'number' && Number.isFinite(minV);
        const hasMax = typeof maxV === 'number' && Number.isFinite(maxV);
        let lo = hasMin ? minV : (defaultFloorZero ? 0 : undefined);
        let hi = hasMax ? maxV : undefined;
        if (lo !== undefined && hi !== undefined && lo > hi) { const t = lo; lo = hi; hi = t; }
        let r = val;
        if (lo !== undefined) r = Math.max(lo, r);
        if (hi !== undefined) r = Math.min(hi, r);
        return r;
      };
      if (a.type === 'go_to_scene' && a.targetSceneId) { navigateToScene(a.targetSceneId); }
      if (a.type === 'go_back_scene') {
        const curIdx = typeof state.sceneHistoryIndex === 'number' ? state.sceneHistoryIndex : ((state.sceneHistory || []).length - 1);
        if (Array.isArray(state.sceneHistory) && curIdx > 0) {
          navigateToScene('__prev_scene__');
        } else if (a.fallbackSceneId && PROJECT.scenes.some(s => s.id === a.fallbackSceneId)) {
          navigateToScene(a.fallbackSceneId);
        }
      }
      if (a.type === 'set_value' && a.targetPath) {
        let resolvedVal = a.valueExpr === '@clickedItem' ? ctx.clickedItem : tpl(a.valueExpr, ctx);
        if (typeof resolvedVal === 'string' && resolvedVal.trim() !== '' && Number.isFinite(Number(resolvedVal))) {
          resolvedVal = Number(resolvedVal);
        }
        if (typeof resolvedVal === 'number' && Number.isFinite(resolvedVal) && (typeof a.minVal === 'number' || typeof a.maxVal === 'number')) {
          resolvedVal = applyActionLimits(resolvedVal, a.minVal, a.maxVal, false);
        }
        setPath(a.targetPath, resolvedVal);
      }
      if (a.type === 'add_number' && a.targetPath) {
        const cur = Number(resolvePath(a.targetPath, ctx) || 0), d = Number(tpl(a.deltaExpr || '0', ctx));
        if (Number.isFinite(d)) setPath(a.targetPath, applyActionLimits(cur + d, a.minVal, a.maxVal, true));
      }
      if (a.type === 'compute_math' && a.targetPath && a.formulaExpr) {
        setPath(a.targetPath, applyActionLimits(evalMath(tpl(a.formulaExpr, ctx)), a.minVal, a.maxVal, false));
      }
      if (a.type === 'set_random_number' && a.targetPath) {
        const lo = Math.min(Number(a.minVal ?? 1), Number(a.maxVal ?? 100));
        const hi = Math.max(Number(a.minVal ?? 1), Number(a.maxVal ?? 100));
        setPath(a.targetPath, Math.floor(Math.random() * (hi - lo + 1)) + lo);
      }
      if (a.type === 'weighted_choice') {
        const picked = pickWeighted(a.choices || []);
        if (picked) {
          if (a.targetPath) setPath(a.targetPath, picked.value !== '' && Number.isFinite(Number(picked.value)) ? Number(picked.value) : picked.value);
          if (a.messageExpr) notice = tpl(a.messageExpr, Object.assign({}, ctx, { choiceLabel: picked.label, choiceValue: picked.value }));
        }
      }
      if (a.type === 'for_each_array' && a.arrayName) {
        const arr = state.data.arrays[a.arrayName] || [];
        if (a.itemField) {
          arr.forEach(row => {
            const vStr = tpl(a.valueExpr || '0', Object.assign({}, ctx, { loopItem: row }));
            const cur = Number(row[a.itemField] || 0), vn = Number(vStr);
            if (a.loopOp === 'add' && Number.isFinite(vn)) row[a.itemField] = applyActionLimits(cur + vn, a.minVal, a.maxVal, false);
            else if (a.loopOp === 'multiply' && Number.isFinite(vn)) row[a.itemField] = applyActionLimits(Math.round(cur * vn * 100) / 100, a.minVal, a.maxVal, false);
            else row[a.itemField] = vStr !== '' && Number.isFinite(vn) ? applyActionLimits(vn, a.minVal, a.maxVal, false) : vStr;
          });
        } else if (a.targetPath) {
          let acc = Number(resolvePath(a.targetPath, ctx) || 0);
          arr.forEach(row => { const vn = Number(tpl(a.valueExpr || '0', Object.assign({}, ctx, { loopItem: row }))); if (Number.isFinite(vn)) acc += vn; });
          setPath(a.targetPath, applyActionLimits(acc, a.minVal, a.maxVal, true));
        }
      }
      if (a.type === 'update_array_items' && a.arrayName && a.itemField) {
        const arr = state.data.arrays[a.arrayName] || [];
        const mf = (a.matchField || '').trim();
        const mv = mf ? String(tpl(a.matchValueExpr || '', ctx) || '') : '';
        const op = a.loopOp || 'set';
        arr.forEach(row => {
          if (mf && String(row[mf] == null ? '' : row[mf]) !== mv) return;
          const vStr = tpl(a.valueExpr || '', Object.assign({}, ctx, { loopItem: row }));
          const curVal = row[a.itemField];
          const cur = Number(curVal || 0), vn = Number(vStr);
          if (op === 'add' && Number.isFinite(vn)) row[a.itemField] = applyActionLimits((Number.isFinite(cur) ? cur : 0) + vn, a.minVal, a.maxVal, false);
          else if (op === 'multiply' && Number.isFinite(vn)) row[a.itemField] = applyActionLimits(Math.round((Number.isFinite(cur) ? cur : 0) * vn * 100) / 100, a.minVal, a.maxVal, false);
          else if (typeof curVal === 'boolean' && (vStr.trim() === 'true' || vStr.trim() === 'false')) row[a.itemField] = vStr.trim() === 'true';
          else if (vStr.trim() !== '' && Number.isFinite(vn) && typeof curVal !== 'string') row[a.itemField] = applyActionLimits(vn, a.minVal, a.maxVal, false);
          else row[a.itemField] = vStr;
        });
      }
      if (a.type === 'sort_array' && a.arrayName) {
        const arr = state.data.arrays[a.arrayName];
        const sf = resolveSortField(a.itemField || 'name');
        if (sf && Array.isArray(arr) && arr.length > 1) {
          state.data.arrays[a.arrayName] = sortRecordsList(arr, sf, a.sortDirection === 'desc' ? 'desc' : 'asc');
        }
      }
      if (a.type === 'shuffle_array' && a.arrayName) {
        const arr = state.data.arrays[a.arrayName];
        if (Array.isArray(arr) && arr.length > 1) {
          const copy = arr.slice();
          for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
          }
          state.data.arrays[a.arrayName] = copy;
        }
      }
      if (a.type === 'clear_array' && a.arrayName) {
        state.data.arrays[a.arrayName] = [];
      }
      if (a.type === 'pick_random_from_array' && a.arrayName) {
        const srcArrName = String(a.arrayName || '').trim().replace(/^arrays\\./, '');
        const arr = state.data.arrays[srcArrName];
        if (Array.isArray(arr) && arr.length > 0) {
          const mf = String(a.matchField || '').trim();
          const mv = mf ? String(tpl(a.matchValueExpr || '', ctx) || '').trim() : '';
          let pool = arr.slice();
          if (mf && mv !== '') {
            pool = pool.filter(r => r && String(r[mf] == null ? '' : r[mf]).trim() === mv);
          }
          const tgtArr = String(a.targetArrayName || '').trim().replace(/^arrays\\./, '');
          const explicitEx = String(a.excludeArrayName || '').trim().replace(/^arrays\\./, '');
          const exIds = new Set();
          [explicitEx, a.preventDuplicates ? tgtArr : ''].forEach(exName => {
            if (exName && Array.isArray(state.data.arrays[exName])) {
              state.data.arrays[exName].forEach(r => {
                if (r && r.id != null) exIds.add(String(r.id));
              });
            }
          });
          if (exIds.size > 0) pool = pool.filter(r => !r || r.id == null || !exIds.has(String(r.id)));
          if (pool.length > 0) {
            const picked = pool[Math.floor(Math.random() * pool.length)];
            if (a.targetPath) {
              const fld = String(a.itemField || '').trim();
              const val = fld ? (picked[fld] ?? '') : (picked.name ?? picked.id ?? '');
              setPath(a.targetPath, val);
            }
            if (tgtArr && tgtArr !== srcArrName) {
              const dest = state.data.arrays[tgtArr] || (state.data.arrays[tgtArr] = []);
              if (!a.preventDuplicates || picked.id == null || !dest.some(x => String(x.id) === String(picked.id))) {
                dest.push(JSON.parse(JSON.stringify(picked)));
              }
            }
            if (a.removeFromSource) {
              const curSrc = state.data.arrays[srcArrName] || [];
              const pIdx = picked.id != null
                ? curSrc.findIndex(x => x && x.id != null && String(x.id) === String(picked.id))
                : curSrc.indexOf(picked);
              state.data.arrays[srcArrName] = pIdx >= 0
                ? curSrc.filter((_, i) => i !== pIdx)
                : curSrc.filter(x => x !== picked);
            }
          }
        }
      }
      if (a.type === 'compute_array_stat' && a.arrayName && a.targetPath) {
        const arr = Array.isArray(state.data.arrays[a.arrayName]) ? state.data.arrays[a.arrayName] : [];
        const mf = String(a.matchField || '').trim();
        const mv = mf ? String(tpl(a.matchValueExpr || '', ctx) || '').trim() : '';
        const filtered = (mf && mv !== '')
          ? arr.filter(r => r && String(r[mf] == null ? '' : r[mf]).trim() === mv)
          : arr;
        const op = a.statOp || 'sum';
        let statVal = 0;
        if (op === 'count') {
          statVal = filtered.length;
        } else {
          const fld = String(a.itemField || '').trim();
          const nums = filtered.map(r => {
            const raw = fld && r ? r[fld] : undefined;
            const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').replace(/,/g, '').trim());
            return Number.isFinite(n) ? n : NaN;
          }).filter(n => Number.isFinite(n));
          if (nums.length > 0) {
            if (op === 'sum') statVal = Math.round(nums.reduce((s, n) => s + n, 0) * 100) / 100;
            else if (op === 'avg') statVal = Math.round((nums.reduce((s, n) => s + n, 0) / nums.length) * 100) / 100;
            else if (op === 'min') statVal = Math.min.apply(null, nums);
            else if (op === 'max') statVal = Math.max.apply(null, nums);
          }
        }
        setPath(a.targetPath, statVal);
      }
      if (a.type === 'merge_arrays') {
        const tgt = String(a.targetArrayName || a.arrayName || '').trim().replace(/^arrays\\./, '');
        const srcs = (Array.isArray(a.sourceArrays) ? a.sourceArrays : []).map(s => String(s || '').trim().replace(/^arrays\\./, '')).filter(Boolean);
        if (tgt && srcs.length > 0) {
          let merged = resolveMultiArray(srcs[0], srcs.slice(1), !!a.preventDuplicates).map(x => JSON.parse(JSON.stringify(x)));
          const sf = resolveSortField(a.itemField || '');
          if (sf && merged.length > 1) merged = sortRecordsList(merged, sf, a.sortDirection === 'desc' ? 'desc' : 'asc');
          state.data.arrays[tgt] = merged;
        }
      }
      if (a.type === 'copy_item_to_array' && a.arrayName) {
        const src = resolvePath(a.sourceExpr || '@clickedItem', ctx);
        if (src && typeof src === 'object') {
          const arr = state.data.arrays[a.arrayName] || (state.data.arrays[a.arrayName] = []);
          if (!a.preventDuplicates || !arr.some(x => String(x.id) === String(src.id))) arr.push(JSON.parse(JSON.stringify(src)));
        }
      }
      if (a.type === 'move_item_between_arrays' && a.arrayName) {
        const srcArr = String(a.arrayName || '').trim().replace(/^arrays\\./, '');
        const destArr = String(a.targetArrayName || '').trim().replace(/^arrays\\./, '');
        const rawMoved = resolvePath(a.itemIdExpr || '@clickedItem.id', ctx);
        const moveId = rawMoved && typeof rawMoved === 'object' && 'id' in rawMoved
          ? String(rawMoved.id ?? '')
          : String((rawMoved !== undefined && rawMoved !== null && rawMoved !== '' ? rawMoved : tpl(a.itemIdExpr || '@clickedItem.id', ctx)) ?? '');
        if (srcArr && moveId) {
          const curSrc = Array.isArray(state.data.arrays[srcArr]) ? state.data.arrays[srcArr] : [];
          const matchedRec = curSrc.find(x => x && String(x.id ?? '') === moveId)
            || (ctx && ctx.clickedItem && String(ctx.clickedItem.id ?? '') === moveId ? ctx.clickedItem : null);
          state.data.arrays[srcArr] = curSrc.filter(x => !x || String(x.id ?? '') !== moveId);
          if (destArr && destArr !== srcArr && matchedRec) {
            const destList = state.data.arrays[destArr] || (state.data.arrays[destArr] = []);
            const preventDup = a.preventDuplicates !== false;
            if (!preventDup || matchedRec.id == null || !destList.some(x => x && String(x.id) === String(matchedRec.id))) {
              destList.push(JSON.parse(JSON.stringify(matchedRec)));
            }
          }
        }
      }
      if (a.type === 'lookup_array_item' && a.arrayName) {
        const srcArr = String(a.arrayName || '').trim().replace(/^arrays\\./, '');
        const matchField = String(a.matchField || 'id').trim() || 'id';
        const rawMatchExpr = String(a.matchValueExpr || '').trim();
        const resolvedMatch = rawMatchExpr.includes('{{')
          ? tpl(rawMatchExpr, ctx)
          : (/^(variables|dictionaries|settings)\\.|^@|^lookup:/.test(rawMatchExpr) ? resolvePath(rawMatchExpr, ctx) : rawMatchExpr);
        const matchStr = resolvedMatch == null ? '' : String(resolvedMatch);
        const list = Array.isArray(state.data.arrays[srcArr]) ? state.data.arrays[srcArr] : [];
        const matched = list.find(x => x && String(x[matchField] ?? '') === matchStr);
        if (matched) {
          const cloned = JSON.parse(JSON.stringify(matched));
          const tp = String(a.targetPath || '').trim();
          if (tp) {
            const fld = String(a.itemField || '').trim();
            const extracted = fld ? cloned[fld] : (cloned.name !== undefined ? cloned.name : (cloned.id !== undefined ? cloned.id : ''));
            setPath(tp, extracted !== undefined && extracted !== null ? extracted : '');
          }
          const dn = String(a.dictName || '').trim().replace(/^dictionaries\\./, '');
          if (dn) {
            const dkRaw = String(a.dictKeyExpr || '').trim();
            if (dkRaw) {
              const dk = dkRaw.includes('{{') ? tpl(dkRaw, ctx) : (/^(variables|dictionaries|settings)\\.|^@/.test(dkRaw) ? String(resolvePath(dkRaw, ctx) ?? '') : dkRaw);
              if (dk) {
                if (!state.data.dictionaries[dn]) state.data.dictionaries[dn] = {};
                state.data.dictionaries[dn][dk] = cloned;
              }
            } else {
              const flat = {};
              for (const [k, v] of Object.entries(cloned)) {
                if (v !== undefined && v !== null) flat[k] = v;
              }
              state.data.dictionaries[dn] = flat;
            }
          }
        }
      }
      if (a.type === 'reset_array' && a.arrayName) {
        const arrName = String(a.arrayName || '').trim().replace(/^arrays\\./, '');
        if (arrName) {
          const initialList = (PROJECT.data && PROJECT.data.arrays && PROJECT.data.arrays[arrName]) ? PROJECT.data.arrays[arrName] : [];
          state.data.arrays[arrName] = JSON.parse(JSON.stringify(initialList));
        }
      }
      if (a.type === 'clone_array' && a.arrayName && a.targetArrayName) {
        const srcArr = String(a.arrayName || '').trim().replace(/^arrays\\./, '');
        const destArr = String(a.targetArrayName || '').trim().replace(/^arrays\\./, '');
        if (srcArr && destArr) {
          const srcList = Array.isArray(state.data.arrays[srcArr]) ? state.data.arrays[srcArr] : [];
          state.data.arrays[destArr] = JSON.parse(JSON.stringify(srcList));
        }
      }
      if (a.type === 'remove_item_from_array' && a.arrayName) {
        const id = tpl(a.itemIdExpr || '@clickedItem.id', ctx);
        state.data.arrays[a.arrayName] = (state.data.arrays[a.arrayName] || []).filter(x => String(x.id) !== id);
      }
      if (a.type === 'set_dict_entry' && a.dictName) {
        const key = tpl(a.dictKeyExpr || '@clickedItem.id', ctx), val = resolvePath(a.sourceExpr || '@clickedItem', ctx);
        if (!state.data.dictionaries[a.dictName]) state.data.dictionaries[a.dictName] = {};
        if (key) state.data.dictionaries[a.dictName][key] = val && typeof val === 'object' ? JSON.parse(JSON.stringify(val)) : val;
      }
      if (a.type === 'delete_dict_entry' && a.dictName) {
        const key = tpl(a.dictKeyExpr || '@clickedItem.id', ctx);
        if (state.data.dictionaries[a.dictName]) delete state.data.dictionaries[a.dictName][key];
      }
      if (a.type === 'append_record_to_array' && a.arrayName) {
        const rec = { id: 'r_' + Date.now() + Math.random() };
        for (const [k, v] of Object.entries(a.recordTemplate || {})) rec[k] = tpl(v, ctx);
        const arr = state.data.arrays[a.arrayName] || (state.data.arrays[a.arrayName] = []);
        arr.unshift(rec);
      }
      if (a.type === 'set_widget_prop' && a.targetWidgetId && a.propName) {
        if (!state.widgetOverrides[a.targetWidgetId]) state.widgetOverrides[a.targetWidgetId] = {};
        const expr = String(a.propValueExpr || '').trim();
        let rawVal;
        if (!expr.includes('{{') && /^(variables|dictionaries|settings)\\.|^lookup:|^@/.test(expr)) {
          const pv = resolvePath(expr, ctx);
          rawVal = (pv === undefined || pv === null) ? '' : String(pv);
        } else {
          rawVal = tpl(a.propValueExpr || '', ctx);
        }
        if (a.propName === 'visible') {
          state.widgetOverrides[a.targetWidgetId][a.propName] = rawVal !== 'false' && rawVal !== '0';
        } else if (a.propName === 'itemColumns' || a.propName === 'itemColumnsMobile') {
          const parsedCols = parseColCount(rawVal);
          state.widgetOverrides[a.targetWidgetId][a.propName] = parsedCols != null ? parsedCols : (a.propName === 'itemColumnsMobile' ? 1 : 2);
        } else if (a.propName === 'itemLayout') {
          state.widgetOverrides[a.targetWidgetId][a.propName] = resolveCardLayout(rawVal, 'row');
        } else if (a.propName === 'itemImageKey' || a.propName === 'sortByKey') {
          state.widgetOverrides[a.targetWidgetId][a.propName] = String(rawVal || '').trim();
        } else if (a.propName === 'sortDirection') {
          state.widgetOverrides[a.targetWidgetId][a.propName] = parseSortDirToken(rawVal) || String(rawVal || '').trim();
        } else if (a.propName === 'sidebarWidth') {
          state.widgetOverrides[a.targetWidgetId][a.propName] = resolveSidebarWidth(rawVal, 300);
        } else {
          state.widgetOverrides[a.targetWidgetId][a.propName] = rawVal;
        }
      }
      if (a.type === 'open_modal' && a.targetWidgetId) state.openModals[a.targetWidgetId] = true;
      if (a.type === 'close_modal' && a.targetWidgetId) state.openModals[a.targetWidgetId] = false;
      if (a.type === 'open_sidebar' && a.targetWidgetId) { state.openSidebars = state.openSidebars || {}; state.openSidebars[a.targetWidgetId] = true; }
      if (a.type === 'close_sidebar' && a.targetWidgetId) { state.openSidebars = state.openSidebars || {}; state.openSidebars[a.targetWidgetId] = false; }
      if (a.type === 'toggle_sidebar' && a.targetWidgetId) {
        state.openSidebars = state.openSidebars || {};
        const findSbDef = (ws) => {
          for (const it of (ws || [])) {
            if (it.id === a.targetWidgetId) {
              const ov = state.widgetOverrides[it.id] || {};
              return !!(ov.openByDefault !== undefined ? ov.openByDefault : (it.props && it.props.openByDefault));
            }
            if (it.children && it.children.length && findSbDef(it.children)) return true;
          }
          return false;
        };
        const curOpen = (a.targetWidgetId in state.openSidebars) ? !!state.openSidebars[a.targetWidgetId] : findSbDef(scene && scene.widgets);
        state.openSidebars[a.targetWidgetId] = !curOpen;
      }
      if (a.type === 'expand_collapsible' && a.targetWidgetId) { state.openCollapsibles = state.openCollapsibles || {}; state.openCollapsibles[a.targetWidgetId] = true; }
      if (a.type === 'collapse_collapsible' && a.targetWidgetId) { state.openCollapsibles = state.openCollapsibles || {}; state.openCollapsibles[a.targetWidgetId] = false; }
      if (a.type === 'toggle_collapsible' && a.targetWidgetId) {
        state.openCollapsibles = state.openCollapsibles || {};
        const findFoldDef = (ws) => {
          for (const it of (ws || [])) {
            if (it.id === a.targetWidgetId) {
              const ov = state.widgetOverrides[it.id] || {};
              const rawDef = ov.collapsibleDefaultOpen !== undefined ? ov.collapsibleDefaultOpen : (it.props && it.props.collapsibleDefaultOpen);
              return rawDef !== false;
            }
            if (it.children && it.children.length) {
              const nested = findFoldDef(it.children);
              if (nested !== undefined) return nested;
            }
          }
          return undefined;
        };
        const foundDef = findFoldDef(scene && scene.widgets);
        const curFoldOpen = (a.targetWidgetId in state.openCollapsibles) ? !!state.openCollapsibles[a.targetWidgetId] : (foundDef !== undefined ? foundDef : true);
        state.openCollapsibles[a.targetWidgetId] = !curFoldOpen;
      }
      if (a.type === 'set_active_tab' && a.targetWidgetId) state.activeTabs[a.targetWidgetId] = Math.max(0, Number(a.tabIndex || 0));
      if (a.type === 'trigger_event' && a.eventName) {
        fireEvents(scene, 'on_custom_event', { eventName: a.eventName }, ctx, (depth || 0) + 1);
      }
      if (a.type === 'repeat_event' && a.eventName && (depth || 0) < 6) {
        const rawExpr = String(a.repeatCountExpr ?? '1').trim();
        const resolvedCount = rawExpr.includes('{{')
          ? Number(tpl(rawExpr, ctx))
          : (/^(variables|dictionaries|settings)\\.|^@/.test(rawExpr) ? Number(resolvePath(rawExpr, ctx)) : Number(rawExpr));
        const loopCount = Number.isFinite(resolvedCount) ? Math.max(0, Math.min(100, Math.floor(resolvedCount))) : 0;
        for (let iter = 1; iter <= loopCount; iter++) {
          const iterCtx = Object.assign({}, ctx || {}, { repeatIndex: iter });
          fireEvents(scene, 'on_custom_event', { eventName: a.eventName }, iterCtx, (depth || 0) + 1);
        }
      }
      if (a.type === 'advance_date') {
        const prevDate = state.currentDateIso;
        state.currentDateIso = advanceDay(prevDate, a.days || 1);
        notice = 'Date advanced to ' + formatDate(state.currentDateIso);
        if (state.currentDateIso !== prevDate && (depth || 0) < 5) fireEvents(scene, 'on_date_change', {}, ctx, (depth || 0) + 1);
      }
      if (a.type === 'sync_real_date') {
        const prevDate = state.currentDateIso;
        state.currentDateIso = todayIso();
        notice = 'Synced date to ' + formatDate(state.currentDateIso);
        if (state.currentDateIso !== prevDate && (depth || 0) < 5) fireEvents(scene, 'on_date_change', {}, ctx, (depth || 0) + 1);
      }
      if (a.type === 'play_audio' && a.trackId) playTrack(a.trackId);
      if (a.type === 'play_sfx') playSfxTrack(a.sfxTrackId || a.trackId, a.sfxPreset || 'sfx_click');
      if (a.type === 'stop_audio') stopAudio();
      if (a.type === 'screen_shake') triggerShake(a.shakeIntensity || 'medium', a.durationMs || 400);
      if (a.type === 'screen_flash') triggerFlash(a.flashColor || '#ffffff', a.durationMs || 300);
      if (a.type === 'screen_particles') triggerParticles(a.particleEffect || 'confetti', a.durationMs || 2400);
      if (a.type === 'save_slot') saveSlot(a.slotId || 1);
      if (a.type === 'auto_save') {
        try { localStorage.setItem(SAVE_KEY + '_auto', JSON.stringify({ title: PROJECT.title, state: state, savedAtIso: new Date().toISOString() })); } catch(e){}
      }
      if (a.type === 'load_slot') {
        const sid = Math.max(1, Math.min(6, Number(a.slotId || 1) || 1));
        const s = loadSlots()[sid - 1];
        if (s && s.state) {
          state = Object.assign({ activeTabs: {}, openModals: {}, openSidebars: {}, openCollapsibles: {} }, JSON.parse(JSON.stringify(s.state)));
          if (a.targetSceneId && (PROJECT.scenes || []).some(sc => sc.id === a.targetSceneId)) state.currentSceneId = a.targetSceneId;
          lastSceneId = null;
          notice = 'Loaded Save Slot ' + sid + '.';
        } else {
          notice = 'No saved game in Slot ' + sid + '.';
        }
      }
      if (a.type === 'load_auto_save') {
        let s = null;
        try { const raw = localStorage.getItem(SAVE_KEY + '_auto'); if (raw) s = JSON.parse(raw); } catch(e){}
        if (s && s.state) {
          state = Object.assign({ activeTabs: {}, openModals: {}, openSidebars: {}, openCollapsibles: {} }, JSON.parse(JSON.stringify(s.state)));
          if (a.targetSceneId && (PROJECT.scenes || []).some(sc => sc.id === a.targetSceneId)) state.currentSceneId = a.targetSceneId;
          lastSceneId = null;
          notice = 'Loaded Auto-Save.';
        } else {
          notice = 'No auto-save data found.';
        }
      }
      if (a.type === 'reset_game') {
        state = freshState(); lastSceneId = null; gameStartFired = false; pendingPrompt = null; pendingConfirm = null; notice = 'Game reset.';
      }
      if (a.type === 'show_notice') { notice = tpl(a.messageExpr || '', ctx); pushHistory('notice', notice, 'Notice'); }
      if (a.type === 'show_toast') {
        const tid = 't_' + Date.now() + Math.random();
        const tt = tpl(a.toastTitle || 'Achievement Unlocked', ctx), ts = tpl(a.toastSubtitle || '', ctx);
        toasts.push({ id: tid, title: tt, subtitle: ts });
        pushHistory('achievement', ts || tt, tt);
        setTimeout(() => { toasts = toasts.filter(x => x.id !== tid); render(); }, 4500);
      }
      if (a.type === 'floating_text') {
        const txt = tpl(a.floatingTextExpr || '+1', ctx).trim();
        if (txt) {
          const el = document.createElement('div');
          el.className = 'sc-floating-text';
          el.textContent = txt;
          el.style.color = a.floatingColor || '#22c55e';
          el.style.fontSize = a.floatingSize === 'lg' ? '24px' : a.floatingSize === 'sm' ? '14px' : '18px';
          el.style.left = (window.__scLastClickX || window.innerWidth / 2) + 'px';
          el.style.top = (window.__scLastClickY || window.innerHeight * 0.42) + 'px';
          document.body.appendChild(el);
          setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
        }
      }
      if (a.type === 'set_character_expression' && a.targetWidgetId && a.slotIdStr) {
        if (!state.stageStates) state.stageStates = {};
        const prevStage = state.stageStates[a.targetWidgetId] || { expressions: {} };
        const nextExprs = Object.assign({}, prevStage.expressions || {});
        if (a.expressionName) nextExprs[a.slotIdStr] = a.expressionName;
        state.stageStates[a.targetWidgetId] = {
          activeSpeakerSlotId: a.setActiveSpeaker ? a.slotIdStr : prevStage.activeSpeakerSlotId,
          expressions: nextExprs
        };
      }
      if (a.type === 'unlock_achievement' && a.achievementId) {
        if (!state.unlockedAchievements) state.unlockedAchievements = {};
        if (!state.unlockedAchievements[a.achievementId]) {
          const def = (PROJECT.achievements || []).find(x => x.id === a.achievementId);
          state.unlockedAchievements[a.achievementId] = new Date().toISOString();
          const tid = 'ach_' + Date.now() + Math.random();
          toasts.push({
            id: tid,
            title: def ? ((def.category === 'quest' ? 'Quest Completed: ' : 'Achievement Unlocked: ') + def.title) : 'Achievement Unlocked',
            subtitle: def ? (def.rewardText || def.description) : ''
          });
          setTimeout(() => { toasts = toasts.filter(x => x.id !== tid); render(); }, 4500);
          playSfxTrack(null, (def && def.sfxPreset) || 'sfx_levelup');
          fireAchievementUnlockedEvents(a.achievementId, depth);
        }
      }
      if (a.type === 'start_dialogue' && a.targetWidgetId && a.scriptId) {
        const scObj = (PROJECT.dialogueScripts || []).find(x => x.id === a.scriptId);
        if (scObj) {
          if (!state.dialogueStates) state.dialogueStates = {};
          state.dialogueStates[a.targetWidgetId] = { scriptId: scObj.id, currentNodeId: a.startNodeId || scObj.startNodeId };
        }
      }
      if (a.type === 'set_game_theme') {
        state.settings.activeThemeId = tpl(a.themeId || '').trim() || undefined;
        syncActiveTheme();
      }
      if (a.type === 'toggle_boolean' && a.targetPath) {
        const cur = resolvePath(a.targetPath, ctx);
        const isTruthy = cur === true || cur === 1 || String(cur ?? '').trim().toLowerCase() === 'true' || String(cur ?? '').trim() === '1';
        setPath(a.targetPath, !isTruthy);
      }
      if (a.type === 'filter_array' && a.arrayName && a.targetArrayName && a.matchField) {
        const srcName = String(a.arrayName || '').trim().replace(/^arrays\\./, '');
        const dstName = String(a.targetArrayName || '').trim().replace(/^arrays\\./, '');
        const mf = String(a.matchField || '').trim();
        if (srcName && dstName && mf) {
          const srcList = Array.isArray(state.data.arrays[srcName]) ? state.data.arrays[srcName] : [];
          const exp = String(tpl(a.matchValueExpr || '', ctx) ?? '');
          const op = a.filterOperator || 'equals';
          state.data.arrays[dstName] = srcList.filter(row => {
            if (!row || typeof row !== 'object') return false;
            const rawV = row[mf];
            const actS = rawV === undefined || rawV === null ? '' : String(rawV);
            if (op === 'not_equals') return actS.trim().toLowerCase() !== exp.trim().toLowerCase();
            if (op === 'contains') return actS.toLowerCase().includes(exp.toLowerCase());
            if (op === 'not_contains') return !actS.toLowerCase().includes(exp.toLowerCase());
            if (op === 'gte') { const na = Number(rawV), nb = Number(exp); return Number.isFinite(na) && Number.isFinite(nb) && na >= nb; }
            if (op === 'lte') { const na = Number(rawV), nb = Number(exp); return Number.isFinite(na) && Number.isFinite(nb) && na <= nb; }
            return actS.trim().toLowerCase() === exp.trim().toLowerCase();
          }).map(row => JSON.parse(JSON.stringify(row)));
        }
      }
      if (a.type === 'remove_matching_array_items' && a.arrayName && a.matchField) {
        const arrName = String(a.arrayName || '').trim().replace(/^arrays\\./, '');
        const mf = String(a.matchField || '').trim();
        if (arrName && mf) {
          const list = Array.isArray(state.data.arrays[arrName]) ? state.data.arrays[arrName] : [];
          const exp = String(tpl(a.matchValueExpr || '', ctx) ?? '');
          const op = a.filterOperator || 'equals';
          state.data.arrays[arrName] = list.filter(row => {
            if (!row || typeof row !== 'object') return true;
            const rawV = row[mf];
            const actS = rawV === undefined || rawV === null ? '' : String(rawV);
            let matched = false;
            if (op === 'not_equals') matched = actS.trim().toLowerCase() !== exp.trim().toLowerCase();
            else if (op === 'contains') matched = actS.toLowerCase().includes(exp.toLowerCase());
            else if (op === 'not_contains') matched = !actS.toLowerCase().includes(exp.toLowerCase());
            else if (op === 'gte') { const na = Number(rawV), nb = Number(exp); matched = Number.isFinite(na) && Number.isFinite(nb) && na >= nb; }
            else if (op === 'lte') { const na = Number(rawV), nb = Number(exp); matched = Number.isFinite(na) && Number.isFinite(nb) && na <= nb; }
            else matched = actS.trim().toLowerCase() === exp.trim().toLowerCase();
            return !matched;
          });
        }
      }
      if (a.type === 'slice_array' && a.arrayName) {
        const srcName = String(a.arrayName || '').trim().replace(/^arrays\\./, '');
        const dstName = String(a.targetArrayName || '').trim().replace(/^arrays\\./, '') || srcName;
        if (srcName && dstName) {
          const srcList = Array.isArray(state.data.arrays[srcName]) ? state.data.arrays[srcName] : [];
          const mode = a.sliceMode || 'first';
          const cnt = Math.max(0, Math.floor(Number(tpl(a.sliceCountExpr || '5', ctx)) || 0));
          const st = Math.max(0, Math.floor(Number(tpl(a.sliceStartExpr || '0', ctx)) || 0));
          let sliced = [];
          if (mode === 'last') sliced = cnt === 0 ? [] : srcList.slice(-cnt);
          else if (mode === 'range') sliced = srcList.slice(st, st + cnt);
          else sliced = srcList.slice(0, cnt);
          state.data.arrays[dstName] = sliced.map(row => JSON.parse(JSON.stringify(row)));
        }
      }
      if (a.type === 'transform_text' && a.targetPath) {
        const op = a.textOp || 'uppercase';
        let out = '';
        if (op === 'join_array') {
          const arrName = String(a.arrayName || '').trim().replace(/^arrays\\./, '');
          const field = String(a.itemField || 'name').trim() || 'name';
          const sep = a.separator !== undefined ? String(a.separator) : ', ';
          const list = Array.isArray(state.data.arrays[arrName]) ? state.data.arrays[arrName] : [];
          out = list.map(row => {
            if (row && typeof row === 'object') return row[field] == null ? '' : String(row[field]);
            return row == null ? '' : String(row);
          }).filter(s => s.length > 0).join(sep);
        } else {
          const raw = String(tpl(a.valueExpr || '', ctx) ?? '');
          if (op === 'uppercase') out = raw.toUpperCase();
          else if (op === 'lowercase') out = raw.toLowerCase();
          else if (op === 'trim') out = raw.trim();
          else if (op === 'capitalize') out = raw.toLowerCase().replace(/(^|\\s)\\S/g, ch => ch.toUpperCase());
          else if (op === 'replace') {
            const findS = String(tpl(a.searchText || '', ctx) ?? '');
            const replS = String(tpl(a.replaceText || '', ctx) ?? '');
            out = findS ? raw.split(findS).join(replS) : raw;
          } else out = raw;
        }
        setPath(a.targetPath, out);
      }
      if (a.type === 'scroll_to_widget') {
        const targetId = String(a.targetWidgetId || '').trim();
        requestAnimationFrame(() => {
          if (!targetId || targetId === '__top__') {
            const stageEl = document.getElementById('app');
            if (stageEl && stageEl.scrollHeight > stageEl.clientHeight) {
              stageEl.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
          }
          const found = Array.from(document.querySelectorAll('[data-widget-id]')).find(el => el.getAttribute('data-widget-id') === targetId);
          if (found && typeof found.scrollIntoView === 'function') {
            found.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      }
      if (a.type === 'copy_to_clipboard') {
        const textToCopy = tpl(a.valueExpr || '', ctx);
        const fallbackCopy = () => {
          try {
            const ta = document.createElement('textarea');
            ta.value = textToCopy;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            ta.style.pointerEvents = 'none';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          } catch (e) {}
        };
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
        if (a.messageExpr) {
          const fb = tpl(a.messageExpr, ctx).trim();
          if (fb) notice = fb;
        }
      }
      if (a.type === 'control_countdown' && a.targetWidgetId) {
        const wid = String(a.targetWidgetId).trim();
        const actMode = a.countdownAction || 'start';
        const overrideDur = (typeof a.durationSec === 'number' && Number.isFinite(a.durationSec) && a.durationSec > 0) ? Math.floor(a.durationSec) : 0;
        const baseDur = Math.max(1, overrideDur || countdownTotals[wid] || 30);
        if (actMode === 'start') {
          if (overrideDur > 0) {
            countdownTotals[wid] = overrideDur;
            countdownRemaining[wid] = overrideDur;
            countdownFired[wid] = false;
          }
          countdownRunning[wid] = true;
        } else if (actMode === 'pause') {
          countdownRunning[wid] = false;
        } else if (actMode === 'reset') {
          countdownTotals[wid] = baseDur;
          countdownRemaining[wid] = baseDur;
          countdownRunning[wid] = false;
          countdownFired[wid] = false;
        } else if (actMode === 'restart') {
          countdownTotals[wid] = baseDur;
          countdownRemaining[wid] = baseDur;
          countdownRunning[wid] = true;
          countdownFired[wid] = false;
        }
      }
      if (a.type === 'chance_branch' && (depth || 0) < 6) {
        const rawPct = Number(tpl(a.chancePctExpr || '50', ctx));
        const pct = Number.isFinite(rawPct) ? Math.max(0, Math.min(100, rawPct)) : 0;
        const passed = pct >= 100 ? true : pct <= 0 ? false : (Math.random() * 100 < pct);
        const targetEv = String((passed ? a.eventName : a.failEventName) || '').trim();
        if (targetEv) {
          fireEvents(scene, 'on_custom_event', { eventName: targetEv }, ctx, (depth || 0) + 1);
        }
      }
      if (a.type === 'deduplicate_array' && a.arrayName) {
        const arrName = String(a.arrayName).trim().replace(/^arrays\\./, '');
        if (arrName && Array.isArray(state.data.arrays[arrName])) {
          const fld = String(a.matchField || 'id').trim() || 'id';
          const list = state.data.arrays[arrName];
          const seen = new Set();
          if (a.dedupeKeep === 'last') {
            const rev = [];
            for (let k = list.length - 1; k >= 0; k--) {
              const row = list[k];
              const rawKey = row && typeof row === 'object' ? row[fld] : undefined;
              const key = rawKey == null ? '' : String(rawKey).trim();
              if (!key || !seen.has(key)) {
                if (key) seen.add(key);
                rev.push(JSON.parse(JSON.stringify(row)));
              }
            }
            state.data.arrays[arrName] = rev.reverse();
          } else {
            const out = [];
            for (const row of list) {
              const rawKey = row && typeof row === 'object' ? row[fld] : undefined;
              const key = rawKey == null ? '' : String(rawKey).trim();
              if (!key || !seen.has(key)) {
                if (key) seen.add(key);
                out.push(JSON.parse(JSON.stringify(row)));
              }
            }
            state.data.arrays[arrName] = out;
          }
        }
      }
      if (a.type === 'clear_dictionary' && a.dictName) {
        const dName = String(a.dictName).trim().replace(/^dictionaries\\./, '');
        if (dName) state.data.dictionaries[dName] = {};
      }
      if (a.type === 'set_language') {
        const lang = String(tpl(a.languageCode || '', ctx) || '').trim();
        if (lang) state.settings.language = lang;
      }
      if (a.type === 'delete_save_slot') {
        const rawSlot = Number(a.slotId != null ? a.slotId : 1);
        if (rawSlot === 0) {
          try { localStorage.removeItem(SAVE_KEY + '_auto'); } catch(e){}
          notice = 'Deleted Auto-Save slot.';
        } else {
          const sid = Math.max(1, Math.min(12, Math.floor(rawSlot) || 1));
          const slots = loadSlots(Math.max(6, sid));
          slots[sid - 1] = null;
          try { localStorage.setItem(SAVE_KEY, JSON.stringify(slots)); } catch(e){}
          notice = 'Deleted Save Slot ' + sid + '.';
        }
      }
    }
  }

  function fireAchievementUnlockedEvents(achId, depth) {
    if ((depth || 0) >= 4) return;
    const def = (PROJECT.achievements || []).find(x => x.id === achId);
    const activeSc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
    if (!activeSc) return;
    fireEvents(activeSc, 'on_achievement_unlock', { achievementId: achId }, {
      achievementId: achId,
      achievementTitle: (def && def.title) || achId
    }, (depth || 0) + 1);
  }

  function evalAutoAchievements() {
    const defs = PROJECT.achievements || [];
    if (!defs.length) return;
    if (!state.unlockedAchievements) state.unlockedAchievements = {};
    const unlockedNow = [];
    for (const def of defs) {
      if (state.unlockedAchievements[def.id]) continue;
      if (!def.condition || (!def.condition.leftPath && !isViewportCondOp(def.condition.operator))) continue;
      if (evalSingleCond(def.condition, {})) {
        state.unlockedAchievements[def.id] = new Date().toISOString();
        unlockedNow.push(def.id);
        const tid = 'ach_' + Date.now() + Math.random();
        toasts.push({
          id: tid,
          title: (def.category === 'quest' ? 'Quest Completed: ' : 'Achievement Unlocked: ') + def.title,
          subtitle: def.rewardText || def.description
        });
        setTimeout(() => { toasts = toasts.filter(x => x.id !== tid); render(); }, 4500);
        playSfxTrack(null, def.sfxPreset || 'sfx_levelup');
      }
    }
    for (const aid of unlockedNow) {
      fireAchievementUnlockedEvents(aid, 1);
    }
  }

  function fireEvents(scene, triggerType, matcher, ctx, depth) {
    const prevVarsSnap = (!depth && triggerType !== 'on_variable_change')
      ? Object.assign({}, (state.data && state.data.variables) || {})
      : null;
    const combined = (scene.events || []).concat(PROJECT.globalEvents || []);
    const matchWid = (targetWid) => {
      if (!targetWid) return false;
      if (matcher.widgetId && targetWid === matcher.widgetId) return true;
      if (matcher.prefabInstanceId && targetWid === matcher.prefabInstanceId) return true;
      return false;
    };
    for (const ev of combined) {
      if (!ev.enabled || ev.trigger.type !== triggerType) continue;
      if (matcher.eventId && ev.id !== matcher.eventId) continue;
      if ((matcher.widgetId || matcher.prefabInstanceId) && !matchWid(ev.trigger.widgetId)) continue;
      if (triggerType === 'on_hotspot_click' && ev.trigger.hotspotId && ev.trigger.hotspotId !== matcher.hotspotId) continue;
      if (triggerType === 'on_choice_click' && ev.trigger.choiceId && ev.trigger.choiceId !== matcher.choiceId) continue;
      if (triggerType === 'on_key_press' && String(ev.trigger.key || '').toLowerCase() !== String(matcher.key || '').toLowerCase()) continue;
      if (triggerType === 'on_achievement_unlock' && ev.trigger.achievementId && ev.trigger.achievementId !== matcher.achievementId) continue;
      if (triggerType === 'on_variable_change') {
        const targetVar = String(ev.trigger.variablePath || '').trim().replace(/^variables\\./, '');
        const changedVar = String((matcher && matcher.variablePath) || '').trim().replace(/^variables\\./, '');
        if (targetVar && targetVar !== changedVar) continue;
      }
      if (matcher.eventName && ev.trigger.eventName !== matcher.eventName) continue;
      if (evalConds(ev.conditions, ctx, ev.conditionLogic)) runActions(ev.actions, scene, ctx, depth);
      else if (ev.elseActions) runActions(ev.elseActions, scene, ctx, depth);
    }
    if (prevVarsSnap) {
      const nextVars = (state.data && state.data.variables) || {};
      const allKeys = new Set(Object.keys(prevVarsSnap).concat(Object.keys(nextVars)));
      for (const key of allKeys) {
        if (prevVarsSnap[key] !== nextVars[key]) {
          const vp = 'variables.' + key;
          const activeSc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || scene;
          fireEvents(activeSc, 'on_variable_change', { variablePath: vp }, Object.assign({}, ctx || {}, {
            changedVariablePath: vp,
            previousValue: prevVarsSnap[key],
            newValue: nextVars[key]
          }), (depth || 0) + 1);
        }
      }
    }
    if (!depth) evalAutoAchievements();
  }

  function loadSlots(minCount) {
    const count = Math.max(6, Math.min(12, Math.round(Number(minCount) || 6)));
    let arr = [];
    try { const r = localStorage.getItem(SAVE_KEY); if (r) { const p = JSON.parse(r); if (Array.isArray(p)) arr = p; } } catch(e){}
    const targetLen = Math.max(count, arr.length);
    return Array.from({ length: targetLen }, (_, i) => arr[i] || null);
  }
  function saveSlot(sid) {
    const slots = loadSlots(Math.max(6, sid));
    slots[sid-1] = { slotId: sid, title: PROJECT.title, subtitle: formatMoney(state.data.variables.money || 0), inGameDateIso: state.currentDateIso, state: JSON.parse(JSON.stringify(state)) };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(slots)); } catch(e){}
    notice = 'Saved to Slot ' + sid;
  }
  const SAVE_CODE_PREFIX = 'OTGSAVE1:';
  function buildSaveBackupPayload() {
    let autoSave = null;
    try { const r = localStorage.getItem(SAVE_KEY + '_auto'); if (r) autoSave = JSON.parse(r); } catch(e){}
    const allSlots = loadSlots(6);
    return {
      format: 'otg_save_backup_v1',
      projectId: PROJECT.id,
      projectTitle: PROJECT.title,
      exportedAtIso: new Date().toISOString(),
      currentState: JSON.parse(JSON.stringify(state)),
      saveSlots: allSlots.filter(Boolean),
      slots: allSlots,
      autoSave: autoSave
    };
  }
  function encodeSaveCode(payload) {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return SAVE_CODE_PREFIX + btoa(bin);
  }
  function decodeSaveBackup(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return { ok: false, error: 'Save data is empty.' };
    let jsonText = trimmed;
    if (trimmed.startsWith(SAVE_CODE_PREFIX)) {
      try {
        const b64 = trimmed.slice(SAVE_CODE_PREFIX.length).replace(/\\s+/g, '');
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        jsonText = new TextDecoder().decode(bytes);
      } catch(e) { return { ok: false, error: 'Invalid save code.' }; }
    }
    try {
      const parsed = JSON.parse(jsonText);
      const rawSlots = Array.isArray(parsed)
        ? parsed
        : (parsed && Array.isArray(parsed.slots)
            ? parsed.slots
            : (parsed && Array.isArray(parsed.saveSlots) ? parsed.saveSlots : null));
      const restoredCurrentState = (parsed && !Array.isArray(parsed) && parsed.currentState && parsed.currentState.data) ? parsed.currentState : null;
      if (!rawSlots && !restoredCurrentState) return { ok: false, error: 'Invalid save backup format.' };
      const count = Math.max(6, Math.min(12, rawSlots ? rawSlots.length : 6));
      const slots = Array.from({ length: count }, () => null);
      if (rawSlots) {
        rawSlots.forEach((s, i) => {
          if (s && s.state) {
            const idx = (typeof s.slotId === 'number' && s.slotId >= 1 && s.slotId <= 12) ? (s.slotId - 1) : i;
            if (idx >= 0 && idx < slots.length) slots[idx] = Object.assign({}, s, { slotId: idx + 1 });
          }
        });
      }
      const autoSave = (parsed && !Array.isArray(parsed) && parsed.autoSave && parsed.autoSave.state) ? parsed.autoSave : null;
      return { ok: true, slots: slots, currentState: restoredCurrentState, autoSave: autoSave };
    } catch(e) {
      return { ok: false, error: 'Could not parse save backup JSON.' };
    }
  }

  const localInputs = {};
  function normBindPath(raw) {
    let t = String(raw || '').trim();
    if (t.startsWith('{{') && t.endsWith('}}')) t = t.slice(2, -2).trim();
    return t;
  }
  function applyBgOpacity(col, bgOpacity) {
    if (!col) return '';
    if (bgOpacity == null || Number(bgOpacity) >= 100) return col;
    const alpha = Math.max(0, Math.min(1, Number(bgOpacity) / 100));
    const trimmed = String(col).trim();
    const hexM = trimmed.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
    if (hexM) {
      let h = hexM[1];
      if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
      return 'rgba('+r+','+g+','+b+','+Number(alpha.toFixed(3))+')';
    }
    const rgbM = trimmed.match(/^rgba?\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)/i);
    if (rgbM) return 'rgba('+rgbM[1]+','+rgbM[2]+','+rgbM[3]+','+Number(alpha.toFixed(3))+')';
    return 'color-mix(in srgb,'+trimmed+' '+Math.round(alpha*100)+'%,transparent)';
  }
  function containerUnderlayCss(p, defSurf) {
    const surf = p.surface || defSurf || 'transparent';
    const hasOp = p.bgOpacity != null && Number(p.bgOpacity) < 100;
    if (p.glassmorphism) {
      return glassSurfaceCss(p.bgColor || THEME.surfaceColor) + 'color:' + (p.textColor || THEME.textColor) + ';border:1px solid var(--sc-border,#e2e8f0);border-radius:' + THEME_RADIUS + ';';
    }
    if (p.bgColor) {
      return 'background-color:' + esc(applyBgOpacity(p.bgColor, p.bgOpacity)) + ';' + (hasOp || surf !== 'transparent' ? 'border-radius:'+THEME_RADIUS+';' : '');
    }
    const base = surf === 'dark' ? '#0f172a' : surf === 'subtle' ? (IS_DARK_THEME ? '#1e293b' : '#f8fafc') : surf === 'white' ? THEME.surfaceColor : hasOp ? THEME.surfaceColor : '';
    if (!base) return '';
    if (IS_GLASS_THEME && !hasOp && surf !== 'dark') {
      return glassSurfaceCss(base) + 'color:' + THEME.textColor + ';border:1px solid var(--sc-border,#e2e8f0);border-radius:' + THEME_RADIUS + ';';
    }
    const borderCss = surf === 'white' || surf === 'subtle' || surf === 'dark' ? 'border:1px solid var(--sc-border,#e2e8f0);' : '';
    const inkCss = surf === 'dark' ? 'color:#ffffff;' : 'color:'+THEME.textColor+';';
    return 'background-color:' + esc(applyBgOpacity(base, p.bgOpacity)) + ';' + inkCss + borderCss + 'border-radius:' + THEME_RADIUS + ';';
  }
  function resolveRecordFieldVal(row, rawKey) {
    if (!row || typeof row !== 'object') return undefined;
    let cleaned = String(rawKey || '').trim();
    if (!cleaned) return undefined;
    if (cleaned.startsWith('item.')) cleaned = cleaned.slice(5).trim();
    else if (cleaned.startsWith('arrays.')) {
      const segs = cleaned.split('.');
      if (segs.length >= 3) cleaned = segs.slice(2).join('.').trim();
    }
    if (!cleaned) return undefined;
    if (cleaned in row && row[cleaned] !== undefined) return row[cleaned];
    const lower = cleaned.toLowerCase();
    const keys = Object.keys(row);
    const ci = keys.find(k => k.toLowerCase() === lower);
    if (ci !== undefined && row[ci] !== undefined) return row[ci];
    const norm = lower.replace(/[^a-z0-9]/g, '');
    if (norm) {
      const nm = keys.find(k => k.toLowerCase().replace(/[^a-z0-9]/g, '') === norm);
      if (nm !== undefined && row[nm] !== undefined) return row[nm];
    }
    return undefined;
  }
  function sortRecordsList(arr, sortKey, dirMode) {
    const key = String(sortKey || '').trim();
    if (!key || !Array.isArray(arr) || arr.length <= 1) return arr;
    const dir = dirMode === 'desc' ? -1 : 1;
    const pNum = (v) => (typeof v === 'number' ? v : Number(String(v).replace(/,/g, '').trim()));
    return arr.slice().sort((a, b) => {
      const av = resolveRecordFieldVal(a, key), bv = resolveRecordFieldVal(b, key);
      const ae = av === undefined || av === null || av === '';
      const be = bv === undefined || bv === null || bv === '';
      if (ae && be) return 0;
      if (ae) return 1;
      if (be) return -1;
      const an = pNum(av);
      const bn = pNum(bv);
      if (typeof av !== 'boolean' && typeof bv !== 'boolean' && String(av).trim() !== '' && String(bv).trim() !== '' && Number.isFinite(an) && Number.isFinite(bn)) {
        return (an - bn) * dir;
      }
      return String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' }) * dir;
    });
  }
  function resolveMultiArray(primary, extras, dedup) {
    const names = [];
    const seenNames = new Set();
    const addN = (raw) => {
      const c = String(raw || '').trim().replace(/^arrays\\./, '');
      if (!c || seenNames.has(c)) return;
      seenNames.add(c);
      names.push(c);
    };
    addN(primary);
    if (Array.isArray(extras)) extras.forEach(addN);
    if (names.length === 0) return [];
    const arraysMap = (state.data && state.data.arrays) || {};
    if (names.length === 1) {
      const single = arraysMap[names[0]];
      if (!Array.isArray(single)) return [];
      if (!dedup) return single.slice();
      const seenIds = new Set();
      return single.filter(r => {
        if (!r || typeof r !== 'object') return false;
        const ik = r.id != null ? String(r.id) : '';
        if (!ik) return true;
        if (seenIds.has(ik)) return false;
        seenIds.add(ik);
        return true;
      });
    }
    const combined = [];
    const seenIds = new Set();
    names.forEach(an => {
      const rows = arraysMap[an];
      if (!Array.isArray(rows)) return;
      rows.forEach(r => {
        if (!r || typeof r !== 'object') return;
        if (dedup && r.id != null && String(r.id) !== '') {
          const ik = String(r.id);
          if (seenIds.has(ik)) return;
          seenIds.add(ik);
        }
        combined.push(('_sourceArray' in r) ? r : Object.assign({}, r, { _sourceArray: an }));
      });
    });
    return combined;
  }
  function parseSortDirToken(raw) {
    const s = String(raw ?? '').trim().toLowerCase();
    if (!s) return null;
    if (s === 'asc' || s === 'ascending' || s === 'low' || s === 'a-z' || s === 'az' || s === '1') return 'asc';
    if (s === 'desc' || s === 'descending' || s === 'high' || s === 'z-a' || s === 'za' || s === '-1') return 'desc';
    return null;
  }
  function resolveSortDir(rawDir, rawSortKey, widgetType) {
    const rawStr = String(rawDir ?? '').trim();
    if (rawStr) {
      let evaluated = rawStr;
      if (rawStr.includes('{{')) evaluated = tpl(rawStr).trim();
      else if (/^(variables|arrays|dictionaries|settings)\\.|^lookup:/.test(rawStr)) {
        const rv = resolvePath(rawStr);
        evaluated = rv == null ? '' : String(rv).trim();
      }
      const parsed = parseSortDirToken(evaluated);
      if (parsed) return parsed;
    }
    if (widgetType === 'data_table') return 'desc';
    const skRaw = String(rawSortKey || '').trim();
    const isDyn = skRaw.includes('{{') || /^(variables|dictionaries|settings)\\.|^lookup:/.test(skRaw);
    return isDyn ? 'desc' : 'asc';
  }
  function resolveFilterVal(rawExpr) {
    const fe = String(rawExpr || '').trim();
    if (!fe) return '';
    if (fe.includes('{{')) return tpl(fe).trim();
    if (/^(variables|arrays|dictionaries|settings)\\.|^lookup:/.test(fe)) {
      const rv = resolvePath(fe);
      return rv == null ? '' : String(rv).trim();
    }
    return tpl(fe).trim();
  }
  function buildAcceptedLookupSet(targetLower) {
    const accepted = new Set([targetLower]);
    if (targetLower && state.data && state.data.arrays) {
      for (const aList of Object.values(state.data.arrays)) {
        if (!Array.isArray(aList)) continue;
        for (const rec of aList) {
          if (!rec || typeof rec !== 'object') continue;
          const rid = String(rec.id ?? '').trim().toLowerCase();
          const rname = String(rec.name ?? '').trim().toLowerCase();
          const rtitle = String(rec.title ?? '').trim().toLowerCase();
          if ((rid && rid === targetLower) || (rname && rname === targetLower) || (rtitle && rtitle === targetLower)) {
            if (rid) accepted.add(rid);
            if (rname) accepted.add(rname);
            if (rtitle) accepted.add(rtitle);
          }
        }
      }
    }
    return accepted;
  }
  function applyFilterRule(items, field, op, valueExpr, isPrimary) {
    const fk = String(field || '').trim();
    if (!fk) return items;
    const rawExpr = String(valueExpr || '').trim();
    if (!rawExpr) return items;
    const opNorm = op || 'equals';
    const target = resolveFilterVal(rawExpr);
    if (!target) {
      if (!(isPrimary && opNorm === 'equals')) return items;
    }
    const targetLower = target.toLowerCase();
    if (opNorm === 'equals' || opNorm === 'not_equals') {
      const accepted = buildAcceptedLookupSet(targetLower);
      return items.filter(it => {
        const val = String((it && it[fk]) ?? '').trim().toLowerCase();
        const match = accepted.has(val);
        return opNorm === 'not_equals' ? !match : match;
      });
    }
    if (opNorm === 'contains') return items.filter(it => String((it && it[fk]) ?? '').toLowerCase().includes(targetLower));
    if (opNorm === 'not_contains') return items.filter(it => !String((it && it[fk]) ?? '').toLowerCase().includes(targetLower));
    const targetNum = Number(target);
    if (!Number.isFinite(targetNum)) return items;
    return items.filter(it => {
      const n = Number((it && it[fk]) ?? NaN);
      if (!Number.isFinite(n)) return false;
      if (opNorm === 'gte') return n >= targetNum;
      if (opNorm === 'lte') return n <= targetNum;
      if (opNorm === 'gt') return n > targetNum;
      if (opNorm === 'lt') return n < targetNum;
      return true;
    });
  }
  function filterListItems(arr, p, widgetId) {
    if (!Array.isArray(arr)) return [];
    let out = arr.slice();
    const exArrSlug = String(p.excludeArrayName || '').trim().replace(/^arrays\\./, '');
    if (exArrSlug && Array.isArray(state.data.arrays[exArrSlug])) {
      const exIds = new Set();
      state.data.arrays[exArrSlug].forEach(rec => {
        if (rec && rec.id != null) exIds.add(String(rec.id));
      });
      if (exIds.size > 0) {
        out = out.filter(it => it && (it.id == null || !exIds.has(String(it.id))));
      }
    }
    out = applyFilterRule(out, p.filterKey, p.filterOperator || 'equals', p.filterEqualsExpr, true);
    if (Array.isArray(p.extraFilters)) {
      for (const rule of p.extraFilters) {
        const rf = rule && (rule.key || rule.field);
        if (rf && rule.valueExpr) {
          out = applyFilterRule(out, rf, rule.operator || 'equals', rule.valueExpr, false);
        }
      }
    }
    const inlineQ = (widgetId && p.showSearchBar) ? String(widgetSearchQueries[widgetId] || '').trim().toLowerCase() : '';
    const exprQ = p.searchExpr ? resolveFilterVal(p.searchExpr).toLowerCase() : '';
    const searchTerms = [];
    if (inlineQ) searchTerms.push(inlineQ);
    if (exprQ && exprQ !== inlineQ) searchTerms.push(exprQ);
    if (searchTerms.length > 0) {
      const sFields = String(p.searchFields || '').split(/[,\\n]+/).map(s => s.trim()).filter(Boolean);
      out = out.filter(it => {
        if (!it || typeof it !== 'object') return false;
        const keys = sFields.length > 0 ? sFields : Object.keys(it).filter(k => !/photo|image|avatar|portrait|banner|thumb|cover|icon|url/i.test(k));
        const haystack = keys.map(k => {
          const v = it[k];
          if (v == null || typeof v === 'object') return '';
          const s = String(v);
          if (s.startsWith('data:image/') || s.startsWith('asset:') || s.startsWith('http://') || s.startsWith('https://')) return '';
          return s;
        }).join(' ').toLowerCase();
        for (const term of searchTerms) {
          if (!haystack.includes(term)) return false;
        }
        return true;
      });
    }
    const sk = resolveSortField(p.sortByKey);
    if (sk) {
      const dir = resolveSortDir(p.sortDirection, p.sortByKey, p._widgetType || 'data_list');
      out = sortRecordsList(out, sk, dir);
    }
    if (p.maxItems && Number(p.maxItems) > 0) {
      out = out.slice(0, Math.floor(Number(p.maxItems)));
    }
    return out;
  }
  function paginateList(items, widgetId, p) {
    if (!p || !p.paginationEnabled) return null;
    const totalItems = Array.isArray(items) ? items.length : 0;
    const size = Math.max(1, Math.min(200, Math.floor(Number(p.pageSize) || 12)));
    const totalPages = Math.max(1, Math.ceil(totalItems / size));
    const currentPage = Math.max(1, Math.min(totalPages, Math.floor(Number(widgetPages[widgetId]) || 1)));
    const style = p.paginationStyle === 'load_more' ? 'load_more' : 'pages';
    const visibleItems = style === 'load_more'
      ? items.slice(0, currentPage * size)
      : items.slice((currentPage - 1) * size, currentPage * size);
    const remaining = Math.max(0, totalItems - visibleItems.length);
    return {
      visibleItems, currentPage, totalPages, totalItems, pageSize: size, style,
      hasPrev: currentPage > 1, hasNext: currentPage < totalPages, hasMore: remaining > 0, remaining
    };
  }
  function wrapSearchAndPagerHtml(wid, p, bodyHtml, pageInfo) {
    const showSearch = Boolean(p && p.showSearchBar);
    const showPager = Boolean(pageInfo && pageInfo.totalItems > pageInfo.pageSize);
    if (!showSearch && !showPager) return bodyHtml;
    const q = String(widgetSearchQueries[wid] || '');
    const ph = esc((p && p.searchPlaceholder) || 'Search...');
    const searchHtml = showSearch
      ? '<div style="display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:'+THEME_RADIUS+';border:1px solid var(--sc-border,#cbd5e1);background:'+THEME.surfaceColor+';color:'+THEME.textColor+';">' +
          '<span aria-hidden="true" style="opacity:0.6;font-size:13px;">&#128269;</span>' +
          '<input type="text" value="'+esc(q)+'" placeholder="'+ph+'" aria-label="'+ph+'" data-widget-search-input="'+esc(wid)+'" style="flex:1;min-width:0;background:transparent;border:none;outline:none;color:inherit;font-size:13px;"/>' +
          (q ? '<button type="button" data-widget-search-clear="'+esc(wid)+'" aria-label="Clear search" style="background:transparent;border:none;color:inherit;opacity:0.65;cursor:pointer;font-size:14px;padding:0 4px;">&times;</button>' : '') +
        '</div>'
      : '';
    let pagerHtml = '';
    if (showPager) {
      if (pageInfo.style === 'load_more') {
        pagerHtml = pageInfo.hasMore
          ? '<div style="display:flex;align-items:center;justify-content:center;padding-top:4px;"><button type="button" class="btn btn-secondary" data-widget-page-set="'+esc(wid)+'" data-page="'+(pageInfo.currentPage + 1)+'" style="padding:7px 16px;font-size:12px;border-radius:'+THEME_RADIUS+';">Load More ('+pageInfo.remaining+' left)</button></div>'
          : '<div style="text-align:center;font-size:11px;opacity:0.6;">Showing all '+pageInfo.totalItems+' items</div>';
      } else {
        pagerHtml = '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:4px;">' +
          '<button type="button" class="btn btn-secondary" data-widget-page-set="'+esc(wid)+'" data-page="'+(pageInfo.currentPage - 1)+'" '+(pageInfo.hasPrev ? '' : 'disabled')+' style="padding:5px 12px;font-size:12px;">Prev</button>' +
          '<span style="font-size:12px;font-weight:600;opacity:0.8;">Page '+pageInfo.currentPage+' / '+pageInfo.totalPages+' ('+pageInfo.totalItems+')</span>' +
          '<button type="button" class="btn btn-secondary" data-widget-page-set="'+esc(wid)+'" data-page="'+(pageInfo.currentPage + 1)+'" '+(pageInfo.hasNext ? '' : 'disabled')+' style="padding:5px 12px;font-size:12px;">Next</button>' +
        '</div>';
      }
    }
    return '<div style="display:flex;flex-direction:column;gap:10px;width:100%;min-width:0;max-width:100%;">' + searchHtml + bodyHtml + pagerHtml + '</div>';
  }
  function resolveSortField(rawKey) {
    const raw = String(rawKey || '').trim();
    if (!raw) return '';
    if (raw.includes('{{')) return tpl(raw).trim();
    if (raw.startsWith('variables.') || raw.startsWith('dictionaries.') || raw.startsWith('settings.') || raw.startsWith('lookup:')) {
      const v = resolvePath(raw);
      return (v === undefined || v === null) ? '' : String(v).trim();
    }
    return raw;
  }
  const VALID_CARD_LAYOUTS = { row: 'row', card: 'card', portrait_card: 'portrait_card', profile_grid: 'profile_grid', gradient_row: 'gradient_row', wide_photo_bars: 'wide_photo_bars', split_banner_row: 'split_banner_row', vertical_typo_poster: 'vertical_typo_poster' };
  function isDynLayoutExpr(rawLayout) {
    const raw = String(rawLayout || '').trim();
    if (!raw || VALID_CARD_LAYOUTS[raw]) return false;
    return raw.includes('{{') || raw.startsWith('variables.') || raw.startsWith('dictionaries.') || raw.startsWith('settings.') || raw.startsWith('lookup:') || raw.startsWith('@');
  }
  function resolveCardLayout(rawLayout, fallback) {
    const fb = fallback || 'row';
    const raw = String(rawLayout || '').trim();
    if (!raw) return fb;
    if (VALID_CARD_LAYOUTS[raw]) return VALID_CARD_LAYOUTS[raw];
    let val = raw;
    if (raw.includes('{{')) val = tpl(raw).trim();
    else if (raw.startsWith('variables.') || raw.startsWith('dictionaries.') || raw.startsWith('settings.') || raw.startsWith('lookup:')) {
      const rv = resolvePath(raw);
      val = (rv === undefined || rv === null) ? '' : String(rv).trim();
    }
    return VALID_CARD_LAYOUTS[val.toLowerCase()] || fb;
  }
  function parseColCount(v) {
    if (typeof v === 'number') return (Number.isFinite(v) && v > 0) ? Math.max(1, Math.min(9, Math.round(v))) : null;
    const s = String(v == null ? '' : v).trim();
    if (!s) return null;
    const direct = Number(s);
    if (Number.isFinite(direct) && direct > 0) return Math.max(1, Math.min(9, Math.round(direct)));
    const m = /^(\\d+)/.exec(s);
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > 0) return Math.max(1, Math.min(9, Math.round(n)));
    }
    return null;
  }
  function isDynColsExpr(rawCols) {
    if (rawCols == null || typeof rawCols === 'number') return false;
    const s = String(rawCols).trim();
    if (!s || /^[1-9]$/.test(s)) return false;
    return s.includes('{{') || s.startsWith('variables.') || s.startsWith('dictionaries.') || s.startsWith('settings.') || s.startsWith('lookup:') || s.startsWith('@');
  }
  function resolveCardColumns(rawCols) {
    if (rawCols == null || rawCols === '') return null;
    if (typeof rawCols === 'number') return parseColCount(rawCols);
    const s = String(rawCols).trim();
    if (!s) return null;
    let val = s;
    if (s.includes('{{')) val = tpl(s).trim();
    else if (s.startsWith('variables.') || s.startsWith('dictionaries.') || s.startsWith('settings.') || s.startsWith('lookup:')) {
      const rv = resolvePath(s);
      val = (rv === undefined || rv === null) ? '' : String(rv).trim();
    }
    return parseColCount(val);
  }
  const FALLBACK_IMG_KEYS = ['photo','photo1','photo2','photo3','foto','foto1','image','portrait','avatar','logoImage','logo','icon','picture','img'];
  function getItemImg(it, p, allowWhenUnset) {
    if (!it || typeof it !== 'object') return '';
    const k = String((p && p.itemImageKey) || '').trim();
    if (!k && !allowWhenUnset) return '';
    if (k && it[k] != null && String(it[k]).trim() !== '') return tpl(String(it[k]));
    for (const fk of FALLBACK_IMG_KEYS) {
      if (it[fk] != null && String(it[fk]).trim() !== '') return tpl(String(it[fk]));
    }
    for (const v of Object.values(it)) {
      if (typeof v === 'string') {
        const s = v.trim();
        if (s.startsWith('asset:') || s.startsWith('data:image/') || s.startsWith('http://') || s.startsWith('https://')) return tpl(s);
      }
    }
    return '';
  }
  function isContainerType(t) {
    return t === 'vbox' || t === 'hbox' || t === 'grid' || t === 'panel' || t === 'scroll_box' || t === 'tabs' || t === 'modal' || t === 'sidebar' || t === 'collapsible' || t === 'banner';
  }
  function textWrapCss(tw, isContainer) {
    if (tw === 'wrap') return 'white-space:normal;overflow-wrap:break-word;word-break:normal;';
    if (tw === 'break_all') return 'white-space:normal;overflow-wrap:anywhere;word-break:break-word;';
    if (tw === 'nowrap') return isContainer ? 'white-space:nowrap;' : 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    return '';
  }
  function customCss(p, isContainer, inheritedTw) {
    let s = '';
    if (p.glassmorphism) s += glassSurfaceCss(p.bgColor);
    else if (p.bgColor) s += 'background-color:' + esc(applyBgOpacity(p.bgColor, p.bgOpacity)) + ';';
    if (p.textColor) s += 'color:' + esc(p.textColor) + ';';
    if (p.fontFamily) s += "font-family:'" + esc(p.fontFamily) + "',system-ui,sans-serif;";
    if (p.opacity != null && p.opacity < 100) s += 'opacity:' + Math.max(0, Math.min(1, Number(p.opacity) / 100)) + ';';
    if (p.borderOff || (p.borderWidth != null && Number(p.borderWidth) === 0)) s += 'border:none!important;';
    else if (p.borderWidth != null && Number(p.borderWidth) > 0) s += 'border:' + Number(p.borderWidth) + 'px solid ' + esc(p.borderColor || '#cbd5e1') + ';';
    else if (p.borderColor) s += 'border-color:' + esc(p.borderColor) + ';';
    if (p.borderRadiusPx != null) s += 'border-radius:' + Number(p.borderRadiusPx) + 'px;';
    if (p.shadow === 'sm') s += 'box-shadow:0 1px 3px rgba(15,23,42,0.12);';
    else if (p.shadow === 'md') s += 'box-shadow:0 6px 18px rgba(15,23,42,0.14);';
    else if (p.shadow === 'lg') s += 'box-shadow:0 16px 36px rgba(15,23,42,0.2);';
    if (p.textAlign) s += 'text-align:' + esc(p.textAlign) + ';';
    if (p.fontSizePx != null && Number(p.fontSizePx) > 0) s += 'font-size:calc(' + Number(p.fontSizePx) + 'px * var(--sc-font-scale, 1));';
    if (p.fontWeight) s += 'font-weight:' + (p.fontWeight === 'bold' ? '700' : p.fontWeight === 'semibold' ? '600' : p.fontWeight === 'medium' ? '500' : '400') + ';';
    const effTw = p.textWrap || inheritedTw || '';
    s += textWrapCss(effTw, isContainer);
    return s;
  }

  function extractChart(p) {
    const maxVal = Math.max(1, Number(p.chartMax ?? 100));
    const raw = p.chartSourcePath ? resolvePath(p.chartSourcePath) : undefined;
    const keysStr = String(p.chartKeys || 'vocal,dance,charm,stamina').trim();
    if (Array.isArray(raw)) {
      const pair = keysStr.includes(':') ? keysStr.split(':').map(x => x.trim()) : ['name', keysStr.split(',')[0].trim() || 'score'];
      return raw.slice(0, 8).map((it, idx) => ({
        label: String((it && it[pair[0]]) ?? ('Item ' + (idx + 1))),
        value: Number.isFinite(Number(it && it[pair[1]])) ? Number(it[pair[1]]) : 0,
        max: maxVal
      }));
    }
    const obj = (raw && typeof raw === 'object') ? raw : null;
    return keysStr.split(',').map(x => x.trim()).filter(Boolean).map(f => {
      const rv = obj ? obj[f] : state.data.variables[f];
      return { label: f.charAt(0).toUpperCase() + f.slice(1), value: Number.isFinite(Number(rv)) ? Number(rv) : 0, max: maxVal };
    });
  }

  function getHboxChildAlign(c) {
    const cp = (c && c.props) || {};
    if (c.type === 'button' && !cp.fullWidth) return cp.buttonAlign || ((cp.textAlign === 'center' || cp.textAlign === 'right') ? cp.textAlign : 'left');
    if (c.type === 'image') return cp.imageAlign || ((cp.textAlign === 'center' || cp.textAlign === 'right') ? cp.textAlign : 'left');
    if (c.type === 'select' && !cp.fullWidth) return (cp.textAlign === 'center' || cp.textAlign === 'right') ? cp.textAlign : 'left';
    if (c.type === 'stat_counter') return cp.statAlign || ((cp.textAlign === 'center' || cp.textAlign === 'right') ? cp.textAlign : 'left');
    return 'left';
  }
  let _hboxSuppressAutoMl = false;
  let _inHorizScroll = false;
  function renderWidget(w, inHbox, inheritedTw) {
    const inHorizScroll = _inHorizScroll;
    _inHorizScroll = false;
    const rawHtml = renderWidgetCore(w, inHbox, inheritedTw);
    if (!rawHtml) return '';
    const html = (rawHtml.charAt(0) === '<' && rawHtml.indexOf('data-widget-id=') === -1)
      ? rawHtml.replace(/^<([a-zA-Z0-9-]+)/, '<$1 data-widget-id="' + esc(w.id) + '"')
      : rawHtml;
    if (inHbox || inHorizScroll) return html;
    const spProps = Object.assign({}, w.props, state.widgetOverrides[w.id] || {});
    const stickyPos = spProps.stickyPosition;
    if (stickyPos !== 'top' && stickyPos !== 'bottom') return html;
    const offPx = Math.max(0, Math.min(120, Math.round(Number(spProps.stickyOffsetPx) || 0)));
    const edgeCss = stickyPos === 'top' ? ('top:' + offPx + 'px;') : ('bottom:' + offPx + 'px;');
    return '<div data-sticky-position="' + esc(stickyPos) + '" style="width:100%;min-width:0;position:sticky;' + edgeCss + 'z-index:40;">' + html + '</div>';
  }
  function renderWidgetCore(w, inHbox, inheritedTw) {
    const suppressAutoMl = Boolean(inHbox && _hboxSuppressAutoMl);
    _hboxSuppressAutoMl = false;
    const p = Object.assign({}, w.props, state.widgetOverrides[w.id] || {});
    if (p.visible === false) return '';
    if (!isRespVisible(p.responsiveVisibility)) return '';
    if (p.visibleCondition && (p.visibleCondition.leftPath || isViewportCondOp(p.visibleCondition.operator)) && !evalSingleCond(p.visibleCondition, {})) return '';
    const isCont = isContainerType(w.type);
    const effTw = p.textWrap || inheritedTw || '';
    const twAttr = ' data-text-wrap="'+esc(effTw||'default')+'"';
    const twCss = textWrapCss(effTw, false);
    const anim = (isSceneEnterRender && p.enterAnimation && p.enterAnimation !== 'none') ? ' sc-anim-' + p.enterAnimation : '';
    const cs = customCss(p, isCont, effTw);
    const pfAttr = w.prefabInstanceId ? ' data-prefab-instance-id="'+esc(w.prefabInstanceId)+'"' : '';
    const childrenHtml = w.type === 'hbox' ? '' : (w.children || []).map(c => renderWidget(c, false, effTw)).join('');

    if (w.type === 'vbox') {
      const vAlign = p.align === 'center' ? 'center' : p.align === 'end' ? 'flex-end' : p.align === 'stretch' ? 'stretch' : 'flex-start';
      return '<div class="'+anim+'"'+twAttr+' style="width:100%;min-width:0;max-width:100%;display:flex;flex-direction:column;align-items:'+vAlign+';gap:'+(p.gap||12)+'px;padding:'+(p.padding||0)+'px;'+containerUnderlayCss(p,'transparent')+cs+'">'+childrenHtml+'</div>';
    }
    if (w.type === 'hbox') {
      const hJust = p.justify === 'between' ? 'space-between' : p.justify === 'center' ? 'center' : p.justify === 'end' ? 'flex-end' : ((!p.justify || p.justify === 'start') && p.textAlign === 'right') ? 'flex-end' : ((!p.justify || p.justify === 'start') && p.textAlign === 'center') ? 'center' : 'flex-start';
      let seenRightHbox = false;
      const hChildrenHtml = (w.children || []).map(c => {
        _hboxSuppressAutoMl = seenRightHbox;
        const cHtml = renderWidget(c, true, effTw);
        _hboxSuppressAutoMl = false;
        if (cHtml && getHboxChildAlign(c) === 'right') seenRightHbox = true;
        return cHtml;
      }).join('');
      return '<div class="'+anim+'"'+twAttr+' style="width:100%;min-width:0;max-width:100%;display:flex;flex-direction:row;flex-wrap:'+(p.wrap===false?'nowrap':'wrap')+';gap:'+(p.gap||12)+'px;padding:'+(p.padding||0)+'px;align-items:'+(p.align||'center')+';justify-content:'+hJust+';'+containerUnderlayCss(p,'transparent')+cs+'">'+hChildrenHtml+'</div>';
    }
    if (w.type === 'grid') {
      const gCols = Math.max(1, Math.min(9, Number(p.columns || p.itemColumns) || 2));
      return '<div class="'+anim+'"'+twAttr+' style="width:100%;min-width:0;max-width:100%;display:grid;grid-template-columns:repeat('+gCols+',minmax(0,1fr));gap:'+(p.gap||16)+'px;padding:'+(p.padding||0)+'px;'+containerUnderlayCss(p,'transparent')+cs+'">'+childrenHtml+'</div>';
    }
    if (w.type === 'panel') {
      return '<div class="'+(p.surface==='subtle'?'panel-subtle':'panel')+anim+'"'+twAttr+' data-hover-widget="'+w.id+'"'+pfAttr+' style="width:100%;gap:'+(p.gap||12)+'px;padding:'+(p.padding||16)+'px;'+containerUnderlayCss(p,'white')+cs+'">'+childrenHtml+'</div>';
    }
    if (w.type === 'scroll_box') {
      const sbMaxH = Math.max(80, Math.min(1100, Math.round(Number(p.maxHeight) || 260)));
      const sbMaxW = (p.maxWidth !== undefined && p.maxWidth !== null && Number(p.maxWidth) > 0) ? Math.max(120, Math.min(2400, Math.round(Number(p.maxWidth)))) : 0;
      const sbMaxWCss = sbMaxW ? ('max-width:' + sbMaxW + 'px;') : '';
      if (p.scrollDirection === 'horizontal') {
        const horizKids = (w.children || []).map(c => {
          const isContainerChild = c.type === 'vbox' || c.type === 'panel' || c.type === 'banner' || c.type === 'grid';
          _inHorizScroll = true;
          const childHtml = renderWidget(c, false, effTw);
          _inHorizScroll = false;
          return '<div style="flex:0 0 auto;'+(isContainerChild?'min-width:260px;':'')+'">'+childHtml+'</div>';
        }).join('');
        return '<div class="panel'+anim+'"'+twAttr+' data-scroll-direction="horizontal" style="width:100%;'+sbMaxWCss+'display:flex;flex-direction:row;flex-wrap:nowrap;align-items:stretch;gap:'+(p.gap||10)+'px;padding:'+(p.padding||12)+'px;overflow-x:auto;overflow-y:hidden;'+containerUnderlayCss(p,'white')+cs+'">'+horizKids+'</div>';
      }
      return '<div class="panel'+anim+'"'+twAttr+' data-scroll-direction="vertical" style="width:100%;'+sbMaxWCss+'gap:'+(p.gap||10)+'px;padding:'+(p.padding||12)+'px;max-height:'+sbMaxH+'px;overflow-y:auto;'+containerUnderlayCss(p,'white')+cs+'">'+childrenHtml+'</div>';
    }
    if (w.type === 'tabs') {
      const kids = w.children || [];
      const labels = (p.tabLabels && p.tabLabels.length) ? p.tabLabels : kids.map((c, i) => c.name || ('Tab '+(i+1)));
      const count = Math.max(labels.length, kids.length);
      const active = Math.min(Math.max(0, state.activeTabs[w.id] ?? p.defaultTabIndex ?? 0), Math.max(0, count - 1));
      return '<div class="panel'+anim+'"'+twAttr+' style="width:100%;overflow:clip;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'"><div class="tabs-bar">'+
        Array.from({length: count}, (_, i) => '<button type="button" class="tab-btn'+(i===active?' active':'')+'" data-tab-widget="'+w.id+'" data-tab-idx="'+i+'">'+esc(labels[i]||('Tab '+(i+1)))+'</button>').join('')+
        '</div><div style="padding:'+(p.padding||16)+'px;">'+(kids[active] ? renderWidget(kids[active], false, effTw) : '')+'</div></div>';
    }
    if (w.type === 'modal') {
      // Lifted to top-level #sc-modal-layer on document.body in render() so backdrop fills 100vw x 100vh.
      return '';
    }
    if (w.type === 'sidebar') {
      if (p.sidebarShowTrigger === false) return '';
      const sbSide = p.sidebarSide === 'right' ? 'right' : 'left';
      const sbMap = state.openSidebars || {};
      const sbOpen = (w.id in sbMap) ? !!sbMap[w.id] : !!p.openByDefault;
      const sbLabel = tpl((typeof p.sidebarTriggerLabel === 'string' && p.sidebarTriggerLabel.trim()) ? p.sidebarTriggerLabel : '☰ Menu') || '☰ Menu';
      const sbJust = p.textAlign === 'right' ? 'flex-end' : p.textAlign === 'center' ? 'center' : (sbSide === 'right' && !p.textAlign ? 'flex-end' : 'flex-start');
      const wrapStyle = inHbox ? 'display:inline-flex;align-items:center;flex-shrink:0;' : ('display:flex;align-items:center;width:100%;justify-content:' + sbJust + ';');
      return '<div style="' + wrapStyle + '"><button type="button" class="btn btn-secondary" data-toggle-sidebar="' + esc(w.id) + '" data-sidebar-side="' + sbSide + '" aria-expanded="' + (sbOpen ? 'true' : 'false') + '" style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;font-size:calc(13px * var(--sc-font-scale, 1));font-weight:600;">' + esc(sbLabel) + '</button></div>';
    }
    if (w.type === 'collapsible') {
      const defOpen = p.collapsibleDefaultOpen !== false;
      const foldMap = state.openCollapsibles || {};
      const isFoldOpen = (w.id in foldMap) ? !!foldMap[w.id] : defOpen;
      const foldTitle = tpl((typeof p.collapsibleTitle === 'string' && p.collapsibleTitle.trim()) ? p.collapsibleTitle : (w.name || 'Foldable Section'));
      const foldSub = typeof p.collapsibleSubtitle === 'string' && p.collapsibleSubtitle.trim() ? tpl(p.collapsibleSubtitle) : '';
      return '<div class="collapsible-box' + anim + '"' + twAttr + ' data-collapsible-id="' + esc(w.id) + '" data-collapsible-open="' + (isFoldOpen ? 'true' : 'false') + '" style="' + containerUnderlayCss(p, 'white') + cs + '">' +
        '<button type="button" class="collapsible-head" data-toggle-collapsible="' + esc(w.id) + '" aria-expanded="' + (isFoldOpen ? 'true' : 'false') + '" style="border-bottom:' + (isFoldOpen ? '1px solid var(--sc-border, #e2e8f0)' : 'none') + ';">' +
        '<span class="collapsible-chevron' + (isFoldOpen ? ' open' : '') + '" aria-hidden="true">&#9656;</span>' +
        '<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;">' +
        '<span style="font-size:calc(14px * var(--sc-font-scale, 1));font-weight:600;line-height:1.3;">' + esc(foldTitle) + '</span>' +
        (foldSub ? '<span style="font-size:calc(12px * var(--sc-font-scale, 1));opacity:0.7;line-height:1.3;">' + esc(foldSub) + '</span>' : '') +
        '</span></button>' +
        (isFoldOpen ? '<div class="collapsible-body" data-collapsible-body="' + esc(w.id) + '" style="gap:' + (p.gap ?? 10) + 'px;padding:' + (p.padding ?? 14) + 'px;">' + childrenHtml + '</div>' : '') +
        '</div>';
    }
    if (w.type === 'banner') {
      const img = tpl(p.imageUrl);
      const bH = Number(p.minHeight) || 200;
      const useFade = Boolean(p.bannerBottomFade);
      const fadeCol = p.bannerFadeColor || THEME.backgroundColor;
      const fadeStr = Math.max(20, Math.min(90, Number(p.bannerFadeStrength ?? 55)));
      const fadeOverlay = useFade ? '<div style="position:absolute;inset:0;pointer-events:none;background:linear-gradient(to bottom,transparent '+(100-fadeStr)+'%, '+esc(fadeCol)+' 100%);"></div>' : '';
      const fadeNoBorder = useFade && !(p.borderWidth != null && Number(p.borderWidth) > 0) ? 'border:none;' : '';
      if (p.bannerUnderlayMode) {
        const overlap = Math.max(0, Math.min(180, Number(p.bannerOverlayOffset ?? 72)));
        const bPad = p.padding != null ? Number(p.padding) : 20;
        const bAlign = p.align === 'center' ? 'center' : p.align === 'end' ? 'flex-end' : p.align === 'stretch' ? 'stretch' : 'flex-start';
        return '<div class="'+anim+'"'+twAttr+' data-banner-underlay="true" style="position:relative;width:100%;min-width:0;max-width:100%;">'+
          '<div class="banner" style="width:100%;height:'+bH+'px;min-height:'+bH+'px;padding:0;border-radius:'+THEME_RADIUS+';'+fadeNoBorder+cs+'">'+(img?'<img src="'+img+'" alt=""/>':'')+'<div class="banner-scrim" style="background:linear-gradient(to top,rgba(2,6,23,0.65),rgba(2,6,23,0.22),transparent);"></div>'+fadeOverlay+'</div>'+
          '<div style="position:relative;z-index:2;margin-top:-'+overlap+'px;padding:0 '+bPad+'px 8px;display:flex;flex-direction:column;align-items:'+bAlign+';gap:'+(p.gap||10)+'px;min-width:0;max-width:100%;">'+childrenHtml+'</div>'+
          '</div>';
      }
      return '<div class="banner'+anim+'"'+twAttr+' data-banner-underlay="false" style="width:100%;min-height:'+bH+'px;padding:'+(p.padding||24)+'px;border-radius:'+THEME_RADIUS+';'+fadeNoBorder+cs+'">'+(img?'<img src="'+img+'" alt=""/>':'')+'<div class="banner-scrim"></div>'+fadeOverlay+'<div class="banner-inner">'+childrenHtml+'</div></div>';
    }
    if (w.type === 'spacer') {
      if (p.spacerDirection === 'vertical') {
        const spW = Math.max(4, Math.min(800, Number(p.spacerWidth != null ? p.spacerWidth : 24) || 24));
        const divColV = p.borderColor ? esc(p.borderColor) : 'rgba(148,163,184,0.45)';
        return '<div data-spacer-direction="vertical" aria-hidden="true" style="width:'+spW+'px;flex:0 0 '+spW+'px;align-self:stretch;min-height:20px;display:flex;align-items:center;justify-content:center;'+cs+'">'+(p.showDivider?'<div style="width:1px;align-self:stretch;min-height:20px;background:'+divColV+';"></div>':'')+'</div>';
      }
      const divColH = p.borderColor ? esc(p.borderColor) : '#e2e8f0';
      return '<div data-spacer-direction="horizontal" aria-hidden="true" style="width:100%;height:'+(p.spacerHeight||20)+'px;display:flex;align-items:center;'+cs+'">'+(p.showDivider?'<hr style="width:100%;border:none;border-top:1px solid '+divColH+';"/>':'')+'</div>';
    }
    if (w.type === 'divider') {
      const lStyle = p.dividerStyle === 'dashed' ? 'dashed' : p.dividerStyle === 'dotted' ? 'dotted' : 'solid';
      const lbl = esc(tpl(p.dividerLabel || '').trim());
      const lCol = esc(p.borderColor || 'rgba(148,163,184,0.45)');
      const tCol = esc(p.textColor || THEME.textColor || '#64748b');
      const tOp = p.textColor ? '1' : '0.72';
      return '<div data-testid="runtime-divider" role="separator" class="'+anim+'" style="width:100%;display:flex;align-items:center;gap:12px;padding:8px 0;'+cs+'">'+
        '<div style="flex:1;border-top:1px '+lStyle+' '+lCol+';"></div>'+
        (lbl ? '<span style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:'+tCol+';opacity:'+tOp+';flex-shrink:0;">'+lbl+'</span><div style="flex:1;border-top:1px '+lStyle+' '+lCol+';"></div>' : '')+
        '</div>';
    }
    if (w.type === 'callout') {
      const tone = p.calloutTone || 'info';
      const pal = tone === 'success'
        ? { accent: '#16a34a', bg: 'rgba(22,163,74,0.10)', border: 'rgba(22,163,74,0.35)', icon: '✓' }
        : tone === 'warning'
          ? { accent: '#d97706', bg: 'rgba(217,119,6,0.12)', border: 'rgba(217,119,6,0.40)', icon: '!' }
          : tone === 'danger'
            ? { accent: '#dc2626', bg: 'rgba(220,38,38,0.10)', border: 'rgba(220,38,38,0.35)', icon: '✕' }
            : { accent: '#2563eb', bg: 'rgba(37,99,235,0.10)', border: 'rgba(37,99,235,0.35)', icon: 'i' };
      const titleTxt = esc(tpl(p.calloutTitle || '').trim());
      const bodyTxt = esc(tpl(p.text || ''));
      const bgCol = esc(p.bgColor || pal.bg);
      const bdCol = esc(p.borderColor || pal.border);
      const acCol = esc(p.borderColor || pal.accent);
      const titleCol = esc(p.textColor || pal.accent);
      const bodyCol = esc(p.textColor || THEME.textColor || '#1e293b');
      return '<div data-testid="runtime-callout" data-callout-tone="'+esc(tone)+'" role="note" class="'+anim+'" style="width:100%;border-radius:10px;padding:12px 16px;display:flex;align-items:flex-start;gap:12px;text-align:left;background:'+bgCol+';border:1px solid '+bdCol+';border-left:4px solid '+acCol+';'+cs+'">'+
        '<span aria-hidden="true" style="margin-top:2px;display:inline-flex;width:20px;height:20px;flex-shrink:0;align-items:center;justify-content:center;border-radius:9999px;font-size:12px;font-weight:700;color:#ffffff;background:'+pal.accent+';">'+pal.icon+'</span>'+
        '<div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:4px;">'+
          (titleTxt ? '<div style="font-size:14px;font-weight:700;line-height:1.35;color:'+titleCol+';">'+titleTxt+'</div>' : '')+
          (bodyTxt ? '<div style="font-size:14px;line-height:1.5;white-space:pre-line;color:'+bodyCol+';">'+bodyTxt+'</div>' : '')+
        '</div></div>';
    }
    if (w.type === 'text') {
      const t = esc(tpl(p.text));
      const tag = p.textVariant === 'h1' ? 'h1' : p.textVariant === 'h2' ? 'h2' : p.textVariant === 'h3' ? 'h3' : 'p';
      const style = (p.textVariant === 'caption' ? 'font-size:calc(12px * var(--sc-font-scale, 1));opacity:0.75;' : '') + (p.bgColor ? 'padding:6px 10px;border-radius:8px;' : '');
      return '<'+tag+' class="'+anim+'"'+twAttr+' style="min-width:0;max-width:100%;text-align:'+(p.textAlign||p.align||'left')+';'+style+cs+'" data-click-widget="'+w.id+'" data-hover-widget="'+w.id+'"'+pfAttr+'>'+t+'</'+tag+'>';
    }
    if (w.type === 'dialogue_box') {
      const rawSpk = tpl(p.speakerExpr);
      const rawTxt = tpl(p.text);
      if (rawTxt && rawTxt.trim() && lastDialogueBoxLines[w.id] !== (rawSpk + '::' + rawTxt)) {
        lastDialogueBoxLines[w.id] = rawSpk + '::' + rawTxt;
        pushHistory('dialogue', rawTxt.trim(), rawSpk ? rawSpk.trim() : '');
      }
      const spk = esc(rawSpk);
      const txt = esc(rawTxt);
      return '<div class="dialogue-box'+anim+'"'+twAttr+' style="min-width:0;max-width:100%;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'" data-click-widget="'+w.id+'" data-hover-widget="'+w.id+'"'+pfAttr+'>'+(spk?'<div class="dialogue-speaker" style="color:'+(p.textColor||THEME.accentColor)+';">'+spk+'</div>':'')+'<p style="line-height:1.6;min-width:0;max-width:100%;'+twCss+'">'+txt+'</p></div>';
    }
    if (w.type === 'choice_menu') {
      const opts = p.choiceOptions || [];
      return '<div class="'+anim+'"'+twAttr+' style="min-width:0;max-width:100%;display:flex;flex-direction:column;gap:8px;'+cs+'">'+opts.map(opt => {
        let unlocked = true;
        if (opt.conditionPath) unlocked = evalSingleCond({ leftPath: opt.conditionPath, operator: opt.conditionOp || 'gte', rightValue: opt.conditionValue || '' }, {});
        if (!unlocked && opt.hideIfLocked) return '';
        const lbl = esc(tpl(opt.label));
        return '<button type="button" class="choice-btn" style="min-width:0;max-width:100%;background:'+(p.bgColor||THEME.surfaceColor)+';color:'+(p.textColor||THEME.textColor)+';border-radius:'+THEME_RADIUS+';'+(p.fontFamily?"font-family:'"+esc(p.fontFamily)+"',sans-serif;":'')+'" '+(unlocked?'':'disabled')+' data-choice-widget="'+w.id+'" data-choice-id="'+esc(opt.id)+'" data-choice-label="'+lbl+'"><span style="min-width:0;flex:1;'+twCss+'">'+lbl+'</span>'+(unlocked?'':'<span style="font-size:12px;opacity:0.7;">Locked</span>')+'</button>';
      }).join('')+'</div>';
    }
    if (w.type === 'countdown_timer') {
      const total = Math.max(1, Number(countdownTotals[w.id] || p.durationSec) || 30);
      if (!(w.id in countdownRemaining)) countdownRemaining[w.id] = total;
      const rem = Math.max(0, countdownRemaining[w.id]);
      const isRun = !!countdownRunning[w.id];
      const mm = String(Math.floor(rem / 60)).padStart(2, '0'), ss = String(rem % 60).padStart(2, '0');
      const pct = Math.max(0, Math.min(100, Math.round((rem / total) * 100)));
      const startBtn = (!isRun && rem > 0)
        ? '<button type="button" data-countdown-start="'+esc(w.id)+'" style="padding:2px 8px;border:none;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;background:'+THEME.accentColor+';color:'+ACCENT_INK+';">Start</button>'
        : '';
      return '<div data-testid="runtime-countdown-'+esc(w.id)+'" class="panel'+anim+'" style="padding:12px 16px;gap:8px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><strong>'+esc(tpl(p.fieldLabel||w.name))+'</strong><div style="display:flex;align-items:center;gap:8px;"><span style="font-family:monospace;font-weight:700;font-size:16px;">'+mm+':'+ss+'</span>'+startBtn+'</div></div>'+(p.showProgressBar!==false?'<div style="height:8px;background:var(--sc-track,rgba(148,163,184,0.22));border-radius:99px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:'+THEME.accentColor+';"></div></div>':'')+'</div>';
    }
    const hoverCls = (eff) => eff === 'lift_zoom' ? ' sc-hover-lift-zoom' : eff === 'zoom' ? ' sc-hover-zoom' : eff === 'lift' ? ' sc-hover-lift' : eff === 'glow' ? ' sc-hover-glow' : '';
    const resolveCardColors = (props, isBar) => {
      const customBg = String(props.itemCardBgColor || '').trim();
      const widgetBg = String(props.bgColor || '').trim();
      const explicitTxt = String(props.textColor || '').trim();
      if (isBar) {
        const defDark = (typeof isBar === 'string' && isBar.trim()) ? isBar.trim() : '#24262b';
        const bg = customBg || widgetBg || defDark;
        return { bg, text: explicitTxt || getContrastInk(bg) };
      }
      const bg = customBg || widgetBg || ('var(--sc-surface,' + THEME.surfaceColor + ')');
      const text = explicitTxt || (customBg ? getContrastInk(customBg) : THEME.textColor);
      return { bg, text };
    };
    if (w.type === 'item_grid') {
      const baseGridArr = (Array.isArray(p.extraDataSources) && p.extraDataSources.length > 0)
        ? resolveMultiArray(p.dataSource, p.extraDataSources, false)
        : (resolvePath(p.dataSource) || []);
      const filteredGrid = filterListItems(baseGridArr, Object.assign({}, p, { _widgetType: 'item_grid' }), w.id);
      const gridPageInfo = paginateList(filteredGrid, w.id, p);
      const arr = gridPageInfo ? gridPageInfo.visibleItems : filteredGrid;
      if (!Array.isArray(arr) || !arr.length) {
        return wrapSearchAndPagerHtml(w.id, p, '<p style="font-size:13px;opacity:0.7;'+cs+'">'+esc(p.emptyText||'Inventory empty.')+'</p>', gridPageInfo);
      }
      const itemGridLayout = resolveCardLayout(p.itemLayout, 'card');
      const isPC = itemGridLayout === 'portrait_card';
      const isWideBars = itemGridLayout === 'wide_photo_bars';
      const isPhotoBars = isWideBars;
      const hCls = hoverCls(p.hoverEffect || (isPC || isPhotoBars ? 'lift_zoom' : 'none'));
      const gFit = p.imageFit === 'contain' ? 'contain' : 'cover';
      const gPos = p.imagePosition === 'top' ? 'center top' : p.imagePosition === 'bottom' ? 'center bottom' : ((isPC || isPhotoBars) && p.imageOrientation !== 'landscape' ? 'center top' : 'center center');
      const cardCol = resolveCardColors(p, isPhotoBars);
      const resolveGridCols = () => {
        if (getRuntimeViewportMode() === 'mobile_portrait') {
          const mobCols = resolveCardColumns(p.itemColumnsMobile);
          if (mobCols != null) return mobCols;
        }
        return resolveCardColumns(p.itemColumns ?? p.columns) || 4;
      };
      const gridBodyHtml = (() => {
        if (isPhotoBars) {
          const cols = resolveGridCols();
          const alignCfg = listAlignCss(cols, 18, p.dataListAlign);
          const asp = '16/9';
          const pRad = p.itemRowShape === 'pill' ? '24px' : p.itemRowShape === 'rounded' ? '20px' : p.itemRowShape === 'square' ? '4px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : '16px');
          const bRad = p.itemRowShape === 'pill' ? '9999px' : p.itemRowShape === 'rounded' ? '14px' : p.itemRowShape === 'square' ? '4px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : '10px');
          return '<div class="'+anim+'"'+twAttr+' data-item-layout="'+itemGridLayout+'" data-card-align="'+alignCfg.align+'" style="'+alignCfg.containerCss+cs+'">'+arr.map((it, idx) => {
            const title = esc(it[p.itemTitleKey || 'name'] || ('Item ' + (idx+1)));
            const sub = p.itemSubtitleKey && it[p.itemSubtitleKey] ? esc(it[p.itemSubtitleKey]) : '';
            const badge = p.itemBadgeKey && it[p.itemBadgeKey] ? esc(it[p.itemBadgeKey]) : '';
            const meta = p.itemMetaKey && it[p.itemMetaKey] != null ? esc(it[p.itemMetaKey]) : '';
            const secBar = sub || badge || meta;
            const img = getItemImg(it, p, true);
            const qty = p.itemQtyKey ? it[p.itemQtyKey] : null;
            return '<button type="button" class="'+hCls.trim()+'" style="'+alignCfg.itemCss+'display:flex;flex-direction:column;gap:8px;background:transparent;border:none;padding:0;text-align:center;cursor:pointer;--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
              '<div style="position:relative;width:100%;aspect-ratio:'+asp+';border-radius:'+pRad+';overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,0.18);background:rgba(15,23,42,0.18);">'+(img?'<img class="sc-hover-img" src="'+img+'" alt="'+title+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:'+gFit+';object-position:'+gPos+';display:block;"/>':'')+(qty!=null?'<span class="item-qty" style="background:'+THEME.accentColor+';color:'+ACCENT_INK+';">×'+esc(qty)+'</span>':'')+'</div>'+
              '<div class="sc-autofit-text"'+twAttr+' data-autofit-max="15" data-autofit-min="8.5" style="width:100%;min-height:38px;display:flex;align-items:center;justify-content:center;padding:6px 12px;border-radius:'+bRad+';background:'+cardCol.bg+';color:'+cardCol.text+';font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+title+'</span></div>'+
              (secBar ? '<div class="sc-autofit-text"'+twAttr+' data-autofit-max="12" data-autofit-min="8" style="width:100%;min-height:30px;display:flex;align-items:center;justify-content:center;padding:4px 12px;border-radius:'+bRad+';background:'+cardCol.bg+';color:'+cardCol.text+';font-size:12px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;opacity:0.95;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+secBar+'</span></div>' : '')+
              '</button>';
          }).join('')+'</div>';
        }
        if (isPC) {
          const cols = resolveGridCols();
          const alignCfg = listAlignCss(cols, 16, p.dataListAlign);
          const asp = p.imageOrientation === 'landscape' ? '16/9' : p.imageOrientation === 'square' ? '1/1' : '3/4';
          const pcAlign = p.textAlign === 'center' ? 'center' : p.textAlign === 'right' ? 'right' : 'left';
          const pcJust = pcAlign === 'center' ? 'center' : pcAlign === 'right' ? 'flex-end' : 'flex-start';
          const pcCtaJust = pcAlign === 'center' ? 'center' : 'flex-end';
          return '<div class="'+anim+'"'+twAttr+' data-card-align="'+alignCfg.align+'" style="'+alignCfg.containerCss+cs+'">'+arr.map((it, idx) => {
            const title = esc(it[p.itemTitleKey || 'name'] || ('Item ' + (idx+1)));
            const sub = p.itemSubtitleKey && it[p.itemSubtitleKey] ? esc(it[p.itemSubtitleKey]) : '';
            const badge = p.itemBadgeKey && it[p.itemBadgeKey] ? esc(it[p.itemBadgeKey]) : '';
            const meta = p.itemMetaKey && it[p.itemMetaKey] != null ? esc(it[p.itemMetaKey]) : '';
            const img = getItemImg(it, p, true);
            const qty = p.itemQtyKey ? it[p.itemQtyKey] : null;
            return '<button type="button" class="portrait-card'+hCls+'" style="'+alignCfg.itemCss+'text-align:'+pcAlign+';background:'+cardCol.bg+';color:'+cardCol.text+';border:none;border-radius:'+THEME_RADIUS+';--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
              '<div class="portrait-card-thumb" style="aspect-ratio:'+asp+';">'+(img?'<img class="sc-hover-img" src="'+img+'" alt="'+title+'" style="width:100%;height:100%;object-fit:'+gFit+';object-position:'+gPos+';display:block;"/>':'')+(qty!=null?'<span class="item-qty" style="background:'+THEME.accentColor+';color:'+ACCENT_INK+';">×'+esc(qty)+'</span>':'')+'</div>'+
              '<div class="portrait-card-body" style="text-align:'+pcAlign+';align-items:'+pcJust+';">'+((title||meta)?'<div style="width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:'+pcJust+';gap:8px;font-size:11px;">'+(title?'<span class="portrait-card-badge sc-autofit-text sc-wrap-text"'+twAttr+' data-autofit-max="15" data-autofit-min="9.5" style="font-size:calc(15px * var(--sc-font-scale, 1));line-height:1.3;padding:3px 9px;background:color-mix(in srgb,'+THEME.accentColor+' 18%,transparent);color:'+THEME.accentColor+';"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+title+'</span></span>':'')+(meta?'<span style="opacity:0.65;'+twCss+'">'+meta+'</span>':'')+'</div>':'')+
              (sub?'<div class="sc-autofit-text"'+twAttr+' data-autofit-max="10" data-autofit-min="8" style="width:100%;font-size:calc(10px * var(--sc-font-scale, 1));font-weight:700;line-height:1.35;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+sub+'</span></div>':'')+
              (badge?'<div class="sc-autofit-text"'+twAttr+' data-autofit-max="10" data-autofit-min="8" style="width:100%;font-family:monospace;font-size:calc(10px * var(--sc-font-scale, 1));font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:'+THEME.accentColor+';line-height:1.35;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+badge+'</span></div>':'')+
              (p.itemActionLabel !== '' ? '<div style="margin-top:auto;padding-top:8px;width:100%;display:flex;justify-content:'+pcCtaJust+';align-items:center;gap:4px;font-size:12px;font-weight:600;color:'+THEME.accentColor+';"><span style="'+twCss+'">'+esc(p.itemActionLabel||'View Details')+'</span> <span class="sc-hover-cta-arrow">→</span></div>' : '')+'</div></button>';
          }).join('')+'</div>';
        }
        const gCols = resolveGridCols();
        const gAlignCfg = listAlignCss(gCols, 10, p.dataListAlign);
        const gOri = p.imageOrientation || 'square';
        const gHasW = typeof p.imageWidth === 'number' && p.imageWidth > 0;
        const gHasH = typeof p.imageHeight === 'number' && p.imageHeight > 0;
        const gW = gHasW ? Math.round(p.imageWidth) : gHasH ? Math.round(gOri === 'portrait' ? (p.imageHeight*3)/4 : gOri === 'landscape' ? (p.imageHeight*16)/9 : p.imageHeight) : (gOri === 'portrait' ? 54 : gOri === 'landscape' ? 88 : 56);
        const gH = gHasH ? Math.round(p.imageHeight) : gHasW ? Math.round(gOri === 'portrait' ? (p.imageWidth*4)/3 : gOri === 'landscape' ? (p.imageWidth*9)/16 : p.imageWidth) : (gOri === 'portrait' ? 72 : gOri === 'landscape' ? 52 : 56);
        const gRad = p.rounded === 'none' ? '0px' : p.rounded === 'xl' ? '16px' : p.rounded === 'full' ? '9999px' : '8px';
        return '<div class="'+anim+'"'+twAttr+' data-card-align="'+gAlignCfg.align+'" style="'+gAlignCfg.containerCss+cs+'">'+arr.map((it, idx) => {
          const title = esc(it[p.itemTitleKey || 'name'] || ('Item ' + (idx+1)));
          const img = getItemImg(it, p, false);
          const qty = p.itemQtyKey ? it[p.itemQtyKey] : null;
          return '<button type="button" class="item-card'+hCls+'" style="'+gAlignCfg.itemCss+'background:'+cardCol.bg+';color:'+cardCol.text+';border:none;border-radius:'+THEME_RADIUS+';--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+(qty!=null?'<span class="item-qty" style="background:'+THEME.accentColor+';color:'+ACCENT_INK+';">×'+esc(qty)+'</span>':'')+(img?'<div style="width:'+gW+'px;height:'+gH+'px;border:none;border-radius:'+gRad+';overflow:hidden;"><img class="'+(hCls?'sc-hover-img':'')+'" src="'+img+'" style="width:100%;height:100%;object-fit:'+gFit+';object-position:'+gPos+';display:block;"/></div>':'')+'<div class="sc-autofit-text"'+twAttr+' data-autofit-max="12" data-autofit-min="8" style="width:100%;font-size:12px;font-weight:600;overflow:hidden;text-align:center;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+title+'</span></div></button>';
        }).join('')+'</div>';
      })();
      return wrapSearchAndPagerHtml(w.id, p, gridBodyHtml, gridPageInfo);
    }
    if (w.type === 'stat_counter') {
      const raw = tpl(p.valueExpr || '0');
      const num = Number(raw);
      const val = p.statFormat === 'money' && Number.isFinite(num) ? formatMoney(num) : p.statFormat === 'number' && Number.isFinite(num) ? num.toLocaleString('en-US') : raw;
      const lblTxt = p.fieldLabel !== undefined ? tpl(p.fieldLabel) : w.name;
      const showLbl = p.showStatLabel !== false && String(lblTxt).trim() !== '';
      const subTxt = (p.showStatSubtext !== false && p.statSubtext) ? tpl(p.statSubtext) : '';
      const showUnderlay = p.showStatUnderlay !== false;
      const sAlign = p.statAlign || ((p.textAlign === 'center' || p.textAlign === 'right') ? p.textAlign : 'left');
      const sLayoutCss = inHbox
        ? (sAlign === 'right' ? ('width:fit-content;' + (suppressAutoMl ? '' : 'margin-left:auto;') + 'text-align:right;') : sAlign === 'center' ? 'width:fit-content;margin-left:auto;margin-right:auto;text-align:center;' : 'width:fit-content;text-align:left;')
        : (p.statAlign === 'right' ? 'width:fit-content;align-self:flex-end;margin-left:auto;text-align:right;' : p.statAlign === 'center' ? 'width:fit-content;align-self:center;margin-left:auto;margin-right:auto;text-align:center;' : (p.statAlign ? 'text-align:left;' : ''));
      const hasBgOp = p.bgOpacity != null && Number(p.bgOpacity) < 100;
      const underlayCss = !showUnderlay
        ? 'background:transparent;border:none!important;border-radius:0px;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;padding:0px;'
        : hasBgOp
          ? ('background:' + (Number(p.bgOpacity) <= 0 ? 'transparent' : esc(applyBgOpacity(p.bgColor || THEME.surfaceColor, p.bgOpacity))) + ';' + (Number(p.bgOpacity) <= 0 && !p.glassmorphism ? 'backdrop-filter:none;-webkit-backdrop-filter:none;' : ''))
          : '';
      return '<div class="stat-counter'+anim+'"'+twAttr+' style="background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+underlayCss+sLayoutCss+'" data-stat-align="'+esc(sAlign)+'" data-show-underlay="'+(showUnderlay?'true':'false')+'" data-bg-opacity="'+(showUnderlay?(p.bgOpacity ?? 100):0)+'" data-hover-widget="'+w.id+'"'+pfAttr+'>'+(showLbl?'<div class="stat-label">'+esc(lblTxt)+'</div>':'')+'<div class="stat-val" style="color:inherit;">'+esc(val)+'</div>'+(subTxt && String(subTxt).trim()?'<div style="font-size:12px;opacity:0.7;margin-top:2px;">'+esc(subTxt)+'</div>':'')+'</div>';
    }
    if (w.type === 'button') {
      const isPrimary = !p.buttonVariant || p.buttonVariant === 'primary';
      const baseBg = isPrimary && !p.bgColor ? 'background:'+THEME.accentColor+';color:'+(p.textColor||ACCENT_INK)+';' : (isPrimary ? 'color:'+(p.textColor||getContrastInk(p.bgColor||THEME.accentColor))+';' : '');
      const btnRad = p.buttonShape === 'square' ? '0px' : p.buttonShape === 'rounded' ? '12px' : p.buttonShape === 'pill' ? '9999px' : THEME_RADIUS;
      const condDisabled = p.disabledCondition && (p.disabledCondition.leftPath || isViewportCondOp(p.disabledCondition.operator)) ? evalSingleCond(p.disabledCondition, {}) : false;
      const cdEnd = (window.__scCooldowns && window.__scCooldowns[w.id]) || 0;
      const isCooling = cdEnd > Date.now();
      const remSec = isCooling ? ((cdEnd - Date.now()) / 1000).toFixed(1) : '';
      const isDis = condDisabled || isCooling;
      const labelTxt = tpl(p.label||w.name);
      const cdAttr = p.cooldownSec && p.cooldownSec > 0 ? ' data-cooldown-sec="'+Number(p.cooldownSec)+'"' : '';
      const hasCustomHover = Boolean(p.hoverBgColor || p.hoverTextColor || p.hoverButtonSize || p.hoverButtonShape);
      let hoverVars = '';
      let hoverAttrs = '';
      if (p.hoverBgColor) { hoverVars += '--sc-btn-hover-bg:' + esc(p.hoverBgColor) + ';'; hoverAttrs += ' data-has-hover-bg="true"'; }
      if (p.hoverTextColor) { hoverVars += '--sc-btn-hover-text:' + esc(p.hoverTextColor) + ';'; hoverAttrs += ' data-has-hover-text="true"'; }
      if (p.hoverButtonShape) {
        const hRad = p.hoverButtonShape === 'square' ? '0px' : p.hoverButtonShape === 'rounded' ? '12px' : p.hoverButtonShape === 'pill' ? '9999px' : btnRad;
        hoverVars += '--sc-btn-hover-radius:' + hRad + ';'; hoverAttrs += ' data-has-hover-radius="true"';
      }
      if (p.hoverButtonSize) {
        const scMap = { sm: 0.9, md: 1, lg: 1.08, xl: 1.15 };
        const baseSc = p.buttonSize === 'sm' ? 0.92 : p.buttonSize === 'lg' ? 1.06 : p.buttonSize === 'xl' ? 1.14 : 1;
        const relSc = Math.max(0.84, Math.min(1.22, Number(((scMap[p.hoverButtonSize] || 1) / baseSc).toFixed(3))));
        hoverVars += '--sc-btn-hover-scale:' + relSc + ';'; hoverAttrs += ' data-has-hover-scale="true"';
      }
      const bAlign = p.buttonAlign || ((p.textAlign === 'center' || p.textAlign === 'right') ? p.textAlign : 'left');
      const bLayoutCss = p.fullWidth
        ? 'width:100%;align-self:stretch;'
        : inHbox
          ? (bAlign === 'right' ? ('width:fit-content;' + (suppressAutoMl ? '' : 'margin-left:auto;')) : bAlign === 'center' ? 'width:fit-content;margin-left:auto;margin-right:auto;' : 'width:fit-content;')
          : (bAlign === 'right' ? 'width:fit-content;align-self:flex-end;margin-left:auto;' : bAlign === 'center' ? 'width:fit-content;align-self:center;margin-left:auto;margin-right:auto;' : 'width:fit-content;align-self:flex-start;');
      const stockBody = p.buttonStockIcon && STOCK_ICONS[p.buttonStockIcon] ? STOCK_ICONS[p.buttonStockIcon] : '';
      const iconSrc = p.buttonIconUrl ? tpl(p.buttonIconUrl) : '';
      const iconPos = p.buttonIconPosition || 'left';
      const iconSize = Math.max(12, Math.min(64, Number(p.buttonIconSize) || 18));
      const iconColor = (p.buttonIconColor && String(p.buttonIconColor).trim()) ? String(p.buttonIconColor).trim() : 'currentColor';
      const iconHtml = stockBody
        ? '<svg width="'+iconSize+'" height="'+iconSize+'" viewBox="0 0 24 24" fill="none" stroke="'+esc(iconColor)+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:'+esc(iconColor)+';flex-shrink:0;display:block;" aria-hidden="true">'+stockBody+'</svg>'
        : iconSrc
          ? '<img src="'+iconSrc+'" alt="" style="width:'+iconSize+'px;height:'+iconSize+'px;object-fit:contain;flex-shrink:0;border-radius:3px;"/>'
          : '';
      const iconOnly = Boolean(p.buttonIconOnly && iconHtml);
      const btnSizeCss = iconOnly
        ? (p.buttonSize === 'sm' ? 'padding:6px;' : p.buttonSize === 'lg' ? 'padding:14px;' : p.buttonSize === 'xl' ? 'padding:18px;' : 'padding:10px;')
        : (p.buttonSize === 'sm' ? 'padding:6px 12px;font-size:12px;' : p.buttonSize === 'lg' ? 'padding:14px 24px;font-size:16px;' : p.buttonSize === 'xl' ? 'padding:18px 32px;font-size:18px;' : '');
      const titleAttr = condDisabled && p.disabledHint ? ' title="'+esc(tpl(p.disabledHint))+'"' : (iconOnly ? ' title="'+esc(labelTxt)+'"' : '');
      const ariaAttr = iconOnly ? ' aria-label="'+esc(labelTxt)+'"' : '';
      const iconDataAttrs = (stockBody ? ' data-stock-icon="'+esc(p.buttonStockIcon)+'"' : '') + (iconOnly ? ' data-icon-only="true"' : '');
      const iconFlexCss = iconHtml ? ('display:inline-flex;align-items:center;justify-content:center;gap:'+(iconOnly?'0px':'8px')+';' + (!iconOnly && iconPos === 'top' ? 'flex-direction:column;' : 'flex-direction:row;')) : '';
      const btnTextHtml = '<span style="min-width:0;max-width:100%;'+twCss+'">'+esc(labelTxt)+(isCooling?' ('+remSec+'s)':'')+'</span>';
      const btnInnerHtml = iconOnly
        ? (iconHtml + (isCooling ? '<span style="margin-left:4px;font-size:11px;">('+remSec+'s)</span>' : ''))
        : iconHtml
          ? (iconPos === 'right' ? (btnTextHtml + iconHtml) : (iconHtml + btnTextHtml))
          : (twCss ? '<span style="min-width:0;max-width:100%;'+twCss+'">'+esc(labelTxt)+(isCooling?' ('+remSec+'s)':'')+'</span>' : (esc(labelTxt)+(isCooling?' ('+remSec+'s)':'')));
      return '<button type="button" data-button-size="'+esc(p.buttonSize||'md')+'"'+twAttr+(isDis?' disabled':'')+titleAttr+ariaAttr+cdAttr+hoverAttrs+iconDataAttrs+' class="btn btn-'+(p.buttonVariant||'primary')+(hasCustomHover?' sc-custom-hover-btn':'')+anim+'" style="border-radius:'+btnRad+';'+btnSizeCss+iconFlexCss+bLayoutCss+baseBg+cs+hoverVars+'" data-click-widget="'+w.id+'" data-hover-widget="'+w.id+'"'+pfAttr+'>'+btnInnerHtml+'</button>';
    }
    if (w.type === 'image') {
      const screenMode = p.imageScreenMode || 'default';
      const isFullScreen = screenMode !== 'default';
      if (isFullScreen && p.imageAsUnderlay !== false) {
        // Rendered in the full-stage underlay layer inside render() behind foreground widgets.
        return '';
      }
      const src = tpl(p.imageUrl);
      const ori = p.imageOrientation || (p.aspectRatio === '16:9' || p.aspectRatio === '4:3' ? 'landscape' : 'square');
      const hasW = typeof p.imageWidth === 'number' && p.imageWidth > 0;
      const hasH = typeof p.imageHeight === 'number' && p.imageHeight > 0;
      const h = hasH ? Math.round(p.imageHeight) : hasW ? Math.round(ori === 'portrait' ? (p.imageWidth*4)/3 : ori === 'landscape' ? (p.imageWidth*9)/16 : p.imageWidth) : 140;
      const wPx = hasW ? Math.round(p.imageWidth) : Math.round(ori === 'portrait' ? (h*3)/4 : ori === 'landscape' ? (h*16)/9 : h);
      const wStyle = isFullScreen ? 'width:100%;' : (!hasW && ori === 'landscape' ? 'width:100%;max-width:'+wPx+'px;' : 'width:'+wPx+'px;max-width:100%;');
      const hStyle = isFullScreen ? 'height:min(70vh,540px);' : ('height:'+h+'px;');
      const rad = isFullScreen && !p.rounded ? '0px' : (p.rounded === 'none' ? '0px' : p.rounded === 'xl' ? '16px' : p.rounded === 'full' ? '9999px' : '8px');
      const fit = isFullScreen ? (screenMode === 'stretch' ? 'fill' : screenMode === 'fit' ? 'contain' : 'cover') : (p.imageFit === 'contain' ? 'contain' : 'cover');
      const pos = p.imagePosition === 'top' ? 'center top' : p.imagePosition === 'bottom' ? 'center bottom' : 'center center';
      const hCls = hoverCls(p.hoverEffect);
      const iAlign = p.imageAlign || p.textAlign || 'left';
      const iAlignCss = isFullScreen
        ? ''
        : inHbox
          ? (iAlign === 'right' ? (suppressAutoMl ? '' : 'margin-left:auto;') : iAlign === 'center' ? 'margin-left:auto;margin-right:auto;' : '')
          : (iAlign === 'right' ? 'align-self:flex-end;margin-left:auto;' : iAlign === 'center' ? 'align-self:center;margin-left:auto;margin-right:auto;' : 'align-self:flex-start;');
      const fadeCss = buildImageFadeCss(p, THEME.backgroundColor);
      const fadeOverlay = fadeCss ? '<div data-image-fade="true" style="position:absolute;inset:0;pointer-events:none;background:'+fadeCss+';"></div>' : '';
      const borderCss = (fadeCss || isFullScreen) ? '' : 'border:1px solid #334155;';
      return '<div class="'+anim+hCls+'" data-image-align="'+esc(iAlign)+'" data-image-screen-mode="'+esc(screenMode)+'" data-click-widget="'+w.id+'" data-hover-widget="'+w.id+'"'+pfAttr+' style="position:relative;display:block;overflow:hidden;'+hStyle+wStyle+iAlignCss+'border-radius:'+rad+';cursor:pointer;'+borderCss+'--sc-hover-accent:'+THEME.accentColor+';'+cs+'"><img class="'+(hCls?'sc-hover-img':'')+'" src="'+src+'" alt="'+esc(p.alt||w.name)+'" style="width:100%;height:100%;object-fit:'+fit+';object-position:'+pos+';display:block;" />'+fadeOverlay+'</div>';
    }
    if (w.type === 'image_map') {
      const src = tpl(p.imageUrl);
      const hs = (p.hotspots || []).map(h => '<button type="button" class="hotspot-btn" title="'+esc(h.tooltip||h.label)+'" data-hotspot-widget="'+w.id+'" data-hotspot-id="'+esc(h.id)+'" data-hotspot-label="'+esc(h.label)+'" style="left:'+h.xPct+'%;top:'+h.yPct+'%;width:'+h.wPct+'%;height:'+h.hPct+'%;"><span class="hotspot-tag">'+esc(h.label)+'</span></button>').join('');
      return '<div class="image-map'+anim+'" style="height:'+(p.imageHeight||280)+'px;border-radius:'+THEME_RADIUS+';'+cs+'">'+(src?'<img src="'+src+'" alt="'+esc(p.alt||w.name)+'"/>':'')+hs+'</div>';
    }
    if (w.type === 'input' || w.type === 'date_input') {
      const bp = normBindPath(p.bindPath);
      const rawVal = bp ? resolvePath(bp) : (localInputs[w.id] ?? '');
      const val = w.type === 'date_input' ? toHtmlDateVal(rawVal) : rawVal;
      return '<div class="field" style="'+cs+'"><label>'+esc(p.fieldLabel||w.name)+'</label><input type="'+(w.type==='date_input'?'date':'text')+'" data-bind="'+esc(bp)+'" data-input-widget="'+w.id+'" value="'+esc(val==null?'':val)+'" placeholder="'+esc(p.placeholder||'')+'" style="caret-color:var(--sc-text,inherit);cursor:text;user-select:text;" /></div>';
    }
    if (w.type === 'textarea') {
      const bp = normBindPath(p.bindPath);
      const rawVal = bp ? resolvePath(bp) : (localInputs[w.id] ?? '');
      const strVal = rawVal == null ? '' : String(rawVal);
      const rows = Math.max(2, Math.min(12, Number(p.textareaRows) || 4));
      const maxLen = Math.max(0, Number(p.maxLength) || 0);
      const maxAttr = maxLen > 0 ? (' maxlength="'+maxLen+'" data-max-len="'+maxLen+'"') : '';
      const headerHtml = (p.fieldLabel || maxLen > 0)
        ? '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><label>'+esc(p.fieldLabel||'')+'</label>'+(maxLen>0?'<span data-textarea-count="'+esc(w.id)+'" style="font-size:11px;font-family:monospace;opacity:0.65;">'+strVal.length+' / '+maxLen+'</span>':'')+'</div>'
        : '';
      return '<div class="field'+anim+'" style="'+cs+'">'+headerHtml+'<textarea data-testid="runtime-textarea" data-bind="'+esc(bp)+'" data-input-widget="'+w.id+'" rows="'+rows+'"'+maxAttr+' placeholder="'+esc(p.placeholder||'')+'" style="caret-color:var(--sc-text,inherit);cursor:text;user-select:text;resize:vertical;">'+esc(strVal)+'</textarea></div>';
    }
    if (w.type === 'checkbox') {
      const bp = normBindPath(p.bindPath);
      const v = bp ? resolvePath(bp) : (localInputs[w.id] === 'true');
      const chk = v === true || v === 'true' || v === 1;
      return '<label'+twAttr+' style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;min-width:0;max-width:100%;'+cs+'"><input type="checkbox" style="flex-shrink:0;" data-bind-bool="'+esc(bp)+'" data-input-widget="'+w.id+'"'+(chk?' checked':'')+' /> <span style="min-width:0;'+twCss+'">'+esc(p.fieldLabel||w.name)+'</span></label>';
    }
    if (w.type === 'toggle_switch') {
      const bp = normBindPath(p.bindPath);
      const v = bp ? resolvePath(bp) : (localInputs[w.id] === 'true');
      const chk = v === true || v === 'true' || v === 1;
      const activeCol = (p.toggleActiveColor && String(p.toggleActiveColor).trim()) || THEME.accentColor;
      const onLbl = tpl(p.toggleOnLabel || 'ON');
      const offLbl = tpl(p.toggleOffLabel || 'OFF');
      const fldLbl = tpl(p.fieldLabel || w.name);
      return '<div data-testid="runtime-toggle-switch-wrap"'+twAttr+' class="'+anim+'" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 0;min-width:0;max-width:100%;'+cs+'">'+
        '<span style="font-size:14px;font-weight:500;min-width:0;'+twCss+'">'+esc(fldLbl)+'</span>'+
        '<button type="button" role="switch" aria-checked="'+(chk?'true':'false')+'" aria-label="'+esc(fldLbl)+'" data-testid="runtime-toggle-switch" data-toggle-switch-widget="'+w.id+'" data-toggle-bind="'+esc(bp)+'"'+pfAttr+' style="display:inline-flex;align-items:center;gap:8px;background:transparent;border:none;padding:0;cursor:pointer;color:inherit;flex-shrink:0;">'+
          '<span style="font-size:12px;font-weight:600;opacity:0.8;min-width:24px;text-align:right;">'+esc(chk?onLbl:offLbl)+'</span>'+
          '<span style="position:relative;display:inline-flex;width:44px;height:24px;align-items:center;border-radius:9999px;padding:2px;transition:background-color 0.2s;background:'+(chk?esc(activeCol):'color-mix(in srgb,var(--sc-text,#64748b) 22%,transparent)')+';">'+
            '<span style="display:inline-block;width:20px;height:20px;border-radius:9999px;background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,0.22);transition:transform 0.2s;transform:translateX('+(chk?'20px':'0px')+');"></span>'+
          '</span>'+
        '</button></div>';
    }
    if (w.type === 'number_stepper') {
      const bp = normBindPath(p.bindPath);
      const raw = bp ? resolvePath(bp) : localInputs[w.id];
      const hasMin = p.min !== undefined && p.min !== null && p.min !== '' && Number.isFinite(Number(p.min));
      const hasMax = p.max !== undefined && p.max !== null && p.max !== '' && Number.isFinite(Number(p.max));
      const minV = hasMin ? Number(p.min) : null;
      const maxV = hasMax ? Number(p.max) : null;
      const stepV = (p.step !== undefined && Number.isFinite(Number(p.step)) && Number(p.step) > 0) ? Number(p.step) : 1;
      const curV = (raw !== undefined && raw !== null && raw !== '' && Number.isFinite(Number(raw))) ? Number(raw) : (minV !== null ? minV : 0);
      const canDec = minV === null || curV > minV;
      const canInc = maxV === null || curV < maxV;
      const fldLbl = tpl(p.fieldLabel || w.name);
      const unitTxt = p.stepperUnit ? (' ' + tpl(p.stepperUnit)) : '';
      return '<div data-testid="runtime-number-stepper" data-widget-id="'+w.id+'"'+twAttr+' class="'+anim+'" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 0;min-width:0;max-width:100%;'+cs+'">'+
        '<span style="font-size:14px;font-weight:500;min-width:0;'+twCss+'">'+esc(fldLbl)+'</span>'+
        '<div style="display:inline-flex;align-items:center;overflow:hidden;border-radius:8px;border:1px solid var(--sc-border,#cbd5e1);background:var(--sc-surface,#fff);flex-shrink:0;">'+
          '<button type="button" aria-label="Decrease '+esc(fldLbl)+'" data-testid="runtime-stepper-dec" data-stepper-widget="'+w.id+'" data-stepper-bind="'+esc(bp)+'" data-stepper-delta="-1" data-stepper-step="'+stepV+'"'+(minV!==null?' data-stepper-min="'+minV+'"':'')+(maxV!==null?' data-stepper-max="'+maxV+'"':'')+pfAttr+(!canDec?' disabled':'')+' style="padding:6px 12px;font-size:14px;font-weight:700;background:transparent;border:none;border-right:1px solid var(--sc-border,#cbd5e1);color:inherit;cursor:'+(canDec?'pointer':'not-allowed')+';opacity:'+(canDec?'1':'0.35')+';">&minus;</button>'+
          '<span data-testid="runtime-stepper-value" style="min-width:44px;padding:6px 12px;text-align:center;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;">'+esc(String(curV) + unitTxt)+'</span>'+
          '<button type="button" aria-label="Increase '+esc(fldLbl)+'" data-testid="runtime-stepper-inc" data-stepper-widget="'+w.id+'" data-stepper-bind="'+esc(bp)+'" data-stepper-delta="1" data-stepper-step="'+stepV+'"'+(minV!==null?' data-stepper-min="'+minV+'"':'')+(maxV!==null?' data-stepper-max="'+maxV+'"':'')+pfAttr+(!canInc?' disabled':'')+' style="padding:6px 12px;font-size:14px;font-weight:700;background:transparent;border:none;border-left:1px solid var(--sc-border,#cbd5e1);color:inherit;cursor:'+(canInc?'pointer':'not-allowed')+';opacity:'+(canInc?'1':'0.35')+';">+</button>'+
        '</div></div>';
    }
    if (w.type === 'star_rating') {
      const bp = normBindPath(p.bindPath);
      const maxS = Math.max(1, Math.min(10, Math.round(Number(p.starMax ?? 5) || 5)));
      const rawVal = (p.valueExpr && String(p.valueExpr).trim()) ? tpl(String(p.valueExpr)) : (bp ? resolvePath(bp) : localInputs[w.id]);
      const parsedVal = Number(rawVal);
      const curS = Number.isFinite(parsedVal) ? Math.max(0, Math.min(maxS, parsedVal)) : 0;
      const isInter = p.starInteractive !== false;
      const starCol = (p.starColor && String(p.starColor).trim()) || '#f59e0b';
      const starPx = p.starSize === 'sm' ? 16 : p.starSize === 'lg' ? 28 : 22;
      const fldLbl = tpl(p.fieldLabel || w.name);
      let starsHtml = '';
      for (let si = 1; si <= maxS; si++) {
        const filled = si <= Math.round(curS);
        const svg = '<svg width="'+starPx+'" height="'+starPx+'" viewBox="0 0 24 24" fill="'+(filled?esc(starCol):'none')+'" stroke="'+(filled?esc(starCol):'#94a3b8')+'" stroke-width="2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
        if (!isInter) {
          starsHtml += '<span style="display:inline-flex;align-items:center;justify-content:center;">'+svg+'</span>';
        } else {
          starsHtml += '<button type="button" role="radio" aria-checked="'+(si===Math.round(curS)?'true':'false')+'" aria-label="Set '+esc(fldLbl||'rating')+' to '+si+' of '+maxS+'" data-testid="runtime-star-btn-'+si+'" data-star-widget="'+w.id+'" data-star-bind="'+esc(bp)+'" data-star-val="'+si+'"'+pfAttr+' style="background:transparent;border:none;padding:2px;cursor:pointer;display:inline-flex;align-items:center;">'+svg+'</button>';
        }
      }
      return '<div data-testid="runtime-star-rating" data-widget-id="'+w.id+'" data-rating-value="'+curS+'"'+twAttr+' class="'+anim+'" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 0;min-width:0;max-width:100%;'+cs+'">'+
        (fldLbl ? '<span style="font-size:14px;font-weight:500;min-width:0;'+twCss+'">'+esc(fldLbl)+'</span>' : '')+
        '<div style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">'+starsHtml+
        (p.starShowNumeric !== false ? '<span data-testid="runtime-star-numeric" style="margin-left:6px;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;opacity:0.8;">'+curS+' / '+maxS+'</span>' : '')+
        '</div></div>';
    }
    if (w.type === 'status_badge') {
      const rawVal = tpl(p.valueExpr || p.text || '').trim();
      const prefixTxt = p.badgePrefix ? tpl(p.badgePrefix) : '';
      const pres = resolveStatusBadge(rawVal, p.badgeRules, p.badgeDefaultColor || THEME.accentColor);
      const sizeCss = p.badgeSize === 'sm' ? 'padding:3px 10px;font-size:11px;' : p.badgeSize === 'lg' ? 'padding:7px 16px;font-size:14px;' : 'padding:5px 12px;font-size:12px;';
      const radCss = p.badgeShape === 'square' ? 'border-radius:3px;' : p.badgeShape === 'rounded' ? 'border-radius:8px;' : 'border-radius:9999px;';
      const justCss = p.align === 'center' ? 'center' : p.align === 'end' ? 'flex-end' : 'flex-start';
      return '<div class="'+anim+'" style="display:flex;justify-content:'+justCss+';max-width:100%;'+cs+'">'+
        '<span data-testid="runtime-status-badge" data-widget-id="'+w.id+'" data-badge-value="'+esc(rawVal)+'" style="display:inline-flex;align-items:center;gap:6px;font-weight:600;line-height:1;'+sizeCss+radCss+'background:'+esc(pres.bgColor)+';color:'+esc(pres.textColor)+';">'+
        (prefixTxt ? '<span style="opacity:0.85;">'+esc(prefixTxt)+'</span>' : '')+
        '<span>'+esc(pres.displayLabel || '—')+'</span></span></div>';
    }
    if (w.type === 'radio_group') {
      const bp = normBindPath(p.bindPath);
      const val = String((bp ? resolvePath(bp) : localInputs[w.id]) ?? '');
      const opts = p.options || [];
      const hasPhoto = opts.some(o => o && o.imageUrl && String(o.imageUrl).trim());
      if (p.radioStyle === 'segmented') {
        const isVert = p.radioDirection === 'vertical';
        const segActiveBg = (p.radioActiveColor && String(p.radioActiveColor).trim()) || THEME.accentColor;
        const segActiveInk = getContrastInk(segActiveBg);
        const gridCols = isVert ? 'minmax(0,1fr)' : ('repeat(' + Math.max(1, opts.length) + ',minmax(0,1fr))');
        return '<div class="field"'+twAttr+' data-radio-style="segmented" style="'+cs+'">'+
          (p.fieldLabel ? '<label>'+esc(p.fieldLabel)+'</label>' : '')+
          '<div class="sc-radio-seg-track" style="grid-template-columns:'+gridCols+';">'+
          opts.map(o => {
            const sel = val === o.value;
            const img = o.imageUrl ? tpl(String(o.imageUrl)) : '';
            const itemStyle = sel
              ? ('background:'+esc(segActiveBg)+';color:'+esc(segActiveInk)+';')
              : 'background:transparent;color:var(--sc-text,inherit);';
            return '<label class="sc-radio-seg-item'+(sel?' active':'')+'" data-active="'+(sel?'true':'false')+'" style="'+itemStyle+'">'+
              '<input type="radio" class="sc-sr-only" name="rg_'+w.id+'" data-bind="'+esc(bp)+'" data-input-widget="'+w.id+'" value="'+esc(o.value)+'"'+(sel?' checked':'')+'/>'+
              (hasPhoto && img ? '<div style="width:100%;height:64px;border-radius:6px;overflow:hidden;"><img src="'+img+'" alt="'+esc(o.label)+'" style="width:100%;height:100%;object-fit:cover;display:block;"/></div>' : '')+
              '<span style="max-width:100%;'+(twCss || 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;')+'">'+esc(o.label)+'</span></label>';
          }).join('')+
          '</div></div>';
      }
      if (hasPhoto) {
        const layoutCss = p.radioDirection === 'vertical' ? 'display:flex;flex-direction:column;gap:10px;' : 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;';
        return '<div class="field"'+twAttr+' data-radio-style="classic" style="'+cs+'"><label>'+esc(p.fieldLabel||w.name)+'</label><div style="'+layoutCss+'">'+
          opts.map(o => {
            const img = o.imageUrl ? tpl(String(o.imageUrl)) : '';
            const sel = val === o.value;
            return '<label style="display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid '+(sel?THEME.accentColor:'var(--sc-border,#cbd5e1)')+';border-radius:'+THEME_RADIUS+';background:'+(sel?'var(--sc-accent-soft,#eff6ff)':'var(--sc-surface,#fff)')+';color:var(--sc-text,inherit);cursor:pointer;font-size:13px;">'+
              (img ? '<div style="width:100%;height:96px;border-radius:8px;overflow:hidden;border:1px solid var(--sc-border,#cbd5e1);"><img src="'+img+'" alt="'+esc(o.label)+'" style="width:100%;height:100%;object-fit:cover;display:block;"/></div>' : '<div style="width:100%;height:96px;border-radius:8px;border:1px dashed var(--sc-border,#cbd5e1);display:flex;align-items:center;justify-content:center;font-size:11px;opacity:0.55;">No photo</div>')+
              '<span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;min-width:0;"><input type="radio" style="flex-shrink:0;" name="rg_'+w.id+'" data-bind="'+esc(bp)+'" data-input-widget="'+w.id+'" value="'+esc(o.value)+'"'+(sel?' checked':'')+'/> <span style="min-width:0;'+twCss+'">'+esc(o.label)+'</span></span></label>';
          }).join('')+'</div></div>';
      }
      return '<div class="field"'+twAttr+' data-radio-style="classic" style="'+cs+'"><label>'+esc(p.fieldLabel||w.name)+'</label><div style="display:flex;flex-wrap:wrap;gap:8px;flex-direction:'+(p.radioDirection==='vertical'?'column':'row')+';">'+
        opts.map(o=>'<label style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid '+(val===o.value?THEME.accentColor:'var(--sc-border,#cbd5e1)')+';border-radius:8px;background:'+(val===o.value?'var(--sc-accent-soft,#eff6ff)':'var(--sc-surface,#fff)')+';color:var(--sc-text,inherit);cursor:pointer;font-size:13px;"><input type="radio" name="rg_'+w.id+'" data-bind="'+esc(bp)+'" data-input-widget="'+w.id+'" value="'+esc(o.value)+'"'+(val===o.value?' checked':'')+'/> <span style="min-width:0;'+twCss+'">'+esc(o.label)+'</span></label>').join('')+'</div></div>';
    }
    if (w.type === 'slider') {
      const bp = normBindPath(p.bindPath);
      const val = bp ? resolvePath(bp) : (localInputs[w.id] ?? 50);
      return '<div class="field" style="'+cs+'"><label>'+esc(p.fieldLabel||w.name)+' ('+esc(val)+')</label><input type="range" min="'+(p.min||0)+'" max="'+(p.max||100)+'" data-bind="'+esc(bp)+'" data-input-widget="'+w.id+'" value="'+esc(val==null?50:val)+'" /></div>';
    }
    if (w.type === 'select') {
      const bp = normBindPath(p.bindPath);
      const val = String((bp ? resolvePath(bp) : localInputs[w.id]) ?? '');
      const srcStr = String(p.optionsDataSource || '').trim();
      const extraSelSrcs = Array.isArray(p.optionsExtraDataSources) ? p.optionsExtraDataSources.filter(Boolean) : [];
      let opts = [];
      if (srcStr || extraSelSrcs.length > 0) {
        const primarySel = srcStr || extraSelSrcs[0];
        const restSel = srcStr ? extraSelSrcs : extraSelSrcs.slice(1);
        const arrName = String(primarySel || '').replace(/^arrays\\./, '');
        let rows = resolveMultiArray(primarySel, restSel, false);
        if ((p.optionsFilterKey && p.optionsFilterEqualsExpr !== undefined && p.optionsFilterEqualsExpr !== '') || p.excludeArrayName) {
          rows = filterListItems(rows, {
            filterKey: p.optionsFilterKey,
            filterEqualsExpr: p.optionsFilterEqualsExpr,
            excludeArrayName: p.excludeArrayName,
          });
        }
        if (p.optionsSortField && String(p.optionsSortField).trim()) {
          rows = sortRecordsList(rows, String(p.optionsSortField).trim(), p.optionsSortDirection || 'asc');
        }
        const resolveTok = (rawTok, it) => {
          const tok = String(rawTok || '').trim();
          if (!tok) return '';
          if (tok === 'money') return fmtMoney(Number(state.data.variables.money || 0));
          if (tok.startsWith('variables.') || tok.startsWith('dictionaries.')) {
            const gv = resolvePath(tok);
            return gv === undefined || gv === null ? '' : String(gv);
          }
          let fk = tok;
          if (fk.startsWith('item.')) fk = fk.slice(5);
          else if (arrName && fk.startsWith('arrays.' + arrName + '.')) fk = fk.slice(('arrays.' + arrName + '.').length);
          else if (fk.startsWith('arrays.')) {
            const segs = fk.split('.');
            if (segs.length >= 3) fk = segs.slice(2).join('.');
          }
          if (fk in it) return it[fk] == null ? '' : String(it[fk]);
          const lk = fk.toLowerCase();
          const mk = Object.keys(it).find(k => k.toLowerCase() === lk);
          return mk && it[mk] != null ? String(it[mk]) : '';
        };
        const formatSelectItemLabel = (it) => {
          const fb = () => {
            const pref = ['name','nama','namaPanggung','stageName','title','label','id'];
            for (let i = 0; i < pref.length; i++) {
              if (it[pref[i]] != null && String(it[pref[i]]).trim() !== '') return String(it[pref[i]]);
            }
            return String(it.id ?? '');
          };
          const rawTpl = String(p.optionsLabelTemplate || '').trim();
          if (!rawTpl) return fb();
          if (rawTpl.indexOf('{{') >= 0) {
            const out = rawTpl.replace(/\\{\\{([^}]+)\\}\\}/g, (_, ex) => resolveTok(ex, it)).replace(/\\s{2,}/g, ' ').trim();
            return out || fb();
          }
          let ex = rawTpl;
          while (ex.startsWith('(') && ex.endsWith(')')) {
            const inner = ex.slice(1, -1).trim();
            if (!inner) break;
            ex = inner;
          }
          if (ex.indexOf('+') >= 0) {
            const parts = [];
            let cur = '', q = null;
            for (let i = 0; i < ex.length; i++) {
              const ch = ex[i];
              if (q) { cur += ch; if (ch === q && ex[i - 1] !== '\\\\') q = null; continue; }
              if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
              if (ch === '+') { parts.push(cur.trim()); cur = ''; continue; }
              cur += ch;
            }
            parts.push(cur.trim());
            const resolved = [];
            for (let i = 0; i < parts.length; i++) {
              const pt = parts[i];
              if (!pt) continue;
              const isQ = pt.length >= 2 && ((pt.startsWith('"') && pt.endsWith('"')) || (pt.startsWith("'") && pt.endsWith("'")));
              if (isQ) resolved.push({ text: pt.slice(1, -1), lit: true });
              else {
                const v = resolveTok(pt, it);
                if (v !== '') resolved.push({ text: v, lit: false });
              }
            }
            let out = '';
            for (let i = 0; i < resolved.length; i++) {
              const c = resolved[i], pr = i > 0 ? resolved[i - 1] : null;
              if (pr && !pr.lit && !c.lit && out && !out.endsWith(' ') && !c.text.startsWith(' ')) out += ' ';
              out += c.text;
            }
            return out.trim() || fb();
          }
          return resolveTok(ex, it) || fb();
        };
        if (p.optionsPlaceholder && String(p.optionsPlaceholder).trim()) {
          opts.push({ label: String(p.optionsPlaceholder).trim(), value: '' });
        }
        const vf = String(p.optionsValueField || '').trim() || 'id';
        rows.forEach((it, idx) => {
          if (!it || typeof it !== 'object') return;
          const rv = it[vf] !== undefined && it[vf] !== null ? it[vf] : (it.id ?? idx);
          opts.push({ label: formatSelectItemLabel(it), value: String(rv) });
        });
      } else {
        opts = Array.isArray(p.options) ? p.options.slice() : [];
        if (String(p.bindPath || '').trim() === 'settings.fontFamily') {
          const labelMap = {};
          opts.forEach(o => { if (o && o.value) labelMap[String(o.value).trim().toLowerCase()] = o.label || o.value; });
          const builtIns = [
            { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Display)' },
            { value: 'DM Sans', label: 'DM Sans (Clean UI)' },
            { value: 'Inter', label: 'Inter (Modern UI)' },
            { value: 'Space Grotesk', label: 'Space Grotesk (Geometric Tech)' },
            { value: 'Lora', label: 'Lora (Editorial Serif)' },
            { value: 'JetBrains Mono', label: 'JetBrains Mono (Monospace)' }
          ];
          const seen = {}, merged = [];
          const addOpt = (v, l) => { const k = String(v||'').trim().toLowerCase(); if (!k || seen[k]) return; seen[k] = 1; merged.push({ value: v, label: l }); };
          builtIns.forEach(b => addOpt(b.value, labelMap[b.value.toLowerCase()] || b.label));
          (PROJECT.customFonts || []).forEach(cf => { if (cf && cf.fontFamily) addOpt(cf.fontFamily, (cf.name || cf.fontFamily) + ' (Custom)'); });
          opts.forEach(o => { if (o && o.value) addOpt(o.value, o.label || o.value); });
          opts = merged;
        }
      }
      const needsPlaceholder = val === '' && opts.length > 0 && !opts.some(o => String(o.value) === '');
      const finalOpts = (needsPlaceholder ? [{ value: '', label: '— Select —' }] : []).concat(opts.map(o => ({ value: String(o.value ?? ''), label: String(o.label ?? o.value ?? '') })));
      const selCfgKey = 'w_' + w.id;
      renderedSelectConfigs[selCfgKey] = {
        kind: 'widget',
        wid: w.id,
        bp: bp,
        title: String(p.fieldLabel || w.name || 'Select Option'),
        value: val,
        options: finalOpts,
      };
      const matchedOpt = finalOpts.find(o => String(o.value) === val) || finalOpts[0];
      const dispLabel = matchedOpt ? String(matchedOpt.label) : '— Select —';
      const isHboxCompact = Boolean(inHbox) && !p.fullWidth;
      const hAlignCss = isHboxCompact
        ? (p.textAlign === 'right' ? (suppressAutoMl ? '' : 'margin-left:auto;') : p.textAlign === 'center' ? 'margin-left:auto;margin-right:auto;' : '')
        : '';
      const trigStyle =
        (p.bgColor ? 'background:' + esc(applyBgOpacity(p.bgColor, p.bgOpacity)) + ';' : '') +
        (p.textColor ? 'color:' + esc(p.textColor) + ';' : '') +
        (p.borderRadiusPx != null ? 'border-radius:' + Number(p.borderRadiusPx) + 'px;' : '');
      const isExp = Boolean(openSelectMenu && openSelectMenu.key === selCfgKey);
      const chevronSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;opacity:0.7;" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      return '<div class="field'+(isHboxCompact?' sc-field-in-hbox':'')+'"'+twAttr+' style="'+hAlignCss+cs+'"><label>'+esc(p.fieldLabel||w.name)+'</label><button type="button" class="sc-select-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="'+(isExp?'true':'false')+'" data-sc-select-trigger="'+esc(selCfgKey)+'" data-bind="'+esc(bp)+'" data-input-widget="'+w.id+'" data-options-source="'+esc(srcStr)+'" style="'+trigStyle+'"><span class="sc-select-trigger-label sc-wrap-text" style="'+twCss+'">'+esc(dispLabel)+'</span>'+chevronSvg+'</button></div>';
    }
    if (w.type === 'progress_bar') {
      const num = Math.max(0, Math.min(p.maxValue||100, Number(tpl(p.valueExpr||'0')) || 0));
      const pct = Math.round((num / (p.maxValue||100)) * 100);
      return '<div style="display:flex;flex-direction:column;gap:4px;'+cs+'"><div style="display:flex;justify-content:space-between;font-size:calc(13px * var(--sc-font-scale, 1));"><span>'+esc(p.fieldLabel||w.name)+'</span><strong>'+num+' / '+(p.maxValue||100)+'</strong></div><div style="height:8px;background:var(--sc-track,rgba(148,163,184,0.22));border-radius:99px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:'+THEME.accentColor+';"></div></div></div>';
    }
    if (w.type === 'data_list') {
      const baseListArr = (Array.isArray(p.extraDataSources) && p.extraDataSources.length > 0)
        ? resolveMultiArray(p.dataSource, p.extraDataSources, false)
        : (resolvePath(p.dataSource) || []);
      const filteredList = filterListItems(baseListArr, Object.assign({}, p, { _widgetType: 'data_list' }), w.id);
      const listPageInfo = paginateList(filteredList, w.id, p);
      const items = listPageInfo ? listPageInfo.visibleItems : filteredList;
      if (items.length === 0) {
        return wrapSearchAndPagerHtml(w.id, p, '<p style="font-size:13px;opacity:0.7;'+cs+'">'+esc(p.emptyText||'No items yet.')+'</p>', listPageInfo);
      }
      const hlTarget = p.highlightKey && p.highlightEqualsExpr ? tpl(p.highlightEqualsExpr) : null;
      const dataListLayout = resolveCardLayout(p.itemLayout, 'row');
      const isPC = dataListLayout === 'portrait_card';
      const isWideBars = dataListLayout === 'wide_photo_bars';
      const isPhotoBars = isWideBars;
      const isSplitBanner = dataListLayout === 'split_banner_row';
      const isVerticalPoster = dataListLayout === 'vertical_typo_poster';
      const hCls = hoverCls(p.hoverEffect || (isPC || isPhotoBars || isVerticalPoster ? 'lift_zoom' : 'none'));
      const lFit = p.imageFit === 'contain' ? 'contain' : 'cover';
      const lPos = p.imagePosition === 'top' ? 'center top' : p.imagePosition === 'bottom' ? 'center bottom' : ((isPC || isPhotoBars || isSplitBanner || isVerticalPoster) && p.imageOrientation !== 'landscape' ? 'center top' : 'center center');
      const cardCol = resolveCardColors(p, isSplitBanner ? '#333333' : isPhotoBars);
      const ovObj = state.widgetOverrides[w.id] || {};
      const hasLayoutOv = (typeof ovObj.itemLayout === 'string' && ovObj.itemLayout.length > 0) || isDynLayoutExpr(w.props && w.props.itemLayout);
      const hasColsOv = ovObj.itemColumns != null;
      const rawBaseCols = w.props && (w.props.itemColumns ?? w.props.columns);
      const dynBaseCols = isDynColsExpr(rawBaseCols) ? resolveCardColumns(rawBaseCols) : null;
      const resolveListCols = (fallbackDef, minC, maxC) => {
        if (getRuntimeViewportMode() === 'mobile_portrait') {
          const mobRaw = ovObj.itemColumnsMobile != null ? ovObj.itemColumnsMobile : (w.props && w.props.itemColumnsMobile);
          const mobResolved = resolveCardColumns(mobRaw);
          if (mobResolved != null) return Math.max(minC, Math.min(maxC, mobResolved));
        }
        if (hasColsOv) return Math.max(minC, Math.min(maxC, parseColCount(ovObj.itemColumns) || fallbackDef));
        if (dynBaseCols != null) return Math.max(minC, Math.min(maxC, dynBaseCols));
        const baseC = parseColCount(rawBaseCols) || 0;
        if (hasLayoutOv) {
          if (fallbackDef >= 2 && baseC <= 1) return fallbackDef;
          if (fallbackDef === 1) return 1;
        }
        return Math.max(minC, Math.min(maxC, baseC || fallbackDef));
      };
      const listBodyHtml = (() => {
      if (isPhotoBars) {
        const cols = resolveListCols(4, 1, 9);
        const alignCfg = listAlignCss(cols, 18, p.dataListAlign);
        const asp = '16/9';
        const pRad = p.itemRowShape === 'pill' ? '24px' : p.itemRowShape === 'rounded' ? '20px' : p.itemRowShape === 'square' ? '4px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : '16px');
        const bRad = p.itemRowShape === 'pill' ? '9999px' : p.itemRowShape === 'rounded' ? '14px' : p.itemRowShape === 'square' ? '4px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : '10px');
        return '<div class="'+anim+'"'+twAttr+' data-item-layout="'+dataListLayout+'" data-card-align="'+alignCfg.align+'" style="'+alignCfg.containerCss+cs+'">'+
          items.map((it, idx) => {
            const active = hlTarget != null && String(it[p.highlightKey]) === hlTarget;
            const title = esc(it[p.itemTitleKey || 'name'] || ('Item ' + (idx+1)));
            const sub = p.itemSubtitleKey && it[p.itemSubtitleKey] ? esc(it[p.itemSubtitleKey]) : '';
            const badge = p.itemBadgeKey && it[p.itemBadgeKey] ? esc(it[p.itemBadgeKey]) : '';
            const metaRaw = p.itemMetaKey && it[p.itemMetaKey] != null ? it[p.itemMetaKey] : null;
            const metaTxt = metaRaw == null ? '' : (typeof metaRaw === 'number' && /fee|cost|salary|revenue|price|budget/i.test(p.itemMetaKey||'') ? formatMoney(metaRaw) : String(metaRaw));
            const secBar = sub || badge || esc(metaTxt);
            const img = getItemImg(it, p, true);
            const barBg = active ? THEME.accentColor : cardCol.bg;
            const barTxt = active ? ACCENT_INK : cardCol.text;
            return '<button type="button" class="'+hCls.trim()+'" style="'+alignCfg.itemCss+'display:flex;flex-direction:column;gap:8px;background:transparent;border:none;padding:0;text-align:center;cursor:pointer;--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
              '<div style="position:relative;width:100%;aspect-ratio:'+asp+';border-radius:'+pRad+';overflow:hidden;box-shadow:'+(active?'0 0 0 2px '+THEME.accentColor+',0 8px 20px rgba(0,0,0,0.22)':'0 6px 18px rgba(0,0,0,0.18)')+';background:rgba(15,23,42,0.18);">'+(img?'<img class="sc-hover-img" src="'+img+'" alt="'+title+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:'+lFit+';object-position:'+lPos+';display:block;"/>':'')+'</div>'+
              '<div class="sc-autofit-text"'+twAttr+' data-autofit-max="15" data-autofit-min="8.5" style="width:100%;min-height:38px;display:flex;align-items:center;justify-content:center;padding:6px 12px;border-radius:'+bRad+';background:'+barBg+';color:'+barTxt+';font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+title+'</span></div>'+
              (secBar ? '<div class="sc-autofit-text"'+twAttr+' data-autofit-max="12" data-autofit-min="8" style="width:100%;min-height:30px;display:flex;align-items:center;justify-content:center;padding:4px 12px;border-radius:'+bRad+';background:'+barBg+';color:'+barTxt+';font-size:12px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;opacity:0.95;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+secBar+'</span></div>' : '')+
              '</button>';
          }).join('')+'</div>';
      }
      if (isSplitBanner) {
        const cols = resolveListCols(1, 1, 9);
        const alignCfg = listAlignCss(cols, 12, p.dataListAlign);
        const tileRad = p.itemRowShape === 'pill' ? '24px' : p.itemRowShape === 'rounded' ? '16px' : p.itemRowShape === 'square' ? '0px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : '0px');
        const splitSpecs = String(p.itemDetailFields || '').split(/[,\\n]+/).map(s => s.trim()).filter(Boolean).map(tok => {
          const ci = tok.indexOf(':');
          const key = ci !== -1 ? tok.slice(ci + 1).trim() : tok;
          const lbl = ci !== -1 && tok.slice(0, ci).trim() ? tok.slice(0, ci).trim() : key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/\\b\\w/g, c => c.toUpperCase());
          return key ? { label: lbl, key } : null;
        }).filter(Boolean);
        return '<div class="'+anim+'"'+twAttr+' data-item-layout="split_banner_row" data-card-align="'+alignCfg.align+'" style="'+alignCfg.containerCss+cs+'">'+
          items.map((it, idx) => {
            const active = hlTarget != null && String(it[p.highlightKey]) === hlTarget;
            const title = esc(it[p.itemTitleKey || 'name'] || ('Item ' + (idx+1)));
            const subRaw = p.itemSubtitleKey && it[p.itemSubtitleKey] != null ? String(it[p.itemSubtitleKey]).trim() : '';
            const badgeRaw = p.itemBadgeKey && it[p.itemBadgeKey] != null ? String(it[p.itemBadgeKey]).trim() : '';
            const metaRaw = p.itemMetaKey && it[p.itemMetaKey] != null ? it[p.itemMetaKey] : null;
            const metaTxt = metaRaw == null ? '' : (typeof metaRaw === 'number' && /fee|cost|salary|revenue|price|budget/i.test(p.itemMetaKey||'') ? formatMoney(metaRaw) : String(metaRaw).trim());
            const seenEyebrow = {};
            const eyebrowParts = [];
            [subRaw, badgeRaw, metaTxt].forEach(seg => {
              if (!seg) return;
              const k = seg.toLowerCase();
              if (seenEyebrow[k]) return;
              seenEyebrow[k] = 1;
              eyebrowParts.push(seg);
            });
            const eyebrow = esc(eyebrowParts.join(' | '));
            const img = getItemImg(it, p, true);
            const barBg = active ? THEME.accentColor : cardCol.bg;
            const barTxt = active ? ACCENT_INK : cardCol.text;
            const detHtml = splitSpecs.length ? '<div style="margin-top:auto;padding-top:8px;display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;opacity:0.8;">'+splitSpecs.map(d => {
              const v = it[d.key];
              if (v == null || String(v).trim() === '') return '';
              const txt = typeof v === 'number' && /fee|cost|salary|revenue|price|budget/i.test(d.key) ? formatMoney(v) : String(v);
              return '<span style="'+twCss+'"><span style="opacity:0.7;">'+esc(d.label)+':</span> <strong>'+esc(txt)+'</strong></span>';
            }).join('')+'</div>' : '';
            return '<button type="button" class="'+hCls.trim()+'" style="'+alignCfg.itemCss+'display:flex;flex-direction:row;align-items:stretch;gap:12px;min-height:118px;width:100%;background:transparent;border:none;padding:0;text-align:left;cursor:pointer;--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
              (img ? '<div style="position:relative;width:118px;flex-shrink:0;overflow:hidden;border-radius:'+tileRad+';background:rgba(15,23,42,0.16);'+(active?'box-shadow:0 0 0 2px '+THEME.accentColor+';':'')+'"><img class="'+(hCls?'sc-hover-img':'')+'" src="'+img+'" alt="'+title+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:'+lFit+';object-position:'+lPos+';display:block;"/></div>' : '')+
              '<div style="flex:1;min-width:0;border-radius:'+tileRad+';background:'+barBg+';color:'+barTxt+';padding:16px 22px;display:flex;flex-direction:column;justify-content:flex-start;gap:4px;overflow:hidden;">'+
              (eyebrow ? '<div class="sc-autofit-text"'+twAttr+' data-autofit-max="16" data-autofit-min="9.5" style="width:100%;font-size:16px;text-transform:uppercase;letter-spacing:0.04em;opacity:0.75;line-height:1.3;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+eyebrow+'</span></div>' : '')+
              '<div class="sc-autofit-text"'+twAttr+' data-autofit-max="28" data-autofit-min="13" style="width:100%;font-size:28px;font-weight:500;text-transform:uppercase;letter-spacing:0.03em;line-height:1.15;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+title+'</span></div>'+
              detHtml+'</div></button>';
          }).join('')+'</div>';
      }
      if (isVerticalPoster) {
        const cols = resolveListCols(4, 1, 9);
        const alignCfg = listAlignCss(cols, 16, p.dataListAlign);
        const pRad = p.itemRowShape === 'pill' ? '24px' : p.itemRowShape === 'rounded' ? '16px' : p.itemRowShape === 'square' ? '0px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : '0px');
        const measureVUnits = (str) => {
          const s = String(str || '').trim();
          if (!s) return 1;
          let u = 0;
          for (let i = 0; i < s.length; i++) u += /\\s/.test(s[i]) ? 0.58 : 1.12;
          return Math.max(1, u);
        };
        return '<div class="'+anim+'"'+twAttr+' data-item-layout="vertical_typo_poster" data-card-align="'+alignCfg.align+'" style="'+alignCfg.containerCss+cs+'">'+
          items.map((it, idx) => {
            const active = hlTarget != null && String(it[p.highlightKey]) === hlTarget;
            const rawTitle = String(it[p.itemTitleKey || 'name'] || ('Item ' + (idx+1)));
            const title = esc(rawTitle);
            const rawSub = p.itemSubtitleKey && it[p.itemSubtitleKey] != null ? String(it[p.itemSubtitleKey]).trim() : '';
            const sub = esc(rawSub);
            const badgeRaw = p.itemBadgeKey && it[p.itemBadgeKey] != null ? String(it[p.itemBadgeKey]).trim() : '';
            const metaRaw = p.itemMetaKey && it[p.itemMetaKey] != null ? it[p.itemMetaKey] : null;
            const metaTxt = metaRaw == null ? '' : (typeof metaRaw === 'number' && /fee|cost|salary|revenue|price|budget/i.test(p.itemMetaKey||'') ? formatMoney(metaRaw) : String(metaRaw).trim());
            const posTxt = esc(badgeRaw || metaTxt);
            const img = getItemImg(it, p, true);
            const tCqw = Math.max(4.4, Math.min(10.6, 114 / measureVUnits(rawTitle))).toFixed(2);
            const fallbackBg = (p.itemCardBgColor || p.bgColor || '').trim() || '#262930';
            return '<button type="button" class="'+hCls.trim()+'" style="'+alignCfg.itemCss+'position:relative;width:100%;aspect-ratio:2/3;border-radius:'+pRad+';overflow:hidden;container-type:inline-size;font-family:Lora,Georgia,serif;background:'+fallbackBg+';border:none;padding:0;text-align:left;cursor:pointer;box-shadow:'+(active?'0 0 0 2.5px '+THEME.accentColor+',0 10px 24px rgba(0,0,0,0.32)':'0 6px 18px rgba(0,0,0,0.18)')+';--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
              (img ? '<img class="sc-hover-img" src="'+img+'" alt="'+title+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:'+lFit+';object-position:'+lPos+';display:block;"/>' : '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.3);font-size:20px;font-weight:700;">'+esc(rawTitle.slice(0,2).toUpperCase())+'</div>')+
              '<div style="position:absolute;inset:0;pointer-events:none;background:linear-gradient(to left,rgba(0,0,0,0.44) 0%,rgba(0,0,0,0.16) 28%,rgba(0,0,0,0) 56%),linear-gradient(to top,rgba(0,0,0,0.42) 0%,rgba(0,0,0,0.12) 26%,rgba(0,0,0,0) 50%);"></div>'+
              '<div style="position:absolute;right:4%;bottom:3.5%;top:4%;z-index:2;display:flex;align-items:flex-end;justify-content:flex-end;pointer-events:none;max-width:24%;">'+
              '<span style="writing-mode:vertical-rl;text-orientation:upright;font-family:Lora,Georgia,serif;font-size:clamp(8.5px,'+tCqw+'cqw,28px);letter-spacing:0.06em;line-height:1.05;text-transform:uppercase;color:#ffffff;font-weight:400;text-shadow:0 1px 10px rgba(0,0,0,0.52),0 1px 3px rgba(0,0,0,0.4);white-space:nowrap;max-height:100%;overflow:hidden;">'+title+'</span>'+
              '</div>'+
              ((sub || posTxt) ? '<div style="position:absolute;left:5%;bottom:3.5%;right:22%;z-index:2;pointer-events:none;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;">'+(sub ? '<div style="width:100%;font-family:Lora,Georgia,serif;font-size:clamp(8.5px,5.2cqw,15px);letter-spacing:0.05em;line-height:1.22;text-transform:uppercase;color:#ffffff;font-weight:400;text-shadow:0 1px 8px rgba(0,0,0,0.55),0 1px 3px rgba(0,0,0,0.4);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">'+sub+'</div>' : '')+(posTxt ? '<div style="width:100%;font-family:Lora,Georgia,serif;font-size:clamp(8.5px,5.2cqw,15px);letter-spacing:0.05em;line-height:1.22;text-transform:uppercase;color:#ffffff;font-weight:400;text-shadow:0 1px 8px rgba(0,0,0,0.55),0 1px 3px rgba(0,0,0,0.4);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">'+posTxt+'</div>' : '')+'</div>' : '')+
              '</button>';
          }).join('')+'</div>';
      }
      if (isPC) {
        const cols = resolveListCols(4, 1, 9);
        const alignCfg = listAlignCss(cols, 16, p.dataListAlign);
        const asp = p.imageOrientation === 'landscape' ? '16/9' : p.imageOrientation === 'square' ? '1/1' : '3/4';
        const pcAlign = p.textAlign === 'center' ? 'center' : p.textAlign === 'right' ? 'right' : 'left';
        const pcJust = pcAlign === 'center' ? 'center' : pcAlign === 'right' ? 'flex-end' : 'flex-start';
        const pcCtaJust = pcAlign === 'center' ? 'center' : 'flex-end';
        return '<div class="'+anim+'"'+twAttr+' data-item-layout="portrait_card" data-card-align="'+alignCfg.align+'" style="'+alignCfg.containerCss+cs+'">'+
          items.map((it, idx) => {
            const active = hlTarget != null && String(it[p.highlightKey]) === hlTarget;
            const title = esc(it[p.itemTitleKey || 'name'] || ('Item ' + (idx+1)));
            const sub = p.itemSubtitleKey && it[p.itemSubtitleKey] ? esc(it[p.itemSubtitleKey]) : '';
            const badge = p.itemBadgeKey && it[p.itemBadgeKey] ? esc(it[p.itemBadgeKey]) : '';
            const meta = p.itemMetaKey && it[p.itemMetaKey] != null ? esc(it[p.itemMetaKey]) : '';
            const img = getItemImg(it, p, true);
            return '<button type="button" class="portrait-card'+hCls+'" style="'+alignCfg.itemCss+'text-align:'+pcAlign+';background:'+(active?'color-mix(in srgb,'+THEME.accentColor+' 18%,transparent)':cardCol.bg)+';color:'+cardCol.text+';border:none;border-radius:'+THEME_RADIUS+';--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
              '<div class="portrait-card-thumb" style="aspect-ratio:'+asp+';">'+(img?'<img class="sc-hover-img" src="'+img+'" alt="'+title+'" style="width:100%;height:100%;object-fit:'+lFit+';object-position:'+lPos+';display:block;"/>':'')+'</div>'+
              '<div class="portrait-card-body" style="text-align:'+pcAlign+';align-items:'+pcJust+';">'+((title||meta)?'<div style="width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:'+pcJust+';gap:8px;font-size:11px;">'+(title?'<span class="portrait-card-badge sc-autofit-text sc-wrap-text"'+twAttr+' data-autofit-max="15" data-autofit-min="9.5" style="font-size:calc(15px * var(--sc-font-scale, 1));line-height:1.3;padding:3px 9px;background:color-mix(in srgb,'+THEME.accentColor+' 18%,transparent);color:'+THEME.accentColor+';"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+title+'</span></span>':'')+(meta?'<span style="opacity:0.65;min-width:0;'+twCss+'">'+meta+'</span>':'')+'</div>':'')+
              (sub?'<div class="sc-autofit-text"'+twAttr+' data-autofit-max="10" data-autofit-min="8" style="width:100%;font-size:calc(10px * var(--sc-font-scale, 1));font-weight:700;line-height:1.35;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+sub+'</span></div>':'')+
              (badge?'<div class="sc-autofit-text"'+twAttr+' data-autofit-max="10" data-autofit-min="8" style="width:100%;font-family:monospace;font-size:calc(10px * var(--sc-font-scale, 1));font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:'+THEME.accentColor+';line-height:1.35;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+badge+'</span></div>':'')+
              (p.itemActionLabel !== '' ? '<div style="margin-top:auto;padding-top:8px;width:100%;display:flex;justify-content:'+pcCtaJust+';align-items:center;gap:4px;font-size:12px;font-weight:600;color:'+THEME.accentColor+';"><span style="'+twCss+'">'+esc(p.itemActionLabel||'Select')+'</span> <span class="sc-hover-cta-arrow">→</span></div>' : '')+'</div></button>';
          }).join('')+'</div>';
      }
      const detailSpecsAll = String(p.itemDetailFields || '').split(/[,\\n]+/).map(s => s.trim()).filter(Boolean).map(tok => {
        const ci = tok.indexOf(':');
        const key = ci !== -1 ? tok.slice(ci + 1).trim() : tok;
        const lbl = ci !== -1 && tok.slice(0, ci).trim() ? tok.slice(0, ci).trim() : key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/\\b\\w/g, c => c.toUpperCase());
        return key ? { label: lbl, key } : null;
      }).filter(Boolean);
      const getProfileDetails = (it, limit) => {
        if (detailSpecsAll.length) {
          return detailSpecsAll.map(d => {
            const v = it[d.key];
            if (v == null || String(v).trim() === '') return null;
            const txt = typeof v === 'number' && /fee|cost|salary|revenue|price|budget/i.test(d.key) ? formatMoney(v) : String(v);
            return { label: d.label, value: txt };
          }).filter(Boolean);
        }
        const skip = new Set(['id', p.itemTitleKey || 'name', p.itemSubtitleKey || '', p.itemBadgeKey || '', p.itemMetaKey || '', p.itemImageKey || '']);
        const primary = [];
        const secondary = [];
        for (const k of Object.keys(it || {})) {
          if (skip.has(k) || /(image|photo|portrait|avatar|logo|icon|banner|cover|thumb|url)$/i.test(k)) continue;
          const v = it[k];
          if (v == null || typeof v === 'object') continue;
          const s = String(v).trim();
          if (!s || s.startsWith('asset:') || s.startsWith('data:') || s.startsWith('http')) continue;
          const lbl = k.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/\\b\\w/g, c => c.toUpperCase());
          const txt = typeof v === 'number' && /fee|cost|salary|revenue|price|budget/i.test(k) ? formatMoney(v) : s;
          if (/(bio|description|notes|summary|story|lore)$/i.test(k) || /Id$/i.test(k) || s.length > 32) {
            secondary.push({ label: lbl, value: txt });
          } else {
            primary.push({ label: lbl, value: txt });
          }
        }
        return primary.concat(secondary).slice(0, limit);
      };
      const renderDetailsChips = (it, small) => detailSpecsAll.length ? '<div style="display:flex;flex-wrap:wrap;gap:'+(small?'4px':'6px')+';margin-top:'+(small?'4px':'6px')+';">'+detailSpecsAll.map(d => {
        const v = it[d.key];
        if (v == null || String(v).trim() === '') return '';
        const txt = typeof v === 'number' && /fee|cost|salary|revenue|price|budget/i.test(d.key) ? formatMoney(v) : String(v);
        return '<span style="display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:'+(small?'1px 6px':'2px 8px')+';border-radius:6px;border:1px solid var(--sc-border,#cbd5e1);background:rgba(128,128,128,0.08);font-size:'+(small?'10px':'11px')+';"><span style="opacity:0.65;flex-shrink:0;">'+esc(d.label)+':</span><strong style="'+twCss+'">'+esc(txt)+'</strong></span>';
      }).join('')+'</div>' : '';
      if (dataListLayout === 'profile_grid') {
        const pCols = resolveListCols(2, 1, 9);
        const alignCfg = listAlignCss(pCols, 16, p.dataListAlign);
        const isPillCard = p.itemRowShape === 'pill';
        const cardRad = isPillCard ? '28px' : p.itemRowShape === 'rounded' ? '20px' : p.itemRowShape === 'square' ? '4px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : THEME_RADIUS);
        const pPos = p.imagePosition ? lPos : 'center top';
        return '<div class="'+anim+'"'+twAttr+' data-item-layout="profile_grid" data-card-align="'+alignCfg.align+'" style="'+alignCfg.containerCss+cs+'">'+
          items.map((it, idx) => {
            const active = hlTarget != null && String(it[p.highlightKey]) === hlTarget;
            const title = esc(it[p.itemTitleKey || 'name'] || ('Item ' + (idx+1)));
            const sub = p.itemSubtitleKey && it[p.itemSubtitleKey] ? esc(it[p.itemSubtitleKey]) : '';
            const badge = p.itemBadgeKey && it[p.itemBadgeKey] ? esc(it[p.itemBadgeKey]) : '';
            const metaRaw = p.itemMetaKey && it[p.itemMetaKey] != null ? it[p.itemMetaKey] : null;
            const metaTxt = metaRaw == null ? '' : (typeof metaRaw === 'number' && /fee|cost|salary|revenue|price|budget/i.test(p.itemMetaKey||'') ? formatMoney(metaRaw) : String(metaRaw));
            const inlineInfo = metaTxt || badge;
            const img = getItemImg(it, p, true);
            const dets = getProfileDetails(it, 6);
            return '<button type="button" class="panel'+hCls+'" style="'+alignCfg.itemCss+'text-align:left;padding:16px;gap:12px;background:'+(active?'color-mix(in srgb,'+THEME.accentColor+' 18%,transparent)':cardCol.bg)+';color:'+cardCol.text+';border:none;border-radius:'+cardRad+';cursor:pointer;--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
              '<div style="display:flex;align-items:center;gap:12px;width:100%;min-width:0;">'+
              '<div style="width:56px;height:56px;border-radius:9999px;overflow:hidden;border:none;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-weight:700;">'+(img?'<img class="'+(hCls?'sc-hover-img':'')+'" src="'+img+'" alt="'+title+'" style="width:100%;height:100%;object-fit:'+lFit+';object-position:'+pPos+';display:block;"/>':title.slice(0,2).toUpperCase())+'</div>'+
              '<div style="min-width:0;flex:1;"><div style="display:flex;align-items:baseline;gap:8px;min-width:0;width:100%;"><div class="sc-autofit-text"'+twAttr+' data-autofit-max="16" data-autofit-min="9.5" style="flex:1;min-width:0;font-size:16px;font-weight:700;line-height:1.25;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+title+'</span></div>'+(inlineInfo?'<span style="font-size:12px;opacity:0.65;flex-shrink:0;max-width:42%;'+(twCss||'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;')+'">'+esc(inlineInfo)+'</span>':'')+'</div>'+(sub?'<div class="sc-autofit-text"'+twAttr+' data-autofit-max="12" data-autofit-min="8.5" style="width:100%;font-size:12px;opacity:0.7;margin-top:2px;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+sub+'</span></div>':'')+'</div></div>'+
              '<div style="width:100%;border-top:1px solid rgba(148,163,184,0.38);"></div>'+
              (dets.length ? '<div style="width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;">'+dets.map(d=>'<div style="min-width:0;"><div style="font-size:10px;text-transform:uppercase;letter-spacing:0.04em;opacity:0.55;'+(twCss||'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;')+'">'+esc(d.label)+'</div><div class="sc-autofit-text"'+twAttr+' data-autofit-max="12" data-autofit-min="8.5" style="width:100%;font-size:12px;font-weight:600;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+esc(d.value)+'</span></div></div>').join('')+'</div>' : '')+
              (p.itemActionLabel !== '' ? '<div style="margin-top:auto;padding-top:4px;width:100%;display:flex;justify-content:flex-end;align-items:center;gap:4px;font-size:12px;font-weight:600;color:'+THEME.accentColor+';"><span style="'+twCss+'">'+esc(p.itemActionLabel||'Select')+'</span> <span class="sc-hover-cta-arrow">→</span></div>' : '')+
              '</button>';
          }).join('')+'</div>';
      }
      if (dataListLayout === 'gradient_row') {
        const gCols = resolveListCols(1, 1, 9);
        const alignCfg = listAlignCss(gCols, 12, p.dataListAlign);
        const isPillBan = p.itemRowShape === 'pill';
        const banRad = isPillBan ? '28px' : p.itemRowShape === 'rounded' ? '20px' : p.itemRowShape === 'square' ? '4px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : THEME_RADIUS);
        const gPos = p.imagePosition ? lPos : 'center top';
        const maskCss = 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 54%, rgba(0,0,0,0.48) 80%, rgba(0,0,0,0) 100%)';
        return '<div class="'+anim+'"'+twAttr+' data-item-layout="gradient_row" data-card-align="'+alignCfg.align+'" style="'+alignCfg.containerCss+cs+'">'+
          items.map((it, idx) => {
            const active = hlTarget != null && String(it[p.highlightKey]) === hlTarget;
            const title = esc(it[p.itemTitleKey || 'name'] || ('Item ' + (idx+1)));
            const sub = p.itemSubtitleKey && it[p.itemSubtitleKey] ? esc(it[p.itemSubtitleKey]) : '';
            const badge = p.itemBadgeKey && it[p.itemBadgeKey] ? esc(it[p.itemBadgeKey]) : '';
            const metaRaw = p.itemMetaKey && it[p.itemMetaKey] != null ? it[p.itemMetaKey] : null;
            const metaTxt = metaRaw == null ? '' : (typeof metaRaw === 'number' && /fee|cost|salary|revenue|price|budget/i.test(p.itemMetaKey||'') ? formatMoney(metaRaw) : String(metaRaw));
            const inlineInfo = metaTxt || badge;
            const img = getItemImg(it, p, true);
            const dets = getProfileDetails(it, 4);
            return '<button type="button" class="panel'+hCls+'" style="'+alignCfg.itemCss+'position:relative;overflow:hidden;display:flex;flex-direction:row;align-items:stretch;min-height:100px;padding:0;gap:0;text-align:left;background:'+(active?'color-mix(in srgb,'+THEME.accentColor+' 18%,transparent)':cardCol.bg)+';color:'+cardCol.text+';border:none;border-radius:'+banRad+';cursor:pointer;--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
              (img ? '<div style="position:relative;width:34%;min-width:96px;max-width:168px;flex-shrink:0;overflow:hidden;mask-image:'+maskCss+';-webkit-mask-image:'+maskCss+';"><img class="'+(hCls?'sc-hover-img':'')+'" src="'+img+'" alt="'+title+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:'+lFit+';object-position:'+gPos+';display:block;"/></div>' : '')+
              '<div style="position:relative;z-index:1;flex:1;min-width:0;padding:12px 16px 12px 10px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">'+
              '<div style="min-width:0;width:100%;"><div style="display:flex;align-items:baseline;gap:10px;min-width:0;width:100%;"><div class="sc-autofit-text"'+twAttr+' data-autofit-max="18" data-autofit-min="10" style="flex:1;min-width:0;font-size:18px;font-weight:700;line-height:1.25;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+title+'</span></div>'+(inlineInfo?'<span style="font-size:13px;opacity:0.65;flex-shrink:0;max-width:40%;'+(twCss||'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;')+'">'+esc(inlineInfo)+'</span>':'')+'</div>'+(sub?'<div class="sc-autofit-text"'+twAttr+' data-autofit-max="13" data-autofit-min="8.5" style="width:100%;font-size:13px;opacity:0.7;margin-top:2px;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+sub+'</span></div>':'')+'</div>'+
              '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;">'+
              (dets.length ? '<div style="display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;">'+dets.map(d=>'<span style="'+((effTw==='wrap'||effTw==='break_all')?'max-width:100%;':'max-width:175px;')+(twCss||'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;')+'"><span style="opacity:0.6;">'+esc(d.label)+':</span> <strong>'+esc(d.value)+'</strong></span>').join('')+'</div>' : '<span></span>')+
              (p.itemActionLabel !== '' ? '<span style="font-size:12px;font-weight:600;color:'+THEME.accentColor+';"><span style="'+twCss+'">'+esc(p.itemActionLabel||'Select')+'</span> <span class="sc-hover-cta-arrow">→</span></span>' : '')+
              '</div></div></button>';
          }).join('')+'</div>';
      }
      if (dataListLayout === 'card') {
        const cCols = resolveListCols(2, 1, 9);
        const alignCfg = listAlignCss(cCols, 14, p.dataListAlign);
        const cH = typeof p.imageHeight === 'number' && p.imageHeight > 0 ? Math.round(p.imageHeight) : 120;
        const isPillCard = p.itemRowShape === 'pill';
        const cardRad = isPillCard ? '28px' : p.itemRowShape === 'rounded' ? '20px' : p.itemRowShape === 'square' ? '4px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : THEME_RADIUS);
        const cRad = !p.rounded && isPillCard ? '18px' : !p.rounded && p.itemRowShape === 'rounded' ? '14px' : !p.rounded && p.itemRowShape === 'square' ? '0px' : p.rounded === 'none' ? '0px' : p.rounded === 'xl' ? '16px' : p.rounded === 'full' ? '9999px' : '8px';
        const cPos = p.imagePosition ? lPos : 'center top';
        return '<div class="'+anim+'"'+twAttr+' data-item-layout="card" data-card-align="'+alignCfg.align+'" style="'+alignCfg.containerCss+cs+'">'+
          items.map((it, idx) => {
            const active = hlTarget != null && String(it[p.highlightKey]) === hlTarget;
            const img = getItemImg(it, p, false);
            const badge = p.itemBadgeKey && it[p.itemBadgeKey] ? esc(it[p.itemBadgeKey]) : '';
            const metaRaw = p.itemMetaKey && it[p.itemMetaKey] != null ? it[p.itemMetaKey] : null;
            const metaTxt = metaRaw == null ? '' : (typeof metaRaw === 'number' && /fee|cost|salary|revenue|price|budget/i.test(p.itemMetaKey||'') ? formatMoney(metaRaw) : String(metaRaw));
            return '<button type="button" class="panel'+hCls+'" style="'+alignCfg.itemCss+'text-align:left;padding:14px;gap:10px;background:'+(active?'color-mix(in srgb,'+THEME.accentColor+' 18%,transparent)':cardCol.bg)+';color:'+cardCol.text+';border:none;border-radius:'+cardRad+';cursor:pointer;--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
              (img ? '<div style="width:100%;height:'+cH+'px;border:none;border-radius:'+cRad+';overflow:hidden;"><img class="'+(hCls?'sc-hover-img':'')+'" src="'+img+'" style="width:100%;height:100%;object-fit:'+lFit+';object-position:'+cPos+';display:block;"/></div>' : '')+
              ((badge || metaTxt) ? '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;width:100%;">'+(badge ? '<span class="portrait-card-badge sc-wrap-text" style="background:color-mix(in srgb,'+THEME.accentColor+' 18%,transparent);color:'+THEME.accentColor+';">'+badge+'</span>' : '')+(metaTxt ? '<span style="font-size:12px;font-weight:600;color:'+THEME.accentColor+';min-width:0;'+twCss+'">'+esc(metaTxt)+'</span>' : '')+'</div>' : '')+
              '<div class="sc-autofit-text"'+twAttr+' data-autofit-max="15" data-autofit-min="9.5" style="width:100%;font-size:15px;font-weight:700;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+esc(it[p.itemTitleKey||'name'])+'</span></div>'+
              (p.itemSubtitleKey && it[p.itemSubtitleKey] ? '<div class="sc-autofit-text"'+twAttr+' data-autofit-max="12" data-autofit-min="8.5" style="width:100%;font-size:12px;opacity:0.75;line-height:1.45;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+esc(it[p.itemSubtitleKey])+'</span></div>' : '')+
              renderDetailsChips(it, false)+
              (p.itemActionLabel !== '' ? '<span class="btn btn-primary" style="margin-top:auto;width:100%;padding:8px 12px;font-size:12px;border-radius:'+(isPillCard?'9999px':'8px')+';background:'+THEME.accentColor+';color:'+ACCENT_INK+';"><span style="'+twCss+'">'+esc(p.itemActionLabel||'Select')+'</span></span>' : '')+'</button>';
          }).join('')+'</div>';
      }
      const rCols = resolveListCols(1, 1, 9);
      const rAlignCfg = listAlignCss(rCols, 10, p.dataListAlign);
      const lOri = p.imageOrientation || 'square';
      const lHasW = typeof p.imageWidth === 'number' && p.imageWidth > 0;
      const lHasH = typeof p.imageHeight === 'number' && p.imageHeight > 0;
      const lW = lHasW ? Math.round(p.imageWidth) : lHasH ? Math.round(lOri === 'portrait' ? (p.imageHeight*3)/4 : lOri === 'landscape' ? (p.imageHeight*16)/9 : p.imageHeight) : (lOri === 'portrait' ? 42 : lOri === 'landscape' ? 84 : 48);
      const lH = lHasH ? Math.round(p.imageHeight) : lHasW ? Math.round(lOri === 'portrait' ? (p.imageWidth*4)/3 : lOri === 'landscape' ? (p.imageWidth*9)/16 : p.imageWidth) : (lOri === 'portrait' ? 56 : lOri === 'landscape' ? 48 : 48);
      const isPillRow = p.itemRowShape === 'pill';
      const rowRad = isPillRow ? '9999px' : p.itemRowShape === 'rounded' ? '20px' : p.itemRowShape === 'square' ? '4px' : (typeof p.borderRadiusPx === 'number' ? p.borderRadiusPx + 'px' : THEME_RADIUS);
      const lRad = !p.rounded && isPillRow ? '9999px' : !p.rounded && p.itemRowShape === 'rounded' ? '14px' : p.rounded === 'none' ? '0px' : p.rounded === 'xl' ? '16px' : p.rounded === 'full' ? '9999px' : '8px';
      const detailSpecs = String(p.itemDetailFields || '').split(/[,\\n]+/).map(s => s.trim()).filter(Boolean).map(tok => {
        const ci = tok.indexOf(':');
        const key = ci !== -1 ? tok.slice(ci + 1).trim() : tok;
        const lbl = ci !== -1 && tok.slice(0, ci).trim() ? tok.slice(0, ci).trim() : key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/\\b\\w/g, c => c.toUpperCase());
        return key ? { label: lbl, key } : null;
      }).filter(Boolean);
      return '<div'+twAttr+' data-item-layout="row" data-card-align="'+rAlignCfg.align+'" style="'+rAlignCfg.containerCss+cs+'">'+
        items.map((it, idx) => {
          const active = hlTarget != null && String(it[p.highlightKey]) === hlTarget;
          const img = getItemImg(it, p, false);
          const badge = p.itemBadgeKey && it[p.itemBadgeKey] ? esc(it[p.itemBadgeKey]) : '';
          const metaRaw = p.itemMetaKey && it[p.itemMetaKey] != null ? it[p.itemMetaKey] : null;
          const metaTxt = metaRaw == null ? '' : (typeof metaRaw === 'number' && /fee|cost|salary|revenue|price|budget/i.test(p.itemMetaKey||'') ? formatMoney(metaRaw) : String(metaRaw));
          const detailsHtml = detailSpecs.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">'+detailSpecs.map(d => {
            const v = it[d.key];
            if (v == null || String(v).trim() === '') return '';
            const txt = typeof v === 'number' && /fee|cost|salary|revenue|price|budget/i.test(d.key) ? formatMoney(v) : String(v);
            return '<span style="display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:2px 8px;border-radius:6px;border:1px solid var(--border);background:rgba(128,128,128,0.08);font-size:11px;"><span style="opacity:0.65;flex-shrink:0;">'+esc(d.label)+':</span><strong style="'+twCss+'">'+esc(txt)+'</strong></span>';
          }).join('')+'</div>' : '';
          return '<button type="button" class="list-item'+(active?' active':'')+hCls+'" style="'+rAlignCfg.itemCss+'border:none;border-radius:'+rowRad+';padding:'+(isPillRow?'12px 20px':'12px 14px')+';'+(active?'background:color-mix(in srgb,'+THEME.accentColor+' 18%,transparent);':(p.itemCardBgColor?'background:'+cardCol.bg+';color:'+cardCol.text+';':''))+'--sc-hover-accent:'+THEME.accentColor+';" data-list-widget="'+w.id+'" data-item-id="'+esc(it.id ?? idx)+'" data-item-idx="'+idx+'"'+pfAttr+'>'+
            '<div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">'+(img ? '<div style="width:'+lW+'px;height:'+lH+'px;border:none;border-radius:'+lRad+';overflow:hidden;flex-shrink:0;"><img class="'+(hCls?'sc-hover-img':'')+'" src="'+img+'" style="width:100%;height:100%;object-fit:'+lFit+';object-position:'+lPos+';display:block;"/></div>' : '')+
            '<div style="min-width:0;flex:1;text-align:left;"><div style="display:flex;align-items:center;gap:6px;min-width:0;width:100%;"><div class="sc-autofit-text"'+twAttr+' data-autofit-max="14" data-autofit-min="9.5" style="flex:1;min-width:0;font-size:14px;font-weight:700;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+esc(it[p.itemTitleKey||'name'])+'</span></div>'+(badge ? '<span class="portrait-card-badge sc-wrap-text" style="flex-shrink:0;background:color-mix(in srgb,'+THEME.accentColor+' 18%,transparent);color:'+THEME.accentColor+';">'+badge+'</span>' : '')+'</div>'+(p.itemSubtitleKey && it[p.itemSubtitleKey] ? '<div class="sc-autofit-text"'+twAttr+' data-autofit-max="12" data-autofit-min="8.5" style="width:100%;font-size:12px;opacity:0.75;overflow:hidden;"><span class="sc-autofit-inner" style="display:inline-block;white-space:nowrap;">'+esc(it[p.itemSubtitleKey])+'</span></div>' : '')+(metaTxt ? '<div style="font-size:12px;font-weight:600;color:'+THEME.accentColor+';margin-top:2px;'+twCss+'">'+esc(metaTxt)+'</div>' : '')+detailsHtml+'</div></div>'+
            (p.itemActionLabel !== '' ? '<span class="btn btn-secondary" style="padding:'+(isPillRow?'6px 16px':'5px 12px')+';font-size:12px;border-radius:'+(isPillRow?'9999px':'8px')+';"><span style="'+twCss+'">'+esc(p.itemActionLabel||'Select')+'</span></span>' : '')+'</button>';
        }).join('')+'</div>';
      })();
      return wrapSearchAndPagerHtml(w.id, p, listBodyHtml, listPageInfo);
    }
    if (w.type === 'data_table') {
      const resolveTableCell = (r, colKey, sortKey) => {
        if (!r || typeof r !== 'object') return undefined;
        const k = String(colKey || '').trim();
        if (!k) return undefined;
        const findOnRow = (tk) => {
          const v = resolveRecordFieldVal(r, tk);
          return (v !== undefined && v !== null && v !== '') ? v : undefined;
        };
        const direct = findOnRow(k);
        if (direct !== undefined) return direct;
        if (k.toLowerCase() === 'score' && sortKey && String(sortKey).trim()) {
          const sv = findOnRow(String(sortKey).trim());
          if (sv !== undefined) return sv;
        }
        if (k.toLowerCase() === 'name') {
          const fbs = ['namaPanggung','stageName','nama','namaLengkap','fullName','title','label'];
          for (let fi = 0; fi < fbs.length; fi++) {
            const fv = findOnRow(fbs[fi]);
            if (fv !== undefined) return fv;
          }
        }
        return r[k];
      };
      const formatTableCell = (rawVal, fmt) => {
        if (rawVal === undefined || rawVal === null || rawVal === '') return '—';
        const pNum = (v) => (typeof v === 'number' ? v : Number(String(v).replace(/,/g, '').trim()));
        if (fmt === 'money') { const n = pNum(rawVal); return Number.isFinite(n) ? formatMoney(n) : String(rawVal); }
        if (fmt === 'number') { const n = pNum(rawVal); return Number.isFinite(n) ? n.toLocaleString('en-US') : String(rawVal); }
        if (fmt === 'date') return formatDate(String(rawVal));
        return String(rawVal);
      };
      let rows = (Array.isArray(p.extraDataSources) && p.extraDataSources.length > 0)
        ? resolveMultiArray(p.dataSource, p.extraDataSources, false)
        : (resolvePath(p.dataSource) || []).slice();
      rows = filterListItems(rows, Object.assign({}, p, { sortByKey: undefined, maxItems: undefined }), w.id);
      const effectiveTableSortKey = resolveSortField(p.sortByKey);
      if (effectiveTableSortKey) rows = sortRecordsList(rows, effectiveTableSortKey, resolveSortDir(p.sortDirection, p.sortByKey, 'data_table'));
      if (p.maxItems && Number(p.maxItems) > 0) rows = rows.slice(0, Math.floor(Number(p.maxItems)));
      const tablePageInfo = paginateList(rows, w.id, p);
      const rankOffset = (tablePageInfo && tablePageInfo.style === 'pages') ? (tablePageInfo.currentPage - 1) * tablePageInfo.pageSize : 0;
      const visibleRows = tablePageInfo ? tablePageInfo.visibleItems : rows;
      const cols = p.tableColumns || [];
      const tblThumbKey = String(p.itemImageKey || '').trim();
      const tblThumbOrient = p.imageOrientation === 'portrait' || p.imageOrientation === 'landscape' ? p.imageOrientation : 'square';
      const tblThumbW = tblThumbOrient === 'portrait' ? 42 : tblThumbOrient === 'landscape' ? 64 : 48;
      const tblThumbH = tblThumbOrient === 'portrait' ? 56 : tblThumbOrient === 'landscape' ? 40 : 48;
      const tblThumbRad = p.rounded === 'none' ? '0px' : p.rounded === 'xl' ? '16px' : p.rounded === 'full' ? '9999px' : '8px';
      const tblThumbPos = tblThumbOrient === 'portrait' ? 'center top' : 'center center';
      const tdWrapCss = twCss ? ((effTw === 'nowrap' ? 'max-width:220px;' : 'max-width:240px;vertical-align:top;') + twCss) : '';
      const curSceneObj = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
      const hasTableRowEv = ((curSceneObj && curSceneObj.events) || []).concat(PROJECT.globalEvents || []).some(ev => ev.enabled && ev.trigger && ev.trigger.type === 'on_item_click' && (ev.trigger.widgetId === w.id || (w.prefabInstanceId && ev.trigger.widgetId === w.prefabInstanceId)));
      const rowClickable = Boolean(p.clickNavigateSceneId || p.clickSaveToVariable || hasTableRowEv);
      const tblHtml = '<div class="sc-table-wrap'+anim+'" data-testid="runtime-data-table"'+twAttr+' style="background:'+(p.bgColor||THEME.surfaceColor)+';color:'+(p.textColor||THEME.textColor)+';border-radius:'+THEME_RADIUS+';'+cs+'"><table><thead><tr>'+(p.showRankColumn?'<th class="sc-table-rank">Rank</th>':'')+cols.map(c=>'<th class="'+((c.format==='money'||c.format==='number'||c.align==='right')?'sc-table-num':'sc-table-text')+'" style="text-align:'+(c.align==='right'?'right':'left')+';">'+esc(String(c.label||'').includes('{{')?tpl(c.label):c.label)+'</th>').join('')+'</tr></thead><tbody>'+
        (visibleRows.length === 0
          ? '<tr><td colspan="'+(cols.length+(p.showRankColumn?1:0))+'" style="text-align:center;opacity:0.65;padding:16px;">No entries available.</td></tr>'
          : visibleRows.map((r,i) => {
              const thumbSrc = tblThumbKey ? getItemImg(r, p, false) : '';
              const rowAttr = rowClickable
                ? (' data-testid="runtime-table-row" data-clickable="true" role="button" tabindex="0" style="cursor:pointer;" data-list-widget="'+w.id+'" data-item-id="'+esc(r.id ?? (rankOffset+i))+'" data-item-idx="'+(rankOffset+i)+'"'+pfAttr)
                : ' data-testid="runtime-table-row" data-clickable="false"';
              return '<tr'+rowAttr+'>'+(p.showRankColumn?'<td class="sc-table-rank">#'+(rankOffset+i+1)+'</td>':'')+cols.map((c, ci)=>{
                const resolvedColKey = resolveSortField(c.key) || c.key;
                const cellVal = resolveTableCell(r, resolvedColKey, effectiveTableSortKey);
                const disp = formatTableCell(cellVal, c.format);
                const isNumCol = c.format === 'money' || c.format === 'number' || c.align === 'right';
                const inner = (ci === 0 && thumbSrc)
                  ? '<div style="display:inline-flex;align-items:center;gap:8px;min-width:0;max-width:100%;"><div class="sc-table-thumb" style="width:'+tblThumbW+'px;height:'+tblThumbH+'px;border-radius:'+tblThumbRad+';overflow:hidden;flex-shrink:0;background:rgba(128,128,128,0.12);"><img src="'+thumbSrc+'" alt="" style="width:100%;height:100%;object-fit:cover;object-position:'+tblThumbPos+';display:block;"/></div><span class="sc-table-text" style="min-width:0;'+twCss+'">'+esc(disp)+'</span></div>'
                  : esc(disp);
                return '<td class="'+(isNumCol?'sc-table-num':'sc-table-text')+'" style="text-align:'+(c.align==='right'?'right':'left')+';'+(c.format==='money'?'color:'+THEME.accentColor+';font-weight:600;':'')+tdWrapCss+'">'+inner+'</td>';
              }).join('')+'</tr>';
            }).join(''))+'</tbody></table></div>';
      return wrapSearchAndPagerHtml(w.id, p, tblHtml, tablePageInfo);
    }
    if (w.type === 'stat_chart') {
      const pts = extractChart(p);
      const isLegacyChartCol = p.chartColor === '#2563eb' && THEME.accentColor !== '#2563eb';
      const col = esc((p.chartColor && !isLegacyChartCol) ? p.chartColor : THEME.accentColor);
      const title = esc(tpl(p.chartTitle || p.fieldLabel || w.name));
      if (pts.length === 0) return '<div class="panel'+anim+'" style="padding:14px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'"><strong>'+title+'</strong><p style="font-size:12px;opacity:0.65;">No chart data.</p></div>';
      if (p.chartType === 'radar' && pts.length >= 3) {
        const cx = 130, cy = 115, r = 74, n = pts.length;
        const ring = (frac) => pts.map((_, i) => {
          const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
          return (cx + Math.cos(ang) * r * frac).toFixed(1) + ',' + (cy + Math.sin(ang) * r * frac).toFixed(1);
        }).join(' ');
        const poly = pts.map((pt, i) => {
          const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
          const frac = Math.max(0.05, Math.min(1, pt.value / pt.max));
          return (cx + Math.cos(ang) * r * frac).toFixed(1) + ',' + (cy + Math.sin(ang) * r * frac).toFixed(1);
        }).join(' ');
        const axes = pts.map((pt, i) => {
          const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
          const x2 = cx + Math.cos(ang) * r, y2 = cy + Math.sin(ang) * r;
          const lx = cx + Math.cos(ang) * (r + 22), ly = cy + Math.sin(ang) * (r + 16);
          const vx = cx + Math.cos(ang) * r * Math.max(0.05, Math.min(1, pt.value / pt.max));
          const vy = cy + Math.sin(ang) * r * Math.max(0.05, Math.min(1, pt.value / pt.max));
          return '<line x1="'+cx+'" y1="'+cy+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="currentColor" stroke-opacity="0.22" stroke-width="1"/>'+
            '<circle cx="'+vx.toFixed(1)+'" cy="'+vy.toFixed(1)+'" r="3.5" fill="'+col+'"/>'+
            '<text x="'+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="middle" font-size="11" fill="currentColor" font-weight="600">'+esc(pt.label)+' ('+pt.value+')</text>';
        }).join('');
        return '<div class="panel'+anim+'" style="padding:16px;gap:8px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'"><strong>'+title+'</strong>'+
          '<svg viewBox="0 0 260 230" style="width:100%;max-width:300px;height:auto;margin:0 auto;display:block;">'+
          '<polygon points="'+ring(1)+'" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1"/>'+
          '<polygon points="'+ring(0.66)+'" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>'+
          '<polygon points="'+ring(0.33)+'" fill="none" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>'+
          '<polygon points="'+poly+'" fill="'+col+'" fill-opacity="0.22" stroke="'+col+'" stroke-width="2"/>'+axes+'</svg></div>';
      }
      return '<div class="panel'+anim+'" style="padding:16px;gap:10px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'"><strong>'+title+'</strong>'+
        pts.map(pt => {
          const pct = Math.max(0, Math.min(100, Math.round((pt.value / pt.max) * 100)));
          return '<div style="display:flex;flex-direction:column;gap:4px;"><div style="display:flex;justify-content:space-between;font-size:13px;"><span>'+esc(pt.label)+'</span><strong style="font-variant-numeric:tabular-nums;">'+pt.value+' / '+pt.max+'</strong></div>'+
            '<div style="height:8px;background:var(--sc-track,rgba(148,163,184,0.22));border-radius:99px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:'+col+';border-radius:99px;"></div></div></div>';
        }).join('')+'</div>';
    }
    if (w.type === 'character_stage') {
      const slots = p.stageSlots || [];
      const st = (state.stageStates && state.stageStates[w.id]) || {};
      const activeSpk = st.activeSpeakerSlotId || p.activeSpeakerSlotId || '';
      const bg = p.stageBgUrl ? tpl(p.stageBgUrl) : '';
      const h = Math.max(180, Number(p.stageHeight) || 300);
      const posList = ['left', 'center', 'right'];
      const colsHtml = posList.map(pos => {
        const sl = slots.find(x => x.position === pos);
        if (!sl) return '<div></div>';
        const expr = (st.expressions && st.expressions[sl.id]) || sl.activeExpression || 'neutral';
        const rawUrl = (sl.expressions && (sl.expressions[expr] || sl.expressions.neutral || Object.values(sl.expressions)[0])) || '';
        const imgUrl = rawUrl ? tpl(rawUrl) : '';
        const speaking = !activeSpk || activeSpk === sl.id;
        return '<div class="stage-slot '+(speaking?'speaking':'dimmed')+'">'+
          '<div style="width:132px;height:'+Math.max(110, h - 74)+'px;border-radius:12px;overflow:hidden;border:2px solid '+(speaking?'#60a5fa':'rgba(255,255,255,0.2)')+';background:#1e293b;">'+
          (imgUrl ? '<img src="'+imgUrl+'" alt="'+esc(sl.name)+'" style="width:100%;height:100%;object-fit:cover;object-position:top;"/>' : '<div style="height:100%;display:flex;align-items:center;justify-content:center;font-size:12px;">'+esc(sl.name)+'</div>')+
          '</div><div style="margin-top:6px;padding:2px 8px;border-radius:6px;background:rgba(15,23,42,0.82);font-size:11px;font-weight:600;">'+esc(sl.name)+' <span style="color:#93c5fd;font-family:monospace;text-transform:uppercase;">'+esc(expr)+'</span></div></div>';
      }).join('');
      return '<div class="stage-container'+anim+'" data-click-widget="'+w.id+'" style="height:'+h+'px;border-radius:'+THEME_RADIUS+';'+cs+'">'+
        (bg ? '<img src="'+bg+'" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.8;"/>' : '')+
        '<div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(2,6,23,0.85), rgba(2,6,23,0.2), transparent);"></div>'+
        '<div class="stage-grid">'+colsHtml+'</div></div>';
    }
    if (w.type === 'dialogue_runner') {
      const scripts = PROJECT.dialogueScripts || [];
      const ds = state.dialogueStates && state.dialogueStates[w.id];
      const sid = (ds && ds.scriptId) || p.scriptId || (scripts[0] && scripts[0].id) || '';
      const script = scripts.find(s => s.id === sid);
      if (!script) return '<div class="panel'+anim+'" style="padding:14px;font-size:13px;opacity:0.7;'+cs+'">No dialogue script configured.</div>';
      const curId = ds ? ds.currentNodeId : script.startNodeId;
      const node = curId ? script.nodes.find(n => n.id === curId) : null;
      if (!node) {
        return '<div class="panel'+anim+'" style="padding:16px;flex-direction:row;align-items:center;justify-content:space-between;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'"><div><div style="font-size:11px;font-weight:700;text-transform:uppercase;opacity:0.6;">'+esc(script.name)+'</div><div style="font-size:14px;font-weight:600;margin-top:2px;">Conversation complete.</div></div><button type="button" class="btn btn-primary" data-dlg-restart="'+w.id+'" data-dlg-script="'+esc(script.id)+'">Replay</button></div>';
      }
      const portrait = node.portraitUrl ? tpl(node.portraitUrl) : '';
      const choices = (node.choices || []).filter(ch => !ch.condition || (!ch.condition.leftPath && !isViewportCondOp(ch.condition.operator)) || evalSingleCond(ch.condition, {}));
      const footer = choices.length
        ? '<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">'+choices.map(ch => '<button type="button" class="choice-btn" data-dlg-choice="'+esc(ch.id)+'" data-dlg-widget="'+w.id+'" data-dlg-script="'+esc(script.id)+'" data-dlg-node="'+esc(node.id)+'"><span>'+esc(tpl(ch.label))+'</span><span style="opacity:0.6;">&rarr;</span></button>').join('')+'</div>'
        : '<div style="display:flex;justify-content:flex-end;margin-top:10px;"><button type="button" class="btn btn-primary" data-dlg-next="'+w.id+'" data-dlg-script="'+esc(script.id)+'" data-dlg-node="'+esc(node.id)+'">'+(node.nextNodeId?'Continue &rarr;':node.endSceneId?'Continue to Scene &rarr;':'Finish')+'</button></div>';
      return '<div class="panel'+anim+'" style="padding:16px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'">'+
        '<div style="display:flex;gap:12px;align-items:flex-start;">'+
        (portrait ? '<img src="'+portrait+'" alt="'+esc(node.speaker)+'" style="width:62px;height:62px;border-radius:10px;object-fit:cover;object-position:top;border:1px solid #cbd5e1;flex-shrink:0;"/>' : '')+
        '<div style="flex:1;min-width:0;"><div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;"><div style="display:flex;align-items:center;gap:8px;"><strong style="font-size:12px;text-transform:uppercase;letter-spacing:0.04em;color:'+THEME.accentColor+';">'+esc(tpl(node.speaker || 'Narrator'))+'</strong>'+(node.expression?'<span style="font-size:10px;font-family:monospace;text-transform:uppercase;background:'+(IS_DARK_THEME?'#334155':'#f1f5f9')+';color:'+(IS_DARK_THEME?'#e2e8f0':'#475569')+';padding:1px 6px;border-radius:4px;">'+esc(node.expression)+'</span>':'')+'</div>'+
        '<div style="display:flex;align-items:center;gap:4px;">'+
        '<button type="button" data-toggle-auto="1" style="padding:2px 8px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid '+(autoPlayDialogue?THEME.accentColor:(IS_DARK_THEME?'#475569':'#cbd5e1'))+';background:'+(autoPlayDialogue?THEME.accentColor:'transparent')+';color:'+(autoPlayDialogue?ACCENT_INK:'inherit')+';">Auto</button>'+
        '<button type="button" data-toggle-skip="1" style="padding:2px 8px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid '+(skipDialogue?'#d97706':(IS_DARK_THEME?'#475569':'#cbd5e1'))+';background:'+(skipDialogue?'#d97706':'transparent')+';color:'+(skipDialogue?'#fff':'inherit')+';">Skip</button>'+
        '<button type="button" data-toggle-history="1" style="padding:2px 8px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid '+(IS_DARK_THEME?'#475569':'#cbd5e1')+';background:transparent;color:inherit;">Log</button>'+
        '</div></div>'+
        '<p style="font-size:14px;line-height:1.6;">'+esc(tpl(node.text))+'</p></div></div>'+footer+'</div>';
    }
    if (w.type === 'activity_log') {
      const dsRaw = String(p.dataSource || '').trim();
      const newestFirst = p.logNewestFirst !== false;
      const maxEntries = Math.max(1, Number(p.maxItems ?? 20) || 20);
      const maxH = Math.max(100, Number(p.maxHeight ?? 240) || 240);
      const titleKey = p.itemTitleKey || 'title';
      const subKey = p.itemSubtitleKey || 'detail';
      const badgeKey = p.itemBadgeKey || 'tag';
      const tsKey = p.logTimestampKey || 'date';
      let rows = [];
      if (dsRaw) {
        const arrVal = resolvePath(dsRaw);
        const list = Array.isArray(arrVal) ? arrVal : [];
        const ordered = newestFirst ? list.slice().reverse() : list;
        rows = ordered.slice(0, maxEntries).map((item, idx) => {
          const rec = (item && typeof item === 'object') ? item : { title: String(item ?? '') };
          return {
            title: String(rec[titleKey] ?? rec.text ?? rec.name ?? ''),
            detail: String(rec[subKey] ?? ''),
            tag: String(rec[badgeKey] ?? ''),
            ts: String(rec[tsKey] ?? '')
          };
        });
      } else {
        const list = state.historyLog || [];
        const ordered = newestFirst ? list.slice().reverse() : list;
        rows = ordered.slice(0, maxEntries).map(h => ({
          title: h.speaker ? (h.speaker + ': ' + h.text) : h.text,
          detail: h.sceneName ? ('Scene: ' + h.sceneName) : '',
          tag: h.kind === 'achievement' ? 'Achievement' : h.kind === 'dialogue' ? 'Dialogue' : 'Event',
          ts: h.timestamp || ''
        }));
      }
      const railBorder = IS_DARK_THEME ? '#334155' : '#e2e8f0';
      const entriesHtml = rows.length
        ? '<div style="position:relative;padding-left:16px;border-left:2px solid '+railBorder+';display:flex;flex-direction:column;gap:10px;">' + rows.map(row =>
            '<div style="position:relative;" data-testid="runtime-activity-log-entry">' +
            '<span style="position:absolute;left:-21px;top:5px;width:9px;height:9px;border-radius:99px;background:'+THEME.accentColor+';box-shadow:0 0 0 2px '+THEME.surfaceColor+';"></span>' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-size:12px;">' +
            '<span style="font-weight:600;line-height:1.35;">'+esc(row.title)+'</span>' +
            '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
            (row.tag ? '<span style="padding:1px 6px;border-radius:5px;font-size:10px;font-weight:600;background:'+THEME.accentColor+'22;color:'+THEME.accentColor+';">'+esc(row.tag)+'</span>' : '') +
            (row.ts ? '<span style="font-size:10px;opacity:0.6;font-family:monospace;">'+esc(row.ts)+'</span>' : '') +
            '</div></div>' +
            (row.detail ? '<div style="font-size:11px;opacity:0.75;margin-top:2px;line-height:1.4;">'+esc(row.detail)+'</div>' : '') +
            '</div>'
          ).join('') + '</div>'
        : '<div style="padding:18px 8px;text-align:center;font-size:12px;opacity:0.6;">'+esc(tpl(p.emptyText || 'No activity recorded yet.'))+'</div>';
      return '<div class="panel'+anim+'" data-testid="runtime-activity-log" style="padding:16px;gap:10px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><strong style="font-size:14px;">'+esc(tpl(p.fieldLabel||w.name||'Activity Log'))+'</strong><span style="font-size:11px;opacity:0.65;font-family:monospace;">'+rows.length+'</span></div>'+
        '<div style="max-height:'+maxH+'px;overflow-y:auto;padding-left:6px;padding-right:4px;">'+entriesHtml+'</div></div>';
    }
    if (w.type === 'achievements_list') {
      const allAch = PROJECT.achievements || [];
      const unlocked = state.unlockedAchievements || {};
      const activeF = achFilters[w.id] || p.achievementFilter || 'all';
      const list = activeF === 'all' ? allAch : allAch.filter(a => a.category === activeF);
      const count = allAch.filter(a => !!unlocked[a.id]).length;
      const pct = allAch.length ? Math.round((count / allAch.length) * 100) : 0;
      const filterBtns = ['all','achievement','quest'].map(f => '<button type="button" data-ach-filter="'+f+'" data-ach-widget="'+w.id+'" style="padding:3px 9px;border-radius:6px;border:none;cursor:pointer;font-size:12px;font-weight:600;background:'+(activeF===f?THEME.accentColor:'transparent')+';color:'+(activeF===f?ACCENT_INK:(IS_DARK_THEME?'#cbd5e1':'#475569'))+';">'+(f==='all'?'All':f==='achievement'?'Achievements':'Quests')+'</button>').join('');
      return '<div class="panel'+anim+'" style="padding:16px;gap:12px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'">'+
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;"><strong>'+esc(tpl(p.fieldLabel||w.name||'Achievements & Quests'))+'</strong><div style="display:flex;gap:4px;background:var(--sc-bg,'+(IS_DARK_THEME?'#0f172a':'#f1f5f9')+');padding:3px;border-radius:8px;border:1px solid var(--sc-border,transparent);">'+filterBtns+'</div></div>'+
        (p.showAchievementProgress!==false?'<div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:4px;"><span>'+count+' / '+allAch.length+' Unlocked</span><span>'+pct+'%</span></div><div style="height:8px;background:var(--sc-track,'+(IS_DARK_THEME?'#334155':'#e2e8f0')+');border-radius:99px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:'+THEME.accentColor+';"></div></div></div>':'')+
        (list.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;">'+list.map(a => {
          const isU = !!unlocked[a.id];
          const desc = (!isU && a.secret) ? 'Hidden milestone — keep playing to discover.' : a.description;
          return '<div class="ach-card'+(isU?' unlocked':'')+'"><div style="width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;background:'+(isU?'#059669':(IS_DARK_THEME?'#334155':'#e2e8f0'))+';color:'+(isU?'#fff':'#94a3b8')+';flex-shrink:0;">'+(isU?'&#10003;':'&#128274;')+'</div><div style="min-width:0;flex:1;"><div style="display:flex;justify-content:space-between;gap:6px;"><strong style="font-size:13px;">'+esc(a.title)+'</strong><span style="font-size:10px;text-transform:uppercase;opacity:0.65;">'+esc(a.category)+'</span></div><div style="font-size:12px;opacity:0.8;margin-top:2px;">'+esc(desc)+'</div>'+(a.rewardText?'<div style="font-size:11px;font-weight:600;color:'+(IS_DARK_THEME?'#fbbf24':'#b45309')+';margin-top:4px;">Reward: '+esc(a.rewardText)+'</div>':'')+'</div></div>';
        }).join('')+'</div>' : '<p style="font-size:12px;opacity:0.65;">No milestones in this category yet.</p>')+'</div>';
    }
    if (w.type === 'cg_gallery') {
      const items = p.galleryItems || [];
      const unlockedCount = items.filter(it => isUnlockableUnlocked(it)).length;
      const cols = Math.max(1, Math.min(4, Number(p.galleryColumns) || 3));
      return '<div class="panel'+anim+'" style="padding:16px;gap:12px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><strong>'+esc(tpl(p.fieldLabel||w.name||'CG Gallery'))+'</strong><span style="font-size:12px;opacity:0.75;font-variant-numeric:tabular-nums;">'+unlockedCount+' / '+items.length+' Unlocked</span></div>'+
        (items.length ? '<div style="display:grid;grid-template-columns:repeat('+cols+',minmax(0,1fr));gap:12px;">'+items.map(it => {
          const ok = isUnlockableUnlocked(it);
          const img = it.imageUrl ? tpl(it.imageUrl) : '';
          if (ok) {
            return '<button type="button" class="cg-card" data-cg-open="'+esc(w.id)+'" data-cg-id="'+esc(it.id)+'">'+
              (img ? '<img src="'+img+'" alt="'+esc(it.title)+'" style="width:100%;height:140px;object-fit:cover;display:block;"/>' : '<div style="height:140px;display:flex;align-items:center;justify-content:center;opacity:0.6;font-size:12px;">No Image</div>')+
              '<div style="padding:10px 12px;"><div style="font-size:13px;font-weight:700;">'+esc(tpl(it.title))+'</div>'+(it.caption?'<div style="font-size:12px;opacity:0.75;margin-top:2px;">'+esc(tpl(it.caption))+'</div>':'')+'</div></button>';
          }
          return '<div class="cg-card locked"><div style="height:140px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:'+(IS_DARK_THEME?'#1e293b':'#f1f5f9')+';padding:12px;text-align:center;"><span style="font-size:20px;">&#128274;</span><span style="font-size:11px;font-weight:600;opacity:0.8;">'+esc(it.lockedHint||'Locked CG — keep playing to unlock.')+'</span></div><div style="padding:10px 12px;"><div style="font-size:13px;font-weight:700;opacity:0.75;">???</div></div></div>';
        }).join('')+'</div>' : '<p style="font-size:12px;opacity:0.65;">No CG artwork configured yet.</p>')+'</div>';
    }
    if (w.type === 'music_jukebox') {
      const tracks = p.jukeboxTracks || [];
      const unlockedCount = tracks.filter(tr => isUnlockableUnlocked(tr)).length;
      return '<div class="panel'+anim+'" style="padding:16px;gap:12px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><strong>'+esc(tpl(p.fieldLabel||w.name||'Music Jukebox'))+'</strong><div style="display:flex;align-items:center;gap:8px;"><span style="font-size:12px;opacity:0.75;font-variant-numeric:tabular-nums;">'+unlockedCount+' / '+tracks.length+' Unlocked</span><button type="button" class="btn btn-ghost" style="padding:4px 10px;font-size:12px;" data-stop-track="1">Stop</button></div></div>'+
        (tracks.length ? '<div style="display:flex;flex-direction:column;gap:8px;">'+tracks.map(tr => {
          const ok = isUnlockableUnlocked(tr);
          const playing = currentTrackId === tr.trackId;
          if (ok) {
            return '<div class="jukebox-row" style="'+(playing?'border-color:'+THEME.accentColor+';':'')+'"><div><div style="font-size:13px;font-weight:700;">'+esc(tpl(tr.title))+'</div>'+(tr.composer?'<div style="font-size:11px;opacity:0.7;">'+esc(tpl(tr.composer))+'</div>':'')+'</div>'+
              (playing
                ? '<button type="button" class="btn btn-ghost" style="padding:5px 12px;font-size:12px;" data-stop-track="1">Stop</button>'
                : '<button type="button" class="btn btn-primary" style="padding:5px 12px;font-size:12px;background:'+THEME.accentColor+';color:'+ACCENT_INK+';" data-play-track="'+esc(tr.trackId)+'">Play</button>')+'</div>';
          }
          return '<div class="jukebox-row" style="opacity:0.68;"><div><div style="font-size:13px;font-weight:700;">&#128274; Locked Track</div><div style="font-size:11px;opacity:0.8;">'+esc(tr.lockedHint||'Unlock via achievements or game progress.')+'</div></div><span style="font-size:11px;font-weight:600;opacity:0.7;">Locked</span></div>';
        }).join('')+'</div>' : '<p style="font-size:12px;opacity:0.65;">No jukebox tracks configured yet.</p>')+'</div>';
    }
    if (w.type === 'reading_controls') {
      return '<div class="panel'+anim+'" style="padding:16px;gap:12px;background:'+THEME.surfaceColor+';color:'+THEME.textColor+';border-radius:'+THEME_RADIUS+';'+cs+'"><strong>'+esc(tpl(p.readingTitle||p.fieldLabel||w.name||'Reading, Auto-Play & Accessibility'))+'</strong>'+renderReadingControlsHtml(true, p)+'</div>';
    }
    if (w.type === 'save_slots') {
      const slotCount = Math.max(1, Math.min(12, Math.round(Number(p.slotCount) || 6)));
      const slots = loadSlots(slotCount).slice(0, slotCount);
      const showBackup = p.showSaveBackup !== false;
      const backupBarHtml = showBackup
        ? '<div class="panel" style="padding:10px 12px;gap:8px;border-radius:'+THEME_RADIUS+';">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">' +
              '<span style="font-size:12px;font-weight:600;opacity:0.85;">Save Backup &amp; Device Transfer</span>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
                '<button type="button" class="btn btn-secondary" style="padding:5px 10px;font-size:11px;" data-export-saves="1">Export File (.json)</button>' +
                '<label class="btn btn-secondary" style="padding:5px 10px;font-size:11px;display:inline-flex;align-items:center;cursor:pointer;">Import File (.json)<input type="file" accept=".json,application/json" style="display:none;" data-import-saves="1"/></label>' +
                '<button type="button" class="btn btn-secondary" style="padding:5px 10px;font-size:11px;" data-copy-save-code="1">Copy Save Code</button>' +
                '<button type="button" class="btn btn-secondary" style="padding:5px 10px;font-size:11px;" data-toggle-save-code="1">'+(saveCodePanelOpen ? 'Close Paste Box' : 'Paste Save Code')+'</button>' +
              '</div>' +
            '</div>' +
            (saveCodePanelOpen
              ? '<div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">' +
                  '<textarea rows="3" data-save-code-input="1" placeholder="Paste OTGSAVE1:... code or backup JSON here" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--sc-border,#cbd5e1);background:transparent;color:inherit;font-family:monospace;font-size:11px;">'+esc(saveCodeDraft)+'</textarea>' +
                  '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
                    '<button type="button" class="btn btn-primary" style="padding:5px 12px;font-size:11px;" data-apply-save-code="1">Restore Progress</button>' +
                  '</div>' +
                '</div>'
              : '') +
          '</div>'
        : '';
      return '<div style="display:flex;flex-direction:column;gap:12px;'+cs+'">'+
        backupBarHtml +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">'+
        slots.map((s,i)=>'<div class="panel" style="padding:14px;gap:8px;"><strong>Slot '+(i+1)+'</strong>'+(s?'<div>'+esc(s.title)+' · '+esc(s.subtitle)+'</div>':'<div style="color:#94a3b8;">Empty</div>')+
        '<div style="display:flex;gap:8px;">'+(s?'<button class="btn btn-primary" data-load-slot="'+(i+1)+'" data-after="'+esc(p.afterLoadSceneId||'scene_home')+'">Load</button>':'')+'<button class="btn btn-secondary" data-save-slot="'+(i+1)+'">Save Here</button></div></div>').join('')+'</div></div>';
    }
    if (w.type === 'audio_player') {
      return '<div class="panel" style="padding:14px;gap:8px;'+cs+'"><strong>'+esc(p.fieldLabel||'Audio')+'</strong><div style="display:flex;flex-wrap:wrap;gap:8px;">'+
        PROJECT.audioTracks.map(t=>'<button class="btn '+(currentTrackId===t.id?'btn-primary':'btn-secondary')+'" data-play-track="'+t.id+'">'+esc(t.name)+'</button>').join('')+
        '<button class="btn btn-ghost" data-stop-track="1">Stop</button></div></div>';
    }
    return '';
  }

  function setupSceneTimers(scene) {
    activeIntervals.forEach(clearInterval);
    activeIntervals = [];
    countdownRemaining = {};
    countdownTotals = {};
    countdownRunning = {};
    countdownFired = {};
    const rules = (scene.events || []).concat(PROJECT.globalEvents || []).filter(ev => ev.enabled && ev.trigger.type === 'on_timer');
    rules.forEach(ev => {
      const ms = Math.max(1, Number(ev.trigger.intervalSec) || 5) * 1000;
      activeIntervals.push(setInterval(() => {
        const sc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
        fireEvents(sc, 'on_timer', { eventId: ev.id }, {});
        render();
      }, ms));
    });
    const flat = [];
    (function walk(ws){ for(const w of (ws||[])){ flat.push(w); if(w.children) walk(w.children); } })(resolvePrefabs(scene.widgets));
    flat.filter(w => w.type === 'countdown_timer').forEach(w => {
      const total = Math.max(1, Number(w.props && w.props.durationSec) || 30);
      countdownRemaining[w.id] = total;
      countdownTotals[w.id] = total;
      countdownRunning[w.id] = !(w.props && w.props.autoStart === false);
      activeIntervals.push(setInterval(() => {
        if (!countdownRunning[w.id]) return;
        if (countdownRemaining[w.id] > 0) {
          countdownRemaining[w.id] -= 1;
          if (countdownRemaining[w.id] <= 0) {
            countdownRunning[w.id] = false;
            if (!countdownFired[w.id]) {
              countdownFired[w.id] = true;
              const sc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
              fireEvents(sc, 'on_countdown_end', { widgetId: w.id }, {});
            }
          }
          render();
        }
      }, 1000));
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openSelectMenu) {
      openSelectMenu = null;
      render();
      return;
    }
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT') && e.key !== 'Escape') return;
    const sc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
    const rules = (sc.events || []).concat(PROJECT.globalEvents || []).filter(ev => ev.enabled && ev.trigger.type === 'on_key_press');
    const cands = [e.key, e.code].filter(Boolean).map(x => x.toLowerCase());
    const match = rules.find(ev => cands.includes(String(ev.trigger.key || '').toLowerCase()));
    if (match) {
      fireEvents(sc, 'on_key_press', { key: match.trigger.key }, { pressedKey: match.trigger.key });
      render();
    }
  });

  function scheduleDialogueAutoAdvance(widgets) {
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    if (!autoPlayDialogue && !skipDialogue) return;
    const flat = [];
    (function walk(ws){ for(const w of (ws||[])){ flat.push(w); if(w.children) walk(w.children); } })(widgets);
    const runner = flat.find(w => w.type === 'dialogue_runner');
    if (!runner) return;
    const scripts = PROJECT.dialogueScripts || [];
    const ds = state.dialogueStates && state.dialogueStates[runner.id];
    const sid = (ds && ds.scriptId) || (runner.props && runner.props.scriptId) || (scripts[0] && scripts[0].id) || '';
    const sc = scripts.find(s => s.id === sid);
    const nid = ds ? ds.currentNodeId : (sc && sc.startNodeId);
    const node = sc && nid ? sc.nodes.find(n => n.id === nid) : null;
    if (!sc || !node) { autoPlayDialogue = false; skipDialogue = false; return; }
    const availChoices = (node.choices || []).filter(ch => !ch.condition || (!ch.condition.leftPath && !isViewportCondOp(ch.condition.operator)) || evalSingleCond(ch.condition, {}));
    if (availChoices.length > 0) { skipDialogue = false; return; }
    const delayMs = skipDialogue ? 180 : Math.max(800, Math.round((Number(state.settings.autoPlayDelaySec) || 2.5) * 1000));
    autoAdvanceTimer = setTimeout(() => {
      pushHistory('dialogue', tpl(node.text), tpl(node.speaker || 'Narrator'));
      if (!state.dialogueStates) state.dialogueStates = {};
      if (node.nextNodeId) {
        state.dialogueStates[runner.id] = { scriptId: sc.id, currentNodeId: node.nextNodeId };
      } else {
        state.dialogueStates[runner.id] = { scriptId: sc.id, currentNodeId: null };
        if (node.endSceneId && PROJECT.scenes.some(s => s.id === node.endSceneId)) {
          navigateToScene(node.endSceneId);
        }
      }
      evalAutoAchievements();
      render();
    }, delayMs);
  }

  function applyStageResolution(root) {
    if (!root) return;
    const pol = PROJECT.exportPolish || {};
    const projectIsPort = PROJECT.screenOrientation === 'portrait' || pol.aspectRatioMode === '9:16';
    const rawW = Number(PROJECT.itchWidth) || 0;
    const rawH = Number(PROJECT.itchHeight) || 0;
    const isScaleToken = (v) => v === 'fit' || v === 'fill' || v === 'stretch' || v === 'scale';
    const rawRes = String((state.settings && state.settings.resolution) || '').trim();
    const defRes = String((PROJECT.defaultSettings && PROJECT.defaultSettings.resolution) || '').trim();
    const minStageDim = rawW > 0 && rawH > 0 ? Math.min(rawW, rawH) : 720;
    const baselineRes = projectIsPort
      ? (minStageDim <= 600 ? '540x960' : (minStageDim >= 1350 ? '1440x2560' : (minStageDim >= 980 ? '1080x1920' : '720x1280')))
      : (minStageDim <= 600 ? '960x540' : (minStageDim >= 1350 ? '2560x1440' : (minStageDim >= 980 ? '1920x1080' : '1280x720')));
    const hasExplicitRuntimeRes = Boolean(rawRes && !isScaleToken(rawRes) && !(projectIsPort && rawRes === '1280x720' && rawW > 0 && rawH > rawW && defRes === '1280x720'));
    const activeRes = !hasExplicitRuntimeRes ? (isScaleToken(defRes) ? '' : defRes) : rawRes;
    const rm = /^(\\d+)x(\\d+)$/.exec(activeRes.trim());
    const rmW = rm ? Number(rm[1]) : 0;
    const rmH = rm ? Number(rm[2]) : 0;
    const explicitPortRes = Boolean(rm && rmH > rmW);
    const explicitLandRes = Boolean(rm && rmW > rmH);
    const runtimeChangedRes = Boolean(hasExplicitRuntimeRes && rm && ((defRes && !isScaleToken(defRes) && activeRes.toLowerCase() !== defRes.toLowerCase()) || activeRes.toLowerCase() !== baselineRes));
    const isPort = explicitPortRes ? true : (runtimeChangedRes && explicitLandRes ? false : projectIsPort);
    let tw = 1280, th = 720, ar = '16 / 9';
    if (explicitPortRes) {
      tw = rmW; th = rmH;
      ar = tw + ' / ' + th;
    } else if (isPort) {
      const hasPortraitDims = rawW > 0 && (rawH > rawW || rawW <= 600);
      tw = hasPortraitDims ? Math.round(rawW) : 480;
      th = hasPortraitDims && rawH >= 500 ? Math.round(rawH) : Math.round((tw * 16) / 9);
      ar = tw + ' / ' + th;
    } else if (pol.aspectRatioMode === '4:3') {
      if (runtimeChangedRes && rm) {
        if (activeRes === '960x540' || activeRes === '1280x720' || activeRes === '1920x1080' || activeRes === '2560x1440') {
          th = rmH; tw = Math.round((rmH * 4) / 3);
        } else { tw = rmW; th = rmH; }
      } else {
        tw = rm ? rmW : (rawW > 0 && (rawW !== 1280 || rawH !== 720) ? Math.round(rawW) : 1024);
        th = rm ? rmH : (rawH > 0 && (rawW !== 1280 || rawH !== 720) ? Math.round(rawH) : 768);
      }
      ar = '4 / 3';
    } else {
      if (runtimeChangedRes && rm) {
        tw = rmW; th = rmH;
      } else if (rawW > 0 && rawH > 0 && (rawW !== 1280 || rawH !== 720)) {
        tw = Math.round(rawW); th = Math.round(rawH);
      } else if (rm) {
        tw = rmW; th = rmH;
      } else {
        tw = rawW > 0 ? Math.round(rawW) : 1280;
        th = rawH > 0 ? Math.round(rawH) : 720;
      }
      ar = (pol.aspectRatioMode === '16:9' && !isPort) ? '16 / 9' : (tw + ' / ' + th);
    }
    const runtimeScale = (state.settings && isScaleToken(state.settings.screenScaleMode))
      ? state.settings.screenScaleMode
      : (isScaleToken(rawRes) ? rawRes : '');
    const scaleMode = runtimeScale || (isScaleToken(pol.screenScaleMode) ? pol.screenScaleMode : 'fit');
    root.setAttribute('data-scale-mode', scaleMode);
    const mobileMode = pol.mobileLandscapeMode || 'responsive';
    const vw = window.innerWidth || document.documentElement.clientWidth || tw;
    const vh = window.innerHeight || document.documentElement.clientHeight || th;
    const isCoarseOrSmall = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || vw <= 900;
    const isMobilePortraitViewport = !isPort && vh > vw && isCoarseOrSmall;
    const rotateOverlay = document.getElementById('sc-rotate-overlay');
    if (rotateOverlay) {
      rotateOverlay.classList.toggle('visible', isMobilePortraitViewport && mobileMode === 'rotate_prompt');
    }
    const rotateStage = isMobilePortraitViewport && mobileMode === 'auto_rotate';
    document.body.classList.toggle('sc-mobile-rotated-landscape', rotateStage);
    const availW = rotateStage ? vh : vw;
    const availH = rotateStage ? vw : vh;
    const rawMobScale = String((state.settings && state.settings.mobileUiScale) || pol.mobileUiScale || 'auto').trim();
    const parsedMobScale = Number(rawMobScale);
    const mobZoom = isCoarseOrSmall
      ? (rawMobScale === '1'
          ? 1
          : (rawMobScale !== '' && rawMobScale !== 'auto' && Number.isFinite(parsedMobScale) && parsedMobScale >= 1
              ? Math.min(2.5, Math.max(1, parsedMobScale))
              : (tw >= 1600 ? 1.85 : (tw >= 1100 ? 1.4 : 1.15))))
      : 1;
    const rawDeskScale = String((state.settings && state.settings.desktopUiScale) || pol.desktopUiScale || '1').trim();
    const parsedDeskScale = Number(rawDeskScale);
    const deskZoom = !isCoarseOrSmall
      ? ((rawDeskScale && rawDeskScale !== '1' && rawDeskScale !== 'auto' && Number.isFinite(parsedDeskScale) && parsedDeskScale > 0)
          ? Math.min(2.5, Math.max(0.75, parsedDeskScale))
          : 1)
      : 1;
    let activeScale = 1;

    if (scaleMode === 'fill') {
      document.documentElement.style.height = '100%';
      document.documentElement.style.overflow = 'hidden';
      if (rotateStage) {
        document.body.style.padding = '0';
        document.body.style.margin = '0';
        document.body.style.display = 'block';
        document.body.style.flexDirection = '';
        document.body.style.width = '100%';
        document.body.style.height = '100%';
        document.body.style.overflow = 'hidden';
        root.style.position = 'fixed';
        root.style.left = '50%';
        root.style.top = '50%';
        root.style.flex = '';
        root.style.width = availW + 'px';
        root.style.height = availH + 'px';
        root.style.minHeight = availH + 'px';
        root.style.maxWidth = 'none';
        root.style.maxHeight = 'none';
        root.style.aspectRatio = 'auto';
        root.style.overflowY = 'auto';
        root.style.overflowX = 'hidden';
        root.style.borderRadius = '0';
        root.style.boxShadow = 'none';
        root.style.transformOrigin = 'center center';
        root.style.transform = 'translate(-50%, -50%) rotate(90deg)';
      } else {
        document.body.style.padding = '0';
        document.body.style.margin = '0';
        document.body.style.display = 'flex';
        document.body.style.flexDirection = 'column';
        document.body.style.alignItems = 'stretch';
        document.body.style.justifyContent = 'stretch';
        document.body.style.width = '100%';
        document.body.style.height = '100%';
        document.body.style.minHeight = '100%';
        document.body.style.overflow = 'hidden';
        root.style.position = 'relative';
        root.style.left = '';
        root.style.top = '';
        root.style.flex = '1 1 0%';
        root.style.width = '100%';
        root.style.maxWidth = 'none';
        root.style.height = '100%';
        root.style.minHeight = '0';
        root.style.maxHeight = '100%';
        root.style.aspectRatio = 'auto';
        root.style.overflowY = 'auto';
        root.style.overflowX = 'hidden';
        root.style.borderRadius = '0';
        root.style.boxShadow = 'none';
        root.style.transform = 'none';
      }
    } else if (scaleMode === 'stretch') {
      document.documentElement.style.height = '100%';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.padding = '0';
      document.body.style.margin = '0';
      document.body.style.display = 'block';
      document.body.style.flexDirection = '';
      document.body.style.width = '100vw';
      document.body.style.height = '100vh';
      document.body.style.overflow = 'hidden';
      const sx = Math.max(0.1, availW / tw);
      const sy = Math.max(0.1, availH / th);
      activeScale = Math.min(sx, sy);
      root.style.flex = '';
      root.style.width = tw + 'px';
      root.style.height = th + 'px';
      root.style.minHeight = th + 'px';
      root.style.maxWidth = 'none';
      root.style.maxHeight = 'none';
      root.style.aspectRatio = 'auto';
      root.style.overflowY = 'auto';
      root.style.overflowX = 'hidden';
      root.style.borderRadius = '0';
      root.style.boxShadow = 'none';
      if (rotateStage) {
        root.style.position = 'fixed';
        root.style.left = '50%';
        root.style.top = '50%';
        root.style.transformOrigin = 'center center';
        root.style.transform = 'translate(-50%, -50%) rotate(90deg) scale(' + sx + ', ' + sy + ')';
      } else {
        root.style.position = 'relative';
        root.style.left = '';
        root.style.top = '';
        root.style.transformOrigin = 'top left';
        root.style.transform = 'scale(' + sx + ', ' + sy + ')';
      }
    } else if (scaleMode === 'scale') {
      document.documentElement.style.height = '100%';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.padding = '0';
      document.body.style.margin = '0';
      document.body.style.display = 'block';
      document.body.style.flexDirection = '';
      document.body.style.width = '100vw';
      document.body.style.height = '100dvh';
      document.body.style.overflow = 'hidden';
      const activeUiZoom = isCoarseOrSmall ? mobZoom : deskZoom;
      const effW = Math.max(320, Math.round(tw / activeUiZoom));
      const effH = Math.max(200, Math.round(th / activeUiZoom));
      const s = Math.max(0.1, Math.min(availW / effW, availH / effH));
      activeScale = s;
      root.style.position = 'fixed';
      root.style.left = '50%';
      root.style.top = '50%';
      root.style.flex = '';
      root.style.width = effW + 'px';
      root.style.height = effH + 'px';
      root.style.minHeight = effH + 'px';
      root.style.maxWidth = 'none';
      root.style.maxHeight = 'none';
      root.style.aspectRatio = 'auto';
      root.style.overflowY = 'auto';
      root.style.overflowX = 'hidden';
      root.style.borderRadius = '0';
      root.style.boxShadow = '0 24px 60px rgba(0,0,0,0.45)';
      root.style.transformOrigin = 'center center';
      root.style.transform = rotateStage
        ? ('translate(-50%, -50%) rotate(90deg) scale(' + s + ')')
        : ('translate(-50%, -50%) scale(' + s + ')');
    } else {
      if (rotateStage) {
        document.documentElement.style.height = '100%';
        document.documentElement.style.overflow = 'hidden';
        document.body.style.padding = '0';
        document.body.style.margin = '0';
        document.body.style.display = 'block';
        document.body.style.flexDirection = '';
        document.body.style.width = '100%';
        document.body.style.height = '100%';
        document.body.style.overflow = 'hidden';
        const padW = Math.max(240, availW - 24);
        const padH = Math.max(180, availH - 24);
        const fw = Math.min(padW, tw, (padH * tw) / th);
        const fh = (fw * th) / tw;
        root.style.position = 'fixed';
        root.style.left = '50%';
        root.style.top = '50%';
        root.style.flex = '';
        root.style.width = fw + 'px';
        root.style.height = fh + 'px';
        root.style.minHeight = fh + 'px';
        root.style.maxWidth = 'none';
        root.style.maxHeight = 'none';
        root.style.aspectRatio = 'auto';
        root.style.overflowY = 'auto';
        root.style.overflowX = 'hidden';
        root.style.borderRadius = '14px';
        root.style.boxShadow = '0 24px 60px rgba(0,0,0,0.38)';
        root.style.transformOrigin = 'center center';
        root.style.transform = 'translate(-50%, -50%) rotate(90deg)';
      } else {
        document.documentElement.style.height = '';
        document.documentElement.style.overflow = '';
        document.body.style.padding = '16px';
        document.body.style.margin = '0';
        document.body.style.display = 'flex';
        document.body.style.flexDirection = '';
        document.body.style.alignItems = 'center';
        document.body.style.justifyContent = 'center';
        document.body.style.width = '';
        document.body.style.height = '';
        document.body.style.minHeight = '100vh';
        document.body.style.overflow = 'auto';
        root.style.position = 'relative';
        root.style.left = '';
        root.style.top = '';
        root.style.flex = '';
        root.style.maxWidth = tw + 'px';
        root.style.aspectRatio = ar;
        root.style.width = 'min(100%, ' + tw + 'px, calc((100vh - 32px) * ' + tw + ' / ' + th + '))';
        root.style.height = '';
        root.style.minHeight = 'auto';
        root.style.maxHeight = 'calc(100vh - 32px)';
        root.style.overflowY = 'auto';
        root.style.overflowX = 'hidden';
        root.style.borderRadius = '14px';
        root.style.boxShadow = '0 24px 60px rgba(0,0,0,0.38)';
        root.style.transform = 'none';
      }
    }
    root.classList.toggle('sc-custom-touch-scroll', rotateStage || scaleMode === 'scale');
    if (root.clientHeight > 0) root.style.setProperty('--sc-stage-h', root.clientHeight + 'px');
    root.setAttribute('data-viewport-mode', getRuntimeViewportMode());
    window.__scStageView = {
      rotated: rotateStage,
      scale: activeScale,
      scaleMode: scaleMode,
      deskZoom: deskZoom,
      mobFontBoost: (isCoarseOrSmall && scaleMode !== 'scale' && Number.isFinite(parsedMobScale) && parsedMobScale > 1)
        ? Math.min(1.6, 1 + (parsedMobScale - 1) * 0.5)
        : 1,
    };
  }

  function render() {
    const root = document.getElementById('stage-frame');
    try {
      const prevScrollTop = root ? (root.scrollTop || 0) : 0;
      syncActiveTheme();
      applyStageResolution(root);
      root.style.background = THEME.backgroundColor;
    root.style.color = THEME.textColor;
    root.classList.toggle('sc-dark-theme', IS_DARK_THEME);
    root.classList.toggle('sc-high-contrast', !!state.settings.highContrast);
    root.classList.toggle('sc-reduced-motion', !!state.settings.reducedMotion);
    const viewBoost = (window.__scStageView && window.__scStageView.mobFontBoost) || 1;
    const fScale = (state.settings.fontSize === 'small' ? 0.875 : state.settings.fontSize === 'large' ? 1.2 : state.settings.fontSize === 'xlarge' ? 1.38 : 1) * viewBoost;
    root.style.setProperty('--sc-font-scale', String(fScale));
    document.documentElement.style.setProperty('--sc-font-scale', String(fScale));
    root.style.fontSize = 'calc(16px * var(--sc-font-scale, 1))';
    root.style.fontFamily = "'" + state.settings.fontFamily + "', system-ui, sans-serif";
    const scene = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
    if (!gameStartFired) {
      gameStartFired = true;
      fireEvents(scene, 'on_game_start', {}, {});
      const afterStart = PROJECT.scenes.find(s => s.id === state.currentSceneId) || scene;
      if (afterStart.id !== scene.id) {
        render();
        return;
      }
    }
    const sceneChanged = lastSceneId !== scene.id;
    isSceneEnterRender = sceneChanged;

    if (sceneChanged) {
      lastSceneId = scene.id;
      openSelectMenu = null;
      prevOpenSidebarIds = {};
      prevOpenModalIds = {};
      fireEvents(scene, 'on_scene_start', {}, {});
      setupSceneTimers(scene);
    }
    renderedSelectConfigs = {};

    const widgets = resolvePrefabs(scene.widgets);
    const transClass = (sceneChanged && scene.transition && scene.transition !== 'none') ? 'sc-anim-' + scene.transition : '';
    const toastHtml = toasts.length ? '<div class="toast-stack">'+toasts.map(t=>{ const tAnim = t._shown ? '' : ' sc-anim-slide'; t._shown = true; return '<div class="toast-card'+tAnim+'"><div style="font-size:13px;font-weight:700;">'+esc(t.title)+'</div>'+(t.subtitle?'<div style="font-size:11px;color:#cbd5e1;margin-top:3px;">'+esc(t.subtitle)+'</div>':'')+'</div>'; }).join('')+'</div>' : '';
    const flashHtml = activeFlash ? '<div class="sc-flash-overlay" style="background:'+esc(activeFlash.color)+';animation-duration:'+activeFlash.durationMs+'ms;"></div>' : '';
    const historyAnim = historyOpen && !prevBuiltInModals.history ? ' sc-anim-pop' : '';
    const a11yAnim = a11yOpen && !prevBuiltInModals.a11y ? ' sc-anim-pop' : '';
    const lightboxAnim = lightboxItem && !prevBuiltInModals.lightbox ? ' sc-anim-pop' : '';
    const historyModalHtml = historyOpen ? '<div class="modal-backdrop"><div class="modal-card'+historyAnim+'"><div class="modal-head"><span>Dialogue &amp; Activity History</span><button type="button" class="btn btn-ghost" style="padding:4px 10px;" data-toggle-history="1">Close</button></div><div style="max-height:420px;overflow-y:auto;padding:12px 16px;display:flex;flex-direction:column;gap:8px;">'+((state.historyLog||[]).length ? (state.historyLog||[]).slice().reverse().map(e => '<div style="border-bottom:1px solid '+(IS_DARK_THEME?'#1e293b':'#f1f5f9')+';padding-bottom:8px;"><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:'+THEME.accentColor+';"><span>'+esc(e.speaker || e.kind)+'</span><span style="opacity:0.6;font-weight:400;">'+esc(e.timestamp)+'</span></div><div style="font-size:13px;margin-top:2px;">'+esc(e.text)+'</div></div>').join('') : '<p style="font-size:13px;opacity:0.7;">No conversation or activity history yet.</p>')+'</div></div></div>' : '';
    const a11yModalHtml = a11yOpen ? '<div class="modal-backdrop" id="sc-a11y-modal"><div class="modal-card'+a11yAnim+'"><div class="modal-head"><span>Reading &amp; Accessibility</span><button type="button" class="btn btn-ghost" style="padding:4px 10px;" data-toggle-a11y="1">Close</button></div><div style="padding:16px;overflow-y:auto;">'+renderReadingControlsHtml(false)+'</div></div></div>' : '';
    const lightboxModalHtml = lightboxItem ? '<div class="modal-backdrop" data-cg-close="1"><div class="modal-card'+lightboxAnim+'" style="max-width:760px;" onclick="event.stopPropagation()"><div class="modal-head"><span>'+esc(lightboxItem.title)+'</span><button type="button" class="btn btn-ghost" style="padding:4px 10px;" data-cg-close="1">Close</button></div>'+(lightboxItem.imageUrl?'<img src="'+lightboxItem.imageUrl+'" alt="'+esc(lightboxItem.title)+'" style="width:100%;max-height:70vh;object-fit:contain;background:#020617;display:block;"/>':'')+(lightboxItem.caption?'<div style="padding:12px 16px;font-size:13px;opacity:0.85;">'+esc(lightboxItem.caption)+'</div>':'')+'</div></div>' : '';

    // Collect full-screen image underlays and open scene modals
    const underlayList = [];
    const openModalList = [];
    const openSidebarList = [];
    (function walkSpecial(ws, inheritedTw, insideOverlay) {
      for (const w of (ws || [])) {
        const wp = Object.assign({}, w.props || {}, state.widgetOverrides[w.id] || {});
        if (wp.visible === false) continue;
        if (!isRespVisible(wp.responsiveVisibility)) continue;
        if (wp.visibleCondition && (wp.visibleCondition.leftPath || isViewportCondOp(wp.visibleCondition.operator)) && !evalSingleCond(wp.visibleCondition, {})) continue;
        const nextTw = wp.textWrap || inheritedTw || '';
        if (!insideOverlay && w.type === 'image' && wp.imageScreenMode && wp.imageScreenMode !== 'default' && wp.imageAsUnderlay !== false) {
          underlayList.push({ w, p: wp });
        }
        if (w.type === 'modal') {
          const isOpen = (w.id in state.openModals) ? state.openModals[w.id] : !!wp.openByDefault;
          if (isOpen) openModalList.push({ w, p: wp, effTw: nextTw });
        }
        if (w.type === 'sidebar') {
          const sbMap = state.openSidebars || {};
          const isOpen = (w.id in sbMap) ? !!sbMap[w.id] : !!wp.openByDefault;
          if (isOpen) openSidebarList.push({ w, p: wp, effTw: nextTw });
        }
        if (w.children && w.children.length) walkSpecial(w.children, nextTw, insideOverlay || w.type === 'modal' || w.type === 'sidebar');
      }
    })(widgets, '', false);

    const underlayHtml = underlayList.map(({ w, p }) => {
      const uSrc = tpl(p.imageUrl);
      const uMode = p.imageScreenMode || 'fill';
      const uFit = uMode === 'stretch' ? 'fill' : uMode === 'fit' ? 'contain' : 'cover';
      const uPos = p.imagePosition === 'top' ? 'center top' : p.imagePosition === 'bottom' ? 'center bottom' : 'center center';
      const uFade = buildImageFadeCss(p, THEME.backgroundColor);
      return '<div data-image-underlay="true" data-image-screen-mode="'+esc(uMode)+'" style="position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;">'+
        (uSrc ? '<img src="'+uSrc+'" alt="'+esc(p.alt||w.name)+'" style="width:100%;height:100%;object-fit:'+uFit+';object-position:'+uPos+';display:block;"/>' : '')+
        (uFade ? '<div data-image-fade="true" style="position:absolute;inset:0;pointer-events:none;background:'+uFade+';"></div>' : '')+
        '</div>';
    }).join('');

    const nextOpenModalIds = {};
    const sceneModalsHtml = openModalList.map(({ w, p, effTw }) => {
      nextOpenModalIds[w.id] = true;
      const mAlign = p.modalAlign || 'center';
      const mAlignCss = mAlign === 'top' ? 'align-items:flex-start;padding-top:40px;' : mAlign === 'bottom' ? 'align-items:flex-end;padding-bottom:40px;' : 'align-items:center;';
      const mKids = (w.children || []).map(c => renderWidget(c, false, effTw)).join('');
      const mCs = customCss(p, true, effTw);
      const mAnim = (!sceneChanged && prevOpenModalIds[w.id]) ? '' : ' sc-anim-pop';
      return '<div class="modal-backdrop" role="dialog" aria-modal="true" data-modal-align="'+esc(mAlign)+'" data-text-wrap="'+esc(effTw||'default')+'" style="'+mAlignCss+'"><div class="modal-card'+mAnim+'" style="'+mCs+'"><div class="modal-head"><span>'+esc(p.modalTitle||w.name)+'</span><button type="button" class="btn btn-ghost" style="padding:4px 10px;" data-close-modal="'+w.id+'">Close</button></div><div style="display:flex;flex-direction:column;gap:'+(p.gap||12)+'px;padding:'+(p.padding||20)+'px;max-height:75vh;overflow-y:auto;">'+mKids+'</div></div></div>';
    }).join('');

    const nextOpenSidebarIds = {};
    const sceneSidebarsHtml = openSidebarList.map(({ w, p, effTw }) => {
      nextOpenSidebarIds[w.id] = true;
      const sbSide = p.sidebarSide === 'right' ? 'right' : 'left';
      const sbWidth = resolveSidebarWidth(p.sidebarWidth, 300);
      const sbDim = p.sidebarBackdrop !== false;
      const sbJustCss = sbSide === 'right' ? 'justify-content:flex-end;' : 'justify-content:flex-start;';
      const sbAnim = (!sceneChanged && prevOpenSidebarIds[w.id]) ? '' : (sbSide === 'right' ? 'sc-anim-sidebar-right' : 'sc-anim-sidebar-left');
      const sbTitle = p.sidebarTitle !== undefined ? tpl(p.sidebarTitle) : w.name;
      const sbKids = (w.children || []).map(c => renderWidget(c, false, effTw)).join('');
      const sbCs = customCss(p, true, effTw);
      const backdropCloseAttr = sbDim ? (' data-close-sidebar="' + esc(w.id) + '"') : '';
      return '<div class="sidebar-backdrop' + (sbDim ? '' : ' no-dim') + '" data-sidebar-id="' + esc(w.id) + '" data-sidebar-side="' + sbSide + '" data-text-wrap="' + esc(effTw || 'default') + '" style="' + sbJustCss + '"' + backdropCloseAttr + '>' +
        '<aside class="sidebar-panel side-' + sbSide + (sbAnim ? ' ' + sbAnim : '') + '" role="dialog" aria-modal="' + (sbDim ? 'true' : 'false') + '" aria-label="' + esc(sbTitle || w.name) + '" data-sidebar-panel="' + esc(w.id) + '" data-sidebar-side="' + sbSide + '" data-sidebar-width="' + sbWidth + '" onclick="event.stopPropagation()" style="width:' + sbWidth + 'px;' + sbCs + '">' +
        '<div class="sidebar-head"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(sbTitle) + '</span><button type="button" class="btn btn-ghost" style="padding:4px 10px;flex-shrink:0;" data-close-sidebar="' + esc(w.id) + '" aria-label="Close sidebar">Close</button></div>' +
        '<div class="sidebar-body" style="gap:' + (p.gap || 12) + 'px;padding:' + (p.padding || 16) + 'px;">' + sbKids + '</div>' +
        '</aside></div>';
    }).join('');
    prevOpenModalIds = nextOpenModalIds;
    prevOpenSidebarIds = nextOpenSidebarIds;

    const sidebarAnchorHtml = sceneSidebarsHtml ? '<div class="sc-sidebar-stage-anchor">' + sceneSidebarsHtml + '</div>' : '';
    const particlesHtml = '<canvas id="sc-particles-canvas"></canvas>';
    const viewDeskZoom = (window.__scStageView && window.__scStageView.deskZoom) || 1;
    const viewScaleMode = (window.__scStageView && window.__scStageView.scaleMode) || 'fit';
    const deskZoomCss = (viewScaleMode !== 'scale' && Math.abs(viewDeskZoom - 1) > 0.001) ? ('zoom:' + viewDeskZoom + ';') : '';
    const sceneClass = 'sc-scene-content' + (transClass ? ' ' + transClass : '');
    root.innerHTML = sidebarAnchorHtml + underlayHtml + particlesHtml + flashHtml + toastHtml + (notice ? '<div class="notice" style="position:relative;z-index:2;margin:16px 26px 0;">'+esc(notice)+'</div>' : '') + '<div class="'+sceneClass+'" data-desktop-zoom="'+((viewScaleMode !== 'scale' && Math.abs(viewDeskZoom - 1) > 0.001) ? viewDeskZoom.toFixed(2) : '1')+'" style="position:relative;z-index:1;width:100%;min-width:0;max-width:100%;flex-shrink:0;display:flex;flex-direction:column;gap:16px;padding:24px 26px;'+deskZoomCss+'">' + widgets.map(w => renderWidget(w, false, '')).join('') + '</div>';
    if (root.clientHeight > 0) root.style.setProperty('--sc-stage-h', root.clientHeight + 'px');
    root.scrollTop = sceneChanged ? 0 : prevScrollTop;

    const modalLayer = document.getElementById('sc-modal-layer');
    const selectCfg = openSelectMenu && renderedSelectConfigs[openSelectMenu.key] ? renderedSelectConfigs[openSelectMenu.key] : null;
    const selectAnim = selectCfg && prevBuiltInModals.selectKey !== openSelectMenu.key ? ' sc-anim-pop' : '';
    prevBuiltInModals = {
      history: !!historyOpen,
      a11y: !!a11yOpen,
      lightbox: !!lightboxItem,
      selectKey: selectCfg ? openSelectMenu.key : null
    };
    const selectModalHtml = selectCfg
      ? '<div class="sc-select-backdrop" data-sc-select-close="1" role="presentation">' +
        '<div class="sc-select-popup'+selectAnim+'" role="listbox" aria-label="' + esc(selectCfg.title) + '" onclick="event.stopPropagation()">' +
        '<div class="sc-select-popup-head"><span>' + esc(selectCfg.title) + '</span><button type="button" class="btn btn-ghost" style="padding:3px 9px;font-size:calc(12px * var(--sc-font-scale, 1));" data-sc-select-close="1">Close</button></div>' +
        '<div class="sc-select-popup-list">' +
        (() => {
          let lastGrp = '';
          return selectCfg.options.map((o, idx) => {
            const isSel = String(o.value) === String(selectCfg.value);
            const grpHdr = (o.group && o.group !== lastGrp)
              ? ((lastGrp = o.group), '<div class="sc-select-group-label">' + esc(o.group) + '</div>')
              : '';
            return grpHdr + '<button type="button" role="option" aria-selected="' + (isSel ? 'true' : 'false') + '" class="sc-select-option' + (isSel ? ' selected' : '') + '" data-sc-select-key="' + esc(openSelectMenu.key) + '" data-sc-select-idx="' + idx + '"><span style="flex:1;min-width:0;overflow-wrap:anywhere;">' + esc(o.label) + '</span>' + (isSel ? '<span aria-hidden="true" style="font-weight:800;">&#10003;</span>' : '') + '</button>';
          }).join('');
        })() +
        '</div></div></div>'
      : '';
    const confirmModalHtml = pendingConfirm
      ? '<div class="modal-backdrop" role="dialog" aria-modal="true" data-testid="runtime-confirm-dialog" style="z-index:10020;align-items:center;">' +
        '<div class="modal-card sc-anim-pop" style="max-width:380px;padding:24px;text-align:center;gap:14px;display:flex;flex-direction:column;" onclick="event.stopPropagation()">' +
        '<div style="font-size:18px;font-weight:700;">' + esc(pendingConfirm.title) + '</div>' +
        '<div style="font-size:13px;opacity:0.85;line-height:1.55;white-space:pre-wrap;">' + esc(pendingConfirm.message) + '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:4px;">' +
        '<button type="button" class="btn btn-secondary" data-testid="runtime-confirm-cancel" data-confirm-cancel="1" style="width:100%;justify-content:center;border-radius:'+THEME_RADIUS+';">' + esc(pendingConfirm.cancelLabel) + '</button>' +
        '<button type="button" class="btn btn-primary" data-testid="runtime-confirm-ok" data-confirm-ok="1" style="width:100%;justify-content:center;border-radius:'+THEME_RADIUS+';background:'+THEME.accentColor+';color:'+ACCENT_INK+';">' + esc(pendingConfirm.okLabel) + '</button>' +
        '</div></div></div>'
      : '';
    const promptModalHtml = pendingPrompt
      ? '<div class="modal-backdrop" role="dialog" aria-modal="true" data-testid="runtime-prompt-dialog" style="z-index:10025;align-items:center;">' +
        '<form class="modal-card sc-anim-pop" data-prompt-form="1" style="max-width:380px;padding:24px;gap:14px;display:flex;flex-direction:column;" onclick="event.stopPropagation()">' +
        '<div style="font-size:18px;font-weight:700;text-align:center;">' + esc(pendingPrompt.title) + '</div>' +
        (pendingPrompt.message ? '<div style="font-size:13px;opacity:0.85;line-height:1.55;white-space:pre-wrap;text-align:center;">' + esc(pendingPrompt.message) + '</div>' : '') +
        '<input type="text" data-testid="runtime-prompt-input" data-prompt-input="1" value="' + esc(pendingPrompt.defaultValue || '') + '" placeholder="' + esc(pendingPrompt.placeholder || '') + '" style="width:100%;padding:10px 12px;border-radius:'+THEME_RADIUS+';border:1px solid '+(IS_DARK_THEME?'#475569':'#cbd5e1')+';background:'+(IS_DARK_THEME?'rgba(15,23,42,0.8)':'#ffffff')+';color:'+THEME.textColor+';font-size:14px;outline:none;box-sizing:border-box;" />' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:4px;">' +
        '<button type="button" class="btn btn-secondary" data-testid="runtime-prompt-cancel" data-prompt-cancel="1" style="width:100%;justify-content:center;border-radius:'+THEME_RADIUS+';">' + esc(pendingPrompt.cancelLabel) + '</button>' +
        '<button type="submit" class="btn btn-primary" data-testid="runtime-prompt-ok" style="width:100%;justify-content:center;border-radius:'+THEME_RADIUS+';background:'+THEME.accentColor+';color:'+ACCENT_INK+';">' + esc(pendingPrompt.okLabel) + '</button>' +
        '</div></form></div>'
      : '';
    const allModalsHtml = sceneModalsHtml + historyModalHtml + a11yModalHtml + lightboxModalHtml + selectModalHtml + confirmModalHtml + promptModalHtml;
    if (modalLayer) {
      modalLayer.style.fontFamily = "'" + state.settings.fontFamily + "', system-ui, sans-serif";
      modalLayer.style.setProperty('--sc-accent', THEME.accentColor);
      modalLayer.style.setProperty('--sc-accent-ink', ACCENT_INK);
      modalLayer.style.setProperty('--sc-surface', IS_GLASS_THEME ? applyBgOpacity(THEME.surfaceColor, IS_DARK_THEME ? 72 : 82) : THEME.surfaceColor);
      modalLayer.style.setProperty('--sc-text', THEME.textColor);
      modalLayer.style.setProperty('--sc-bg', THEME.backgroundColor);
      modalLayer.style.setProperty('--sc-radius', THEME_RADIUS);
      modalLayer.style.setProperty('--sc-font-scale', String(fScale));
      modalLayer.innerHTML = allModalsHtml;
    }

    const qAll = (sel) => {
      const list = Array.from(root.querySelectorAll(sel));
      if (modalLayer) {
        const mList = modalLayer.querySelectorAll(sel);
        for (let i = 0; i < mList.length; i++) list.push(mList[i]);
      }
      return list;
    };

    activeWeather = scene.weatherEffect || 'none';
    if (!state.settings.reducedMotion && (activeWeather !== 'none' || particles.length > 0)) ensureParticleLoop();
    scheduleDialogueAutoAdvance(widgets);

    qAll('[data-confirm-ok]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        const cb = pendingConfirm && pendingConfirm.onConfirm;
        if (cb) cb();
        else { pendingConfirm = null; render(); }
      });
    });
    qAll('[data-confirm-cancel]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        const cb = pendingConfirm && pendingConfirm.onCancel;
        if (cb) cb();
        else { pendingConfirm = null; render(); }
      });
    });
    qAll('[data-prompt-form]').forEach(formEl => {
      const inp = formEl.querySelector('[data-prompt-input]');
      if (inp && typeof inp.focus === 'function') {
        setTimeout(() => { try { inp.focus(); } catch (e) {} }, 20);
      }
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        const val = inp ? String(inp.value ?? '') : '';
        const cb = pendingPrompt && pendingPrompt.onSubmit;
        if (cb) cb(val);
        else { pendingPrompt = null; render(); }
      });
    });
    qAll('[data-prompt-cancel]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        const cb = pendingPrompt && pendingPrompt.onCancel;
        if (cb) cb();
        else { pendingPrompt = null; render(); }
      });
    });
    qAll('[data-toggle-switch-widget]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const wid = el.getAttribute('data-toggle-switch-widget');
        const bp = normBindPath(el.getAttribute('data-toggle-bind'));
        const pfid = el.getAttribute('data-prefab-instance-id') || undefined;
        const cur = bp ? resolvePath(bp) : (localInputs[wid] === 'true');
        const nextBool = !(cur === true || cur === 'true' || cur === 1);
        if (bp) setPath(bp, nextBool);
        else if (wid) localInputs[wid] = String(nextBool);
        playSfxTrack(null, 'sfx_click');
        if (${hapticEnabled}) { try { if (navigator.vibrate) navigator.vibrate(14); } catch (err) {} }
        if (wid) fireEvents(scene, 'on_input_change', { widgetId: wid, prefabInstanceId: pfid }, { inputValue: nextBool });
        render();
      });
    });
    qAll('[data-stepper-widget]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (el.disabled) return;
        e.stopPropagation();
        const wid = el.getAttribute('data-stepper-widget');
        const bp = normBindPath(el.getAttribute('data-stepper-bind'));
        const pfid = el.getAttribute('data-prefab-instance-id') || undefined;
        const delta = Number(el.getAttribute('data-stepper-delta') || '0');
        const stepV = Math.max(0.000001, Number(el.getAttribute('data-stepper-step') || '1') || 1);
        const minAttr = el.getAttribute('data-stepper-min');
        const maxAttr = el.getAttribute('data-stepper-max');
        const minV = minAttr !== null && minAttr !== '' ? Number(minAttr) : null;
        const maxV = maxAttr !== null && maxAttr !== '' ? Number(maxAttr) : null;
        const rawCur = bp ? resolvePath(bp) : localInputs[wid];
        const curV = (rawCur !== undefined && rawCur !== null && rawCur !== '' && Number.isFinite(Number(rawCur))) ? Number(rawCur) : (minV !== null ? minV : 0);
        let nextV = Math.round((curV + delta * stepV) * 1e6) / 1e6;
        if (minV !== null) nextV = Math.max(minV, nextV);
        if (maxV !== null) nextV = Math.min(maxV, nextV);
        if (nextV === curV) return;
        if (bp) setPath(bp, nextV);
        else if (wid) localInputs[wid] = String(nextV);
        playSfxTrack(null, 'sfx_click');
        if (${hapticEnabled}) { try { if (navigator.vibrate) navigator.vibrate(14); } catch (err) {} }
        if (wid) fireEvents(scene, 'on_input_change', { widgetId: wid, prefabInstanceId: pfid }, { inputValue: nextV });
        render();
      });
    });
    qAll('[data-star-widget]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const wid = el.getAttribute('data-star-widget');
        const bp = normBindPath(el.getAttribute('data-star-bind'));
        const pfid = el.getAttribute('data-prefab-instance-id') || undefined;
        const starVal = Number(el.getAttribute('data-star-val') || '1');
        if (bp) setPath(bp, starVal);
        else if (wid) localInputs[wid] = String(starVal);
        playSfxTrack(null, 'sfx_click');
        if (${hapticEnabled}) { try { if (navigator.vibrate) navigator.vibrate(14); } catch (err) {} }
        if (wid) fireEvents(scene, 'on_input_change', { widgetId: wid, prefabInstanceId: pfid }, { inputValue: starVal });
        render();
      });
    });
    qAll('[data-click-widget]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (el.disabled) return;
        e.stopPropagation();
        window.__scLastClickX = e.clientX;
        window.__scLastClickY = e.clientY;
        const wid = el.getAttribute('data-click-widget');
        const pfid = el.getAttribute('data-prefab-instance-id') || undefined;
        const cdSec = Number(el.getAttribute('data-cooldown-sec') || '0');
        const findClickedWidget = (ws) => {
          for (const it of (ws || [])) {
            if (it.id === wid) return it;
            if (it.children && it.children.length) {
              const found = findClickedWidget(it.children);
              if (found) return found;
            }
          }
          return null;
        };
        const clickedW = findClickedWidget(widgets);
        const clickedProps = clickedW ? Object.assign({}, clickedW.props || {}, state.widgetOverrides[wid] || {}) : null;
        const runClickNow = () => {
          if (cdSec > 0) {
            window.__scCooldowns = window.__scCooldowns || {};
            window.__scCooldowns[wid] = Date.now() + Math.round(cdSec * 1000);
            setTimeout(() => render(), Math.round(cdSec * 1000) + 40);
          }
          const hasClickRule = (scene.events || []).concat(PROJECT.globalEvents || []).some(ev => ev.enabled && ev.trigger.type === 'on_widget_click' && (ev.trigger.widgetId === wid || (pfid && ev.trigger.widgetId === pfid)));
          if (el.tagName === 'BUTTON' || hasClickRule) playSfxTrack(null, 'sfx_click');
          if (${hapticEnabled}) { try { if (navigator.vibrate) navigator.vibrate(14); } catch (err) {} }
          fireEvents(scene, 'on_widget_click', { widgetId: wid, prefabInstanceId: pfid }, {});
          render();
        };
        if (clickedW && clickedW.type === 'button' && clickedProps && clickedProps.confirmEnabled) {
          pendingConfirm = {
            title: tpl(clickedProps.confirmTitle || 'Confirm Action') || 'Confirm Action',
            message: tpl(clickedProps.confirmMessage || 'Are you sure you want to continue?') || 'Are you sure you want to continue?',
            okLabel: tpl(clickedProps.confirmOkLabel || 'Confirm') || 'Confirm',
            cancelLabel: tpl(clickedProps.confirmCancelLabel || 'Cancel') || 'Cancel',
            onConfirm: () => { pendingConfirm = null; runClickNow(); },
            onCancel: () => { pendingConfirm = null; render(); }
          };
          render();
          return;
        }
        runClickNow();
      });
    });
    qAll('[data-choice-widget]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        if (${hapticEnabled}) { try { if (navigator.vibrate) navigator.vibrate(14); } catch (err) {} }
        const wid = el.getAttribute('data-choice-widget'), cid = el.getAttribute('data-choice-id'), clbl = el.getAttribute('data-choice-label');
        fireEvents(scene, 'on_choice_click', { widgetId: wid, choiceId: cid }, { choiceId: cid, choiceLabel: clbl });
        render();
      });
    });
    qAll('[data-hover-widget]').forEach(el => {
      el.addEventListener('mouseenter', () => {
        const wid = el.getAttribute('data-hover-widget');
        const pfid = el.getAttribute('data-prefab-instance-id') || undefined;
        const hasRule = (scene.events || []).concat(PROJECT.globalEvents || []).some(ev => ev.enabled && ev.trigger.type === 'on_widget_hover' && (ev.trigger.widgetId === wid || (pfid && ev.trigger.widgetId === pfid)));
        if (hasRule) { fireEvents(scene, 'on_widget_hover', { widgetId: wid, prefabInstanceId: pfid }, {}); render(); }
      });
    });
    qAll('[data-hotspot-widget]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        if (${hapticEnabled}) { try { if (navigator.vibrate) navigator.vibrate(14); } catch (err) {} }
        const wid = el.getAttribute('data-hotspot-widget'), hid = el.getAttribute('data-hotspot-id'), hlbl = el.getAttribute('data-hotspot-label');
        fireEvents(scene, 'on_hotspot_click', { widgetId: wid, hotspotId: hid }, { hotspotId: hid, hotspotLabel: hlbl });
        render();
      });
    });
    qAll('[data-tab-widget]').forEach(el => {
      el.addEventListener('click', () => {
        playSfxTrack(null, 'sfx_click');
        state.activeTabs[el.getAttribute('data-tab-widget')] = Number(el.getAttribute('data-tab-idx') || 0);
        render();
      });
    });
    qAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', () => {
        playSfxTrack(null, 'sfx_click');
        state.openModals[el.getAttribute('data-close-modal')] = false;
        render();
      });
    });
    qAll('[data-toggle-sidebar]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        const wid = el.getAttribute('data-toggle-sidebar');
        if (!wid) return;
        state.openSidebars = state.openSidebars || {};
        const findSbDef = (ws) => {
          for (const it of (ws || [])) {
            if (it.id === wid) {
              const ov = state.widgetOverrides[it.id] || {};
              return !!(ov.openByDefault !== undefined ? ov.openByDefault : (it.props && it.props.openByDefault));
            }
            if (it.children && it.children.length && findSbDef(it.children)) return true;
          }
          return false;
        };
        const curOpen = (wid in state.openSidebars) ? !!state.openSidebars[wid] : findSbDef(widgets);
        state.openSidebars[wid] = !curOpen;
        render();
      });
    });
    qAll('[data-close-sidebar]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        const wid = el.getAttribute('data-close-sidebar');
        if (!wid) return;
        state.openSidebars = state.openSidebars || {};
        state.openSidebars[wid] = false;
        render();
      });
    });
    qAll('[data-toggle-collapsible]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        const wid = el.getAttribute('data-toggle-collapsible');
        if (!wid) return;
        state.openCollapsibles = state.openCollapsibles || {};
        const findFoldDef = (ws) => {
          for (const it of (ws || [])) {
            if (it.id === wid) {
              const ov = state.widgetOverrides[it.id] || {};
              const rawDef = ov.collapsibleDefaultOpen !== undefined ? ov.collapsibleDefaultOpen : (it.props && it.props.collapsibleDefaultOpen);
              return rawDef !== false;
            }
            if (it.children && it.children.length) {
              const nested = findFoldDef(it.children);
              if (nested !== undefined) return nested;
            }
          }
          return undefined;
        };
        const foundDef = findFoldDef(widgets);
        const curOpen = (wid in state.openCollapsibles) ? !!state.openCollapsibles[wid] : (foundDef !== undefined ? foundDef : true);
        state.openCollapsibles[wid] = !curOpen;
        render();
      });
    });
    qAll('[data-sc-select-trigger]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfxTrack(null, 'sfx_click');
        const key = el.getAttribute('data-sc-select-trigger');
        if (!key || !renderedSelectConfigs[key]) return;
        openSelectMenu = (openSelectMenu && openSelectMenu.key === key) ? null : { key: key };
        render();
      });
    });
    qAll('[data-sc-select-close]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        openSelectMenu = null;
        render();
      });
    });
    qAll('[data-sc-select-idx]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = el.getAttribute('data-sc-select-key');
        const idx = Number(el.getAttribute('data-sc-select-idx'));
        const cfg = key ? renderedSelectConfigs[key] : null;
        const chosen = cfg && cfg.options && Number.isFinite(idx) ? cfg.options[idx] : null;
        openSelectMenu = null;
        if (!cfg || !chosen) { render(); return; }
        playSfxTrack(null, 'sfx_click');
        const nextVal = String(chosen.value ?? '');
        if (cfg.kind === 'widget') {
          if (cfg.bp) setPath(cfg.bp, nextVal);
          else if (cfg.wid) localInputs[cfg.wid] = nextVal;
          if (cfg.wid) fireEvents(scene, 'on_input_change', { widgetId: cfg.wid }, { inputValue: nextVal });
        } else if (cfg.kind === 'a11y-res') {
          state.settings.resolution = nextVal || '1280x720';
        } else if (cfg.kind === 'a11y-scale') {
          state.settings.screenScaleMode = nextVal || 'fit';
        } else if (cfg.kind === 'a11y-font') {
          state.settings.fontFamily = nextVal || 'Plus Jakarta Sans';
        }
        render();
      });
    });
    qAll('[data-bind]').forEach(el => {
      if (el.hasAttribute('data-sc-select-trigger')) return;
      const bp = normBindPath(el.getAttribute('data-bind'));
      const wid = el.getAttribute('data-input-widget');
      const isDateInput = el.getAttribute('type') === 'date';
      el.addEventListener('input', () => {
        const nextVal = isDateInput ? toDdMmYyyy(el.value) : el.value;
        if (bp) setPath(bp, nextVal);
        else if (wid) localInputs[wid] = nextVal;
        const maxL = Number(el.getAttribute('data-max-len') || 0);
        if (wid && maxL > 0) {
          const cntEl = Array.from(document.querySelectorAll('[data-textarea-count]')).find(x => x.getAttribute('data-textarea-count') === wid);
          if (cntEl) cntEl.textContent = String(el.value.length) + ' / ' + String(maxL);
        }
      });
      el.addEventListener('change', () => {
        const nextVal = isDateInput ? toDdMmYyyy(el.value) : el.value;
        if (bp) setPath(bp, nextVal);
        else if (wid) localInputs[wid] = nextVal;
        if (wid) fireEvents(scene, 'on_input_change', { widgetId: wid }, { inputValue: nextVal });
        render();
      });
    });
    qAll('[data-countdown-start]').forEach(btn => {
      btn.addEventListener('click', () => {
        const wid = btn.getAttribute('data-countdown-start');
        if (wid) {
          countdownRunning[wid] = true;
          render();
        }
      });
    });
    qAll('[data-bind-bool]').forEach(el => {
      const bp = normBindPath(el.getAttribute('data-bind-bool'));
      const wid = el.getAttribute('data-input-widget');
      el.addEventListener('change', () => {
        if (bp) setPath(bp, !!el.checked);
        else if (wid) localInputs[wid] = String(!!el.checked);
        if (wid) fireEvents(scene, 'on_input_change', { widgetId: wid }, { inputValue: !!el.checked });
        render();
      });
    });
    qAll('[data-list-widget]').forEach(el => {
      const triggerItemActivate = () => {
        const wid = el.getAttribute('data-list-widget');
        const iid = el.getAttribute('data-item-id');
        const iidx = Number(el.getAttribute('data-item-idx'));
        const pfid = el.getAttribute('data-prefab-instance-id') || undefined;
        const flat = []; (function walk(ws){ for(const w of ws){ flat.push(w); if(w.children) walk(w.children); } })(widgets);
        const w = flat.find(x => x.id === wid);
        if (!w) return;
        const wp = Object.assign({}, w.props, state.widgetOverrides[w.id] || {});
        const rawArr = (Array.isArray(wp.extraDataSources) && wp.extraDataSources.length > 0)
          ? resolveMultiArray(wp.dataSource, wp.extraDataSources, false)
          : (resolvePath(wp.dataSource) || []);
        let filteredArr = w.type === 'data_table'
          ? filterListItems(rawArr, Object.assign({}, wp, { sortByKey: undefined, maxItems: undefined }), w.id)
          : filterListItems(rawArr, wp, w.id);
        if (w.type === 'data_table') {
          const sk = resolveSortField(wp.sortByKey);
          if (sk) filteredArr = sortRecordsList(filteredArr, sk, resolveSortDir(wp.sortDirection, wp.sortByKey, 'data_table'));
          if (wp.maxItems && Number(wp.maxItems) > 0) filteredArr = filteredArr.slice(0, Math.floor(Number(wp.maxItems)));
        }
        const item = (Number.isFinite(iidx) && filteredArr[iidx])
          ? filteredArr[iidx]
          : (filteredArr.find((x, i) => String(x.id ?? i) === iid) || rawArr.find((x, i) => String(x.id ?? i) === iid));
        if (item) {
          playSfxTrack(null, 'sfx_click');
          const targetSc = String(wp.clickNavigateSceneId || '').trim();
          const rawSaveVar = String(wp.clickSaveToVariable || '').trim() || (targetSc ? 'selected_item_id' : '');
          const saveVar = rawSaveVar.replace(/^variables\\./, '');
          const saveField = String(wp.clickSaveField || '').trim() || 'id';
          const savedVal = item[saveField] ?? item.id ?? iid;
          if (saveVar) setPath('variables.' + saveVar, savedVal);
          fireEvents(scene, 'on_item_click', { widgetId: wid, prefabInstanceId: pfid || w.prefabInstanceId }, { clickedItem: item, clickedIndex: Number.isFinite(iidx) ? iidx : 0 });
          if (saveVar) setPath('variables.' + saveVar, savedVal);
          if (targetSc && PROJECT.scenes.some(s => s.id === targetSc)) {
            navigateToScene(targetSc);
          }
          render();
        }
      };
      el.addEventListener('click', triggerItemActivate);
      if (el.tagName === 'TR') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerItemActivate();
          }
        });
      }
    });
    qAll('[data-save-slot]').forEach(el => el.addEventListener('click', () => { saveSlot(Number(el.getAttribute('data-save-slot'))); render(); }));
    qAll('[data-load-slot]').forEach(el => el.addEventListener('click', () => {
      const s = loadSlots()[Number(el.getAttribute('data-load-slot')) - 1];
      if (s && s.state) { state = Object.assign({ activeTabs: {}, openModals: {}, openSidebars: {}, openCollapsibles: {} }, s.state); state.currentSceneId = el.getAttribute('data-after') || 'scene_home'; lastSceneId = null; render(); }
    }));
    qAll('[data-lang-switch]').forEach(el => el.addEventListener('change', () => {
      state.settings.language = el.value;
      render();
    }));
    qAll('[data-widget-search-input]').forEach(el => {
      el.addEventListener('input', () => {
        const wid = el.getAttribute('data-widget-search-input');
        const pos = el.selectionStart;
        widgetSearchQueries[wid] = el.value;
        widgetPages[wid] = 1;
        render();
        const nextEl = document.querySelector('[data-widget-search-input="' + wid + '"]');
        if (nextEl) {
          nextEl.focus();
          try { if (typeof pos === 'number') nextEl.setSelectionRange(pos, pos); } catch (e) {}
        }
      });
    });
    qAll('[data-widget-search-clear]').forEach(el => {
      el.addEventListener('click', () => {
        const wid = el.getAttribute('data-widget-search-clear');
        widgetSearchQueries[wid] = '';
        widgetPages[wid] = 1;
        render();
      });
    });
    qAll('[data-widget-page-set]').forEach(el => {
      el.addEventListener('click', () => {
        const wid = el.getAttribute('data-widget-page-set');
        const nextPage = Math.max(1, Number(el.getAttribute('data-page')) || 1);
        widgetPages[wid] = nextPage;
        render();
      });
    });
    qAll('[data-export-saves]').forEach(el => el.addEventListener('click', () => {
      const payload = JSON.stringify(buildSaveBackupPayload(), null, 2);
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = (PROJECT.id || 'game') + '-saves.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(u), 3000);
      notice = 'Exported save backup (.json).'; render();
    }));
    qAll('[data-copy-save-code]').forEach(el => el.addEventListener('click', () => {
      const code = encodeSaveCode(buildSaveBackupPayload());
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => { notice = 'Save code copied to clipboard!'; render(); }).catch(() => {
          saveCodeDraft = code; saveCodePanelOpen = true; notice = 'Save code ready below — copy it manually.'; render();
        });
      } else {
        saveCodeDraft = code; saveCodePanelOpen = true; notice = 'Save code ready below — copy it manually.'; render();
      }
    }));
    qAll('[data-toggle-save-code]').forEach(el => el.addEventListener('click', () => {
      saveCodePanelOpen = !saveCodePanelOpen;
      render();
    }));
    qAll('[data-save-code-input]').forEach(el => el.addEventListener('input', () => {
      saveCodeDraft = el.value;
    }));
    qAll('[data-apply-save-code]').forEach(el => el.addEventListener('click', () => {
      const res = decodeSaveBackup(saveCodeDraft);
      if (!res.ok) { notice = res.error; render(); return; }
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(res.slots));
        if (res.autoSave) localStorage.setItem(SAVE_KEY + '_auto', JSON.stringify(res.autoSave));
      } catch(e){}
      if (res.currentState) {
        state = Object.assign({ activeTabs: {}, openModals: {}, openSidebars: {}, openCollapsibles: {} }, res.currentState);
        lastSceneId = null;
      }
      saveCodePanelOpen = false;
      saveCodeDraft = '';
      notice = 'Restored save backup successfully!';
      render();
    }));
    qAll('[data-import-saves]').forEach(el => el.addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = decodeSaveBackup(String(reader.result || ''));
        if (!res.ok) { notice = res.error; render(); return; }
        try {
          localStorage.setItem(SAVE_KEY, JSON.stringify(res.slots));
          if (res.autoSave) localStorage.setItem(SAVE_KEY + '_auto', JSON.stringify(res.autoSave));
        } catch(e){}
        if (res.currentState) {
          state = Object.assign({ activeTabs: {}, openModals: {}, openSidebars: {}, openCollapsibles: {} }, res.currentState);
          lastSceneId = null;
        }
        notice = 'Imported save slots backup successfully.'; render();
      };
      reader.readAsText(file);
    }));
    qAll('[data-play-track]').forEach(el => el.addEventListener('click', () => { playTrack(el.getAttribute('data-play-track')); render(); }));
    qAll('[data-stop-track]').forEach(el => el.addEventListener('click', () => { stopAudio(); render(); }));
    qAll('[data-ach-filter]').forEach(el => el.addEventListener('click', () => {
      achFilters[el.getAttribute('data-ach-widget')] = el.getAttribute('data-ach-filter') || 'all';
      render();
    }));
    qAll('[data-dlg-restart]').forEach(el => el.addEventListener('click', () => {
      const wid = el.getAttribute('data-dlg-restart'), sid = el.getAttribute('data-dlg-script');
      const sc = (PROJECT.dialogueScripts || []).find(s => s.id === sid);
      if (sc) {
        if (!state.dialogueStates) state.dialogueStates = {};
        state.dialogueStates[wid] = { scriptId: sc.id, currentNodeId: sc.startNodeId };
        render();
      }
    }));
    qAll('[data-toggle-history]').forEach(el => el.addEventListener('click', () => {
      historyOpen = !historyOpen;
      render();
    }));
    qAll('[data-toggle-a11y]').forEach(el => el.addEventListener('click', () => {
      a11yOpen = !a11yOpen;
      render();
    }));
    qAll('[data-a11y-theme]').forEach(el => el.addEventListener('click', () => {
      state.settings.activeThemeId = el.getAttribute('data-a11y-theme') || undefined;
      render();
    }));
    qAll('[data-a11y-font]').forEach(el => el.addEventListener('change', () => {
      state.settings.fontFamily = el.value || 'Plus Jakarta Sans';
      render();
    }));
    qAll('[data-a11y-res]').forEach(el => el.addEventListener('change', () => {
      state.settings.resolution = el.value || '1280x720';
      render();
    }));
    qAll('[data-a11y-scale]').forEach(el => el.addEventListener('change', () => {
      state.settings.screenScaleMode = el.value || 'fit';
      render();
    }));
    qAll('[data-a11y-deskscale]').forEach(el => {
      el.addEventListener('input', () => {
        const nv = Math.min(2.2, Math.max(0.8, Number(el.value) || 1));
        const lbl = Math.abs(nv - 1) < 0.001 ? '1.00× (Default)' : (nv.toFixed(2) + '×');
        qAll('[data-a11y-deskscale-val]').forEach(vEl => { vEl.textContent = lbl; });
      });
      el.addEventListener('change', () => {
        const nv = Math.min(2.2, Math.max(0.8, Number(el.value) || 1));
        state.settings.desktopUiScale = Math.abs(nv - 1) < 0.001 ? '1' : nv.toFixed(2);
        render();
      });
    });
    qAll('[data-a11y-deskscale-reset]').forEach(el => el.addEventListener('click', () => {
      state.settings.desktopUiScale = '1';
      render();
    }));
    qAll('[data-a11y-mobscale]').forEach(el => {
      el.addEventListener('input', () => {
        const nv = Math.min(2.5, Math.max(1, Number(el.value) || 1));
        const lbl = Math.abs(nv - 1) < 0.001 ? '1.00× (Exact)' : (nv.toFixed(2) + '×');
        qAll('[data-a11y-mobscale-val]').forEach(vEl => { vEl.textContent = lbl; });
      });
      el.addEventListener('change', () => {
        const nv = Math.min(2.5, Math.max(1, Number(el.value) || 1));
        state.settings.mobileUiScale = Math.abs(nv - 1) < 0.001 ? '1' : nv.toFixed(2);
        render();
      });
    });
    qAll('[data-a11y-mobscale-reset]').forEach(el => el.addEventListener('click', () => {
      state.settings.mobileUiScale = 'auto';
      render();
    }));
    qAll('[data-a11y-vol]').forEach(el => el.addEventListener('change', () => {
      const k = el.getAttribute('data-a11y-vol');
      if (k) state.settings[k] = Number(el.value);
      if (htmlAudio) htmlAudio.volume = Math.max(0, Math.min(1, ((state.settings.masterVolume ?? 80) / 100) * ((state.settings.bgmVolume ?? 70) / 100)));
      render();
    }));
    qAll('[data-a11y-fontsize]').forEach(el => el.addEventListener('click', () => {
      state.settings.fontSize = el.getAttribute('data-a11y-fontsize') || 'medium';
      render();
    }));
    qAll('[data-a11y-speed]').forEach(el => el.addEventListener('click', () => {
      state.settings.textSpeed = el.getAttribute('data-a11y-speed') || 'normal';
      render();
    }));
    qAll('[data-a11y-delay]').forEach(el => el.addEventListener('change', () => {
      state.settings.autoPlayDelaySec = Number(el.value) || 2.5;
      render();
    }));
    qAll('[data-a11y-hc]').forEach(el => el.addEventListener('change', () => {
      state.settings.highContrast = !!el.checked;
      render();
    }));
    qAll('[data-a11y-rm]').forEach(el => el.addEventListener('change', () => {
      state.settings.reducedMotion = !!el.checked;
      if (state.settings.reducedMotion) particles = [];
      render();
    }));
    qAll('[data-toggle-auto]').forEach(el => el.addEventListener('click', () => {
      autoPlayDialogue = !autoPlayDialogue;
      if (autoPlayDialogue) skipDialogue = false;
      render();
    }));
    qAll('[data-toggle-skip]').forEach(el => el.addEventListener('click', () => {
      skipDialogue = !skipDialogue;
      if (skipDialogue) autoPlayDialogue = false;
      render();
    }));
    qAll('[data-cg-open]').forEach(el => el.addEventListener('click', () => {
      const wid = el.getAttribute('data-cg-open'), gid = el.getAttribute('data-cg-id');
      const flat = []; (function walk(ws){ for(const w of ws){ flat.push(w); if(w.children) walk(w.children); } })(widgets);
      const w = flat.find(x => x.id === wid);
      const it = w && (w.props.galleryItems || []).find(g => g.id === gid);
      if (it) {
        lightboxItem = { title: tpl(it.title), caption: it.caption ? tpl(it.caption) : '', imageUrl: it.imageUrl ? tpl(it.imageUrl) : '' };
        render();
      }
    }));
    qAll('[data-cg-close]').forEach(el => el.addEventListener('click', () => {
      lightboxItem = null;
      render();
    }));
    qAll('[data-dlg-next]').forEach(el => el.addEventListener('click', () => {
      const wid = el.getAttribute('data-dlg-next'), sid = el.getAttribute('data-dlg-script'), nid = el.getAttribute('data-dlg-node');
      const sc = (PROJECT.dialogueScripts || []).find(s => s.id === sid);
      const node = sc && sc.nodes.find(n => n.id === nid);
      if (sc && node) {
        pushHistory('dialogue', tpl(node.text), tpl(node.speaker || 'Narrator'));
        if (!state.dialogueStates) state.dialogueStates = {};
        if (node.nextNodeId) {
          state.dialogueStates[wid] = { scriptId: sc.id, currentNodeId: node.nextNodeId };
        } else {
          state.dialogueStates[wid] = { scriptId: sc.id, currentNodeId: null };
          if (node.endSceneId && PROJECT.scenes.some(s => s.id === node.endSceneId)) {
            navigateToScene(node.endSceneId);
          }
        }
        evalAutoAchievements();
        render();
      }
    }));
    qAll('[data-dlg-choice]').forEach(el => el.addEventListener('click', () => {
      const cid = el.getAttribute('data-dlg-choice'), wid = el.getAttribute('data-dlg-widget'), sid = el.getAttribute('data-dlg-script'), nid = el.getAttribute('data-dlg-node');
      const sc = (PROJECT.dialogueScripts || []).find(s => s.id === sid);
      const node = sc && sc.nodes.find(n => n.id === nid);
      const ch = node && (node.choices || []).find(c => c.id === cid);
      if (sc && ch) {
        playSfxTrack(null, 'sfx_click');
        if (node) pushHistory('dialogue', tpl(node.text), tpl(node.speaker || 'Narrator'));
        pushHistory('choice', tpl(ch.label), 'Player Choice');
        if (ch.setPath) {
          const rv = tpl(ch.setValue || '');
          const pv = rv !== '' && !isNaN(Number(rv)) ? Number(rv) : rv;
          setPath(ch.setPath, pv);
        }
        if (ch.addPath && typeof ch.addDelta === 'number') {
          const cur = Number(resolvePath(ch.addPath) || 0) || 0;
          setPath(ch.addPath, cur + ch.addDelta);
        }
        if (!state.dialogueStates) state.dialogueStates = {};
        state.dialogueStates[wid] = { scriptId: sc.id, currentNodeId: ch.nextNodeId || null };
        evalAutoAchievements();
        render();
      }
    }));
    fitAllCardText();
    requestAnimationFrame(syncStageScrollbar);
    } catch (renderErr) {
      console.error('StageCraft render error:', renderErr);
      if (root && !root.innerHTML) {
        root.innerHTML = '<div style="padding:18px;border-radius:12px;background:#1e293b;color:#f8fafc;font-family:monospace;font-size:13px;">Render error: ' + esc(renderErr && renderErr.message ? renderErr.message : String(renderErr)) + '</div>';
      }
    }
  }

  function syncStageScrollbar() {
    const root = document.getElementById('stage-frame');
    if (root && root.clientHeight > 0) root.style.setProperty('--sc-stage-h', root.clientHeight + 'px');
    const bar = document.getElementById('sc-stage-scrollbar');
    const thumb = document.getElementById('sc-stage-scrollbar-thumb');
    if (!root || !bar || !thumb) return;
    const view = window.__scStageView || { rotated: false, scale: 1, scaleMode: 'fit' };
    const maxScroll = root.scrollHeight - root.clientHeight;
    if (maxScroll <= 4 || (!view.rotated && view.scaleMode !== 'scale' && view.scaleMode !== 'stretch')) {
      bar.style.display = 'none';
      return;
    }
    const rect = root.getBoundingClientRect();
    if (!rect || rect.width < 40 || rect.height < 40) {
      bar.style.display = 'none';
      return;
    }
    bar.style.display = 'block';
    const visibleRatio = Math.max(0.14, Math.min(1, root.clientHeight / Math.max(1, root.scrollHeight)));
    const scrollPct = Math.max(0, Math.min(1, root.scrollTop / Math.max(1, maxScroll)));
    if (view.rotated) {
      const barLen = Math.max(60, Math.round(rect.width - 28));
      const thumbW = Math.max(36, Math.round(barLen * visibleRatio));
      const travel = Math.max(1, barLen - thumbW);
      bar.style.left = Math.max(8, Math.round(rect.left + 14)) + 'px';
      bar.style.top = Math.min(window.innerHeight - 13, Math.round(rect.bottom - 12)) + 'px';
      bar.style.width = barLen + 'px';
      bar.style.height = '12px';
      thumb.style.top = '6px';
      thumb.style.height = '4px';
      thumb.style.width = thumbW + 'px';
      thumb.style.left = Math.round(travel * (1 - scrollPct)) + 'px';
    } else {
      const barLen = Math.max(60, Math.round(rect.height - 28));
      const thumbH = Math.max(36, Math.round(barLen * visibleRatio));
      const travel = Math.max(1, barLen - thumbH);
      bar.style.top = Math.max(8, Math.round(rect.top + 14)) + 'px';
      bar.style.left = Math.min(window.innerWidth - 13, Math.round(rect.right - 12)) + 'px';
      bar.style.width = '12px';
      bar.style.height = barLen + 'px';
      thumb.style.left = '6px';
      thumb.style.width = '4px';
      thumb.style.height = thumbH + 'px';
      thumb.style.top = Math.round(travel * scrollPct) + 'px';
    }
  }

  (function setupMobileTouchAndScrollbar() {
    const root = document.getElementById('stage-frame');
    const bar = document.getElementById('sc-stage-scrollbar');
    const thumb = document.getElementById('sc-stage-scrollbar-thumb');
    if (!root) return;
    let suppressClickUntil = 0;
    document.addEventListener('click', (e) => {
      if (Date.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    root.addEventListener('scroll', syncStageScrollbar, { passive: true });

    // Direct touch/pointer drag on the interactive custom scrollbar
    if (bar && thumb) {
      let barDrag = false;
      const updateFromBarPointer = (clientX, clientY) => {
        const view = window.__scStageView || { rotated: false };
        const maxScroll = Math.max(0, root.scrollHeight - root.clientHeight);
        if (maxScroll <= 0) return;
        const r = bar.getBoundingClientRect();
        if (view.rotated) {
          const tw = thumb.offsetWidth || 40;
          const travel = Math.max(1, r.width - tw);
          const relX = Math.max(0, Math.min(travel, clientX - r.left - tw / 2));
          root.scrollTop = (1 - relX / travel) * maxScroll;
        } else {
          const th = thumb.offsetHeight || 40;
          const travel = Math.max(1, r.height - th);
          const relY = Math.max(0, Math.min(travel, clientY - r.top - th / 2));
          root.scrollTop = (relY / travel) * maxScroll;
        }
        syncStageScrollbar();
      };
      bar.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches[0]) return;
        barDrag = true;
        bar.classList.add('dragging');
        updateFromBarPointer(e.touches[0].clientX, e.touches[0].clientY);
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      window.addEventListener('touchmove', (e) => {
        if (!barDrag || !e.touches || !e.touches[0]) return;
        updateFromBarPointer(e.touches[0].clientX, e.touches[0].clientY);
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      window.addEventListener('touchend', () => {
        if (barDrag) { barDrag = false; bar.classList.remove('dragging'); }
      }, { passive: true });
      bar.addEventListener('mousedown', (e) => {
        barDrag = true;
        bar.classList.add('dragging');
        updateFromBarPointer(e.clientX, e.clientY);
        e.preventDefault();
      });
      window.addEventListener('mousemove', (e) => {
        if (barDrag) updateFromBarPointer(e.clientX, e.clientY);
      });
      window.addEventListener('mouseup', () => {
        if (barDrag) { barDrag = false; bar.classList.remove('dragging'); }
      });
    }

    // 1-finger touch swipe scroll anywhere inside rotated or scaled stage + smooth inertia
    const modalLayerEl = document.getElementById('sc-modal-layer');
    const findScrollY = (startEl) => {
      const insideModal = Boolean(modalLayerEl && startEl && modalLayerEl.contains(startEl));
      let el = startEl && startEl.nodeType === 1 ? startEl : root;
      while (el && el !== document.body && el !== document.documentElement) {
        if (el.scrollHeight > el.clientHeight + 2) {
          const ov = el === root ? 'auto' : window.getComputedStyle(el).overflowY;
          if (ov === 'auto' || ov === 'scroll') return el;
        }
        if (el === root || (insideModal && el === modalLayerEl)) break;
        el = el.parentElement;
      }
      if (insideModal) return null;
      return root.scrollHeight > root.clientHeight + 2 ? root : null;
    };
    const findScrollX = (startEl) => {
      const insideModal = Boolean(modalLayerEl && startEl && modalLayerEl.contains(startEl));
      let el = startEl && startEl.nodeType === 1 ? startEl : root;
      while (el && el !== document.body && el !== document.documentElement) {
        if (el.scrollWidth > el.clientWidth + 2) {
          const ov = el === root ? 'auto' : window.getComputedStyle(el).overflowX;
          if (ov === 'auto' || ov === 'scroll') return el;
        }
        if (el === root || (insideModal && el === modalLayerEl)) break;
        el = el.parentElement;
      }
      return null;
    };

    let dragState = null;
    let momentumRaf = 0;
    const modalLayer = document.getElementById('sc-modal-layer');
    [root, modalLayer].forEach((container) => {
      if (!container) return;
      container.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        const view = window.__scStageView || { rotated: false, scale: 1, scaleMode: 'fit' };
        if (!view.rotated && view.scaleMode !== 'scale' && view.scaleMode !== 'stretch') return;
        const t = e.target;
        if (t && t.tagName === 'INPUT' && t.type === 'range') return;
        if (momentumRaf) { cancelAnimationFrame(momentumRaf); momentumRaf = 0; }
        const pt = e.touches[0];
        dragState = {
          startX: pt.clientX,
          startY: pt.clientY,
          lastX: pt.clientX,
          lastY: pt.clientY,
          lastTime: performance.now(),
          vxLocal: 0,
          vyLocal: 0,
          moved: false,
          elY: findScrollY(t),
          elX: findScrollX(t),
        };
      }, { passive: true });

      container.addEventListener('touchmove', (e) => {
        if (!dragState || !e.touches || e.touches.length !== 1) return;
        const view = window.__scStageView || { rotated: false, scale: 1 };
        const s = Math.max(0.1, view.scale || 1);
        const pt = e.touches[0];
        const totalDist = Math.hypot(pt.clientX - dragState.startX, pt.clientY - dragState.startY);
        if (!dragState.moved && totalDist < 7) return;
        dragState.moved = true;
        const dx = pt.clientX - dragState.lastX;
        const dy = pt.clientY - dragState.lastY;
        const now = performance.now();
        const dt = Math.max(8, now - dragState.lastTime);
        dragState.lastX = pt.clientX;
        dragState.lastY = pt.clientY;
        dragState.lastTime = now;

        const dScrollY = view.rotated ? (dx / s) : (-dy / s);
        const dScrollX = view.rotated ? (-dy / s) : (-dx / s);
        dragState.vyLocal = (dScrollY / dt) * 16;
        dragState.vxLocal = (dScrollX / dt) * 16;

        if (dragState.elY && Math.abs(dScrollY) > 0.01) {
          dragState.elY.scrollTop += dScrollY;
        }
        if (dragState.elX && Math.abs(dScrollX) > 0.01) {
          dragState.elX.scrollLeft += dScrollX;
        }
        syncStageScrollbar();
        if (e.cancelable) e.preventDefault();
      }, { passive: false });

      container.addEventListener('touchend', () => {
        if (!dragState) return;
        const finished = dragState;
        dragState = null;
        if (finished.moved) {
          suppressClickUntil = Date.now() + 260;
          let vy = finished.vyLocal;
          let vx = finished.vxLocal;
          const elY = finished.elY;
          const elX = finished.elX;
          const step = () => {
            vy *= 0.92;
            vx *= 0.92;
            let active = false;
            if (elY && Math.abs(vy) > 0.4) { elY.scrollTop += vy; active = true; }
            if (elX && Math.abs(vx) > 0.4) { elX.scrollLeft += vx; active = true; }
            syncStageScrollbar();
            if (active) momentumRaf = requestAnimationFrame(step);
          };
          if (Math.abs(vy) > 1.2 || Math.abs(vx) > 1.2) {
            momentumRaf = requestAnimationFrame(step);
          }
        }
      }, { passive: true });
    });

    // Also allow mouse wheel scrolling even when stage is rotated 90deg
    root.addEventListener('wheel', (e) => {
      const view = window.__scStageView || { rotated: false, scale: 1 };
      if (!view.rotated) return;
      const elY = findScrollY(e.target);
      if (elY) {
        elY.scrollTop += e.deltaY;
        syncStageScrollbar();
        if (e.cancelable) e.preventDefault();
      }
    }, { passive: false });
  })();

  function fitAllCardText() {
    const nodes = document.querySelectorAll('.sc-autofit-text');
    nodes.forEach(box => {
      const span = box.querySelector('.sc-autofit-inner');
      if (!span) return;
      const wrapMode = box.getAttribute('data-text-wrap') || '';
      const maxPx = Number(box.getAttribute('data-autofit-max')) || 14;
      const minPx = Number(box.getAttribute('data-autofit-min')) || 8.5;
      if (wrapMode === 'wrap' || wrapMode === 'break_all') {
        box.style.fontSize = maxPx + 'px';
        box.style.lineHeight = '1.35';
        box.style.overflow = 'visible';
        span.style.display = 'block';
        span.style.width = '100%';
        span.style.maxWidth = '100%';
        span.style.whiteSpace = 'normal';
        span.style.overflowWrap = wrapMode === 'break_all' ? 'anywhere' : 'break-word';
        span.style.wordBreak = wrapMode === 'break_all' ? 'break-word' : 'normal';
        span.style.overflow = 'visible';
        span.style.textOverflow = 'clip';
        box.setAttribute('data-autofit-wrapped', 'true');
        return;
      }
      box.removeAttribute('data-autofit-wrapped');
      const cs = window.getComputedStyle(box);
      const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const avail = box.clientWidth - padX;
      if (avail <= 4) return;
      span.style.display = 'inline-block';
      span.style.width = '';
      span.style.maxWidth = '';
      span.style.whiteSpace = 'nowrap';
      span.style.overflowWrap = 'normal';
      span.style.wordBreak = 'normal';
      span.style.overflow = '';
      span.style.textOverflow = '';
      box.style.overflow = 'hidden';
      box.style.fontSize = maxPx + 'px';
      if (span.getBoundingClientRect().width <= avail + 0.5) return;
      let lo = minPx, hi = maxPx, best = minPx;
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        box.style.fontSize = mid + 'px';
        if (span.getBoundingClientRect().width <= avail + 0.5) { best = mid; lo = mid; }
        else { hi = mid; }
      }
      const snapped = Math.max(minPx, Math.floor(best * 2) / 2);
      box.style.fontSize = snapped + 'px';
      if (span.getBoundingClientRect().width > avail + 0.5) {
        if (wrapMode === 'nowrap') {
          span.style.display = 'block';
          span.style.maxWidth = '100%';
          span.style.overflow = 'hidden';
          span.style.textOverflow = 'ellipsis';
          span.style.whiteSpace = 'nowrap';
        } else {
          span.style.display = 'block';
          span.style.whiteSpace = 'normal';
          span.style.overflowWrap = 'anywhere';
          box.style.lineHeight = '1.2';
        }
      }
    });
  }
  let lastViewportMode = getRuntimeViewportMode();
  const syncViewportLayout = () => {
    applyStageResolution(document.getElementById('stage-frame'));
    const nextViewportMode = getRuntimeViewportMode();
    if (nextViewportMode !== lastViewportMode) {
      lastViewportMode = nextViewportMode;
      const sc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
      if (sc) fireEvents(sc, 'on_viewport_change', {}, { viewportMode: nextViewportMode });
      render();
      return;
    }
    requestAnimationFrame(() => { fitAllCardText(); syncStageScrollbar(); });
  };
  window.addEventListener('resize', syncViewportLayout);
  window.addEventListener('orientationchange', () => {
    syncViewportLayout();
    setTimeout(syncViewportLayout, 140);
  });

  function tryEnterLandscapeFullscreen() {
    try {
      const enterLock = () => {
        try {
          if (screen.orientation && screen.orientation.lock) {
            Promise.resolve(screen.orientation.lock('landscape')).catch(() => {});
          }
        } catch (e) {}
      };
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        Promise.resolve(document.documentElement.requestFullscreen()).then(enterLock).catch(enterLock);
      } else {
        enterLock();
      }
    } catch (e) {}
  }

  const rotateLockBtn = document.getElementById('sc-rotate-lock-btn');
  if (rotateLockBtn) {
    rotateLockBtn.addEventListener('click', () => {
      tryEnterLandscapeFullscreen();
      setTimeout(syncViewportLayout, 180);
    });
  }

  function formatAwaySec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    if (h > 0) return m > 0 ? (h + 'h ' + m + 'm') : (h + 'h');
    if (m > 0) return (r > 0 && m < 10) ? (m + 'm ' + r + 's') : (m + 'm');
    return r + 's';
  }

  function recordLastActive() {
    try { localStorage.setItem(SAVE_KEY + '_last_active', String(Date.now())); } catch (e) {}
  }

  function checkOfflineIdleEarnings() {
    const cfg = PROJECT.offlineProgress;
    if (!cfg || !cfg.enabled) { recordLastActive(); return; }
    let prevMs = 0;
    try { prevMs = Number(localStorage.getItem(SAVE_KEY + '_last_active') || 0); } catch (e) {}
    const nowMs = Date.now();
    recordLastActive();
    if (!prevMs || !isFinite(prevMs)) return;
    const elapsedSec = Math.max(0, Math.floor((nowMs - prevMs) / 1000));
    const minAway = Math.max(5, Number(cfg.minAwaySeconds) || 60);
    if (elapsedSec < minAway) return;
    const maxSec = Math.floor(Math.max(0.1, Number(cfg.maxOfflineHours) || 8) * 3600);
    const cappedSec = Math.min(elapsedSec, maxSec);
    const rateTpl = tpl(cfg.ratePerSecondExpr || '0').replace(/\\b(?:variables|arrays|dictionaries)\\.[A-Za-z0-9_.]+\\b/g, function(tok) {
      const v = Number(resolvePath(tok));
      return isFinite(v) ? String(v) : '0';
    });
    const rate = Math.max(0, Number(evalMath(rateTpl)) || 0);
    const earned = Math.floor(rate * cappedSec);
    if (earned <= 0) return;
    const varName = (cfg.targetVariable || 'money').trim() || 'money';
    const cur = Number(state.data.variables[varName] || 0) || 0;
    state.data.variables[varName] = cur + earned;
    evalAutoAchievements();
    const ov = document.createElement('div');
    ov.id = 'sc-offline-modal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,0.78);padding:16px;';
    ov.innerHTML =
      '<div style="width:100%;max-width:380px;border-radius:16px;padding:24px;background:var(--sc-surface);color:var(--sc-text);border:1px solid rgba(148,163,184,0.28);text-align:center;box-shadow:0 24px 64px rgba(0,0,0,0.45);">' +
      '<div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;opacity:0.75;margin-bottom:6px;">Offline Earnings</div>' +
      '<h2 style="margin:0 0 8px;font-size:22px;font-weight:800;">' + esc(cfg.welcomeTitle || 'Welcome Back!') + '</h2>' +
      '<p style="margin:0 0 14px;font-size:13px;opacity:0.85;">You were away for <strong>' + esc(formatAwaySec(cappedSec)) + '</strong>' + (elapsedSec > maxSec ? ' (capped)' : '') + '.</p>' +
      '<div style="font-size:28px;font-weight:800;color:var(--sc-accent);margin-bottom:18px;">+' + esc(cfg.currencyPrefix || '') + earned.toLocaleString() + '</div>' +
      '<button id="sc-offline-collect" type="button" style="width:100%;padding:11px 18px;border:none;border-radius:10px;background:var(--sc-accent);color:var(--sc-accent-ink,#fff);font-weight:700;font-size:14px;cursor:pointer;">Collect Earnings</button>' +
      '</div>';
    document.body.appendChild(ov);
    const btn = document.getElementById('sc-offline-collect');
    if (btn) btn.addEventListener('click', () => { ov.remove(); render(); });
  }

  window.addEventListener('pagehide', recordLastActive);
  window.addEventListener('beforeunload', recordLastActive);
  setInterval(recordLastActive, 10000);

  if ((PROJECT.exportPolish || {}).confirmExitOnBack !== false) {
    let allowBackExit = false;
    try { history.pushState({ scExitGuard: true }, ''); } catch (e) {}
    function showExitConfirmModal() {
      if (document.getElementById('sc-exit-modal')) return;
      const ov = document.createElement('div');
      ov.id = 'sc-exit-modal';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = 'position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,0.78);padding:16px;';
      ov.innerHTML =
        '<div style="width:100%;max-width:360px;border-radius:16px;padding:22px;background:var(--sc-surface);color:var(--sc-text);border:1px solid var(--sc-border,rgba(148,163,184,0.28));text-align:center;box-shadow:0 24px 64px rgba(0,0,0,0.45);">' +
        '<h2 style="margin:0 0 8px;font-size:19px;font-weight:800;">Exit Game?</h2>' +
        '<p style="margin:0 0 18px;font-size:13px;opacity:0.82;line-height:1.5;">Are you sure you want to exit the game? Unsaved progress may be lost.</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
        '<button id="sc-exit-stay" type="button" style="padding:10px 14px;border-radius:10px;border:1px solid var(--sc-border,rgba(148,163,184,0.35));background:transparent;color:var(--sc-text);font-weight:600;font-size:13px;cursor:pointer;">Stay in Game</button>' +
        '<button id="sc-exit-leave" type="button" style="padding:10px 14px;border-radius:10px;border:none;background:var(--sc-accent);color:var(--sc-accent-ink,#fff);font-weight:700;font-size:13px;cursor:pointer;">Exit Game</button>' +
        '</div></div>';
      document.body.appendChild(ov);
      const stayBtn = document.getElementById('sc-exit-stay');
      const leaveBtn = document.getElementById('sc-exit-leave');
      if (stayBtn) stayBtn.addEventListener('click', () => ov.remove());
      if (leaveBtn) leaveBtn.addEventListener('click', () => {
        ov.remove();
        allowBackExit = true;
        try { history.go(-2); } catch (e) {}
      });
    }
    window.addEventListener('popstate', () => {
      if (allowBackExit) return;
      try { history.pushState({ scExitGuard: true }, ''); } catch (e) {}
      showExitConfirmModal();
    });
  }

  const splashBtn = document.getElementById('sc-splash-start');
  if (splashBtn) {
    splashBtn.addEventListener('click', () => {
      const ov = document.getElementById('sc-splash-screen');
      if (ov) ov.remove();
      try {
        const pol = PROJECT.exportPolish || {};
        const isPort = PROJECT.screenOrientation === 'portrait' || pol.aspectRatioMode === '9:16';
        if (!isPort && (pol.mobileLandscapeMode === 'auto_rotate' || pol.mobileLandscapeMode === 'rotate_prompt')) {
          if (screen.orientation && screen.orientation.lock) {
            Promise.resolve(screen.orientation.lock('landscape')).catch(() => {});
          }
        }
      } catch (e) {}
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
      } catch (e) {}
      const startSc = PROJECT.scenes.find(s => s.id === state.currentSceneId) || PROJECT.scenes[0];
      if (startSc && startSc.bgmTrackId) playTrack(startSc.bgmTrackId);
      checkOfflineIdleEarnings();
      render();
    });
  } else {
    checkOfflineIdleEarnings();
    render();
  }
})();
</script>
</body>
</html>`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function exportItchIoZip(project: GameProject): Promise<{ filename: string; sizeKb: number }> {
  const inlined = await inlineProjectAssets(project);
  const html = generateStandaloneHtml(inlined);
  const zip = new JSZip();

  zip.file('index.html', html);
  zip.file(
    'README-ITCH-IO.txt',
    `${project.title} — Built with OTG Click Game Maker\n` +
      `==========================================\n\n` +
      `How to host on itch.io:\n` +
      `1. Go to https://itch.io/game/new and set "Kind of project" to "HTML".\n` +
      `2. Upload this ZIP file and check "This file will be played in the browser".\n` +
      `3. Recommended embed dimensions: ${project.itchWidth} x ${project.itchHeight} px.\n`,
  );

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = `${slugify(project.title)}-itch-io.zip`;
  triggerDownload(blob, filename);
  return { filename, sizeKb: Math.max(1, Math.round(blob.size / 1024)) };
}

export async function exportStandaloneHtmlFile(project: GameProject): Promise<{ filename: string; sizeKb: number }> {
  const inlined = await inlineProjectAssets(project);
  const html = generateStandaloneHtml(inlined);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const filename = `${slugify(project.title)}-offline.html`;
  triggerDownload(blob, filename);
  return { filename, sizeKb: Math.max(1, Math.round(blob.size / 1024)) };
}

export function exportProjectJsonFile(project: GameProject): string {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json;charset=utf-8' });
  const filename = `${slugify(project.title)}-project.json`;
  triggerDownload(blob, filename);
  return filename;
}
