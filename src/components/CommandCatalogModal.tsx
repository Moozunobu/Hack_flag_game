import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { KALI_CATEGORIES, KALI_TOOLS } from '../data/kaliTools';

interface CommandCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  installedPackages: string[];
  onInsertCommand: (cmd: string) => void;
  onInstallPackage: (pkg: string) => void;
}

export const CommandCatalogModal: React.FC<CommandCatalogModalProps> = ({
  isOpen,
  onClose,
  installedPackages,
  onInsertCommand,
  onInstallPackage,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KALI_TOOLS.filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (!q) return true;
      return (
        t.cmd.toLowerCase().includes(q) ||
        t.pkg.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[80vh] bg-[#0e1218] border border-[#2a3242] rounded-xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[#232936] bg-[#141923] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <BookOpen className="w-4 h-4 text-sky-400" />
            <span>Kali Linux コマンド一覧 ({KALI_TOOLS.length})</span>
            <span className="text-xs font-normal text-slate-400">
              · {installedPackages.length} パッケージ導入済
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#232936] transition-colors"
            aria-label="閉じる"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 border-b border-[#232936] flex flex-wrap items-center gap-2 bg-[#111620]">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ツール名・パッケージ・用途を検索 (例: sqlmap, masscan, ghidra, wifi)..."
              autoFocus
              className="w-full bg-[#0b0e14] border border-[#2c3342] rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-[#2f7cf6]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-[#0b0e14] border border-[#2c3342] rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#2f7cf6]"
          >
            <option value="all">全14カテゴリ ({KALI_TOOLS.length})</option>
            {KALI_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.jpName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-3 grid grid-cols-1 md:grid-cols-2 gap-2.5 panel-scroll">
          {filteredTools.map((tool) => {
            const isInstalled = installedPackages.includes(tool.pkg);
            return (
              <div
                key={`${tool.category}-${tool.cmd}`}
                className="bg-[#141923] border border-[#232a38] rounded-md p-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#5c94ff]">{tool.cmd}</span>
                    <span className="font-mono text-[11px] text-slate-500">{tool.pkg}</span>
                    <span
                      className={`text-[11px] font-medium ${
                        isInstalled ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {isInstalled ? '導入済' : 'apt install必要'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 leading-snug">{tool.summary}</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate">{tool.usage}</div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (isInstalled) {
                      onInsertCommand(`${tool.cmd} `);
                    } else {
                      onInstallPackage(tool.pkg);
                    }
                    onClose();
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isInstalled
                      ? 'bg-[#212836] hover:bg-[#2c3547] text-slate-100'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {isInstalled ? '入力' : '導入'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
