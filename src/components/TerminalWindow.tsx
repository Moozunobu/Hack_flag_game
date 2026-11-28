import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, RotateCcw, X } from 'lucide-react';
import { getAllKnownToolCommands } from '../engine/kaliToolsEngine';
import { computeZshAutosuggestion, highlightZshCommand } from '../engine/zshHighlight';
import {
  ShellContext,
  TerminalLine,
  TerminalSegment,
  TerminalSession,
  VirtualFile,
} from '../types/game';

interface TerminalWindowProps {
  sessions: TerminalSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onAddSession: () => void;
  onCloseSession: (id: string) => void;
  lines: TerminalLine[];
  shell: ShellContext;
  commandHistory: string[];
  autosuggestHistory: string[];
  installedPackages: string[];
  currentFiles: VirtualFile[];
  input: string;
  onInputChange: (next: string) => void;
  cursorPos: number;
  onCursorPosChange: (pos: number) => void;
  onExecute: (command: string) => void;
  onInterrupt: () => void;
  onClear: () => void;
  onResetSession: () => void;
  onOpenCatalog: () => void;
  isMaximized: boolean;
  onToggleMaximize: () => void;
  availableIps: string[];
}

const BASE_SHELL_COMMANDS = [
  'apt',
  'sudo',
  'su',
  'ls',
  'll',
  'la',
  'cd',
  'pwd',
  'cat',
  'head',
  'tail',
  'grep',
  'find',
  'getcap',
  'ip',
  'ss',
  'systemctl',
  'service',
  'journalctl',
  'hostnamectl',
  'localectl',
  'loginctl',
  'networkctl',
  'nmcli',
  'resolvectl',
  'resolvconf',
  'timedatectl',
  'chronyc',
  'netplan',
  'ufw',
  'uname',
  'whoami',
  'id',
  'ps',
  'env',
  'echo',
  'base64',
  'python3',
  'stty',
  'man',
  'help',
  'clear',
  'exit',
];

function segmentClass(
  color?: TerminalSegment['color'],
  bold?: boolean,
  underline?: boolean
): string {
  const weight = bold ? 'font-bold ' : '';
  const deco = underline ? 'underline underline-offset-2 ' : '';
  const prefix = weight + deco;
  switch (color) {
    case 'green':
      return prefix + 'text-[#5dc2a5]';
    case 'bright-green':
      return prefix + 'text-[#4ee44e]';
    case 'blue':
      return prefix + 'text-[#4e7bff]';
    case 'bright-blue':
      return prefix + 'text-[#5c94ff]';
    case 'cyan':
      return prefix + 'text-[#39c5bb]';
    case 'yellow':
      return prefix + 'text-[#e5c07b]';
    case 'red':
      return prefix + 'text-[#f14c4c]';
    case 'magenta':
      return prefix + 'text-[#c678dd]';
    case 'dim':
      return prefix + 'text-[#7a8290]';
    case 'white':
      return prefix + 'text-[#f0f6fc]';
    case 'inverse':
      return prefix + 'bg-[#d4d4d4] text-[#000000] px-0.5';
    default:
      return prefix + 'text-[#d4d8e0]';
  }
}

export function formatPromptPath(cwd: string, user: string, uid: number): string {
  const home = uid === 0 ? '/root' : `/home/${user}`;
  let tildePath = cwd;
  if (cwd === home) tildePath = '~';
  else if (cwd.startsWith(home + '/')) tildePath = '~' + cwd.slice(home.length);

  // Match zsh %(6~.%-1~/…/%4~.%5~)
  const parts = tildePath.split('/').filter(Boolean);
  if (tildePath.startsWith('~/') && parts.length >= 6) {
    return `${parts[0]}/…/${parts.slice(-4).join('/')}`;
  }
  if (!tildePath.startsWith('~') && parts.length >= 6) {
    return `/${parts[0]}/…/${parts.slice(-4).join('/')}`;
  }
  return tildePath;
}

