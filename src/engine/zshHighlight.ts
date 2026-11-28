import { findKaliTool } from '../data/kaliTools';
import { ShellContext, TerminalSegment, VirtualFile } from '../types/game';
import { getAllKnownToolCommands } from './kaliToolsEngine';
import { normalizePath } from './virtualFs';

const PRECOMMANDS = new Set([
  'sudo',
  'exec',
  'command',
  'builtin',
  'nocorrect',
  'noglob',
  'time',
  'env',
]);

const RESERVED_WORDS = new Set([
  'if',
  'then',
  'elif',
  'else',
  'fi',
  'for',
  'in',
  'do',
  'done',
  'while',
  'until',
  'case',
  'esac',
  'select',
  'function',
]);

const BUILTIN_AND_SYSTEM_COMMANDS = new Set([
  'apt',
  'apt-get',
  'apt-cache',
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
  'ifconfig',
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
  'do-release-upgrade',
  'ubuntu-drivers',
  'pro',
  'snap',
  'uname',
  'whoami',
  'id',
  'ps',
  'env',
  'echo',
  'base64',
  'python3',
  'python3.11',
  'stty',
  'man',
  'help',
  'clear',
  'exit',
  'logout',
  'traceroute',
]);

const ALL_KALI_TOOL_CMDS = new Set(getAllKnownToolCommands().map((c) => c.toLowerCase()));

export interface HighlightContext {
  shell: ShellContext;
  installedPackages: string[];
  files: VirtualFile[];
}

function isCommandValid(word: string, ctx: HighlightContext): boolean {
  let clean = word;
  if (clean.startsWith('./')) {
    clean = clean.slice(2);
  }
  const lower = clean.toLowerCase();

  if (BUILTIN_AND_SYSTEM_COMMANDS.has(lower)) return true;

  const kaliTool = findKaliTool(lower);
  if (kaliTool) {
    if (ctx.shell.hostId === 'local') {
      return ctx.installedPackages.includes(kaliTool.pkg);
    }
    return true;
  }

  if (ALL_KALI_TOOL_CMDS.has(lower)) return true;

  // Check executable file in current directory
  if (word.startsWith('./') || word.startsWith('/')) {
    const home = ctx.shell.uid === 0 ? '/root' : `/home/${ctx.shell.user}`;
    const resolved = normalizePath(ctx.shell.cwd, word, home);
    const f = ctx.files.find((x) => x.path === resolved);
    if (f && !f.isDirectory && f.permissions.includes('x')) return true;
  }

  return false;
}

function doesPathExist(token: string, ctx: HighlightContext): boolean {
  if (!token || token.startsWith('-')) return false;
  if (token === '~' || token === '.' || token === '..') return true;
  if (!token.includes('/') && !token.startsWith('~')) {
    // Also check relative file/dir name in cwd
    const home = ctx.shell.uid === 0 ? '/root' : `/home/${ctx.shell.user}`;
    const resolved = normalizePath(ctx.shell.cwd, token, home);
    return ctx.files.some((f) => f.path === resolved);
  }
  const home = ctx.shell.uid === 0 ? '/root' : `/home/${ctx.shell.user}`;
  const resolved = normalizePath(ctx.shell.cwd, token, home);
  return ctx.files.some((f) => f.path === resolved);
}

/**
 * Kali Linux default zsh-syntax-highlighting implementation:
 * - precommand (sudo, env, etc.) -> green + underline
 * - command / builtin / alias     -> blue
 * - unknown-token                 -> red + bold
 * - commandseparator (&&, ||, |)  -> blue + bold
 * - single/double-quoted-argument -> yellow
 * - existing path                 -> default + underline
 * - reserved-word                 -> cyan + bold
 */
