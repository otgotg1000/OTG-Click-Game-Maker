import { useEffect, useMemo, useState } from 'react';
import { Copy, Image as ImageIcon, Music, Play, Plus, Search, Square, Trash2, Type, Upload, Volume2 } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { countMediaAssetUsage } from '../engine/logic';
import type { AudioTrack, CustomFontAsset, GameProject, ImageAsset, SfxPresetId, SynthPresetId } from '../engine/types';
import { SafeImage } from './SafeImage';
import { StorageUsageBar } from './StorageUsageBar';

interface AudioManagerProps {
  project: GameProject;
  onUpdateProject: (updater: (prev: GameProject) => GameProject) => void;
}

const SYNTH_OPTIONS: Array<{ id: SynthPresetId; label: string; bpm: string }> = [
  { id: 'menu_serenade', label: 'Warm Menu Serenade', bpm: '84 BPM' },
  { id: 'agency_lounge', label: 'Agency Lounge Lo-Fi', bpm: '96 BPM' },
  { id: 'rehearsal_pulse', label: 'Rehearsal Studio Pulse', bpm: '118 BPM' },
  { id: 'dialogue_warm', label: 'Green Room Acoustic', bpm: '76 BPM' },
  { id: 'leaderboard_fanfare', label: 'Chart Topper Fanfare', bpm: '124 BPM' },
];

const SFX_OPTIONS: Array<{ id: SfxPresetId; label: string }> = [
  { id: 'sfx_click', label: 'UI Click' },
  { id: 'sfx_coin', label: 'Cash / Reward Chime' },
  { id: 'sfx_levelup', label: 'Level-Up Fanfare' },
  { id: 'sfx_whoosh', label: 'Scene Whoosh' },
  { id: 'sfx_alert', label: 'Alert Buzzer' },
];

