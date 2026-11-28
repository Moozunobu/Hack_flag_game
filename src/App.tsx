import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { CommandCatalogModal } from './components/CommandCatalogModal';
import { HintsView } from './components/HintsView';
import { LevelsView } from './components/LevelsView';
import { MissionSidebar } from './components/MissionSidebar';
import { ServerBuilder } from './components/ServerBuilder';
import { formatPromptPath, TerminalWindow } from './components/TerminalWindow';
import { WebPageView } from './components/WebPageView';
import { DEFAULT_INSTALLED_PACKAGES, KALI_TOOLS } from './data/kaliTools';
import { CAMPAIGN_SERVERS } from './data/levels';
import { LOCAL_INITIAL_FILES } from './data/localFs';
import { executeTerminalCommand } from './engine/commandDispatcher';
import { mkLine } from './engine/networkTools';
import { getEffectiveFiles } from './engine/virtualFs';
import { highlightZshCommand } from './engine/zshHighlight';
import {
  GameProgress,
  ServerConfig,
  ServerRuntimeState,
  ShellContext,
  TerminalSession,
} from './types/game';

type ActiveTab = 'terminal' | 'webpage' | 'levels' | 'hints' | 'builder';

const STORAGE_CUSTOM_SERVERS = 'netstrike_custom_servers_v1';
const STORAGE_PROGRESS = 'netstrike_progress_v1';
const STORAGE_INSTALLED_PKGS = 'netstrike_installed_pkgs_v1';

const LOCAL_INITIAL_SHELL: ShellContext = {
  hostId: 'local',
  hostname: 'kali',
  ip: '10.10.0.5',
  user: 'kali',
  uid: 1000,
  cwd: '/home/kali',
  env: {
    USER: 'kali',
    HOME: '/home/kali',
    SHELL: '/bin/bash',
    TERM: 'xterm-256color',
  },
};

function createTerminalSession(id: string): TerminalSession {
  return {
    id,
    shellStack: [LOCAL_INITIAL_SHELL],
    lines: [],
    commandHistory: [],
    input: '',
    cursorPos: 0,
  };
}

function makeDefaultRuntime(): ServerRuntimeState {
  return {
    idsAlerts: 0,
    knockedPorts: [],
    unlockedByKnock: false,
    compromisedServices: [],
    dynamicFiles: {},
    deletedPaths: [],
    discoveredPorts: [],
    discoveredPaths: [],
    notes: [],
  };
}

