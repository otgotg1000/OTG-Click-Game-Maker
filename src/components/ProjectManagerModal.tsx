import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  FolderKanban,
  FolderOpen,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { PROJECT_TEMPLATES, createProjectFromTemplate } from '../engine/projectTemplates';
import {
  cloneProjectWithNewId,
  deleteProjectFromLibrary,
  duplicateProjectInLibrary,
  listSavedProjects,
  loadProjectById,
  persistProject,
  renameProjectInLibrary,
} from '../engine/storage';
import type { GameProject, ProjectSummary, ProjectTemplateId } from '../engine/types';

interface ProjectManagerModalProps {
  activeProject: GameProject;
  onClose: () => void;
  onSwitchProject: (project: GameProject) => void;
  onActiveProjectRenamed: (newTitle: string) => void;
  onLibraryChanged: (count: number) => void;
}

function formatUpdatedAt(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Recently saved';
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recently saved';
  }
}

export function ProjectManagerModal({
  activeProject,
  onClose,
  onSwitchProject,
  onActiveProjectRenamed,
  onLibraryChanged,
}: ProjectManagerModalProps) {
  const [projects, setProjects] = useState<ProjectSummary[]>(() => {
    persistProject(activeProject);
    return listSavedProjects();
  });
  const [tab, setTab] = useState<'library' | 'new'>('library');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplateId>('visual_novel');
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    onLibraryChanged(projects.length);
  }, [projects.length, onLibraryChanged]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(''), 4000);
  };

  const handleOpenProject = (id: string) => {
    if (id === activeProject.id) {
      onClose();
      return;
    }
    const loaded = loadProjectById(id);
    if (!loaded) {
      showNotice('Could not load saved project from browser storage.');
      return;
    }
    persistProject(loaded);
    onSwitchProject(loaded);
    onClose();
  };

  const handleStartRename = (p: ProjectSummary) => {
    setRenamingId(p.id);
    setRenameDraft(p.title);
    setConfirmDeleteId(null);
  };

  const handleCommitRename = (id: string) => {
    const trimmed = renameDraft.trim();
    if (!trimmed) return;
    const nextList = renameProjectInLibrary(id, trimmed);
    setProjects(nextList);
    if (id === activeProject.id) {
      onActiveProjectRenamed(trimmed);
    }
    setRenamingId(null);
    showNotice(`Renamed project to "${trimmed}".`);
  };

  const handleDuplicate = (id: string) => {
    const copy = duplicateProjectInLibrary(id, activeProject);
    if (!copy) return;
    setProjects(listSavedProjects());
    onSwitchProject(copy);
    showNotice(`Duplicated project as "${copy.title}" and switched to it.`);
  };

  const handleDelete = (id: string) => {
    if (projects.length <= 1) return;
    const nextList = deleteProjectFromLibrary(id);
    setProjects(nextList);
    setConfirmDeleteId(null);
    if (id === activeProject.id && nextList.length > 0) {
      const fallback = loadProjectById(nextList[0].id);
      if (fallback) {
        persistProject(fallback);
        onSwitchProject(fallback);
      }
    }
    showNotice('Deleted project from local library.');
  };

  const handleCreateNewProject = () => {
    const rawTemplate = createProjectFromTemplate(selectedTemplate);
    const created = cloneProjectWithNewId(
      rawTemplate,
      newTitle.trim() || rawTemplate.title,
    );
    persistProject(created);
    const nextList = listSavedProjects();
    setProjects(nextList);
    onSwitchProject(created);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Project Manager"
      data-testid="project-manager-modal"
    >
      <div
        className="w-full max-w-3xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600/15 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <FolderKanban className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Project Manager
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch, rename, duplicate, or start a new game project without overwriting existing work.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Project Manager"
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
            <button
              type="button"
              data-testid="pm-tab-library"
              onClick={() => setTab('library')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'library'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Saved Projects ({projects.length})
            </button>
            <button
              type="button"
              data-testid="pm-tab-new"
              onClick={() => setTab('new')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'new'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Project from Template
            </button>
          </div>

          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Stored offline in this browser
          </span>
        </div>

        {statusNotice && (
          <div className="px-6 py-2 bg-blue-50 dark:bg-blue-950/60 border-b border-blue-200 dark:border-blue-800 text-xs font-medium text-blue-800 dark:text-blue-200">
            {statusNotice}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'library' ? (
            <div className="space-y-2.5" data-testid="pm-project-list">
              {projects.map((p) => {
                const isActive = p.id === activeProject.id;
                const isRenaming = renamingId === p.id;
                const isConfirmingDelete = confirmDeleteId === p.id;

                return (
                  <div
                    key={p.id}
                    data-testid={`pm-project-row-${p.id}`}
                    className={`rounded-xl border p-4 transition-colors ${
                      isActive
                        ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {isRenaming ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              autoFocus
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCommitRename(p.id);
                                if (e.key === 'Escape') setRenamingId(null);
                              }}
                              aria-label="New project title"
                              className="flex-1 rounded-lg border border-blue-400 dark:border-blue-500 bg-white dark:bg-slate-900 px-2.5 py-1 text-sm font-semibold text-slate-900 dark:text-slate-100"
                            />
                            <button
                              type="button"
                              onClick={() => handleCommitRename(p.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setRenamingId(null)}
                              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                              {p.title}
                            </span>
                            {isActive && (
                              <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-semibold uppercase tracking-wider shrink-0">
                                Active
                              </span>
                            )}
                          </div>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          <span>{p.sceneCount} scenes</span>
                          <span>By {p.author || 'Indie Creator'}</span>
                          <span>Updated {formatUpdatedAt(p.updatedAtIso)}</span>
                        </div>
                      </div>

                      {!isRenaming && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {!isActive && (
                            <button
                              type="button"
                              data-testid={`pm-open-${p.id}`}
                              onClick={() => handleOpenProject(p.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 cursor-pointer"
                            >
                              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              Open
                            </button>
                          )}
                          <button
                            type="button"
                            title="Rename project"
                            onClick={() => handleStartRename(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Rename
                          </button>
                          <button
                            type="button"
                            data-testid={`pm-duplicate-${p.id}`}
                            title="Duplicate project"
                            onClick={() => handleDuplicate(p.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Duplicate
                          </button>
                          {projects.length > 1 &&
                            (isConfirmingDelete ? (
                              <button
                                type="button"
                                onClick={() => handleDelete(p.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-500 cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                            ) : (
                              <button
                                type="button"
                                title="Delete project"
                                onClick={() => setConfirmDeleteId(p.id)}
                                className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-800 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="new-project-title-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  New Project Title
                </label>
                <input
                  id="new-project-title-input"
                  data-testid="pm-new-title-input"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Starlight Chronicles, Midnight Cafe, Cyber Agency..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Choose a Starter Genre Template
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PROJECT_TEMPLATES.map((tpl) => {
                    const selected = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        data-testid={`pm-template-${tpl.id}`}
                        onClick={() => setSelectedTemplate(tpl.id)}
                        className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                          selected
                            ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/50 ring-1 ring-blue-500/40'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {tpl.name}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                            {tpl.genre}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {tpl.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setTab('library')}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Back to Library
                </button>
                <button
                  type="button"
                  data-testid="pm-create-project-btn"
                  onClick={handleCreateNewProject}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Create &amp; Open Project
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