export function highlightZshCommand(input: string, ctx: HighlightContext): TerminalSegment[] {
  if (!input) return [];

  const segments: TerminalSegment[] = [];
  let i = 0;
  let expectingCommand = true;
  let lastWasPrecommand = false;

  const pushSeg = (
    text: string,
    color: TerminalSegment['color'] = 'default',
    bold = false,
    underline = false
  ) => {
    if (!text) return;
    const prev = segments[segments.length - 1];
    if (
      prev &&
      (prev.color || 'default') === color &&
      Boolean(prev.bold) === bold &&
      Boolean(prev.underline) === underline
    ) {
      prev.text += text;
    } else {
      segments.push({ text, color, bold: bold || undefined, underline: underline || undefined });
    }
  };

  while (i < input.length) {
    const ch = input[i];

    // Whitespace
    if (/\s/.test(ch)) {
      let end = i + 1;
      while (end < input.length && /\s/.test(input[end])) end++;
      pushSeg(input.slice(i, end), 'default');
      i = end;
      continue;
    }

    // Comment
    if (ch === '#') {
      pushSeg(input.slice(i), 'dim');
      break;
    }

    // Multi-char command separators & redirections
    if (input.startsWith('&&', i) || input.startsWith('||', i) || input.startsWith('>>', i) || input.startsWith('<<', i)) {
      const op = input.slice(i, i + 2);
      pushSeg(op, 'blue', true);
      if (op === '&&' || op === '||') {
        expectingCommand = true;
        lastWasPrecommand = false;
      }
      i += 2;
      continue;
    }

    if (ch === '|' || ch === ';' || ch === '&') {
      pushSeg(ch, 'blue', true);
      expectingCommand = true;
      lastWasPrecommand = false;
      i += 1;
      continue;
    }

    if (ch === '>' || ch === '<' || (input.startsWith('2>', i))) {
      const len = input.startsWith('2>', i) ? 2 : 1;
      pushSeg(input.slice(i, i + len), 'blue', true);
      i += len;
      continue;
    }

    // Quoted strings (single or double quotes)
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let end = i + 1;
      while (end < input.length) {
        if (input[end] === '\\' && quote === '"' && end + 1 < input.length) {
          end += 2;
          continue;
        }
        if (input[end] === quote) {
          end++;
          break;
        }
        end++;
      }
      pushSeg(input.slice(i, end), 'yellow');
      expectingCommand = false;
      lastWasPrecommand = false;
      i = end;
      continue;
    }

    // Normal unquoted word token
    let end = i;
    while (
      end < input.length &&
      !/\s/.test(input[end]) &&
      !['|', ';', '&', '>', '<', '"', "'"].includes(input[end])
    ) {
      end++;
    }
    const word = input.slice(i, end);

    if (expectingCommand) {
      const lower = word.toLowerCase();
      if (RESERVED_WORDS.has(lower)) {
        pushSeg(word, 'cyan', true);
        expectingCommand = true;
        lastWasPrecommand = false;
      } else if (PRECOMMANDS.has(lower)) {
        pushSeg(word, 'green', false, true);
        expectingCommand = true;
        lastWasPrecommand = true;
      } else if (lastWasPrecommand && word.startsWith('-')) {
        // Precommand option e.g. `sudo -u`
        pushSeg(word, 'default');
        expectingCommand = true;
      } else if (word.includes('=') && /^[A-Za-z_][A-Za-z0-9_]*=/.test(word)) {
        // Inline env assignment e.g. FOO=bar cmd
        pushSeg(word, 'default');
        expectingCommand = true;
      } else {
        // Handle multi-word "Burp Suite" / "OWASP ZAP" nicely
        const nextRest = input.slice(end).trimStart().toLowerCase();
        const isMultiWordTool =
          (lower === 'burp' && nextRest.startsWith('suite')) ||
          (lower === 'owasp' && nextRest.startsWith('zap'));

        if (isMultiWordTool || isCommandValid(word, ctx)) {
          pushSeg(word, 'blue');
        } else {
          pushSeg(word, 'red', true);
        }
        expectingCommand = false;
        lastWasPrecommand = false;
      }
    } else if (word.startsWith('$')) {
      pushSeg(word, 'cyan');
    } else if (doesPathExist(word, ctx)) {
      pushSeg(word, 'default', false, true);
    } else {
      pushSeg(word, 'default');
    }

    i = end;
  }

  return segments;
}

/**
 * zsh-autosuggestions compatible ghost suggestion:
 * 1. Matches the most recent full command in history starting with `input`.
 * 2. Otherwise matches the most recent previously entered path/argument token matching the current word prefix.
 */
export function computeZshAutosuggestion(
  input: string,
  commandHistory: string[]
): string {
  if (!input) return '';

  // 1. Full command line match (newest -> oldest)
  for (let i = commandHistory.length - 1; i >= 0; i--) {
    const hist = commandHistory[i];
    if (hist.startsWith(input) && hist.length > input.length) {
      return hist.slice(input.length);
    }
  }

  // 2. Previously entered path or argument token match (when not trailing space)
  if (/\s$/.test(input)) return '';
  const match = input.match(/(?:^|\s)([^\s]+)$/);
  const currentToken = match?.[1] || '';
  if (!currentToken) return '';

  for (let i = commandHistory.length - 1; i >= 0; i--) {
    const tokens = commandHistory[i].trim().split(/\s+/);
    for (let j = tokens.length - 1; j >= 0; j--) {
      const tok = tokens[j];
      if (tok.startsWith(currentToken) && tok.length > currentToken.length) {
        return tok.slice(currentToken.length);
      }
    }
  }

  return '';
}