const DEFAULT_RUNTIME: ServerRuntimeState = makeDefaultRuntime();

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('terminal');
  const [customServers, setCustomServers] = useState<ServerConfig[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_SERVERS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [progress, setProgress] = useState<GameProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS);
      const parsed = raw ? JSON.parse(raw) : null;
      return {
        capturedFlags: parsed?.capturedFlags && typeof parsed.capturedFlags === 'object' ? parsed.capturedFlags : {},
        revealedHints: parsed?.revealedHints && typeof parsed.revealedHints === 'object' ? parsed.revealedHints : {},
      };
    } catch {
      return { capturedFlags: {}, revealedHints: {} };
    }
  });

  const allServers = useMemo(
    () => [...CAMPAIGN_SERVERS, ...customServers],
    [customServers]
  );

  const [selectedServerId, setSelectedServerId] = useState<string>(CAMPAIGN_SERVERS[0].id);
  const selectedServer = useMemo(
    () => allServers.find((s) => s.id === selectedServerId) || allServers[0],
    [allServers, selectedServerId]
  );

  const [runtimeMap, setRuntimeMap] = useState<Record<string, ServerRuntimeState>>(() => {
    const map: Record<string, ServerRuntimeState> = { local: makeDefaultRuntime() };
    for (const s of [...CAMPAIGN_SERVERS, ...customServers]) {
      map[s.id] = makeDefaultRuntime();
    }
    return map;
  });

  const nextTerminalSeq = useRef(2);
  const [terminals, setTerminals] = useState<TerminalSession[]>(() => [createTerminalSession('term-1')]);
  const [activeTerminalId, setActiveTerminalId] = useState<string>('term-1');
  const [sharedCommandHistory, setSharedCommandHistory] = useState<string[]>([]);
  const [isTerminalMaximized, setIsTerminalMaximized] = useState(false);
  const [showCommandCatalog, setShowCommandCatalog] = useState(false);

  const activeTerminal = useMemo(
    () => terminals.find((t) => t.id === activeTerminalId) || terminals[0],
    [terminals, activeTerminalId]
  );

  const [installedPackages, setInstalledPackages] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_INSTALLED_PKGS);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) {
        return Array.from(new Set([...DEFAULT_INSTALLED_PACKAGES, ...parsed]));
      }
      return DEFAULT_INSTALLED_PACKAGES;
    } catch {
      return DEFAULT_INSTALLED_PACKAGES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_SERVERS, JSON.stringify(customServers));
    } catch {
      // ignore storage quota errors
    }
  }, [customServers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INSTALLED_PKGS, JSON.stringify(installedPackages));
    } catch {
      // ignore storage quota errors
    }
  }, [installedPackages]);

  const updateRuntime = useCallback(
    (serverId: string, updater: (prev: ServerRuntimeState) => ServerRuntimeState) => {
      setRuntimeMap((prev) => ({
        ...prev,
        [serverId]: updater(prev[serverId] || makeDefaultRuntime()),
      }));
    },
    []
  );

  const handleInstallPackages = useCallback((pkgs: string[]) => {
    setInstalledPackages((prev) => Array.from(new Set([...prev, ...pkgs])));
  }, []);

  const handleRemovePackages = useCallback((pkgs: string[]) => {
    const removeSet = new Set(pkgs.map((p) => p.toLowerCase()));
    setInstalledPackages((prev) => prev.filter((p) => !removeSet.has(p.toLowerCase())));
  }, []);

  const handleAddTerminal = useCallback(() => {
    const newId = `term-${nextTerminalSeq.current++}`;
    setTerminals((prev) => [...prev, createTerminalSession(newId)]);
    setActiveTerminalId(newId);
    setActiveTab('terminal');
  }, []);

  const handleCloseTerminal = useCallback(
    (id: string) => {
      setTerminals((prev) => {
        if (prev.length <= 1) return prev;
        const idx = prev.findIndex((t) => t.id === id);
        const filtered = prev.filter((t) => t.id !== id);
        if (activeTerminalId === id) {
          const fallback = filtered[Math.max(0, idx - 1)] || filtered[0];
          if (fallback) setActiveTerminalId(fallback.id);
        }
        return filtered;
      });
    },
    [activeTerminalId]
  );

  const handleActiveInputChange = useCallback(
    (next: string) => {
      setTerminals((prev) =>
        prev.map((t) => (t.id === activeTerminal.id ? { ...t, input: next } : t))
      );
    },
    [activeTerminal.id]
  );

  const handleActiveCursorPosChange = useCallback(
    (pos: number) => {
      setTerminals((prev) =>
        prev.map((t) => (t.id === activeTerminal.id ? { ...t, cursorPos: pos } : t))
      );
    },
    [activeTerminal.id]
  );

      const activeHostFiles = useMemo(() => {
        const current = activeTerminal.shellStack[activeTerminal.shellStack.length - 1];
        const base =
          current.hostId === 'local'
            ? LOCAL_INITIAL_FILES
            : allServers.find((s) => s.id === current.hostId)?.files || [];
        return getEffectiveFiles(base, runtimeMap[current.hostId]);
      }, [activeTerminal.shellStack, allServers, runtimeMap]);

      const handleExecuteCommand = useCallback(
        (rawCommand: string) => {
          const targetId = activeTerminal.id;
          const targetShellStack = activeTerminal.shellStack;
          const currentShell = targetShellStack[targetShellStack.length - 1];
          const promptPath = formatPromptPath(currentShell.cwd, currentShell.user, currentShell.uid);
          const sym = currentShell.uid === 0 ? '#' : '$';
          const isRoot = currentShell.uid === 0;
          const frameColor = isRoot ? 'blue' : 'green';
          const identColor = isRoot ? 'red' : 'blue';

          const baseFiles =
            currentShell.hostId === 'local'
              ? LOCAL_INITIAL_FILES
              : allServers.find((s) => s.id === currentShell.hostId)?.files || [];
          const currentHostFiles = getEffectiveFiles(baseFiles, runtimeMap[currentShell.hostId]);

          const echoLine1 = mkLine([
            { text: '┌──(', color: frameColor },
            { text: `${currentShell.user}`, color: identColor, bold: true },
            { text: '㉿', color: identColor, bold: true },
            { text: `${currentShell.hostname}`, color: identColor, bold: true },
            { text: ')-[', color: frameColor },
            { text: promptPath, color: 'white', bold: true },
            { text: ']', color: frameColor },
          ]);
          const highlightedCmd = highlightZshCommand(rawCommand, {
            shell: currentShell,
            installedPackages,
            files: currentHostFiles,
          });
          const echoLine2 = mkLine([
            { text: '└─', color: frameColor },
            { text: `${sym} `, color: identColor, bold: true },
            ...(highlightedCmd.length > 0 ? highlightedCmd : [{ text: rawCommand, color: 'default' as const }]),
          ]);

          const trimmed = rawCommand.trim();
          if (trimmed) {
            setSharedCommandHistory((prev) => [...prev.slice(-199), trimmed]);
            setTerminals((prev) =>
              prev.map((t) =>
                t.id === targetId
                  ? { ...t, commandHistory: [...t.commandHistory.slice(-99), trimmed] }
                  : t
              )
            );
          }

      if (trimmed === 'clear') {
        setTerminals((prev) =>
          prev.map((t) => (t.id === targetId ? { ...t, lines: [] } : t))
        );
        return;
      }

      let cleared = false;
      const setSessionShellStack: React.Dispatch<React.SetStateAction<ShellContext[]>> = (updater) => {
        setTerminals((prev) =>
          prev.map((t) => {
            if (t.id !== targetId) return t;
            const nextStack = typeof updater === 'function' ? updater(t.shellStack) : updater;
            return { ...t, shellStack: nextStack };
          })
        );
      };

      const result = executeTerminalCommand(rawCommand, {
        shellStack: targetShellStack,
        servers: allServers,
        runtimeMap,
        updateRuntime,
        setShellStack: setSessionShellStack,
        clearTerminal: () => {
          cleared = true;
          setTerminals((prev) =>
            prev.map((t) => (t.id === targetId ? { ...t, lines: [] } : t))
          );
        },
        terminalSize: { rows: 28, cols: 90 },
        installedPackages,
        onInstallPackages: handleInstallPackages,
        onRemovePackages: handleRemovePackages,
      });

      if (!cleared) {
        setTerminals((prev) =>
          prev.map((t) =>
            t.id === targetId ? { ...t, lines: [...t.lines, echoLine1, echoLine2, ...result] } : t
          )
        );
      }
    },
    [
      activeTerminal,
      allServers,
      runtimeMap,
      updateRuntime,
      installedPackages,
      handleInstallPackages,
      handleRemovePackages,
    ]
  );

  const handleInterrupt = useCallback(() => {
    const targetId = activeTerminal.id;
    const currentShell = activeTerminal.shellStack[activeTerminal.shellStack.length - 1];
    const promptPath = formatPromptPath(currentShell.cwd, currentShell.user, currentShell.uid);
    const sym = currentShell.uid === 0 ? '#' : '$';
    const isRoot = currentShell.uid === 0;
    const frameColor = isRoot ? 'blue' : 'green';
    const identColor = isRoot ? 'red' : 'blue';
    const l1 = mkLine([
      { text: '┌──(', color: frameColor },
      { text: `${currentShell.user}`, color: identColor, bold: true },
      { text: '㉿', color: identColor, bold: true },
      { text: `${currentShell.hostname}`, color: identColor, bold: true },
      { text: ')-[', color: frameColor },
      { text: promptPath, color: 'white', bold: true },
      { text: ']', color: frameColor },
    ]);
    const l2 = mkLine([
      { text: '└─', color: frameColor },
      { text: `${sym} `, color: identColor, bold: true },
      { text: '^C', color: 'default' },
    ]);
    setTerminals((prev) =>
      prev.map((t) => (t.id === targetId ? { ...t, lines: [...t.lines, l1, l2] } : t))
    );
  }, [activeTerminal]);

  const handleClear = useCallback(() => {
    const targetId = activeTerminal.id;
    setTerminals((prev) =>
      prev.map((t) => (t.id === targetId ? { ...t, lines: [] } : t))
    );
  }, [activeTerminal.id]);

  const handleResetSession = useCallback(() => {
    const targetId = activeTerminal.id;
    setTerminals((prev) =>
      prev.map((t) => (t.id === targetId ? createTerminalSession(targetId) : t))
    );
  }, [activeTerminal.id]);

  const handleSubmitFlag = (serverId: string, submitted: string) => {
    const clean = submitted.trim();
    const target = allServers.find((s) => s.id === serverId);
    if (!target) return { ok: false, message: 'ターゲットが見つかりません。' };
    if (!clean) return { ok: false, message: 'フラグを入力してください。' };
    if (clean === target.flag) {
      setProgress((prev) => ({
        ...prev,
        capturedFlags: {
          ...prev.capturedFlags,
          [serverId]: { flag: clean, capturedAt: Date.now() },
        },
      }));
      return { ok: true, message: `正解！ ${target.name} のフラグを獲得しました。` };
    }
    return { ok: false, message: 'フラグが一致しません。' };
  };

  const handleSaveAndDeployCustom = (srv: ServerConfig) => {
    setCustomServers((prev) => [...prev, srv]);
    setRuntimeMap((prev) => ({
      ...prev,
      [srv.id]: makeDefaultRuntime(),
    }));
    setSelectedServerId(srv.id);
    setActiveTab('terminal');
  };

  const handleDeleteCustom = (serverId: string) => {
    setCustomServers((prev) => prev.filter((s) => s.id !== serverId));
    if (selectedServerId === serverId) {
      setSelectedServerId(CAMPAIGN_SERVERS[0].id);
    }
  };

  const handleAttackFromLevels = (serverId: string) => {
    setSelectedServerId(serverId);
    setActiveTab('terminal');
  };

  const handleRecordWebPath = useCallback(
    (serverId: string, path: string) => {
      updateRuntime(serverId, (prev) => {
        if (prev.discoveredPaths.includes(path)) return prev;
        return { ...prev, discoveredPaths: [...prev.discoveredPaths, path] };
      });
    },
    [updateRuntime]
  );

  const handleRevealHint = (serverId: string) => {
    setProgress((prev) => ({
      ...prev,
      revealedHints: {
        ...prev.revealedHints,
        [serverId]: (prev.revealedHints[serverId] || 0) + 1,
      },
    }));
  };

  const handleRevealAllHints = (serverId: string, total: number) => {
    setProgress((prev) => ({
      ...prev,
      revealedHints: {
        ...prev.revealedHints,
        [serverId]: total,
      },
    }));
  };

  const handleInsertFromHints = (cmd: string) => {
    const targetId = activeTerminal.id;
    setTerminals((prev) =>
      prev.map((t) => (t.id === targetId ? { ...t, input: cmd, cursorPos: cmd.length } : t))
    );
    setActiveTab('terminal');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0E14] text-slate-100">
      {/* Top Bar Contract: Brand wordmark | Navigation Tabs | Command Catalog & Builder Actions */}
      <header className="flex items-center justify-between gap-6 px-6 h-14 border-b border-[#232A3B] bg-[#0E121A] shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('terminal')}
          className="text-base font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          NetStrike Lab
        </button>

        <nav className="flex items-center gap-6 text-sm font-medium overflow-x-auto">
          {[
            { id: 'terminal', label: 'ターミナル' },
            { id: 'webpage', label: 'Webページ' },
            { id: 'levels', label: 'レベル一覧' },
            { id: 'hints', label: 'ヒント' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === item.id
                  ? 'text-white border-sky-500'
                  : 'text-slate-400 hover:text-slate-200 border-transparent'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowCommandCatalog((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              showCommandCatalog
                ? 'bg-[#2f7cf6] border-[#2f7cf6] text-white'
                : 'bg-[#1d222c] border-[#2d3442] text-slate-200 hover:bg-[#262c38]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            コマンド一覧 ({KALI_TOOLS.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className="px-4 py-1.5 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            サーバー作成
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-h-0">
        <div
          className={`max-w-[1440px] mx-auto px-4 sm:px-6 py-4 h-[calc(100vh-3.5rem)] ${
            activeTab === 'terminal' ? 'block' : 'hidden'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
            <div className="lg:col-span-8 h-full min-h-[480px]">
              <TerminalWindow
                sessions={terminals}
                activeSessionId={activeTerminal.id}
                onSelectSession={setActiveTerminalId}
                onAddSession={handleAddTerminal}
                onCloseSession={handleCloseTerminal}
                lines={activeTerminal.lines}
                shell={activeTerminal.shellStack[activeTerminal.shellStack.length - 1]}
                commandHistory={activeTerminal.commandHistory}
                autosuggestHistory={sharedCommandHistory}
                installedPackages={installedPackages}
                currentFiles={activeHostFiles}
                input={activeTerminal.input}
                onInputChange={handleActiveInputChange}
                cursorPos={activeTerminal.cursorPos}
                onCursorPosChange={handleActiveCursorPosChange}
                onExecute={handleExecuteCommand}
                onInterrupt={handleInterrupt}
                onClear={handleClear}
                onResetSession={handleResetSession}
                onOpenCatalog={() => setShowCommandCatalog(true)}
                isMaximized={isTerminalMaximized}
                onToggleMaximize={() => setIsTerminalMaximized((v) => !v)}
                availableIps={allServers
                  .filter(
                    (s) =>
                      !s.requiresPivotFrom ||
                      s.requiresPivotFrom ===
                        activeTerminal.shellStack[activeTerminal.shellStack.length - 1].hostId
                  )
                  .map((s) => s.ip)}
              />
            </div>

            <div className="lg:col-span-4 h-full min-h-[420px]">
              <MissionSidebar
                servers={allServers}
                selectedServer={selectedServer}
                onSelectServer={setSelectedServerId}
                runtime={runtimeMap[selectedServer.id] || DEFAULT_RUNTIME}
                shellStack={activeTerminal.shellStack}
                progress={progress}
                onSubmitFlag={handleSubmitFlag}
              />
            </div>
          </div>
        </div>

        {activeTab === 'webpage' && (
          <WebPageView
            server={selectedServer}
            runtime={runtimeMap[selectedServer.id] || DEFAULT_RUNTIME}
            onRecordPath={handleRecordWebPath}
          />
        )}

        {activeTab === 'levels' && (
          <LevelsView
            servers={allServers}
            progress={progress}
            onAttackServer={handleAttackFromLevels}
            onGoToBuilder={() => setActiveTab('builder')}
            onDeleteCustomServer={handleDeleteCustom}
          />
        )}

        {activeTab === 'hints' && (
          <HintsView
            servers={allServers}
            selectedServer={selectedServer}
            onSelectServer={setSelectedServerId}
            progress={progress}
            onRevealHint={handleRevealHint}
            onRevealAllHints={handleRevealAllHints}
            onInsertToTerminal={handleInsertFromHints}
          />
        )}

        {activeTab === 'builder' && (
          <ServerBuilder
            existingCustomCount={customServers.length}
            onSaveAndDeploy={handleSaveAndDeployCustom}
          />
        )}
      </main>

      <CommandCatalogModal
        isOpen={showCommandCatalog}
        onClose={() => setShowCommandCatalog(false)}
        installedPackages={installedPackages}
        onInsertCommand={(cmd) => {
          handleInsertFromHints(cmd);
        }}
        onInstallPackage={(pkg) => {
          setActiveTab('terminal');
          handleExecuteCommand(`sudo apt install ${pkg}`);
        }}
      />
    </div>
  );
}