const KaliDragonGlyph: React.FC<{ isRoot?: boolean }> = ({ isRoot }) => (
  <span
    className={`inline-flex items-center justify-center mx-0.5 align-middle font-bold ${
      isRoot ? 'text-[#f14c4c]' : 'text-[#4e7bff]'
    }`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.1">
      <circle cx="12" cy="12" r="9.5" strokeOpacity="0.9" />
      <path
        d="M7.5 13.5c1.8-3.8 5.2-5.4 8.5-5.2-1.8 1.3-2.5 2.4-2.3 3.7 1.4-.3 2.5.1 3.3 1.2-2.2 0-3.4.9-3.9 2.8-.6-1.5-1.7-2.2-3.4-2 .8-1 .5-1.9-2.2-.5z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  </span>
);

export const TerminalWindow: React.FC<TerminalWindowProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onAddSession,
  onCloseSession,
  lines,
  shell,
  commandHistory,
  autosuggestHistory,
  installedPackages,
  currentFiles,
  input,
  onInputChange,
  cursorPos,
  onCursorPosChange,
  onExecute,
  onInterrupt,
  onClear,
  onResetSession,
  onOpenCatalog,
  isMaximized,
  onToggleMaximize,
  availableIps,
}) => {
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isFocused, setIsFocused] = useState(true);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const allKnownCommands = useMemo(
    () => Array.from(new Set([...BASE_SHELL_COMMANDS, ...getAllKnownToolCommands()])),
    []
  );

  const promptPath = formatPromptPath(shell.cwd, shell.user, shell.uid);
  const promptSymbol = shell.uid === 0 ? '#' : '$';
  const isRoot = shell.uid === 0;
  // %F{%(#.blue.green)} for frame, %B%F{%(#.red.blue)} for user/host/symbol
  const frameColor = isRoot ? 'text-[#4e7bff]' : 'text-[#5dc2a5]';
  const identColor = isRoot ? 'text-[#f14c4c] font-bold' : 'text-[#4e7bff] font-bold';

  const clampedCursor = Math.max(0, Math.min(cursorPos, input.length));

  const highlightedSegments = useMemo(
    () =>
      highlightZshCommand(input, {
        shell,
        installedPackages,
        files: currentFiles,
      }),
    [input, shell, installedPackages, currentFiles]
  );

  const ghostSuffix = useMemo(() => {
    if (clampedCursor !== input.length) return '';
    return computeZshAutosuggestion(input, autosuggestHistory);
  }, [input, clampedCursor, autosuggestHistory]);

  useEffect(() => {
    setHistoryIndex(-1);
    inputRef.current?.focus();
  }, [activeSessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, activeSessionId]);

  useEffect(() => {
    const el = inputRef.current;
    if (el && document.activeElement === el) {
      const clamped = Math.max(0, Math.min(cursorPos, input.length));
      if (el.selectionStart !== clamped || el.selectionEnd !== clamped) {
        el.setSelectionRange(clamped, clamped);
      }
    }
  }, [cursorPos, input.length]);

  const syncCursorFromInput = () => {
    const el = inputRef.current;
    if (el && el.selectionStart !== null) {
      onCursorPosChange(el.selectionStart);
    }
  };

  const handleContainerMouseUp = () => {
    if (openMenu) setOpenMenu(null);
    const selection = window.getSelection();
    if (!selection || selection.toString().length === 0) {
      inputRef.current?.focus();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const pos = e.target.selectionStart ?? val.length;
    onInputChange(val);
    onCursorPosChange(pos);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      onInterrupt();
      onInputChange('');
      onCursorPosChange(0);
      setHistoryIndex(-1);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      onClear();
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      onCursorPosChange(0);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      onCursorPosChange(input.length);
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onCursorPosChange(Math.max(0, cursorPos - 1));
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onCursorPosChange(Math.min(input.length, cursorPos + 1));
      return;
    }

    if (e.key === 'Home') {
      e.preventDefault();
      onCursorPosChange(0);
      return;
    }

    if (e.key === 'End') {
      e.preventDefault();
      onCursorPosChange(input.length);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = input;
      onInputChange('');
      onCursorPosChange(0);
      setHistoryIndex(-1);
      onExecute(cmd);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
      setHistoryIndex(nextIdx);
      const nextCmd = commandHistory[commandHistory.length - 1 - nextIdx] || '';
      onInputChange(nextCmd);
      onCursorPosChange(nextCmd.length);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        onInputChange('');
        onCursorPosChange(0);
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        const nextCmd = commandHistory[commandHistory.length - 1 - nextIdx] || '';
        onInputChange(nextCmd);
        onCursorPosChange(nextCmd.length);
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      // 1. Accept zsh-autosuggestions ghost suffix if displayed
      if (ghostSuffix) {
        const accepted = input + ghostSuffix;
        onInputChange(accepted);
        onCursorPosChange(accepted.length);
        return;
      }
      // 2. Fallback: standard command / IP completion
      const parts = input.split(/\s+/);
      const last = parts[parts.length - 1] || '';
      if (parts.length <= 1) {
        const match = allKnownCommands.find((c) => c.startsWith(last.toLowerCase()));
        if (match) {
          const completed = match + ' ';
          onInputChange(completed);
          onCursorPosChange(completed.length);
        }
      } else {
        const matchIp = availableIps.find((ip) => ip.startsWith(last));
        if (matchIp) {
          parts[parts.length - 1] = matchIp;
          const completed = parts.join(' ');
          onInputChange(completed);
          onCursorPosChange(completed.length);
        }
      }
    }
  };

  const renderInputSegmentsWithCursor = () => {
    const nodes: React.ReactNode[] = [];
    let offset = 0;

    highlightedSegments.forEach((seg, segIdx) => {
      const start = offset;
      const end = offset + seg.text.length;
      const cls = segmentClass(seg.color, seg.bold, seg.underline);

      if (clampedCursor >= start && clampedCursor < end) {
        const localIdx = clampedCursor - start;
        const before = seg.text.slice(0, localIdx);
        const curChar = seg.text[localIdx];
        const after = seg.text.slice(localIdx + 1);
        if (before) {
          nodes.push(
            <span key={`s-${segIdx}-b`} className={cls}>
              {before}
            </span>
          );
        }
        nodes.push(
          <span
            key={`s-${segIdx}-c`}
            className={`${seg.bold ? 'font-bold ' : ''}${seg.underline ? 'underline underline-offset-2 ' : ''}${
              isFocused ? 'bg-[#e6edf3] text-[#0e1117]' : 'border border-[#e6edf3] text-[#e6edf3]'
            }`}
          >
            {curChar}
          </span>
        );
        if (after) {
          nodes.push(
            <span key={`s-${segIdx}-a`} className={cls}>
              {after}
            </span>
          );
        }
      } else {
        nodes.push(
          <span key={`s-${segIdx}`} className={cls}>
            {seg.text}
          </span>
        );
      }

      offset = end;
    });

    if (clampedCursor >= input.length) {
      if (ghostSuffix) {
        nodes.push(
          <span
            key="ghost-cur"
            className={
              isFocused
                ? 'bg-[#e6edf3] text-[#0e1117]'
                : 'border border-[#e6edf3] text-[#6e7681]'
            }
          >
            {ghostSuffix[0]}
          </span>
        );
        if (ghostSuffix.length > 1) {
          nodes.push(
            <span key="ghost-rest" className="text-[#6e7681]">
              {ghostSuffix.slice(1)}
            </span>
          );
        }
      } else {
        nodes.push(
          <span
            key="end-cur"
            className={`inline-block w-[8px] h-[15px] align-middle -mt-[2px] ${
              isFocused ? 'bg-[#e6edf3] animate-pulse' : 'border border-[#e6edf3]'
            }`}
          />
        );
      }
    }

    return nodes;
  };

  const menuActions: Record<string, { label: string; action: () => void }[]> = {
    File: [
      { label: '新しいターミナル (+)', action: onAddSession },
      { label: '画面をクリア (Ctrl+L)', action: onClear },
      { label: 'セッションをリセット', action: onResetSession },
    ],
    Actions: [
      { label: 'sudo apt update を実行', action: () => onExecute('sudo apt update') },
      { label: '導入済みパッケージ一覧', action: () => onExecute('apt list --installed') },
      { label: '全ツール一括導入 (kali-linux-large)', action: () => onExecute('sudo apt install kali-linux-large') },
    ],
    Edit: [
      {
        label: '入力行をクリア',
        action: () => {
          onInputChange('');
          onCursorPosChange(0);
        },
      },
      { label: 'コマンドを中断 (Ctrl+C)', action: onInterrupt },
    ],
    View: [
      { label: isMaximized ? '標準サイズに戻す' : 'ターミナルを最大化', action: onToggleMaximize },
    ],
    Help: [
      { label: 'ツール一覧 (help)', action: () => onExecute('help') },
      { label: 'Kali Tools カタログ表示', action: onOpenCatalog },
    ],
  };

  return (
    <div
      className={`flex flex-col rounded-xl border border-[#2a313c] bg-[#0e1117] shadow-2xl overflow-hidden ${
        isMaximized ? 'fixed inset-3 z-50' : 'h-full min-h-[540px]'
      }`}
    >
      {/* Kali QTerminal Multi-Tab Title Bar (+ button adds terminal tabs) */}
      <div className="relative flex items-center gap-1.5 h-9 px-2.5 bg-[#181c24] border-b border-[#232833] select-none shrink-0 overflow-x-auto">
        <button
          type="button"
          onClick={onAddSession}
          title="新しいターミナルタブを追加"
          className="w-6 h-6 rounded bg-[#232934] hover:bg-[#2f3644] text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1 flex-1 min-w-0 overflow-x-auto">
          {sessions.map((sess, idx) => {
            const sShell = sess.shellStack[sess.shellStack.length - 1];
            const sPath = formatPromptPath(sShell.cwd, sShell.user, sShell.uid);
            const isActive = sess.id === activeSessionId;
            return (
              <div
                key={sess.id}
                onClick={() => onSelectSession(sess.id)}
                role="tab"
                aria-selected={isActive}
                className={`group flex items-center gap-2 px-2.5 h-7 rounded-md text-xs font-medium cursor-pointer shrink-0 transition-colors border ${
                  isActive
                    ? 'bg-[#0e1117] border-[#2e3645] text-[#e6edf3]'
                    : 'bg-[#1c212b] border-transparent text-slate-400 hover:text-slate-200 hover:bg-[#222834]'
                }`}
              >
                <span className="truncate max-w-[180px]">
                  {sessions.length > 1 ? `[${idx + 1}] ` : ''}
                  {sShell.user}@{sShell.hostname}: {sPath}
                </span>
                {sessions.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseSession(sess.id);
                    }}
                    title="このターミナルを閉じる"
                    className="p-0.5 rounded hover:bg-[#2f3746] text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Kali Menu Bar */}
      <div className="relative flex items-center justify-between h-9 px-3 bg-[#131720] border-b border-[#202632] select-none shrink-0">
        <div className="flex items-center gap-1 text-xs text-slate-300">
          {(['File', 'Actions', 'Edit', 'View', 'Help'] as const).map((m) => (
            <div key={m} className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((curr) => (curr === m ? null : m))}
                className={`px-2 py-1 rounded transition-colors ${
                  openMenu === m ? 'bg-[#252b37] text-white' : 'hover:bg-[#1e242f] hover:text-white'
                }`}
              >
                {m}
              </button>
              {openMenu === m && (
                <div className="absolute left-0 top-full mt-1 w-60 bg-[#1a1f29] border border-[#2f3746] rounded-md shadow-xl py-1 z-30">
                  {menuActions[m].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        item.action();
                        setOpenMenu(null);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-[#293242] transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetSession}
            title="現在のターミナルを初期状態にリセット"
            className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-300 hover:text-white hover:bg-[#1f2530] rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Kali Dark Terminal Canvas */}
      <div
        ref={scrollRef}
        onMouseUp={handleContainerMouseUp}
        className="flex-1 min-h-0 bg-[#0e1117] px-3.5 py-3 overflow-y-auto win-terminal-scroll terminal-selection cursor-text font-mono text-[13.5px] leading-[1.38]"
      >
        {lines.map((line) => (
          <div key={line.id} className="whitespace-pre-wrap break-all min-h-[18px]">
            {line.segments.map((seg, idx) => (
              <span key={idx} className={segmentClass(seg.color, seg.bold, seg.underline)}>
                {seg.text}
              </span>
            ))}
          </div>
        ))}

        {/* Active Kali Two-Line Prompt with zsh-syntax-highlighting & zsh-autosuggestions */}
        <div className="mt-0.5">
          <div className="flex items-center whitespace-pre-wrap break-all leading-[1.35] select-none">
            <span className={frameColor}>┌──(</span>
            <span className={identColor}>{shell.user}</span>
            <KaliDragonGlyph isRoot={isRoot} />
            <span className={identColor}>{shell.hostname}</span>
            <span className={frameColor}>)-[</span>
            <span className="text-[#e6edf3] font-bold">{promptPath}</span>
            <span className={frameColor}>]</span>
          </div>

          <div className="flex items-start whitespace-pre-wrap break-all min-h-[19px]">
            <span className="shrink-0 select-none">
              <span className={frameColor}>└─</span>
              <span className={identColor}>{promptSymbol} </span>
            </span>

            <div className="relative flex-1 min-w-[40px]">
              <span className="text-[#d4d8e0] whitespace-pre-wrap break-all">
                {renderInputSegmentsWithCursor()}
              </span>

              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onKeyUp={syncCursorFromInput}
                onClick={syncCursorFromInput}
                onSelect={syncCursorFromInput}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                autoFocus
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                aria-label="Kali Terminal command input"
                className="absolute inset-0 w-full h-full opacity-0 cursor-text"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
