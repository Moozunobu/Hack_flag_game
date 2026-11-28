export type KaliCategoryId =
  | 'reconnaissance'
  | 'resource_development'
  | 'initial_access'
  | 'execution'
  | 'persistence'
  | 'privilege_escalation'
  | 'defense_evasion'
  | 'credential_access'
  | 'discovery'
  | 'lateral_movement'
  | 'collection_sniffing'
  | 'command_control'
  | 'forensics'
  | 'reporting_services';

export interface KaliCategoryMeta {
  id: KaliCategoryId;
  name: string;
  jpName: string;
  metapackage: string;
}

export interface KaliToolEntry {
  /** Primary executable command name */
  cmd: string;
  /** Optional command aliases */
  aliases?: string[];
  /** Debian/Kali APT package name */
  pkg: string;
  category: KaliCategoryId;
  defaultInstalled: boolean;
  version: string;
  summary: string;
  usage: string;
}

export const KALI_CATEGORIES: KaliCategoryMeta[] = [
  { id: 'reconnaissance', name: '01 Reconnaissance', jpName: '偵察・情報収集', metapackage: 'kali-tools-information-gathering' },
  { id: 'resource_development', name: '02 Resource Development', jpName: '解析・ペイロード生成', metapackage: 'kali-tools-reverse-engineering' },
  { id: 'initial_access', name: '03 Initial Access', jpName: '初期侵入・Web攻撃', metapackage: 'kali-tools-web' },
  { id: 'execution', name: '04 Execution', jpName: 'エクスプロイト実行', metapackage: 'kali-tools-exploitation' },
  { id: 'persistence', name: '05 Persistence', jpName: '永続化・WebShell', metapackage: 'kali-tools-post-exploitation' },
  { id: 'privilege_escalation', name: '06 Privilege Escalation', jpName: '権限昇格調査', metapackage: 'kali-tools-post-exploitation' },
  { id: 'defense_evasion', name: '07 Defense Evasion', jpName: '防御回避・プロキシ', metapackage: 'kali-tools-post-exploitation' },
  { id: 'credential_access', name: '08 Credential Access', jpName: '認証情報・パスワード攻撃', metapackage: 'kali-tools-passwords' },
  { id: 'discovery', name: '09 Discovery', jpName: '内部探索・AD列挙', metapackage: 'kali-tools-information-gathering' },
  { id: 'lateral_movement', name: '10 Lateral Movement', jpName: '横展開・リモート接続', metapackage: 'kali-tools-post-exploitation' },
  { id: 'collection_sniffing', name: '11 Sniffing & Wireless', jpName: '盗聴・スプーフィング・無線', metapackage: 'kali-tools-sniffing-spoofing' },
  { id: 'command_control', name: '12 Command & Control', jpName: 'C2・トンネリング', metapackage: 'kali-tools-post-exploitation' },
  { id: 'forensics', name: '13 Forensics', jpName: 'フォレンジック・ステガノ', metapackage: 'kali-tools-forensics' },
  { id: 'reporting_services', name: '14 Reporting & Services', jpName: '診断・レポート・サービス', metapackage: 'kali-tools-reporting' },
];

export const KALI_METAPACKAGES: Record<string, { description: string; categories: KaliCategoryId[] | 'all' }> = {
  'kali-linux-default': {
    description: 'Standard Kali Linux desktop & CTF toolset',
    categories: ['reconnaissance', 'initial_access', 'credential_access', 'forensics'],
  },
  'kali-linux-large': {
    description: 'Extended Kali Linux collection with additional scanners, RE & forensics tools',
    categories: 'all',
  },
  'kali-linux-everything': {
    description: 'Every metapackage and security tool available in the Kali repository',
    categories: 'all',
  },
  'kali-tools-top10': {
    description: 'Top 10 most popular penetration testing tools in Kali',
    categories: ['reconnaissance', 'initial_access', 'credential_access', 'execution'],
  },
  'kali-tools-information-gathering': {
    description: 'OSINT, DNS, port scanning and service enumeration tools',
    categories: ['reconnaissance', 'discovery'],
  },
  'kali-tools-vulnerability': {
    description: 'Automated vulnerability scanners and auditing frameworks',
    categories: ['reconnaissance', 'reporting_services'],
  },
  'kali-tools-web': {
    description: 'Web proxies, fuzzers, SQLi and CMS security scanners',
    categories: ['initial_access', 'reconnaissance'],
  },
  'kali-tools-database': {
    description: 'Database assessment and SQL injection exploitation tools',
    categories: ['initial_access'],
  },
  'kali-tools-passwords': {
    description: 'Online brute-forcing, offline hash cracking and wordlist generators',
    categories: ['credential_access'],
  },
  'kali-tools-wireless': {
    description: 'IEEE 802.11 Wi-Fi, Bluetooth, RFID and SDR auditing tools',
    categories: ['collection_sniffing'],
  },
  'kali-tools-reverse-engineering': {
    description: 'Disassemblers, decompilers, debuggers and binary analysis suites',
    categories: ['resource_development'],
  },
  'kali-tools-exploitation': {
    description: 'Exploitation frameworks, payload generators and exploit archives',
    categories: ['execution', 'resource_development'],
  },
  'kali-tools-social-engineering': {
    description: 'Social engineering and phishing simulation frameworks',
    categories: ['initial_access'],
  },
  'kali-tools-sniffing-spoofing': {
    description: 'Packet capture, MITM proxies and network spoofing tools',
    categories: ['collection_sniffing'],
  },
  'kali-tools-post-exploitation': {
    description: 'Privilege escalation, tunneling, pivoting and C2 utilities',
    categories: ['persistence', 'privilege_escalation', 'defense_evasion', 'lateral_movement', 'command_control'],
  },
  'kali-tools-forensics': {
    description: 'Digital forensics, memory carving, steganography and file analysis',
    categories: ['forensics'],
  },
  'kali-tools-reporting': {
    description: 'Evidence documentation, screenshot and penetration test reporting tools',
    categories: ['reporting_services'],
  },
};

