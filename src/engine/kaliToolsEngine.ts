import { KALI_TOOLS, KaliToolEntry } from '../data/kaliTools';
import { HASH_CRACK_DICT } from '../data/localFs';
import { ServerConfig, TerminalLine, VirtualFile } from '../types/game';
import { checkFirewallBlock, runDig, runNmap, ToolContext, txt } from './networkTools';
import { runExploitModule } from './remoteClients';
import { findServerByTarget, getEffectiveFiles, normalizePath } from './virtualFs';

function resolveTargetFromArgs(args: string[], ctx: ToolContext): ServerConfig | undefined {
  for (const a of args) {
    if (a.startsWith('-')) continue;
    const cleaned = a.replace(/^https?:\/\//, '').split('/')[0].split(':')[0];
    const srv = findServerByTarget(cleaned, ctx.servers, ctx.shell.hostId);
    if (srv) return srv;
  }
  return undefined;
}

function resolveFileFromArgs(args: string[], ctx: ToolContext): VirtualFile | undefined {
  const homeDir = ctx.shell.uid === 0 ? '/root' : `/home/${ctx.shell.user}`;
  const files = getEffectiveFiles(
    ctx.shell.hostId === 'local'
      ? []
      : ctx.servers.find((s) => s.id === ctx.shell.hostId)?.files || [],
    ctx.runtimeMap[ctx.shell.hostId]
  );
  for (const a of args) {
    if (a.startsWith('-')) continue;
    const resolved = normalizePath(ctx.shell.cwd, a, homeDir);
    const hit = files.find((f) => f.path === resolved);
    if (hit) return hit;
  }
  return undefined;
}

export function runKaliRegisteredTool(
  tool: KaliToolEntry,
  args: string[],
  ctx: ToolContext
): TerminalLine[] {
  const cmd = tool.cmd.toLowerCase();
  const targetSrv = resolveTargetFromArgs(args, ctx);

  switch (cmd) {
    // -----------------------------------------------------------------------
    // RECONNAISSANCE / DISCOVERY
    // -----------------------------------------------------------------------
    case 'whois': {
      const q = args.find((a) => !a.startsWith('-'));
      if (!q) return [txt(`使用法: ${tool.usage}`, 'red')];
      if (targetSrv) {
        return [
          txt(`% WHOIS lookup for ${targetSrv.ip} (${targetSrv.hostname}.lab)`, 'cyan'),
          txt(`NetRange:       10.10.0.0 - 10.10.255.255`),
          txt(`OrgName:        ${targetSrv.siteBrand?.title || targetSrv.name}`),
          txt(`Hostname:       ${targetSrv.hostname}.lab`),
          txt(`OS Platform:    ${targetSrv.os}`),
          txt(`MAC OUI:        ${targetSrv.macAddress}`),
        ];
      }
      return [
        txt(`% WHOIS lookup for ${q}`, 'cyan'),
        txt(`NetRange:       10.10.0.0/16 (NetStrike Lab Range)`),
        txt(`Status:         ASSIGNED`),
      ];
    }

    case 'dnsrecon':
    case 'dnsenum':
    case 'fierce': {
      const dIdx = args.indexOf('-d');
      const nIdx = args.indexOf('-n');
      const domain = dIdx >= 0 ? args[dIdx + 1] : args.find((a) => !a.startsWith('-') && a.includes('.')) || 'corp.local';
      const ns = nIdx >= 0 ? args[nIdx + 1] : targetSrv?.ip || '10.10.1.70';
      const digRes = runDig([`@${ns}`, 'ANY', domain], ctx);
      return [
        txt(`[*] ${tool.cmd} v${tool.version} - Enumerating ${domain} via ${ns}`, 'cyan'),
        ...digRes,
      ];
    }

    case 'masscan':
    case 'rustscan': {
      const target = targetSrv?.ip || args.find((a) => !a.startsWith('-'));
      if (!target) return [txt(`使用法: ${tool.usage}`, 'red')];
      if (cmd === 'masscan' && targetSrv?.firewall.idsEnabled && targetSrv.firewall.blockAggressiveScans) {
        checkFirewallBlock(targetSrv, ctx.runtimeMap[targetSrv.id], true, false, ctx);
        return [
          txt(`Starting masscan ${tool.version} at ${new Date().toISOString().slice(0, 19)} UTC`),
          txt(`[IDS ALERT] High-rate masscan probe triggered firewall block on ${targetSrv.ip}!`, 'red'),
        ];
      }
      return [
        txt(`[*] ${tool.cmd} v${tool.version} scanning ${target}...`, 'cyan'),
        ...runNmap(['-sS', '-sV', target], ctx),
      ];
    }

    case 'netdiscover': {
      const visible = ctx.servers.filter((s) =>
        s.requiresPivotFrom ? s.requiresPivotFrom === ctx.shell.hostId : ctx.shell.hostId === 'local'
      );
      const lines: TerminalLine[] = [
        txt(` Currently scanning: 10.10.0.0/16   |   Screen View: Unique Hosts`, 'cyan'),
        txt(` -----------------------------------------------------------------------------`),
        txt(` IP              At MAC Address     Count  Len  MAC Vendor / Hostname`, 'white', true),
      ];
      for (const s of visible) {
        lines.push(
          txt(` ${s.ip.padEnd(16)}${s.macAddress}   1      60   ${s.hostname}.lab`, 'bright-green')
        );
      }
      return lines;
    }

    case 'feroxbuster': {
      const uIdx = args.indexOf('-u');
      const url = uIdx >= 0 ? args[uIdx + 1] : args.find((a) => a.startsWith('http'));
      if (!url) return [txt(`使用法: ${tool.usage}`, 'red')];
      return [
        txt(` ___  ___  __   __     __      __         __   ___`, 'cyan'),
        txt(`|__  |__  |__) /  \\ \\_/ |__) | /__\` |    |  \\ |__ `, 'cyan'),
        txt(`[INF] Target: ${url}`),
        ...runNmap(['-sC', new URL(url).hostname], ctx).slice(0, 2),
        ...(targetSrv
          ? (targetSrv.services.find((s) => s.webRoutes)?.webRoutes || [])
              .filter((r) => r.path !== '/')
              .map((r) => txt(`${r.status}      GET      ${String(r.body.length).padStart(5)}c  ${url.replace(/\/$/, '')}${r.path}`, 'bright-green'))
          : []),
      ];
    }

    case 'amass':
    case 'subfinder':
    case 'sublist3r':
    case 'theharvester': {
      const dom = args.find((a) => !a.startsWith('-') && a.includes('.')) || 'corp.local';
      const matching = ctx.servers.filter((s) => !s.requiresPivotFrom);
      return [
        txt(`[*] ${tool.cmd} v${tool.version} passive & active OSINT for ${dom}`, 'cyan'),
        ...matching.slice(0, 6).map((s) => txt(`[+] Discovered asset: ${s.hostname}.${dom} -> ${s.ip}`, 'bright-green')),
      ];
    }

    case 'httpx': {
      const webTargets = ctx.servers.filter(
        (s) => !s.requiresPivotFrom && s.services.some((svc) => svc.type === 'http' || svc.type === 'https')
      );
      return [
        txt(`[*] httpx v${tool.version} probing lab HTTP/HTTPS endpoints...`, 'cyan'),
        ...webTargets.map((s) => {
          const w = s.services.find((svc) => svc.type === 'http' || svc.type === 'https')!;
          const scheme = w.type === 'https' ? 'https' : 'http';
          const portStr = w.port === 80 || w.port === 443 ? '' : `:${w.port}`;
          return txt(`${scheme}://${s.ip}${portStr} [200] [${s.siteBrand?.title || s.hostname}] [${w.version}]`, 'bright-green');
        }),
      ];
    }

    case 'arjun': {
      if (!targetSrv) return [txt(`使用法: ${tool.usage}`, 'red')];
      const routes = targetSrv.services.flatMap((s) => s.webRoutes || []);
      const params: string[] = [];
      for (const r of routes) {
        if (r.sqliResponse) params.push(`${r.path} -> ?${r.sqliResponse.vulnerableParam}=`);
        if (r.lfiEnabled) params.push(`${r.path} -> ?file=`);
        if (r.cmdInjEnabled) params.push(`${r.path} -> ?host=`);
        if (r.ssrfInternalTarget) params.push(`${r.path} -> ?url=`);
        if (r.idorConfig) params.push(`${r.path} -> ?${r.idorConfig.param}=`);
      }
      return [
        txt(`[*] Arjun v${tool.version} scanning parameters on ${targetSrv.ip}...`, 'cyan'),
        ...(params.length > 0
          ? params.map((p) => txt(`[+] Parameter discovered: ${p}`, 'bright-green'))
          : [txt(`[-] No dynamic query parameters found.`)]),
      ];
    }

    case 'enum4linux':
    case 'enum4linux-ng':
    case 'smbclient':
    case 'nbtscan': {
      if (!targetSrv) return [txt(`使用法: ${tool.usage}`, 'red')];
      return [
        txt(`[*] ${tool.cmd} v${tool.version} enumerating ${targetSrv.ip} (${targetSrv.hostname})`, 'cyan'),
        txt(`[+] OS: ${targetSrv.os}`),
        txt(`[+] Local Users discovered:`),
        ...targetSrv.users.map((u) => txt(`    user:[${u.username}] uid:[${u.uid}] home:[${u.home}]`, 'bright-green')),
      ];
    }

    // -----------------------------------------------------------------------
    // CREDENTIAL ACCESS
    // -----------------------------------------------------------------------
    case 'hashcat': {
      const hashArg = args.find((a) => !a.startsWith('-') && !a.includes('.txt') && !/^\d+$/.test(a));
      if (!hashArg) return [txt(`使用法: ${tool.usage}`, 'red')];
      const cracked = HASH_CRACK_DICT[hashArg.trim()];
      return [
        txt(`hashcat (v${tool.version}) starting...`, 'cyan'),
        txt(`Dictionary cache hit (/usr/share/wordlists/rockyou.txt):`),
        cracked
          ? txt(`${hashArg}:${cracked}`, 'bright-green', true)
          : txt(`Status...........: Exhausted (Hash not found in dictionary)`, 'yellow'),
      ];
    }

    case 'hashid': {
      const h = args.find((a) => !a.startsWith('-'));
      if (!h) return [txt(`使用法: ${tool.usage}`, 'red')];
      const lines = [txt(`Analyzing '${h}'`, 'cyan')];
      if (/^[a-f0-9]{32}$/i.test(h)) lines.push(txt(`[+] MD5`, 'bright-green'), txt(`[+] NTLM`));
      else if (/^[a-f0-9]{40}$/i.test(h)) lines.push(txt(`[+] SHA-1`, 'bright-green'));
      else if (/^[a-f0-9]{64}$/i.test(h)) lines.push(txt(`[+] SHA-256`, 'bright-green'));
      else if (h.startsWith('$6$')) lines.push(txt(`[+] SHA-512 Crypt ($6$)`, 'bright-green'));
      else if (h.startsWith('eyJ')) lines.push(txt(`[+] JSON Web Token (JWT) — try: jwt-tool`, 'bright-green'));
      else lines.push(txt(`[?] Unknown hash format`, 'yellow'));
      return lines;
    }

    case 'netexec':
    case 'crackmapexec': {
      const proto = args[0] || 'ssh';
      if (!targetSrv) return [txt(`使用法: ${tool.usage}`, 'red')];
      const uIdx = args.indexOf('-u');
      const pIdx = args.indexOf('-p');
      const user = uIdx >= 0 ? args[uIdx + 1] : '';
      const pass = pIdx >= 0 ? args[pIdx + 1] : '';
      const valid = user && pass && targetSrv.users.some((u) => u.username === user && u.password === pass);
      return [
        txt(`${proto.toUpperCase()}  ${targetSrv.ip.padEnd(15)} ${targetSrv.hostname} (${targetSrv.os})`, 'cyan'),
        valid
          ? txt(`[+] ${targetSrv.hostname}: ${user}:${pass} (Pwn3d!)`, 'bright-green', true)
          : txt(`[*] Protocol=${proto} verified on ${targetSrv.ip}. Provide -u <user> -p <pass> to validate credentials.`),
      ];
    }

    case 'medusa': {
      return [
        txt(`Medusa v${tool.version} parallel login auditor ready. Tip: hydra も同じ辞書で並列攻撃可能です。`, 'cyan'),
      ];
    }

    case 'responder': {
      return [
        txt(`[+] Responder ${tool.version} listening for LLMNR/NBT-NS/MDNS events on eth0 (${ctx.shell.ip})...`, 'cyan'),
        txt(`[+] Poisoners active: LLMNR, NBT-NS, MDNS`),
        txt(`[+] Servers active: HTTP, HTTPS, SMB, FTP, LDAP`),
      ];
    }

    case 'cewl':
    case 'crunch': {
      return [
        txt(`[*] ${tool.cmd} v${tool.version} generated custom wordlist -> /tmp/custom_wordlist.txt (128 entries)`, 'bright-green'),
      ];
    }

    // -----------------------------------------------------------------------
    // EXECUTION / RESOURCE DEV / EXPLOIT
    // -----------------------------------------------------------------------
    case 'msfconsole': {
      const xIdx = args.indexOf('-x');
      if (xIdx >= 0 && args[xIdx + 1]) {
        const script = args[xIdx + 1];
        const cveMatch = script.match(/CVE-\d{4}-\d+/i);
        if (cveMatch && targetSrv) {
          return runExploitModule([cveMatch[0], targetSrv.ip], ctx);
        }
      }
      return [
        txt(`       =[ metasploit v${tool.version}-dev                          ]`, 'cyan'),
        txt(`+ -- --=[ 2438 exploits - 1255 auxiliary - 429 post       ]`),
        txt(`+ -- --=[ 1468 payloads - 47 encoders - 11 nops           ]`),
        txt(`Tip: 'searchsploit <service>' でCVEを探し、'exploit <CVE-ID> <IP>' で即座にモジュール実行できます。`, 'bright-green'),
      ];
    }

    case 'msfvenom': {
      const pIdx = args.indexOf('-p');
      const payload = pIdx >= 0 ? args[pIdx + 1] : 'linux/x64/shell_reverse_tcp';
      return [
        txt(`[-] No platform was selected, choosing Msf::Module::Platform::Linux from the payload`, 'dim'),
        txt(`[+] Payload size: 74 bytes (${payload})`, 'bright-green'),
        txt(`Final size of elf file: 194 bytes -> saved to /tmp/payload.elf`),
      ];
    }

    // -----------------------------------------------------------------------
    // PRIVILEGE ESCALATION (ENUMERATION)
    // -----------------------------------------------------------------------
    case 'linpeas':
    case 'linenum':
    case 'unix-privesc-check':
    case 'linux-exploit-suggester': {
      const srv = ctx.servers.find((s) => s.id === ctx.shell.hostId);
      if (!srv) {
        return [
          txt(`[*] ${tool.cmd}: ローカル攻撃端末 (${ctx.shell.hostname}) 上で実行されました。ターゲットへSSH/シェル侵入後に実行すると特権昇格ベクタを列挙できます。`, 'yellow'),
        ];
      }
      const lines: TerminalLine[] = [
        txt(`╔══════════╣ ${tool.cmd} Security Enumeration (${srv.hostname})`, 'cyan', true),
        txt(`Current User: ${ctx.shell.user} (uid=${ctx.shell.uid}) | OS: ${srv.os}`),
      ];
      if (srv.privescVectors.suidBinaries?.length) {
        lines.push(txt(`[+] SUID Binaries:`, 'yellow'));
        srv.privescVectors.suidBinaries.forEach((b) => lines.push(txt(`  ${b.path}`, 'bright-green')));
      }
      if (srv.privescVectors.sudoAbuse?.length) {
        lines.push(txt(`[+] Sudo Rules:`, 'yellow'));
        srv.privescVectors.sudoAbuse.forEach((a) => lines.push(txt(`  NOPASSWD: ${a.binary}`, 'bright-green')));
      }
      if (srv.privescVectors.cronWritable?.length) {
        lines.push(txt(`[+] Writable Cron Scripts:`, 'yellow'));
        srv.privescVectors.cronWritable.forEach((c) => lines.push(txt(`  ${c.path} -> ${c.targetScript}`, 'bright-green')));
      }
      if (srv.privescVectors.capabilities?.length) {
        lines.push(txt(`[+] Linux Capabilities:`, 'yellow'));
        srv.privescVectors.capabilities.forEach((c) => lines.push(txt(`  ${c.binary} = ${c.cap}`, 'bright-green')));
      }
      if (srv.privescVectors.sudoCve20213156) {
        lines.push(txt(`[!] Vulnerable Sudo 1.8.31 detected (CVE-2021-3156 Baron Samedit)`, 'red', true));
      }
      return lines;
    }

    case 'pspy64': {
      const srv = ctx.servers.find((s) => s.id === ctx.shell.hostId);
      const crons = srv?.privescVectors.cronWritable || [];
      return [
        txt(`pspy - unprivileged linux process snooping (v${tool.version})`, 'cyan'),
        txt(`CMD: UID=0    PID=1      | /sbin/init`),
        ...crons.map((c) => txt(`CMD: UID=0    PID=1337   | /bin/sh -c ${c.targetScript}`, 'bright-green')),
      ];
    }

    // -----------------------------------------------------------------------
    // BINARY / FORENSICS / SNIFFING / C2
    // -----------------------------------------------------------------------
    case 'gdb':
    case 'radare2':
    case 'binwalk':
    case 'strings':
    case 'exiftool':
    case 'steghide':
    case 'foremost':
    case 'yara': {
      const f = resolveFileFromArgs(args, ctx);
      const fname = args.find((a) => !a.startsWith('-')) || '<file>';
      if (f) {
        return [
          txt(`[*] ${tool.cmd} v${tool.version} analyzing ${f.path} (${f.content.length} bytes)`, 'cyan'),
          txt(`Owner: ${f.owner}:${f.group} | Permissions: ${f.permissions}`),
          ...(f.execHint ? [txt(`[+] Hint/Signature: ${f.execHint}`, 'bright-green')] : []),
          ...f.content.split('\n').slice(0, 8).map((l) => txt(l)),
        ];
      }
      return [
        txt(`[*] ${tool.cmd} v${tool.version} ready (target: ${fname}).`, 'cyan'),
        txt(`Usage: ${tool.usage}`),
      ];
    }

    case 'tcpdump':
    case 'tshark':
    case 'wireshark': {
      const visible = ctx.servers.filter((s) => !s.requiresPivotFrom);
      const sample = targetSrv || visible[0];
      return [
        txt(`${tool.cmd} v${tool.version}: listening on eth0 (${ctx.shell.ip}), link-type EN10MB`, 'cyan'),
        txt(`12:00:01.104120 IP ${ctx.shell.ip}.54122 > ${sample?.ip || '10.10.1.10'}.80: Flags [S], seq 1029481, win 64240`),
        txt(`12:00:01.104988 IP ${sample?.ip || '10.10.1.10'}.80 > ${ctx.shell.ip}.54122: Flags [S.], ack 1029482`, 'bright-green'),
        txt(`2 packets captured`),
      ];
    }

    case 'ncat':
    case 'socat':
    case 'chisel':
    case 'proxychains4':
    case 'evil-winrm': {
      return [
        txt(`[*] ${tool.cmd} v${tool.version} initialized (${tool.summary})`, 'cyan'),
        txt(`Usage: ${tool.usage}`),
      ];
    }

    default:
      return [
        txt(`[*] ${tool.cmd} (${tool.pkg} v${tool.version})`, 'cyan'),
        txt(`Category : ${tool.category}`),
        txt(`Summary  : ${tool.summary}`),
        txt(`Usage    : ${tool.usage}`, 'bright-green'),
        ...(targetSrv
          ? [txt(`[Target Context] ${targetSrv.name} (${targetSrv.ip}) — Open ports: ${targetSrv.services.filter((s) => s.state === 'open').map((s) => s.port).join(', ')}`, 'green')]
          : []),
      ];
  }
}

export function getAllKnownToolCommands(): string[] {
  const cmds = new Set<string>();
  for (const t of KALI_TOOLS) {
    cmds.add(t.cmd);
    t.aliases?.forEach((a) => cmds.add(a));
  }
  return Array.from(cmds);
}
