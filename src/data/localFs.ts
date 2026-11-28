import { VirtualFile } from '../types/game';

export const COMMON_WORDLIST = [
  'admin',
  'administrator',
  'api',
  'api/v1/debug',
  'api/v1/users',
  'api/internal',
  'assets',
  'backup',
  'backups',
  'config',
  'console',
  'dashboard',
  'db',
  'debug',
  'dev',
  'diag',
  'download',
  '.env',
  '.git',
  '.git/config',
  '.git/HEAD',
  'health',
  'hidden',
  'index.html',
  'internal',
  'login',
  'logs',
  'metrics',
  'notes.txt',
  'ping',
  'portal',
  'private',
  'robots.txt',
  'secret',
  'secret_portal',
  'server-status',
  'shop',
  'status',
  'upload',
  'uploads',
  'users',
  'vault',
  'admin-backup',
  'admin-backup/.env',
];

export const ROCKYOU_WORDLIST = [
  '123456',
  'password',
  '12345678',
  'qwerty',
  'abc123',
  'letmein',
  'monkey',
  'dragon',
  'baseball',
  'football',
  'iloveyou',
  'trustno1',
  'sunshine',
  'princess',
  'admin123',
  'welcome',
  'shadow',
  'ashley',
  'passw0rd',
  'michael',
  'superman',
  'master',
  'summer2024',
  'winter2025',
  'P@ssw0rd!',
  'devbox99',
  'toor',
  'alpine',
  'secret99',
  'cyberlab',
  'hunter2',
  'vagrant',
  'kali',
  'raspberry',
  'chocolate',
  'guitar',
  'matrix',
  'phantom',
  'phoenix',
];

export const LOCAL_INITIAL_FILES: VirtualFile[] = [
  {
    path: '/home/kali',
    content: '',
    owner: 'kali',
    group: 'kali',
    permissions: 'drwxr-xr-x',
    isDirectory: true,
  },
  {
    path: '/home/kali/tools',
    content: '',
    owner: 'kali',
    group: 'kali',
    permissions: 'drwxr-xr-x',
    isDirectory: true,
  },
  {
    path: '/home/kali/tools/chisel',
    content: '[ELF 64-bit LSB executable - chisel v1.10.0 fast TCP/UDP tunnel]\n',
    owner: 'kali',
    group: 'kali',
    permissions: '-rwxr-xr-x',
  },
  {
    path: '/home/kali/tools/linpeas.sh',
    content: '#!/bin/sh\n# LinPEAS - Linux Privilege Escalation Awesome Script\n',
    owner: 'kali',
    group: 'kali',
    permissions: '-rwxr-xr-x',
  },
  {
    path: '/home/kali/tools/pspy64',
    content: '[ELF 64-bit LSB executable - pspy64 unprivileged process snooper]\n',
    owner: 'kali',
    group: 'kali',
    permissions: '-rwxr-xr-x',
  },
  {
    path: '/home/kali/tools/winpeas.exe',
    content: '[PE32+ executable (console) x86-64 - WinPEASany]\n',
    owner: 'kali',
    group: 'kali',
    permissions: '-rwxr-xr-x',
  },
  {
    path: '/home/kali/.bashrc',
    content: `# ~/.bashrc: executed by bash(1) for non-login shells.
export PS1="\\[\\e[34m\\]┌──(\\[\\e[1;34m\\]\\u㉿\\h\\[\\e[0;34m\\])-[\\[\\e[1;37m\\]\\w\\[\\e[0;34m\\]]\\n└─\\$\\[\\e[0m\\] "
export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
alias ll='ls -alF'
alias la='ls -A'
`,
    owner: 'kali',
    group: 'kali',
    permissions: '-rw-r--r--',
  },
  {
    path: '/home/kali/README.txt',
    content: `Kali GNU/Linux Rolling Workstation (kali@kali)
=================================================
パッケージ管理:
  sudo apt update               Kaliリポジトリ情報を更新
  sudo apt install <package>    未搭載ツール / メタパッケージ (kali-linux-large 等) を追加
  apt search <keyword>          全Kaliツール (14カテゴリ) からキーワード検索
  apt list --installed          インストール済みパッケージ一覧

代表ツール:
  nmap / masscan / rustscan / whois / dnsrecon / dig / gobuster / ffuf / nikto
  sqlmap / commix / msfconsole / msfvenom / searchsploit / hydra / john / hashcat
  responder / netexec / netdiscover / arp-scan / tcpdump / wireshark / enum4linux
  nc / ncat / socat / proxychains4 / evil-winrm / foremost / steghide / exiftool
`,
    owner: 'kali',
    group: 'kali',
    permissions: '-rw-r--r--',
  },
  {
    path: '/home/kali/.ssh',
    content: '',
    owner: 'kali',
    group: 'kali',
    permissions: 'drwx------',
    isDirectory: true,
  },
  {
    path: '/usr/share/wordlists',
    content: '',
    owner: 'root',
    group: 'root',
    permissions: 'drwxr-xr-x',
    isDirectory: true,
  },
  {
    path: '/usr/share/wordlists/common.txt',
    content: COMMON_WORDLIST.join('\n') + '\n',
    owner: 'root',
    group: 'root',
    permissions: '-rw-r--r--',
  },
  {
    path: '/usr/share/wordlists/rockyou.txt',
    content: ROCKYOU_WORDLIST.join('\n') + '\n',
    owner: 'root',
    group: 'root',
    permissions: '-rw-r--r--',
  },
  {
    path: '/etc/apt/sources.list',
    content: 'deb http://http.kali.org/kali kali-rolling main contrib non-free non-free-firmware\n',
    owner: 'root',
    group: 'root',
    permissions: '-rw-r--r--',
  },
  {
    path: '/etc/hosts',
    content: `127.0.0.1       localhost
127.0.1.1       kali
10.10.1.10      devbox-01.lab
10.10.1.15      urban-estates.lab
10.10.1.20      portal-02.lab
10.10.1.30      shop-03.lab
10.10.1.35      aegis-med.lab
10.10.1.40      legacy-04.lab
10.10.1.50      webapp-05.lab
10.10.1.60      cache-06.lab
10.10.1.65      metro-bank.lab
10.10.1.70      corp-07.lab
10.10.1.80      diag-08.lab
10.10.2.10      bastion-09.lab
10.10.10.10     sovereign-10.lab
10.10.10.20     vortex-custody.lab
`,
    owner: 'root',
    group: 'root',
    permissions: '-rw-r--r--',
  },
];

