import {
  KALI_CATEGORIES,
  KALI_METAPACKAGES,
  KALI_TOOLS,
  resolveMetapackageTools,
} from '../data/kaliTools';
import { ServerConfig, ShellContext, TerminalLine } from '../types/game';
import { txt } from './networkTools';

export interface AptContext {
  installedPackages: string[];
  onInstallPackages: (pkgs: string[]) => void;
  onRemovePackages: (pkgs: string[]) => void;
}

export function runAptCommand(
  cmd: string,
  args: string[],
  aptCtx: AptContext
): TerminalLine[] {
  const cleanArgs = args.filter((a) => a !== '-y' && a !== '--yes' && a !== '-qq');
  const sub = (cleanArgs[0] || 'help').toLowerCase();

  if (cmd === 'apt-cache') {
    if (sub === 'search') {
      return runAptCommand('apt', ['search', ...cleanArgs.slice(1)], aptCtx);
    }
    if (sub === 'depends') {
      const target = cleanArgs[1];
      if (!target) return [txt('使用法: apt-cache depends <metapackage>', 'red')];
      const metaTools = resolveMetapackageTools(target);
      if (!metaTools) return [txt(`E: No packages found matching ${target}`, 'red')];
      return [
        txt(target, 'cyan', true),
        ...metaTools.map((t) =>
          txt(
            `  Depends: ${t.pkg} (${aptCtx.installedPackages.includes(t.pkg) ? 'installed' : 'available'})`,
            aptCtx.installedPackages.includes(t.pkg) ? 'bright-green' : 'default'
          )
        ),
      ];
    }
    return [txt('使用法: apt-cache [search <keyword> | depends <metapackage>]')];
  }

  switch (sub) {
    case 'update':
      return [
        txt('Hit:1 http://kali.download/kali kali-rolling InRelease'),
        txt('Get:2 http://kali.download/kali kali-rolling/main amd64 Packages [20.4 MB]'),
        txt('Get:3 http://kali.download/kali kali-rolling/contrib amd64 Packages [118 kB]'),
        txt('Get:4 http://kali.download/kali kali-rolling/non-free amd64 Packages [214 kB]'),
        txt('Fetched 20.7 MB in 2s (10.3 MB/s)'),
        txt('Reading package lists... Done'),
        txt('Building dependency tree... Done'),
        txt('All packages are up to date (Kali Rolling Repository synced).', 'bright-green'),
      ];

    case 'upgrade':
    case 'full-upgrade':
      return [
        txt('Reading package lists... Done'),
        txt('Building dependency tree... Done'),
        txt('0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.', 'bright-green'),
      ];

    case 'install': {
      const requested = cleanArgs.slice(1);
      if (requested.length === 0) {
        return [txt('使用法: sudo apt install <package_or_metapackage>', 'red')];
      }

      const toInstall = new Set<string>();
      const unknown: string[] = [];

      for (const req of requested) {
        const lower = req.toLowerCase();
        const metaTools = resolveMetapackageTools(lower);
        if (metaTools) {
          metaTools.forEach((t) => toInstall.add(t.pkg));
          continue;
        }
        const matchedTools = KALI_TOOLS.filter(
          (t) =>
            t.pkg.toLowerCase() === lower ||
            t.cmd.toLowerCase() === lower ||
            t.aliases?.some((a) => a.toLowerCase() === lower)
        );
        if (matchedTools.length > 0) {
          matchedTools.forEach((t) => toInstall.add(t.pkg));
        } else {
          unknown.push(req);
        }
      }

      if (unknown.length > 0 && toInstall.size === 0) {
        return [
          txt('Reading package lists... Done'),
          txt(`E: Unable to locate package ${unknown.join(', ')}`, 'red'),
          txt(`ヒント: 'apt search <keyword>' でパッケージ名を検索できます。`, 'yellow'),
        ];
      }

      const alreadySet = new Set(aptCtx.installedPackages);
      const newlyAdded = Array.from(toInstall).filter((p) => !alreadySet.has(p));

      if (newlyAdded.length === 0) {
        return [
          txt('Reading package lists... Done'),
          txt('Building dependency tree... Done'),
          txt(`${requested.join(', ')} is already the newest version.`, 'bright-green'),
        ];
      }

      aptCtx.onInstallPackages(newlyAdded);

      const lines: TerminalLine[] = [
        txt('Reading package lists... Done'),
        txt('Building dependency tree... Done'),
        txt('The following NEW packages will be installed:', 'cyan'),
        txt(`  ${newlyAdded.join(' ')}`, 'bright-green'),
        txt(`${newlyAdded.length} upgraded, ${newlyAdded.length} newly installed, 0 to remove.`),
      ];
      for (const pkg of newlyAdded.slice(0, 12)) {
        const tool = KALI_TOOLS.find((t) => t.pkg === pkg);
        lines.push(txt(`Unpacking ${pkg} (${tool?.version || '1.0'}) ...`));
        lines.push(txt(`Setting up ${pkg} (${tool?.version || '1.0'}) ...`, 'green'));
      }
      if (newlyAdded.length > 12) {
        lines.push(txt(`... and ${newlyAdded.length - 12} additional packages configured.`, 'green'));
      }
      lines.push(txt(`[+] ${newlyAdded.length} 個のパッケージをインストールしました。すぐにコマンドを実行できます。`, 'bright-green', true));
      return lines;
    }

    case 'remove':
    case 'purge': {
      const requested = cleanArgs.slice(1);
      if (requested.length === 0) return [txt('使用法: sudo apt remove <package>', 'red')];
      aptCtx.onRemovePackages(requested);
      return [
        txt('Reading package lists... Done'),
        txt(`Removing ${requested.join(', ')} ...`, 'yellow'),
        txt('Done.'),
      ];
    }

    case 'search': {
      const kw = cleanArgs.slice(1).join(' ').toLowerCase();
      if (!kw) return [txt('使用法: apt search <keyword>', 'red')];
      const installedSet = new Set(aptCtx.installedPackages);

      const matchedMeta = Object.entries(KALI_METAPACKAGES).filter(
        ([name, info]) => name.includes(kw) || info.description.toLowerCase().includes(kw)
      );
      const matchedTools = KALI_TOOLS.filter((t) => {
        const cat = KALI_CATEGORIES.find((c) => c.id === t.category);
        return (
          t.cmd.toLowerCase().includes(kw) ||
          t.pkg.toLowerCase().includes(kw) ||
          t.summary.toLowerCase().includes(kw) ||
          Boolean(cat && (cat.name.toLowerCase().includes(kw) || cat.jpName.includes(kw)))
        );
      });

      if (matchedMeta.length === 0 && matchedTools.length === 0) {
        return [txt(`Sorting... Done\nFull Text Search... Done\n(一致するパッケージは見つかりませんでした: '${kw}')`, 'yellow')];
      }

      const lines: TerminalLine[] = [
        txt('Sorting... Done'),
        txt('Full Text Search... Done'),
      ];
      for (const [mName, mInfo] of matchedMeta) {
        lines.push(txt(`${mName}/kali-rolling all [metapackage]`, 'cyan', true));
        lines.push(txt(`  ${mInfo.description}`));
      }
      for (const t of matchedTools.slice(0, 30)) {
        const isInst = installedSet.has(t.pkg);
        lines.push(
          txt(
            `${t.pkg}/kali-rolling ${t.version} amd64 ${isInst ? '[installed]' : ''}`,
            isInst ? 'bright-green' : 'cyan'
          )
        );
        lines.push(txt(`  ${t.cmd} — ${t.summary}`));
      }
      if (matchedTools.length > 30) {
        lines.push(txt(`... 他 ${matchedTools.length - 30} 件。キーワードを絞ってください。`, 'dim'));
      }
      return lines;
    }

    case 'show': {
      const pkg = cleanArgs[1]?.toLowerCase();
      const t = KALI_TOOLS.find((x) => x.pkg.toLowerCase() === pkg || x.cmd.toLowerCase() === pkg);
      if (!t) return [txt(`N: Unable to locate package ${pkg || ''}`, 'red')];
      const cat = KALI_CATEGORIES.find((c) => c.id === t.category);
      const isInst = aptCtx.installedPackages.includes(t.pkg);
      return [
        txt(`Package: ${t.pkg}`, 'cyan', true),
        txt(`Version: ${t.version}`),
        txt(`Command: ${t.cmd}`),
        txt(`Section: ${cat?.name || t.category}`),
        txt(`Status: ${isInst ? 'install ok installed' : 'not-installed'}`, isInst ? 'bright-green' : 'yellow'),
        txt(`Description: ${t.summary}`),
        txt(`Usage: ${t.usage}`),
      ];
    }

    case 'list': {
      const onlyInstalled = cleanArgs.includes('--installed');
      const items = onlyInstalled
        ? KALI_TOOLS.filter((t) => aptCtx.installedPackages.includes(t.pkg))
        : KALI_TOOLS;
      return [
        txt('Listing... Done'),
        ...items.slice(0, 40).map((t) => {
          const isInst = aptCtx.installedPackages.includes(t.pkg);
          return txt(
            `${t.pkg}/kali-rolling ${t.version} amd64 ${isInst ? '[installed]' : ''}`,
            isInst ? 'bright-green' : 'default'
          );
        }),
        txt(`Total: ${items.length} packages (${aptCtx.installedPackages.length} installed). 'apt search <kw>' で検索可能。`, 'dim'),
      ];
    }

    default:
      return [
        txt('apt 2.9.8 (amd64) - Kali Linux Package Manager'),
        txt('使用法:'),
        txt('  sudo apt update             リポジトリ情報更新'),
        txt('  sudo apt install <pkg>      ツールまたはメタパッケージ(kali-linux-large等)をインストール'),
        txt('  apt search <keyword>        全Kaliツールから部分一致検索'),
        txt('  apt list --installed        インストール済みパッケージ一覧'),
        txt('  apt show <pkg>              パッケージ詳細表示'),
      ];
  }
}

