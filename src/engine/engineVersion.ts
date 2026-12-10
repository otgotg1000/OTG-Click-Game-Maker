export const ENGINE_VERSION = '2.19.0';
export const ENGINE_SHORT_VERSION = 'v2.19';
export const ENGINE_RELEASE_SUMMARY = 'DD-MM-YYYY DOB Support, Row Folders Confirm Lock & itch.io HTML5 Export Fix';
export const ENGINE_RELEASE_LABEL = `${ENGINE_SHORT_VERSION} · ${ENGINE_RELEASE_SUMMARY}`;

export interface EngineVersionManifest {
  version: string;
  buildId: string;
  releaseLabel: string;
}

export function getCurrentEngineVersion(): EngineVersionManifest {
  const version =
    typeof __OTG_ENGINE_VERSION__ === 'string' && __OTG_ENGINE_VERSION__
      ? __OTG_ENGINE_VERSION__
      : ENGINE_VERSION;
  const buildId =
    typeof __OTG_ENGINE_BUILD_ID__ === 'string' && __OTG_ENGINE_BUILD_ID__
      ? __OTG_ENGINE_BUILD_ID__
      : version;
  const releaseLabel =
    typeof __OTG_ENGINE_RELEASE_LABEL__ === 'string' && __OTG_ENGINE_RELEASE_LABEL__
      ? __OTG_ENGINE_RELEASE_LABEL__
      : ENGINE_RELEASE_LABEL;

  return {
    version,
    buildId,
    releaseLabel,
  };
}