export const KALI_TOOLS: KaliToolEntry[] = [
  // =========================================================================
  // 01. RECONNAISSANCE
  // =========================================================================
  { cmd: 'nmap', pkg: 'nmap', category: 'reconnaissance', defaultInstalled: true, version: '7.95', summary: 'ネットワーク探索・ポートスキャン・OS/バージョン検出', usage: 'nmap -sS -sV -p 22,80 <ip>' },
  { cmd: 'whois', pkg: 'whois', category: 'reconnaissance', defaultInstalled: true, version: '5.5.22', summary: 'ドメイン・IPアドレス登録情報(WHOIS)の照会', usage: 'whois <ip|domain>' },
  { cmd: 'dnsrecon', pkg: 'dnsrecon', category: 'reconnaissance', defaultInstalled: true, version: '1.2.0', summary: 'DNSレコード列挙・ゾーン転送・ブルートフォース', usage: 'dnsrecon -d <domain> -n <ip>' },
  { cmd: 'dirb', pkg: 'dirb', category: 'reconnaissance', defaultInstalled: true, version: '2.22', summary: '辞書ベースのWebコンテンツ・ディレクトリ探索', usage: 'dirb http://<ip>/' },
  { cmd: 'gobuster', pkg: 'gobuster', category: 'reconnaissance', defaultInstalled: true, version: '3.6', summary: '高速なURIディレクトリ/DNS/VHost総当たり探索', usage: 'gobuster dir -u http://<ip>' },
  { cmd: 'ffuf', pkg: 'ffuf', category: 'reconnaissance', defaultInstalled: true, version: '2.1.0', summary: '高速Webファザー (Fuzz Faster U Fool)', usage: 'ffuf -u http://<ip>/FUZZ' },
  { cmd: 'nikto', pkg: 'nikto', category: 'reconnaissance', defaultInstalled: true, version: '2.5.0', summary: 'Webサーバーの危険ファイル・古いバージョン診断', usage: 'nikto -h http://<ip>' },
  { cmd: 'wpscan', pkg: 'wpscan', category: 'reconnaissance', defaultInstalled: true, version: '3.8.27', summary: 'WordPress脆弱性・プラグイン・ユーザー列挙', usage: 'wpscan --url http://<ip>' },
  { cmd: 'dig', pkg: 'dnsutils', category: 'reconnaissance', defaultInstalled: true, version: '9.19.24', summary: 'DNS照会・AXFRゾーン転送テスト', usage: 'dig @<ip> AXFR <domain>' },
  { cmd: 'whatweb', pkg: 'whatweb', category: 'reconnaissance', defaultInstalled: true, version: '0.5.5', summary: 'Webサイト使用技術・CMS・フレームワーク特定', usage: 'whatweb http://<ip>' },
  { cmd: 'wfuzz', pkg: 'wfuf', category: 'reconnaissance', defaultInstalled: true, version: '3.1.0', summary: '柔軟なHTTPリクエストファジングツール', usage: 'wfuzz -u http://<ip>/FUZZ' },
  { cmd: 'dirbuster', pkg: 'dirbuster', category: 'reconnaissance', defaultInstalled: true, version: '1.0-RC1', summary: 'Javaベースマルチスレッドディレクトリ探索', usage: 'dirbuster -u http://<ip>' },
  { cmd: 'curl', pkg: 'curl', category: 'reconnaissance', defaultInstalled: true, version: '8.8.0', summary: 'URLデータ転送・HTTPヘッダ/API検証', usage: 'curl -i http://<ip>/' },
  { cmd: 'wget', pkg: 'wget', category: 'reconnaissance', defaultInstalled: true, version: '1.24.5', summary: 'HTTP/FTP経由でのファイルダウンロード', usage: 'wget http://<ip>/file' },
  { cmd: 'ping', pkg: 'iputils-ping', category: 'reconnaissance', defaultInstalled: true, version: '20240117', summary: 'ICMPエコー要求による疎通・TTL確認', usage: 'ping <ip>' },
  { cmd: 'traceroute', pkg: 'traceroute', category: 'reconnaissance', defaultInstalled: true, version: '2.1.5', summary: 'ターゲットまでのネットワーク経路追跡', usage: 'traceroute <ip>' },
  // Installable Reconnaissance
  { cmd: 'masscan', pkg: 'masscan', category: 'reconnaissance', defaultInstalled: false, version: '1.3.2', summary: '超高速非同期TCPポートスキャナ', usage: 'masscan <ip> -p1-65535' },
  { cmd: 'rustscan', pkg: 'rustscan', category: 'reconnaissance', defaultInstalled: false, version: '2.3.0', summary: 'Rust製の超高速ポートディスカバリ＆Nmap連携', usage: 'rustscan -a <ip>' },
  { cmd: 'amass', pkg: 'amass', category: 'reconnaissance', defaultInstalled: false, version: '4.2.0', summary: 'OWASP高度アタックサーフェス・サブドメイン列挙', usage: 'amass enum -d <domain>' },
  { cmd: 'theharvester', aliases: ['theHarvester'], pkg: 'theharvester', category: 'reconnaissance', defaultInstalled: false, version: '4.6.0', summary: '公開情報からのメール・サブドメイン・ホスト収集OSINT', usage: 'theHarvester -d <domain> -b all' },
  { cmd: 'recon-ng', pkg: 'recon-ng', category: 'reconnaissance', defaultInstalled: false, version: '5.1.2', summary: 'モジュール型Web OSINTフレームワーク', usage: 'recon-ng' },
  { cmd: 'spiderfoot', pkg: 'spiderfoot', category: 'reconnaissance', defaultInstalled: false, version: '4.0.0', summary: '200以上のデータソースを連携する自動OSINT', usage: 'spiderfoot -s <target>' },
  { cmd: 'maltego', pkg: 'maltego', category: 'reconnaissance', defaultInstalled: false, version: '4.7.0', summary: 'リンク解析・インテリジェンスグラフ可視化GUI', usage: 'maltego' },
  { cmd: 'subfinder', pkg: 'subfinder', category: 'reconnaissance', defaultInstalled: false, version: '2.6.6', summary: 'パッシブソースによる高速サブドメイン発見', usage: 'subfinder -d <domain>' },
  { cmd: 'sublist3r', pkg: 'sublist3r', category: 'reconnaissance', defaultInstalled: false, version: '1.1', summary: '検索エンジンを利用したサブドメイン列挙', usage: 'sublist3r -d <domain>' },
  { cmd: 'nuclei', pkg: 'nuclei', category: 'reconnaissance', defaultInstalled: false, version: '3.2.9', summary: 'YAMLテンプレートベースの高速脆弱性スキャナ', usage: 'nuclei -u http://<ip>' },
  { cmd: 'feroxbuster', pkg: 'feroxbuster', category: 'reconnaissance', defaultInstalled: false, version: '2.10.4', summary: 'Rust製再帰コンテンツ探索ツール', usage: 'feroxbuster -u http://<ip>' },
  { cmd: 'amap', pkg: 'amap', category: 'reconnaissance', defaultInstalled: false, version: '5.4', summary: 'トリガーパケットによる非標準ポートアプリケーション特定', usage: 'amap <ip> 80' },
  { cmd: 'dnsenum', pkg: 'dnsenum', category: 'reconnaissance', defaultInstalled: false, version: '1.3.1', summary: 'マルチスレッドDNS情報・MX/NS/AXFR列挙', usage: 'dnsenum <domain>' },
  { cmd: 'fierce', pkg: 'fierce', category: 'reconnaissance', defaultInstalled: false, version: '1.5.0', summary: 'DNS近隣IPおよび非連続ネットワーク探索', usage: 'fierce --domain <domain>' },
  { cmd: 'dmitry', pkg: 'dmitry', category: 'reconnaissance', defaultInstalled: false, version: '1.3a', summary: 'WHOIS・サブドメイン・ポートを一括収集するMagic Info', usage: 'dmitry -winsepo <host>' },
  { cmd: 'arjun', pkg: 'arjun', category: 'reconnaissance', defaultInstalled: false, version: '2.2.7', summary: '隠しHTTP GET/POSTパラメータ発見ツール', usage: 'arjun -u http://<ip>' },
  { cmd: 'httpx', pkg: 'httpx-toolkit', category: 'reconnaissance', defaultInstalled: false, version: '1.6.7', summary: '複数ホストのHTTP稼働・タイトル・技術スタック一括プローブ', usage: 'httpx -u http://<ip>' },
  { cmd: 'wappalyzer', pkg: 'wappalyzer', category: 'reconnaissance', defaultInstalled: false, version: '6.10.0', summary: 'Web技術指紋特定ライブラリ', usage: 'wappalyzer http://<ip>' },
  { cmd: 'joomscan', pkg: 'joomscan', category: 'reconnaissance', defaultInstalled: false, version: '0.0.7', summary: 'OWASP Joomla CMS脆弱性スキャナ', usage: 'joomscan -u http://<ip>' },
  { cmd: 'wapiti', pkg: 'wapiti', category: 'reconnaissance', defaultInstalled: false, version: '3.1.8', summary: 'ブラックボックWeb脆弱性スキャナ', usage: 'wapiti -u http://<ip>' },
  { cmd: 'skipfish', pkg: 'skipfish', category: 'reconnaissance', defaultInstalled: false, version: '2.10b', summary: '高速アクティブWeb偵察・自動辞書クロール', usage: 'skipfish -o out http://<ip>' },
  { cmd: 'shodan', pkg: 'python3-shodan', category: 'reconnaissance', defaultInstalled: false, version: '1.31.0', summary: 'Shodanインターネットデバイス検索CLI', usage: 'shodan host <ip>' },

  // =========================================================================
  // 02. RESOURCE DEVELOPMENT
  // =========================================================================
  { cmd: 'msfvenom', pkg: 'metasploit-framework', category: 'resource_development', defaultInstalled: true, version: '6.4.18', summary: 'Metasploitペイロード生成＆エンコーダ統合ツール', usage: 'msfvenom -p linux/x64/shell_reverse_tcp LHOST=10.10.0.5 LPORT=4444 -f elf' },
  { cmd: 'searchsploit', pkg: 'exploitdb', category: 'resource_development', defaultInstalled: true, version: '2024.08', summary: 'Exploit-DBローカルアーカイブ検索ツール', usage: 'searchsploit <software>' },
  { cmd: 'gdb', pkg: 'gdb', category: 'resource_development', defaultInstalled: true, version: '15.1', summary: 'GNUデバッガ (バイナリ解析・メモリ/レジスタ検査)', usage: 'gdb <binary>' },
  { cmd: 'radare2', aliases: ['r2'], pkg: 'radare2', category: 'resource_development', defaultInstalled: true, version: '5.9.4', summary: 'Unix系リバースエンジニアリング・逆アセンブルフレームワーク', usage: 'radare2 <file>' },
  { cmd: 'binwalk', pkg: 'binwalk', category: 'resource_development', defaultInstalled: true, version: '2.3.4', summary: 'ファームウェア・バイナリ内埋め込みファイル抽出/解析', usage: 'binwalk <file>' },
  // Installable Resource Development
  { cmd: 'ghidra', pkg: 'ghidra', category: 'resource_development', defaultInstalled: false, version: '11.1.2', summary: 'NSA製ソフトウェアリバースエンジニアリング＆デコンパイラGUI', usage: 'ghidra' },
  { cmd: 'cutter', pkg: 'rizin-cutter', category: 'resource_development', defaultInstalled: false, version: '2.3.4', summary: 'Rizinベースのモダン逆アセンブルGUI', usage: 'cutter <binary>' },
  { cmd: 'apktool', pkg: 'apktool', category: 'resource_development', defaultInstalled: false, version: '2.9.3', summary: 'Android APKファイルの逆アセンブル・リソース復元', usage: 'apktool d app.apk' },
  { cmd: 'jadx', pkg: 'jadx', category: 'resource_development', defaultInstalled: false, version: '1.5.0', summary: 'Android Dex/APKからJavaソースへのデコンパイラ', usage: 'jadx app.apk' },
  { cmd: 'dex2jar', aliases: ['d2j-dex2jar'], pkg: 'dex2jar', category: 'resource_development', defaultInstalled: false, version: '2.4', summary: 'Android .dexファイルをJava .jarへ変換', usage: 'd2j-dex2jar classes.dex' },
  { cmd: 'edb-debugger', aliases: ['edb'], pkg: 'edb-debugger', category: 'resource_development', defaultInstalled: false, version: '1.4.0', summary: 'Linux向けx86/x86-64 GUIデバッガ', usage: 'edb --run <binary>' },
  { cmd: 'nasm', pkg: 'nasm', category: 'resource_development', defaultInstalled: false, version: '2.16.03', summary: 'Netwide Assembler (シェルコード/x86開発)', usage: 'nasm -f elf64 payload.asm' },
  { cmd: 'upx', aliases: ['upx-ucl'], pkg: 'upx-ucl', category: 'resource_development', defaultInstalled: false, version: '4.2.4', summary: '実行ファイルパッカー/アンパッカー', usage: 'upx -d <packed_bin>' },
  { cmd: 'shellter', pkg: 'shellter', category: 'resource_development', defaultInstalled: false, version: '7.2', summary: '動的PEファイルインジェクション・AV回避ツール', usage: 'shellter' },

  // =========================================================================
  // 03. INITIAL ACCESS
  // =========================================================================
  { cmd: 'sqlmap', pkg: 'sqlmap', category: 'initial_access', defaultInstalled: true, version: '1.10.9#stable', summary: '自動SQLインジェクション検出・DBダンプツール', usage: 'sqlmap -u "http://<ip>/search?q=test" --dump' },
  { cmd: 'commix', pkg: 'commix', category: 'initial_access', defaultInstalled: true, version: '3.9', summary: 'OSコマンドインジェクション自動検出＆悪用ツール', usage: 'commix -u "http://<ip>/diag?host=127.0.0.1"' },
  { cmd: 'setoolkit', pkg: 'set', category: 'initial_access', defaultInstalled: true, version: '8.0.3', summary: 'Social-Engineer Toolkit (フィッシング/資格情報収集)', usage: 'setoolkit' },
  { cmd: 'xsser', pkg: 'xsser', category: 'initial_access', defaultInstalled: true, version: '1.8.4', summary: 'クロスサイトスクリプティング(XSS)自動検出フレームワーク', usage: 'xsser -u http://<ip>' },
  { cmd: 'jwt-tool', aliases: ['jwt_tool'], pkg: 'jwt-tool', category: 'initial_access', defaultInstalled: true, version: '2.2.7', summary: 'JSON Web Token検証・alg:none偽造ツール', usage: 'jwt-tool <JWT> --forge-none' },
  // Installable Initial Access
  { cmd: 'burpsuite', aliases: ['burp'], pkg: 'burpsuite', category: 'initial_access', defaultInstalled: false, version: '2024.7.5', summary: 'Webアプリケーション統合診断・傍受プロキシプラットフォーム', usage: 'burpsuite <target_url>' },
  { cmd: 'owasp-zap', aliases: ['zaproxy', 'zap'], pkg: 'zaproxy', category: 'initial_access', defaultInstalled: false, version: '2.15.0', summary: 'OWASP Zed Attack Proxy Web脆弱性検査ツール', usage: 'owasp-zap -quickurl http://<ip>' },
  { cmd: 'caido', pkg: 'caido', category: 'initial_access', defaultInstalled: false, version: '0.41.0', summary: '軽量Webセキュリティ監査プロキシ', usage: 'caido http://<ip>' },
  { cmd: 'beef-xss', pkg: 'beef-xss', category: 'initial_access', defaultInstalled: false, version: '0.5.4', summary: 'Browser Exploitation Framework (ブラウザフック制御)', usage: 'beef-xss' },
  { cmd: 'gophish', pkg: 'gophish', category: 'initial_access', defaultInstalled: false, version: '0.12.1', summary: 'オープンソース標的型フィッシング演習フレームワーク', usage: 'gophish' },
  { cmd: 'nosqlmap', pkg: 'nosqlmap', category: 'initial_access', defaultInstalled: false, version: '0.7', summary: 'MongoDB/NoSQLインジェクション自動診断ツール', usage: 'nosqlmap' },
  { cmd: 'sqlninja', pkg: 'sqlninja', category: 'initial_access', defaultInstalled: false, version: '0.2.999', summary: 'Microsoft SQL Server特化SQLi悪用ツール', usage: 'sqlninja' },

  // =========================================================================
  // 04. EXECUTION
  // =========================================================================
  { cmd: 'msfconsole', aliases: ['metasploit-framework', 'msf'], pkg: 'metasploit-framework', category: 'execution', defaultInstalled: true, version: '6.4.18', summary: 'Metasploit Framework 対話型エクスプロイトコンソール', usage: 'msfconsole [-x "use ..."]' },
  { cmd: 'exploit', pkg: 'metasploit-framework', category: 'execution', defaultInstalled: true, version: '6.4.18', summary: '既知CVE・脆弱性モジュール実行コマンド', usage: 'exploit <CVE-ID> <ip> [port]' },
  // Installable Execution
  { cmd: 'armitage', pkg: 'armitage', category: 'execution', defaultInstalled: false, version: '1.4.0', summary: 'Metasploit向けJava GUIチーム攻撃管理ツール', usage: 'armitage' },
  { cmd: 'routersploit', aliases: ['rsf'], pkg: 'routersploit', category: 'execution', defaultInstalled: false, version: '3.4.0', summary: '組み込み機器・ルーター向けエクスプロイトフレームワーク', usage: 'routersploit' },
  { cmd: 'powershell-empire', aliases: ['empire'], pkg: 'powershell-empire', category: 'execution', defaultInstalled: false, version: '5.10.2', summary: 'PowerShell/Python対応ポストエクスプロイトC2エージェント', usage: 'powershell-empire' },
  { cmd: 'starkiller', pkg: 'starkiller', category: 'execution', defaultInstalled: false, version: '2.9.0', summary: 'Empire向けElectron GUIフロントエンド', usage: 'starkiller' },
  { cmd: 'sliver', pkg: 'sliver', category: 'execution', defaultInstalled: false, version: '1.5.42', summary: 'Go製クロスプラットフォームC2/インプラントフレームワーク', usage: 'sliver' },

  // =========================================================================
  // 05. PERSISTENCE
  // =========================================================================
  { cmd: 'weevely', pkg: 'weevely', category: 'persistence', defaultInstalled: true, version: '4.0.1', summary: 'PHPステルスWebシェル生成・リモート操作クライアント', usage: 'weevely http://<ip>/shell.php <pass>' },
  // Installable Persistence
  { cmd: 'webshells', pkg: 'webshells', category: 'persistence', defaultInstalled: false, version: '1.1', summary: '/usr/share/webshells のPHP/ASP/JSPバックドア集', usage: 'webshells --list' },
  { cmd: 'laudanum', pkg: 'laudanum', category: 'persistence', defaultInstalled: false, version: '1.0', summary: '各種Web環境向けインジェクション用Webシェル集合', usage: 'laudanum' },
  { cmd: 'powersploit', pkg: 'powersploit', category: 'persistence', defaultInstalled: false, version: '3.0.0', summary: 'Windows権限昇格・永続化PowerShellモジュール集', usage: 'powersploit' },
  { cmd: 'nishang', pkg: 'nishang', category: 'persistence', defaultInstalled: false, version: '0.7.6', summary: '攻撃的PowerShellスクリプト・バックドアフレームワーク', usage: 'nishang' },

  // =========================================================================
  // 06. PRIVILEGE ESCALATION
  // =========================================================================
  { cmd: 'linpeas', aliases: ['linpeas.sh'], pkg: 'peass-ng', category: 'privilege_escalation', defaultInstalled: true, version: '2024.08', summary: 'Linux権限昇格ベクタ(SUID/sudo/cron/cap)自動列挙', usage: 'linpeas' },
  { cmd: 'pspy64', pkg: 'pspy', category: 'privilege_escalation', defaultInstalled: true, version: '1.2.1', summary: 'root権限不要のLinuxプロセス/Cron監視ツール', usage: 'pspy64' },
  { cmd: 'winpeas', aliases: ['winpeas.exe'], pkg: 'peass-ng', category: 'privilege_escalation', defaultInstalled: true, version: '2024.08', summary: 'Windows権限昇格パス自動検査スクリプト', usage: 'winpeas' },
  // Installable Privilege Escalation
  { cmd: 'unix-privesc-check', pkg: 'unix-privesc-check', category: 'privilege_escalation', defaultInstalled: false, version: '1.4', summary: 'Unix設定ミス・危険パーミッション監査スクリプト', usage: 'unix-privesc-check standard' },
  { cmd: 'linenum', pkg: 'linenum', category: 'privilege_escalation', defaultInstalled: false, version: '0.98', summary: 'Linuxローカルシステム詳細情報収集スクリプト', usage: 'linenum' },
  { cmd: 'linux-exploit-suggester', pkg: 'linux-exploit-suggester', category: 'privilege_escalation', defaultInstalled: false, version: '2.0', summary: 'カーネルバージョンから権限昇格CVE候補を提案', usage: 'linux-exploit-suggester' },
  { cmd: 'peass-ng', pkg: 'peass-ng', category: 'privilege_escalation', defaultInstalled: false, version: '2024.08', summary: 'Privilege Escalation Awesome Scripts SUITEパッケージ', usage: 'peass-ng' },

  // =========================================================================
  // 07. DEFENSE EVASION
  // =========================================================================
  { cmd: 'proxychains4', aliases: ['proxychains'], pkg: 'proxychains4', category: 'defense_evasion', defaultInstalled: true, version: '4.17', summary: 'SOCKS4/5・HTTPプロキシ経由でのコマンド強制ルーティング', usage: 'proxychains4 nmap -sT <internal_ip>' },
  // Installable Defense Evasion
  { cmd: 'macchanger', pkg: 'macchanger', category: 'defense_evasion', defaultInstalled: false, version: '1.7.0', summary: 'ネットワークインターフェースのMACアドレス偽装', usage: 'macchanger -r eth0' },
  { cmd: 'tor', pkg: 'tor', category: 'defense_evasion', defaultInstalled: false, version: '0.4.8.12', summary: 'オニオンルーティング匿名化ネットワークデーモン', usage: 'tor --version' },
  { cmd: 'veil', pkg: 'veil', category: 'defense_evasion', defaultInstalled: false, version: '3.1.14', summary: 'アンチウイルス検知を回避するペイロード生成フレームワーク', usage: 'veil' },

  // =========================================================================
  // 08. CREDENTIAL ACCESS
  // =========================================================================
  { cmd: 'hydra', pkg: 'hydra', category: 'credential_access', defaultInstalled: true, version: '9.5', summary: 'SSH/FTP/HTTP/SMB対応 高速ログイン総当たりクラッカー', usage: 'hydra -l <user> -P /usr/share/wordlists/rockyou.txt ssh://<ip>' },
  { cmd: 'john', pkg: 'john', category: 'credential_access', defaultInstalled: true, version: '1.9.0-jumbo-1', summary: 'John the Ripper オフラインパスワードハッシュ解読', usage: 'john <hash_or_file>' },
  { cmd: 'hashcat', pkg: 'hashcat', category: 'credential_access', defaultInstalled: true, version: '6.2.6', summary: '高速パスワードリカバリ・各種ハッシュモード解読', usage: 'hashcat -m 0 <hash> /usr/share/wordlists/rockyou.txt' },
  { cmd: 'responder', pkg: 'responder', category: 'credential_access', defaultInstalled: true, version: '3.1.4.0', summary: 'LLMNR/NBT-NS/MDNSポイズナ・NTLMv2ハッシュ捕捉', usage: 'responder -I eth0' },
  { cmd: 'netexec', aliases: ['nxc'], pkg: 'netexec', category: 'credential_access', defaultInstalled: true, version: '1.2.0', summary: 'SMB/WinRM/LDAP/SSH大規模AD/ネットワーク検証ツール', usage: 'netexec ssh <ip> -u <user> -p <pass>' },
  { cmd: 'medusa', pkg: 'medusa', category: 'credential_access', defaultInstalled: true, version: '2.2', summary: '並列ネットワーク認証ブルートフォースツール', usage: 'medusa -h <ip> -u <user> -P rockyou.txt -M ssh' },
  { cmd: 'hashid', pkg: 'hashid', category: 'credential_access', defaultInstalled: true, version: '3.1.4', summary: '入力されたハッシュ文字列のアルゴリズム自動判定', usage: 'hashid <hash>' },
  // Installable Credential Access
  { cmd: 'crackmapexec', aliases: ['cme'], pkg: 'crackmapexec', category: 'credential_access', defaultInstalled: false, version: '5.4.0', summary: 'Active Directory・SMB環境侵入検証スイート', usage: 'crackmapexec smb <ip>' },
  { cmd: 'cewl', pkg: 'cewl', category: 'credential_access', defaultInstalled: false, version: '6.1', summary: '対象Webサイトをクロールしてカスタム辞書を生成', usage: 'cewl http://<ip>' },
  { cmd: 'crunch', pkg: 'crunch', category: 'credential_access', defaultInstalled: false, version: '3.6', summary: '文字セット・パターン指定によるカスタム辞書生成', usage: 'crunch 6 8 0123456789' },
  { cmd: 'patator', pkg: 'patator', category: 'credential_access', defaultInstalled: false, version: '1.0', summary: '多目的モジュラーブルートフォースツール', usage: 'patator ssh_login host=<ip>' },
  { cmd: 'ophcrack', pkg: 'ophcrack', category: 'credential_access', defaultInstalled: false, version: '3.8.0', summary: 'レインボーテーブルを用いたWindows LM/NTLMクラッカー', usage: 'ophcrack' },
  { cmd: 'mimikatz', pkg: 'mimikatz', category: 'credential_access', defaultInstalled: false, version: '2.2.0', summary: 'Windowsメモリ内平文パスワード/Kerberosチケット抽出', usage: 'mimikatz' },
  { cmd: 'impacket-secretsdump', pkg: 'python3-impacket', category: 'credential_access', defaultInstalled: false, version: '0.12.0', summary: 'SAM/LSA/NTDS.ditからのハッシュリモートダンプ', usage: 'impacket-secretsdump <target>' },
  { cmd: 'kerbrute', pkg: 'kerbrute', category: 'credential_access', defaultInstalled: false, version: '1.0.3', summary: 'Kerberos事前認証を利用したADユーザー/パスワード列挙', usage: 'kerbrute userenum -d corp.local users.txt' },
  { cmd: 'wordlists', pkg: 'wordlists', category: 'credential_access', defaultInstalled: false, version: '2024.1', summary: 'rockyou.txt等のKali公式辞書メタパッケージ', usage: 'wordlists' },
  { cmd: 'seclists', pkg: 'seclists', category: 'credential_access', defaultInstalled: false, version: '2024.3', summary: 'ユーザー名・パスワード・Fuzzing用統合ペイロード辞書集', usage: 'seclists' },

  // =========================================================================
  // 09. DISCOVERY
  // =========================================================================
  { cmd: 'netdiscover', pkg: 'netdiscover', category: 'discovery', defaultInstalled: true, version: '0.10', summary: 'ARPによるアクティブ/パッシブホスト探索', usage: 'netdiscover -r 10.10.1.0/24' },
  { cmd: 'arp-scan', pkg: 'arp-scan', category: 'discovery', defaultInstalled: true, version: '1.10.0', summary: 'ARPパケットを用いたローカルサブネット内ホスト一覧取得', usage: 'arp-scan 172.16.0.0/24' },
  { cmd: 'enum4linux', pkg: 'enum4linux', category: 'discovery', defaultInstalled: true, version: '0.9.1', summary: 'Windows/Sambaホストからの共有・ユーザー・ポリシー列挙', usage: 'enum4linux -a <ip>' },
  { cmd: 'smbclient', pkg: 'smbclient', category: 'discovery', defaultInstalled: true, version: '4.20.4', summary: 'SMB/CIFS共有フォルダへのFTP風接続クライアント', usage: 'smbclient -L //<ip> -N' },
  { cmd: 'nbtscan', pkg: 'nbtscan', category: 'discovery', defaultInstalled: true, version: '1.7.2', summary: 'NetBIOSネームテーブルスキャナ', usage: 'nbtscan <ip>' },
  // Installable Discovery
  { cmd: 'bloodhound', pkg: 'bloodhound', category: 'discovery', defaultInstalled: false, version: '4.3.1', summary: 'Active Directory攻撃経路をグラフ可視化する解析基盤', usage: 'bloodhound' },
  { cmd: 'sharphound', pkg: 'sharphound', category: 'discovery', defaultInstalled: false, version: '2.5.0', summary: 'BloodHound用Active Directoryデータ収集コレクタ', usage: 'sharphound' },
  { cmd: 'enum4linux-ng', pkg: 'enum4linux-ng', category: 'discovery', defaultInstalled: false, version: '1.3.4', summary: '次世代SMB/LDAP/RPC総合列挙ツール', usage: 'enum4linux-ng -A <ip>' },
  { cmd: 'ldapdomaindump', pkg: 'ldapdomaindump', category: 'discovery', defaultInstalled: false, version: '0.9.4', summary: 'LDAP経由のADドメイン情報HTML/JSONダンプ', usage: 'ldapdomaindump <ip>' },
  { cmd: 'snmpwalk', pkg: 'snmp', category: 'discovery', defaultInstalled: false, version: '5.9.4', summary: 'SNMP MIBツリー走査によるネットワーク機器情報取得', usage: 'snmpwalk -v2c -c public <ip>' },
  { cmd: 'onesixtyone', pkg: 'onesixtyone', category: 'discovery', defaultInstalled: false, version: '0.3.3', summary: '高速SNMPコミュニティ名スキャナ', usage: 'onesixtyone <ip>' },
  { cmd: 'smtp-user-enum', pkg: 'smtp-user-enum', category: 'discovery', defaultInstalled: false, version: '1.2', summary: 'SMTP VRFY/EXPNコマンドによるユーザー名列挙', usage: 'smtp-user-enum -M VRFY -t <ip>' },

  // =========================================================================
  // 10. LATERAL MOVEMENT
  // =========================================================================
  { cmd: 'evil-winrm', pkg: 'evil-winrm', category: 'lateral_movement', defaultInstalled: true, version: '3.7', summary: 'Windows Remote Management (5985/5986) シェル接続ツール', usage: 'evil-winrm -i <ip> -u <user> -p <pass>' },
  { cmd: 'ssh', pkg: 'openssh-client', category: 'lateral_movement', defaultInstalled: true, version: '9.7p1', summary: 'セキュアシェルリモートログインクライアント', usage: 'ssh [-i key] <user>@<ip>' },
  { cmd: 'ftp', pkg: 'ftp', category: 'lateral_movement', defaultInstalled: true, version: '0.17', summary: 'FTPファイル転送・anonymousアクセスクライアント', usage: 'ftp <ip>' },
  { cmd: 'mysql', pkg: 'mariadb-client', category: 'lateral_movement', defaultInstalled: true, version: '11.4.2', summary: 'MySQL/MariaDBリモートデータベースクライアント', usage: 'mysql -h <ip> -u <user> -p' },
  { cmd: 'redis-cli', pkg: 'redis-tools', category: 'lateral_movement', defaultInstalled: true, version: '7.0.15', summary: 'Redisインメモリデータストア対話クライアント', usage: 'redis-cli -h <ip>' },
  // Installable Lateral Movement
  { cmd: 'impacket-psexec', pkg: 'python3-impacket', category: 'lateral_movement', defaultInstalled: false, version: '0.12.0', summary: 'SMB経由リモートプロセス実行 (PsExec互換)', usage: 'impacket-psexec <user>@<ip>' },
  { cmd: 'impacket-wmiexec', pkg: 'python3-impacket', category: 'lateral_movement', defaultInstalled: false, version: '0.12.0', summary: 'WMIを利用したステルス性の高いリモートシェル実行', usage: 'impacket-wmiexec <user>@<ip>' },
  { cmd: 'xfreerdp', pkg: 'freerdp2-x11', category: 'lateral_movement', defaultInstalled: false, version: '2.11.7', summary: 'FreeRDP Windowsリモートデスクトップ接続クライアント', usage: 'xfreerdp /v:<ip> /u:<user>' },
  { cmd: 'sshuttle', pkg: 'sshuttle', category: 'lateral_movement', defaultInstalled: false, version: '1.1.2', summary: 'SSH経由の透過的VPN/サブネットピボッティングツール', usage: 'sshuttle -r <user>@<ip> 172.16.0.0/24' },
  { cmd: 'ligolo-ng', pkg: 'ligolo-ng', category: 'lateral_movement', defaultInstalled: false, version: '0.6.2', summary: 'TUNインターフェース利用の高速マルチホップトンネリング', usage: 'ligolo-ng' },

  // =========================================================================
  // 11. SNIFFING & WIRELESS (Collection)
  // =========================================================================
  { cmd: 'tcpdump', pkg: 'tcpdump', category: 'collection_sniffing', defaultInstalled: true, version: '4.99.4', summary: 'コマンドラインパケットキャプチャ＆BPFフィルタ解析', usage: 'tcpdump -i eth0' },
  { cmd: 'wireshark', pkg: 'wireshark', category: 'collection_sniffing', defaultInstalled: true, version: '4.2.6', summary: 'GUIネットワークプロトコルアナライザ＆PCAP詳細解析', usage: 'wireshark' },
  { cmd: 'tshark', pkg: 'tshark', category: 'collection_sniffing', defaultInstalled: true, version: '4.2.6', summary: 'Wiresharkのターミナル版パケットダンプ/解析ツール', usage: 'tshark -i eth0' },
  // Installable Sniffing & Wireless
  { cmd: 'aircrack-ng', pkg: 'aircrack-ng', category: 'collection_sniffing', defaultInstalled: false, version: '1.7', summary: 'Wi-Fi 802.11監査・WEP/WPA-PSKキー解析スイート', usage: 'aircrack-ng capture.cap' },
  { cmd: 'wifite', pkg: 'wifite', category: 'collection_sniffing', defaultInstalled: false, version: '2.7.0', summary: '自動ワイヤレスネットワーク監査ツール', usage: 'wifite' },
  { cmd: 'kismet', pkg: 'kismet', category: 'collection_sniffing', defaultInstalled: false, version: '2023.07', summary: '無線LAN・Bluetooth・SDRパッシブスニファ/IDS', usage: 'kismet' },
  { cmd: 'reaver', pkg: 'reaver', category: 'collection_sniffing', defaultInstalled: false, version: '1.6.6', summary: 'WPS PINブルートフォースによるWPA/WPA2解析', usage: 'reaver -i wlan0mon -b <bssid>' },
  { cmd: 'bettercap', pkg: 'bettercap', category: 'collection_sniffing', defaultInstalled: false, version: '2.33.0', summary: 'MITM・BLE・Wi-Fi統合ネットワーク攻撃フレームワーク', usage: 'bettercap -iface eth0' },
  { cmd: 'ettercap', pkg: 'ettercap-text-only', category: 'collection_sniffing', defaultInstalled: false, version: '0.8.3.1', summary: 'ARPスプーフィング・中間者攻撃(MITM)スイート', usage: 'ettercap -T -q -i eth0' },
  { cmd: 'mitmproxy', pkg: 'mitmproxy', category: 'collection_sniffing', defaultInstalled: false, version: '10.4.2', summary: '対話型HTTPS傍受・リプレイプロキシ', usage: 'mitmproxy -p 8080' },
  { cmd: 'yersinia', pkg: 'yersinia', category: 'collection_sniffing', defaultInstalled: false, version: '0.8.2', summary: 'L2プロトコル(STP/CDP/DHCP/VLAN)脆弱性検証ツール', usage: 'yersinia -I' },

  // =========================================================================
  // 12. COMMAND & CONTROL
  // =========================================================================
  { cmd: 'nc', aliases: ['netcat'], pkg: 'netcat-traditional', category: 'command_control', defaultInstalled: true, version: '1.10-48', summary: 'TCP/UDP接続・ポートノッキング・バナー取得・待受', usage: 'nc -z <ip> <port>' },
  { cmd: 'ncat', pkg: 'ncat', category: 'command_control', defaultInstalled: true, version: '7.95', summary: 'Nmap製SSL/プロキシ対応高機能Netcat', usage: 'ncat -lvnp 4444' },
  { cmd: 'socat', pkg: 'socat', category: 'command_control', defaultInstalled: true, version: '1.8.0.0', summary: '双方向リレー・TTYアップグレード・ポートフォワーダ', usage: 'socat TCP-LISTEN:4444,reuseaddr,fork STDOUT' },
  { cmd: 'chisel', pkg: 'chisel', category: 'command_control', defaultInstalled: true, version: '1.10.0', summary: 'HTTP経由の高速TCP/UDP SOCKS5トンネリングツール', usage: 'chisel server -p 8000 --reverse' },
  // Installable Command & Control
  { cmd: 'dnscat2', pkg: 'dnscat2', category: 'command_control', defaultInstalled: false, version: '0.07', summary: 'DNSプロトコルを利用した暗号化C2チャネル', usage: 'dnscat2' },
  { cmd: 'iodine', pkg: 'iodine', category: 'command_control', defaultInstalled: false, version: '0.8.0', summary: 'DNSトンネリングによるIP over DNS通信', usage: 'iodine' },
  { cmd: 'villain', pkg: 'villain', category: 'command_control', defaultInstalled: false, version: '2.2.1', summary: 'マルチセッションC2リバースシェルハンドラ', usage: 'villain' },

  // =========================================================================
  // 13. FORENSICS
  // =========================================================================
  { cmd: 'foremost', pkg: 'foremost', category: 'forensics', defaultInstalled: true, version: '1.5.7', summary: 'ヘッダ/フッタシグネチャに基づくファイルカービング復元', usage: 'foremost -i <image>' },
  { cmd: 'steghide', pkg: 'steghide', category: 'forensics', defaultInstalled: true, version: '0.5.1', summary: '画像/音声ファイル内のステガノグラフィ情報抽出', usage: 'steghide extract -sf <file>' },
  { cmd: 'exiftool', pkg: 'libimage-exiftool-perl', category: 'forensics', defaultInstalled: true, version: '12.92', summary: '画像・PDF・メディアファイルのEXIFメタデータ検査', usage: 'exiftool <file>' },
  { cmd: 'autopsy', pkg: 'autopsy', category: 'forensics', defaultInstalled: true, version: '2.24', summary: 'デジタルフォレンジック・ディスクイメージ調査プラットフォーム', usage: 'autopsy' },
  { cmd: 'yara', pkg: 'yara', category: 'forensics', defaultInstalled: true, version: '4.5.1', summary: 'マルウェア・不審文字列のパターンマッチ識別エンジン', usage: 'yara <rules.yar> <target>' },
  { cmd: 'strings', pkg: 'binutils', category: 'forensics', defaultInstalled: true, version: '2.43', summary: 'バイナリファイル中の可読ASCII文字列抽出', usage: 'strings <file>' },
  // Installable Forensics
  { cmd: 'volatility3', aliases: ['vol', 'volatility'], pkg: 'volatility3', category: 'forensics', defaultInstalled: false, version: '2.7.0', summary: '次世代メモリダンプ解析・マルウェアフォレンジックフレームワーク', usage: 'volatility3 -f mem.raw windows.pslist' },
  { cmd: 'scalpel', pkg: 'scalpel', category: 'forensics', defaultInstalled: false, version: '1.60', summary: '高速ファイルカービング・削除データ復元ツール', usage: 'scalpel <image>' },
  { cmd: 'sleuthkit', aliases: ['fls', 'mmls'], pkg: 'sleuthkit', category: 'forensics', defaultInstalled: false, version: '4.12.1', summary: 'ボリューム・ファイルシステム低レベルフォレンジックCLI群', usage: 'fls <disk.img>' },
  { cmd: 'zsteg', pkg: 'zsteg', category: 'forensics', defaultInstalled: false, version: '0.2.13', summary: 'PNG/BMP画像LSBステガノグラフィ自動検出', usage: 'zsteg <image.png>' },
  { cmd: 'stegseek', pkg: 'stegseek', category: 'forensics', defaultInstalled: false, version: '0.6', summary: '超高速steghideパスフレーズ総当たりクラッカー', usage: 'stegseek <image.jpg> rockyou.txt' },
  { cmd: 'bulk-extractor', pkg: 'bulk-extractor', category: 'forensics', defaultInstalled: false, version: '2.1.1', summary: 'ディスクイメージからメール/URL/クレカ情報を高速抽出', usage: 'bulk-extractor -o out <image>' },
  { cmd: 'testdisk', pkg: 'testdisk', category: 'forensics', defaultInstalled: false, version: '7.2', summary: '破損パーティション・ブートセクタ修復ツール', usage: 'testdisk' },

  // =========================================================================
  // 14. REPORTING & SERVICES
  // =========================================================================
  { cmd: 'cherrytree', pkg: 'cherrytree', category: 'reporting_services', defaultInstalled: true, version: '1.1.4', summary: '階層型ペネトレーションテスト記録・ノートアプリ', usage: 'cherrytree' },
  // Installable Reporting & Services
  { cmd: 'dradis', pkg: 'dradis', category: 'reporting_services', defaultInstalled: false, version: '4.10.0', summary: 'チーム共有型セキュリティ診断レポーティング基盤', usage: 'dradis' },
  { cmd: 'faraday', pkg: 'python3-faraday', category: 'reporting_services', defaultInstalled: false, version: '5.8.0', summary: 'コラボレーティブ脆弱性管理・スキャン統合IDE', usage: 'faraday' },
  { cmd: 'gowitness', pkg: 'gowitness', category: 'reporting_services', defaultInstalled: false, version: '2.5.1', summary: '偵察中Webサイトの自動スクリーンショット撮影・レポート生成', usage: 'gowitness single http://<ip>' },
  { cmd: 'eyewitness', pkg: 'eyewitness', category: 'reporting_services', defaultInstalled: false, version: '20240201', summary: 'Web/RDP/VNC画面キャプチャおよびデフォルト資格情報調査', usage: 'eyewitness --web -f urls.txt' },
  { cmd: 'lynis', pkg: 'lynis', category: 'reporting_services', defaultInstalled: false, version: '3.1.1', summary: 'Linux/macOSシステム強化・脆弱性セキュリティ監査ツール', usage: 'lynis audit system' },
  { cmd: 'gvm', aliases: ['openvas'], pkg: 'gvm', category: 'reporting_services', defaultInstalled: false, version: '23.11.0', summary: 'Greenbone Vulnerability Manager (OpenVAS) 統合脆弱性管理', usage: 'gvm-start' },
  { cmd: 'chkrootkit', pkg: 'chkrootkit', category: 'reporting_services', defaultInstalled: false, version: '0.58b', summary: 'ローカルシステム上のルートキット痕跡スキャナ', usage: 'chkrootkit' },
];

export const DEFAULT_INSTALLED_PACKAGES: string[] = Array.from(
  new Set(KALI_TOOLS.filter((t) => t.defaultInstalled).map((t) => t.pkg))
);

export function findKaliTool(cmdRaw: string): KaliToolEntry | undefined {
  const lower = cmdRaw.toLowerCase();
  return KALI_TOOLS.find(
    (t) => t.cmd.toLowerCase() === lower || t.aliases?.some((a) => a.toLowerCase() === lower)
  );
}

export function resolveMetapackageTools(pkgName: string): KaliToolEntry[] | null {
  const meta = KALI_METAPACKAGES[pkgName.toLowerCase()];
  if (!meta) return null;
  if (meta.categories === 'all') return KALI_TOOLS;
  return KALI_TOOLS.filter((t) => meta.categories.includes(t.category));
}