export function AudioManager({ project, onUpdateProject }: AudioManagerProps) {
  const [mediaTab, setMediaTab] = useState<'audio' | 'images' | 'fonts'>('audio');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [newSynthName, setNewSynthName] = useState('');
  const [newSynthPreset, setNewSynthPreset] = useState<SynthPresetId>('agency_lounge');
  const [uploadChannel, setUploadChannel] = useState<'bgm' | 'sfx'>('bgm');
  const [uploadCategory, setUploadCategory] = useState<ImageAsset['category']>('portrait');
  const [filterCategory, setFilterCategory] = useState<'all' | ImageAsset['category']>('all');
  const [audioSearch, setAudioSearch] = useState('');
  const [imageSearch, setImageSearch] = useState('');
  const [onlyUnusedImages, setOnlyUnusedImages] = useState(false);
  const [confirmDeleteTrackId, setConfirmDeleteTrackId] = useState<string | null>(null);
  const [confirmDeleteImageId, setConfirmDeleteImageId] = useState<string | null>(null);
  const [confirmDeleteFontId, setConfirmDeleteFontId] = useState<string | null>(null);
  const [fontSampleText, setFontSampleText] = useState('The quick brown fox jumps over 1,250,000 stars!');
  const [uploadNotice, setUploadNotice] = useState('');

  const assetUsage = useMemo(() => countMediaAssetUsage(project), [project]);

  useEffect(() => {
    return () => {
      audioEngine.stop();
    };
  }, []);

  const togglePlay = (track: AudioTrack) => {
    audioEngine.updateVolumes(project.defaultSettings);
    if (track.channel === 'sfx') {
      audioEngine.playSfxTrack(track);
      return;
    }
    if (playingId === track.id) {
      audioEngine.stop();
      setPlayingId(null);
    } else {
      audioEngine.playTrack(track);
      setPlayingId(track.id);
    }
  };

  const handleUploadAudio = (file: File) => {
    if (file.size > 6 * 1024 * 1024) {
      setUploadNotice('Please keep offline audio files under 6 MB so your itch.io ZIP stays fast to load.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const isSfx = uploadChannel === 'sfx';
      const track: AudioTrack = {
        id: `${isSfx ? 'sfx' : 'bgm'}_upload_${Date.now().toString(36)}`,
        name: cleanName,
        artist: isSfx ? 'Imported SFX' : 'Imported Song',
        kind: 'uploaded',
        channel: uploadChannel,
        dataUrl: reader.result,
        loop: !isSfx,
        durationLabel: `${isSfx ? 'SFX' : 'Song'} · ${Math.max(1, Math.round(file.size / 1024))} KB`,
      };
      onUpdateProject((prev) => ({ ...prev, audioTracks: [...prev.audioTracks, track] }));
      setUploadNotice(
        isSfx
          ? `Added SFX "${cleanName}" — use "Play Sound Effect (SFX)" in any Event Sheet without stopping BGM.`
          : `Added song "${cleanName}" to your offline soundtrack library.`,
      );
    };
    reader.readAsDataURL(file);
  };

  const handleUploadFont = (file: File) => {
    if (file.size > 3 * 1024 * 1024) {
      setUploadNotice('Please keep custom font files under 3 MB so your itch.io ZIP stays lightweight.');
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const format: CustomFontAsset['format'] =
      ext === 'woff2' ? 'woff2' : ext === 'woff' ? 'woff' : ext === 'otf' ? 'opentype' : 'truetype';
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, '').trim() || 'Custom Font';
      const asset: CustomFontAsset = {
        id: `font_${Date.now().toString(36)}`,
        name: cleanName,
        fontFamily: cleanName,
        dataUrl: reader.result,
        format,
      };
      onUpdateProject((prev) => ({
        ...prev,
        customFonts: [asset, ...(prev.customFonts ?? [])],
      }));
      setUploadNotice(
        `Uploaded custom font "${cleanName}" (${format}). You can now select it in any Widget's Font Type dropdown or as your Default Game Font.`,
      );
    };
    reader.readAsDataURL(file);
  };

  const handleUploadImage = (file: File) => {
    if (file.size > 4 * 1024 * 1024) {
      setUploadNotice('Please keep images under 4 MB so offline storage & itch.io ZIPs stay fast.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const asset: ImageAsset = {
        id: `ast_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        name: cleanName,
        dataUrl: reader.result,
        category: uploadCategory,
      };
      onUpdateProject((prev) => ({
        ...prev,
        imageAssets: [asset, ...(prev.imageAssets ?? [])],
      }));
      setUploadNotice(`Added image "${cleanName}" to your offline Asset Library. Pick it from any Image, Banner, or Image Map widget.`);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateSynthTrack = () => {
    const presetMeta = SYNTH_OPTIONS.find((p) => p.id === newSynthPreset) ?? SYNTH_OPTIONS[0];
    const track: AudioTrack = {
      id: `bgm_synth_${Date.now().toString(36)}`,
      name: newSynthName.trim() || `${presetMeta.label} Mix`,
      artist: 'OTG Built-In Synth',
      kind: 'synth',
      synthPreset: newSynthPreset,
      loop: true,
      durationLabel: `Loop · ${presetMeta.bpm}`,
    };
    onUpdateProject((prev) => ({ ...prev, audioTracks: [...prev.audioTracks, track] }));
    setNewSynthName('');
    setUploadNotice(`Added built-in synth track "${track.name}".`);
  };

  const handleRemoveTrack = (trackId: string) => {
    setConfirmDeleteTrackId(null);
    if (playingId === trackId) {
      audioEngine.stop();
      setPlayingId(null);
    }
    onUpdateProject((prev) => ({
      ...prev,
      audioTracks: prev.audioTracks.filter((t) => t.id !== trackId),
      scenes: prev.scenes.map((s) => (s.bgmTrackId === trackId ? { ...s, bgmTrackId: undefined } : s)),
    }));
  };

  const imageAssets = project.imageAssets ?? [];
  const customFonts = project.customFonts ?? [];
  const audioQuery = audioSearch.trim().toLowerCase();
  const filteredTracks = project.audioTracks.filter((t) => {
    if (!audioQuery) return true;
    return `${t.name} ${t.artist} ${t.id}`.toLowerCase().includes(audioQuery);
  });
  const imageQuery = imageSearch.trim().toLowerCase();
  const filteredAssets = imageAssets.filter((a) => {
    if (filterCategory !== 'all' && a.category !== filterCategory) return false;
    if (onlyUnusedImages && (assetUsage.images[a.id] ?? 0) > 0) return false;
    if (imageQuery && !`${a.name} ${a.id} ${a.category}`.toLowerCase().includes(imageQuery)) return false;
    return true;
  });

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Media & Offline Asset Library</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Manage offline songs, one-shot SFX, images & sprites, and custom uploaded fonts bundled directly into your itch.io export.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shrink-0">
            <button
              type="button"
              onClick={() => setMediaTab('audio')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                mediaTab === 'audio' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Music className="h-3.5 w-3.5" aria-hidden="true" />
              Audio & SFX ({project.audioTracks.length})
            </button>
            <button
              type="button"
              onClick={() => setMediaTab('images')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                mediaTab === 'images' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Images & Sprites ({imageAssets.length})
            </button>
            <button
              type="button"
              onClick={() => setMediaTab('fonts')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                mediaTab === 'fonts' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Type className="h-3.5 w-3.5" aria-hidden="true" />
              Custom Fonts ({customFonts.length})
            </button>
          </div>
        </div>

        <StorageUsageBar project={project} />

        {uploadNotice && (
          <div role="status" className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-4 py-2.5 text-sm text-blue-900 dark:text-blue-100 flex items-center justify-between gap-3">
            <span>{uploadNotice}</span>
            <button type="button" onClick={() => setUploadNotice('')} className="text-xs font-semibold text-blue-700 dark:text-blue-300 hover:underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {mediaTab === 'audio' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <Volume2 className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span>
                  <strong>BGM Songs</strong> loop per scene, while <strong>One-Shot SFX</strong> play on top of music without interrupting it.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Audio upload channel"
                  value={uploadChannel}
                  onChange={(e) => setUploadChannel(e.target.value as 'bgm' | 'sfx')}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  <option value="bgm">Upload as: BGM Song</option>
                  <option value="sfx">Upload as: One-Shot SFX</option>
                </select>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload Audio (MP3, WAV, OGG)
                  <input
                    type="file"
                    accept="audio/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadAudio(file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Quick Built-in SFX Tester */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Built-In One-Shot SFX Presets (Play Over BGM):</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {SFX_OPTIONS.map((sfx) => (
                  <button
                    key={sfx.id}
                    type="button"
                    onClick={() => {
                      audioEngine.updateVolumes(project.defaultSettings);
                      audioEngine.playSfx(sfx.id);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:border-blue-300 text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <Play className="h-3 w-3 text-blue-600" aria-hidden="true" />
                    {sfx.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Track Library */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      Project Tracks ({filteredTracks.length}/{project.audioTracks.length})
                    </h2>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                        <input
                          type="text"
                          data-testid="audio-search-input"
                          aria-label="Search audio tracks"
                          value={audioSearch}
                          onChange={(e) => setAudioSearch(e.target.value)}
                          placeholder="Search tracks..."
                          className="w-40 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-7 pr-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      {playingId && (
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.stop();
                            setPlayingId(null);
                          }}
                          className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          Stop Playback
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredTracks.map((track) => {
                      const isPlaying = playingId === track.id;
                      const trackUses = assetUsage.audio[track.id] ?? 0;
                      const confirming = confirmDeleteTrackId === track.id;
                      return (
                        <div key={track.id} className="p-4 space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <button
                                type="button"
                                aria-label={isPlaying ? `Stop ${track.name}` : `Play ${track.name}`}
                                onClick={() => togglePlay(track)}
                                className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  isPlaying
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                              >
                                {isPlaying ? (
                                  <Square className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
                                )}
                              </button>
                              <div className="min-w-0">
                                <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">{track.name}</div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                  {track.artist} · {track.durationLabel} ·{' '}
                                  <span className={trackUses > 0 ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-amber-600 dark:text-amber-400'}>
                                    {trackUses > 0 ? `Used in ${trackUses} place${trackUses === 1 ? '' : 's'}` : 'Unused'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={track.loop}
                                  onChange={(e) =>
                                    onUpdateProject((prev) => ({
                                      ...prev,
                                      audioTracks: prev.audioTracks.map((t) =>
                                        t.id === track.id ? { ...t, loop: e.target.checked } : t,
                                      ),
                                    }))
                                  }
                                  className="accent-blue-600"
                                />
                                Loop
                              </label>
                              <button
                                type="button"
                                aria-label={`Delete track ${track.name}`}
                                onClick={() =>
                                  setConfirmDeleteTrackId((cur) => (cur === track.id ? null : track.id))
                                }
                                className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                          {confirming && (
                            <div
                              data-testid="audio-delete-confirm"
                              className="pt-2 border-t border-red-200 dark:border-red-900/60 flex items-center justify-between gap-2 text-xs"
                            >
                              <span className="font-semibold text-red-700 dark:text-red-400">
                                Delete track &ldquo;{track.name}&rdquo;?
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveTrack(track.id)}
                                  className="px-2.5 py-0.5 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteTrackId(null)}
                                  className="px-2.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {filteredTracks.length === 0 && (
                      <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        No audio tracks match &ldquo;{audioSearch}&rdquo;.
                      </div>
                    )}
                  </div>
                </div>

                {/* Add Built-In Offline Synth Track */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                    <Music className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    Add Built-In Royalty-Free Synth Track
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={newSynthName}
                      onChange={(e) => setNewSynthName(e.target.value)}
                      placeholder="Track title (e.g. Encore Theme)"
                      className="sm:col-span-5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
                    />
                    <select
                      aria-label="Synth mood preset"
                      value={newSynthPreset}
                      onChange={(e) => setNewSynthPreset(e.target.value as SynthPresetId)}
                      className="sm:col-span-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    >
                      {SYNTH_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleCreateSynthTrack}
                      className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add Track
                    </button>
                  </div>
                </div>
              </div>

              {/* Scene Soundtrack Assignment */}
              <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden h-fit">
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Scene Music Assignments</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Choose which track starts automatically when the player enters each scene.
                  </p>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[520px] overflow-y-auto">
                  {project.scenes.map((scene) => (
                    <div key={scene.id} className="px-5 py-3 flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{scene.name}</span>
                      <select
                        aria-label={`Music for ${scene.name}`}
                        value={scene.bgmTrackId || ''}
                        onChange={(e) =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            scenes: prev.scenes.map((s) =>
                              s.id === scene.id ? { ...s, bgmTrackId: e.target.value || undefined } : s,
                            ),
                          }))
                        }
                        className="w-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                      >
                        <option value="">Silent</option>
                        {project.audioTracks.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : mediaTab === 'images' ? (
          /* ===================== OFFLINE IMAGE & SPRITE LIBRARY ===================== */
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    type="text"
                    data-testid="image-search-input"
                    aria-label="Search images"
                    value={imageSearch}
                    onChange={(e) => setImageSearch(e.target.value)}
                    placeholder="Search images..."
                    className="w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-7 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                {(['all', 'portrait', 'background', 'icon', 'ui'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1.5 rounded-md font-medium capitalize cursor-pointer ${
                      filterCategory === cat
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                <button
                  type="button"
                  data-testid="image-filter-unused"
                  onClick={() => setOnlyUnusedImages((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                    onlyUnusedImages
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  Unused only
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Upload category"
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as ImageAsset['category'])}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  <option value="portrait">Category: Portrait</option>
                  <option value="background">Category: Background</option>
                  <option value="icon">Category: Icon / Item</option>
                  <option value="ui">Category: UI Artwork</option>
                </select>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload Image / Sprite
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadImage(file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>

            {filteredAssets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                {imageSearch || onlyUnusedImages
                  ? 'No images match the current filter.'
                  : 'No images in this category yet. Upload any PNG, JPG, WebP, or SVG to reuse it across scenes and arrays.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredAssets.map((asset) => {
                  const uses = assetUsage.images[asset.id] ?? 0;
                  const confirming = confirmDeleteImageId === asset.id;
                  return (
                    <div
                      key={asset.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
                    >
                      <div className="h-36 bg-slate-100 dark:bg-slate-800 overflow-hidden border-b border-slate-100 dark:border-slate-800">
                        <SafeImage
                          src={asset.dataUrl}
                          alt={asset.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            aria-label={`Asset name for ${asset.name}`}
                            value={asset.name}
                            onChange={(e) =>
                              onUpdateProject((prev) => ({
                                ...prev,
                                imageAssets: (prev.imageAssets ?? []).map((a) =>
                                  a.id === asset.id ? { ...a, name: e.target.value } : a,
                                ),
                              }))
                            }
                            className="w-full text-xs font-semibold text-slate-900 dark:text-slate-100 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none pb-0.5"
                          />
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            <span className="capitalize">{asset.category}</span>
                            <span
                              className={
                                uses > 0
                                  ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                                  : 'text-amber-600 dark:text-amber-400 font-medium'
                              }
                            >
                              {uses > 0 ? `Used in ${uses} place${uses === 1 ? '' : 's'}` : 'Unused'}
                            </span>
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 truncate">
                            asset:{asset.id}
                          </div>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(`asset:${asset.id}`).catch(() => {});
                                setUploadNotice(`Copied "asset:${asset.id}" — paste into any Image URL or Data Array field, or pick from the Inspector dropdown.`);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 dark:text-blue-300 hover:underline cursor-pointer"
                            >
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Copy Token
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete image ${asset.name}`}
                              onClick={() =>
                                setConfirmDeleteImageId((cur) => (cur === asset.id ? null : asset.id))
                              }
                              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          {confirming && (
                            <div
                              data-testid="image-delete-confirm"
                              className="pt-2 border-t border-red-200 dark:border-red-900/60 flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span className="font-semibold text-red-700 dark:text-red-400">Delete?</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmDeleteImageId(null);
                                    onUpdateProject((prev) => ({
                                      ...prev,
                                      imageAssets: (prev.imageAssets ?? []).filter((a) => a.id !== asset.id),
                                    }));
                                  }}
                                  className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteImageId(null)}
                                  className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Offline Custom Fonts (.ttf / .woff2 / .woff / .otf) */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="space-y-1 flex-1 min-w-[240px]">
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Offline Custom Font Library</div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Upload any <code className="font-mono">.ttf</code>, <code className="font-mono">.woff2</code>, <code className="font-mono">.woff</code>, or <code className="font-mono">.otf</code> font file. Uploaded fonts appear immediately in every widget’s Font Type picker and are embedded offline inside your itch.io ZIP.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer shrink-0">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Upload Font (.ttf / .woff2 / .otf)
                <input
                  type="file"
                  accept=".ttf,.woff,.woff2,.otf,font/ttf,font/woff,font/woff2,font/otf"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadFont(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="font-sample-input" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Live Preview Sample Text
                </label>
                <input
                  id="font-sample-input"
                  type="text"
                  value={fontSampleText}
                  onChange={(e) => setFontSampleText(e.target.value)}
                  className="flex-1 max-w-md rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs"
                />
              </div>

              {customFonts.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No custom fonts uploaded yet. Built-in fonts (Plus Jakarta Sans, DM Sans, Inter, Space Grotesk, Lora, JetBrains Mono) are always available; upload a font file above to add your own typography.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {customFonts.map((font) => {
                    const uses = assetUsage.fonts[font.fontFamily] ?? 0;
                    const confirming = confirmDeleteFontId === font.id;
                    return (
                      <div
                        key={font.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/60 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{font.name}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                              {font.format} · {uses > 0 ? `Used in ${uses} place${uses === 1 ? '' : 's'}` : 'Unused'}
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label={`Delete font ${font.name}`}
                            onClick={() =>
                              setConfirmDeleteFontId((cur) => (cur === font.id ? null : font.id))
                            }
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        {confirming && (
                          <div className="pt-2 border-t border-red-200 dark:border-red-900/60 flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-red-700 dark:text-red-400">Delete font?</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteFontId(null);
                                  onUpdateProject((prev) => ({
                                    ...prev,
                                    customFonts: (prev.customFonts ?? []).filter((f) => f.id !== font.id),
                                  }));
                                }}
                                className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteFontId(null)}
                                className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                        <div
                          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-3 text-lg text-slate-900 dark:text-slate-100"
                          style={{ fontFamily: `"${font.fontFamily}", sans-serif` }}
                        >
                          {fontSampleText}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