export function runSystemCommand(
  cmd: string,
  args: string[],
  shell: ShellContext,
  servers: ServerConfig[],
  aptCtx?: AptContext
): TerminalLine[] | null {
  const srv = servers.find((s) => s.id === shell.hostId);
  const osName = srv ? srv.os : 'Kali GNU/Linux Rolling';
  const kernel = srv ? srv.kernel : 'Linux 6.8.11-amd64 x86_64';

  switch (cmd.toLowerCase()) {
    case 'ss': {
      const lines = [txt('Netid  State   Recv-Q  Send-Q  Local Address:Port   Peer Address:Port  Process')];
      if (!srv) {
        lines.push(txt('tcp    LISTEN  0       128     127.0.0.53%lo:53     0.0.0.0:*          users:(("systemd-resolve",pid=412,fd=14))'));
        lines.push(txt('tcp    LISTEN  0       128     0.0.0.0:22           0.0.0.0:*          users:(("sshd",pid=510,fd=3))'));
      } else {
        for (const svc of srv.services) {
          lines.push(
            txt(
              `${svc.protocol.padEnd(7)}LISTEN  0       128     0.0.0.0:${String(svc.port).padEnd(13)}0.0.0.0:*          users:(("${svc.name}",pid=${400 + svc.port},fd=5))`,
              'bright-green'
            )
          );
        }
      }
      return lines;
    }

    case 'resolvectl':
      return [
        txt('Global'),
        txt('         Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported'),
        txt('  resolv.conf mode: stub'),
        txt('Link 2 (eth0)'),
        txt('    Current Scopes: DNS'),
        txt('         Protocols: +DefaultRoute -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported'),
        txt('       DNS Servers: 10.10.0.1 127.0.0.53'),
        txt('        DNS Domain: lab'),
      ];

    case 'resolvconf':
      return [
        txt('# Dynamic resolv.conf(5) file for glibc resolver(3) generated by resolvconf(8)'),
        txt('nameserver 127.0.0.53'),
        txt('nameserver 10.10.0.1'),
        txt('search lab'),
      ];

    case 'systemctl': {
      const sub = args[0] || 'list-units';
      if (sub === 'status') {
        const unit = args[1] || 'system';
        return [
          txt(`● ${unit}`, 'bright-green'),
          txt(`     Loaded: loaded (/lib/systemd/system/${unit}.service; enabled; preset: enabled)`),
          txt(`     Active: active (running) since ${new Date().toUTCString()}`),
        ];
      }
      const lines = [
        txt('  UNIT                        LOAD   ACTIVE SUB     DESCRIPTION'),
        txt('  systemd-journald.service    loaded active running Journal Service'),
        txt('  systemd-networkd.service    loaded active running Network Configuration'),
        txt('  systemd-resolved.service    loaded active running Network Name Resolution'),
      ];
      if (srv) {
        for (const svc of srv.services) {
          lines.push(
            txt(`  ${(svc.name + '.service').padEnd(28)}loaded active running ${svc.version}`, 'green')
          );
        }
      }
      return lines;
    }

    case 'journalctl': {
      const lines = [
        txt(`-- Journal begins at ${new Date(Date.now() - 3600000).toISOString().slice(0, 19)} UTC --`),
        txt(`${shell.hostname} systemd[1]: Started System Logging Service.`),
        txt(`${shell.hostname} systemd[1]: Reached target Network is Online.`),
      ];
      if (srv) {
        for (const svc of srv.services) {
          lines.push(txt(`${shell.hostname} ${svc.name}[${400 + svc.port}]: Listening on port ${svc.port}/${svc.protocol}`));
        }
      }
      return lines;
    }

    case 'apt':
    case 'apt-get':
    case 'apt-cache': {
      if (aptCtx) {
        return runAptCommand(cmd.toLowerCase(), args, aptCtx);
      }
      return [txt('apt: package manager context unavailable.', 'yellow')];
    }

    case 'timedatectl': {
      const now = new Date();
      return [
        txt(`               Local time: ${now.toLocaleString()}`),
        txt(`           Universal time: ${now.toUTCString()}`),
        txt(`                 RTC time: ${now.toISOString().slice(0, 19)}`),
        txt(`                Time zone: Asia/Tokyo (JST, +0900)`),
        txt(`System clock synchronized: yes`),
        txt(`              NTP service: active`),
        txt(`          RTC in local TZ: no`),
      ];
    }

    case 'chronyc':
      return [
        txt('Reference ID    : A9FEA97B (ntp.lab.internal)'),
        txt('Stratum         : 3'),
        txt(`Ref time (UTC)  : ${new Date().toUTCString()}`),
        txt('System time     : 0.000142318 seconds fast of NTP time'),
        txt('Last offset     : +0.000018412 seconds'),
        txt('RMS offset      : 0.000120411 seconds'),
        txt('Leap status     : Normal'),
      ];

    case 'snap':
      return [
        txt('Name     Version    Rev    Tracking       Publisher   Notes'),
        txt('bare     1.0        5      latest/stable  canonical✓  base'),
        txt('core22   20240111   1122   latest/stable  canonical✓  base'),
        txt('firefox  124.0.2    4033   latest/stable  mozilla✓    -'),
      ];

    case 'netplan':
      return [
        txt('network:'),
        txt('  version: 2'),
        txt('  renderer: networkd'),
        txt('  ethernets:'),
        txt('    eth0:'),
        txt(`      addresses: [${shell.ip}/24]`),
        txt('      nameservers:'),
        txt('        addresses: [10.10.0.1, 127.0.0.53]'),
      ];

    case 'ufw': {
      if (!srv) {
        return [txt('Status: inactive')];
      }
      const lines = [txt(`Status: ${srv.firewall.idsEnabled ? 'active' : 'inactive'}`, srv.firewall.idsEnabled ? 'bright-green' : 'yellow')];
      if (srv.firewall.idsEnabled) {
        lines.push(txt('To                         Action      From'));
        lines.push(txt('--                         ------      ----'));
        for (const svc of srv.services) {
          lines.push(txt(`${String(svc.port + '/' + svc.protocol).padEnd(27)}${svc.state === 'open' ? 'ALLOW IN' : 'LIMIT IN'}    Anywhere`));
        }
      }
      return lines;
    }

    case 'do-release-upgrade':
      return [
        txt('Checking for a new Ubuntu release'),
        txt('No new release found.'),
      ];

    case 'ubuntu-drivers':
      return [
        txt('udevadm hwdb is deprecated. Use systemd-hwdb instead.'),
        txt('virtual-guest-utils - (virtualized environment)'),
      ];

    case 'pro':
      return [
        txt('SERVICE          ENTITLED  STATUS    DESCRIPTION'),
        txt('esm-apps         yes       disabled  Expanded Security Maintenance for Applications'),
        txt('esm-infra        yes       disabled  Expanded Security Maintenance for Infrastructure'),
        txt('livepatch        yes       disabled  Canonical Livepatch service'),
      ];

    case 'hostnamectl':
      return [
        txt(` Static hostname: ${shell.hostname}`),
        txt(`       Icon name: computer-vm`),
        txt(`         Chassis: vm`),
        txt(`      Machine ID: 7a9f2d8c4e1b44f1a09c8d21e3345001`),
        txt(`Operating System: ${osName}`),
        txt(`          Kernel: ${kernel}`),
        txt(`    Architecture: x86-64`),
      ];

    case 'localectl':
      return [
        txt('System Locale: LANG=ja_JP.UTF-8'),
        txt('    VC Keymap: jp106'),
        txt('   X11 Layout: jp'),
      ];

    case 'loginctl':
      return [
        txt('SESSION  UID USER     SEAT  TTY'),
        txt(`      1 ${String(shell.uid).padEnd(4)} ${shell.user.padEnd(8)} seat0 pts/0`),
        txt('1 sessions listed.'),
      ];

    case 'networkctl':
      return [
        txt('IDX LINK TYPE     OPERATIONAL SETUP'),
        txt('  1 lo   loopback carrier     unmanaged'),
        txt('  2 eth0 ether    routable    configured', 'bright-green'),
        ...(srv?.internalNetwork ? [txt('  3 eth1 ether    routable    configured', 'bright-green')] : []),
      ];

    case 'nmcli':
      return [
        txt('DEVICE  TYPE      STATE      CONNECTION'),
        txt('eth0    ethernet  connected  Wired connection 1', 'bright-green'),
        ...(srv?.internalNetwork ? [txt('eth1    ethernet  connected  Internal-Net', 'bright-green')] : []),
        txt('lo      loopback  unmanaged  --'),
      ];

    default:
      return null;
  }
}