export const EXPLOIT_DB = [
  {
    cve: 'CVE-2011-2523',
    title: 'vsftpd 2.3.4 - Backdoor Command Execution',
    match: 'vsftpd 2.3.4',
    type: 'remote',
    description: 'vsftpd 2.3.4 に仕込まれたバックドアによりポート6200または直接シェルを起動します。',
    usage: 'exploit CVE-2011-2523 <target_ip>',
  },
  {
    cve: 'CVE-2021-41773',
    title: 'Apache HTTP Server 2.4.49 - Path Traversal & RCE',
    match: 'Apache/2.4.49',
    type: 'remote',
    description: 'URL正規化の不備を突き /cgi-bin/.%2e/%2e%2e/... で任意ファイル読み取りやRCEが可能。',
    usage: 'exploit CVE-2021-41773 <target_ip> [port]',
  },
  {
    cve: 'CVE-2020-1472',
    title: 'Redis 6.0.x - Unauthenticated Sandbox Escape / Config Write',
    match: 'Redis 6.0.9',
    type: 'remote',
    description: '認証なしのRedisインスタンスに対しSSH公開鍵書き込みまたは設定改ざんを実行します。',
    usage: 'exploit CVE-2020-1472 <target_ip> (または redis-cli -h <ip>)',
  },
  {
    cve: 'CVE-2021-44228',
    title: 'Apache Log4j2 2.14.1 (Log4Shell) - JNDI Remote Code Execution',
    match: 'Log4j 2.14.1',
    type: 'remote',
    description: 'X-Api-Version や User-Agent ヘッダに ${jndi:ldap://...} を注入しRCEを実行します。',
    usage: 'exploit CVE-2021-44228 <target_ip> [port]',
  },
  {
    cve: 'CVE-2021-3156',
    title: 'Sudo 1.8.31 (Baron Samedit) - Heap-Based Buffer Overflow PrivEsc',
    match: 'sudo 1.8.31',
    type: 'local',
    description: 'ローカルシェル上で sudoedit -s のヒープオーバーフローを悪用し root 権限を取得します。',
    usage: 'exploit CVE-2021-3156 (ターゲットのシェル内で実行)',
  },
];

export const HASH_CRACK_DICT: Record<string, string> = {
  // MD5
  'e10adc3949ba59abbe56e057f20f883e': '123456',
  '5f4dcc3b5aa765d61d8327deb882cf99': 'password',
  '21232f297a57a5a743894a0e4a801fc3': 'admin',
  '0192023a7bbd73250516f069df18b500': 'admin123',
  '482c811da5d5b4bc6d497ffa98491e38': 'password123',
  '202cb962ac59075b964b07152d234b70': '123',
  '7b902e6ff1db9f560443f2048974fd7d': 'letmein',
  'd0763edaa9d9bd2a9516280e9044d885': 'monkey',
  '827ccb0eea8a706c4c34a16891f84e7b': '12345',
  'a94a8fe5ccb19ba61c4c0873d391e987982fbbd3': 'test',
  // SHA256
  '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8': 'password',
  '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918': 'admin',
  '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9': 'admin123',
  'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f': 'P@ssw0rd!',
  // Shadow $6$ hashes
  '$6$salt123$Kx9vQ2mNpL8rT5wYz1aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789': 'winter2025',
  '$6$diag88$9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b': 'cyberlab',
  '$6$sec77$a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0': 'secret99',
  // JWT secrets
  'supersecretkey': 'supersecretkey',
  'jwt-secret-2025': 'jwt-secret-2025',
  'secret99': 'secret99',
};
