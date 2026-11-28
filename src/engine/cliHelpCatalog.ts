import { KALI_CATEGORIES, KaliToolEntry } from '../data/kaliTools';
import { TerminalLine } from '../types/game';
import { mkLine, txt } from './networkTools';

export type HelpMode = 'basic' | 'advanced' | 'version';

const COREUTILS_HUMAN_READABLE = new Set(['ls', 'df', 'du', 'free', 'sort']);
const HOST_FLAG_TOOLS = new Set(['nikto', 'mysql', 'redis-cli', 'medusa', 'whois']);
const SHORT_V_VERSION_TOOLS = new Set([
  'nmap',
  'ssh',
  'curl',
  'wget',
  'tshark',
  'tcpdump',
  'hydra',
  'masscan',
  'rustscan',
  'ncat',
  'socat',
  'python3',
  'python3.11',
  'arp-scan',
  'caido',
  'feroxbuster',
  'ffuf',
  'hashcat',
  'msfconsole',
]);

export function detectCliHelpMode(cmdLower: string, args: string[]): HelpMode | null {
  if (args.length === 0) return null;

  if (args.includes('-hh') || args.includes('--hh')) return 'advanced';
  if (args.includes('--help') || (cmdLower === 'nikto' && args.includes('-Help'))) return 'basic';
  if (
    args.includes('--version') ||
    args.includes('-version') ||
    (cmdLower === 'nikto' && args.includes('-Version')) ||
    (cmdLower === 'exiftool' && args.includes('-ver')) ||
    (cmdLower === 'gobuster' && args[0] === 'version')
  ) {
    return 'version';
  }
  if (cmdLower === 'gobuster' && args[0] === 'help') return 'basic';

  if (args.includes('-V') && SHORT_V_VERSION_TOOLS.has(cmdLower)) {
    return 'version';
  }

  if (args.includes('-h')) {
    if (COREUTILS_HUMAN_READABLE.has(cmdLower)) {
      return null;
    }
    if (HOST_FLAG_TOOLS.has(cmdLower)) {
      const idx = args.indexOf('-h');
      const nextVal = args[idx + 1];
      if (nextVal && !nextVal.startsWith('-')) {
        return null;
      }
      return 'basic';
    }
    if (cmdLower === 'sudo' && args[0] !== '-h') {
      return null;
    }
    return 'basic';
  }

  return null;
}

function getSqlmapHelp(mode: HelpMode): TerminalLine[] {
  const banner: TerminalLine[] = [
    txt('        ___', 'yellow'),
    txt('       __H__', 'yellow'),
    mkLine([
      { text: ' ___ ___', color: 'yellow' },
      { text: '[', color: 'white' },
      { text: ',', color: 'red' },
      { text: ']', color: 'white' },
      { text: '_____ ___ ___  ', color: 'yellow' },
      { text: '{', color: 'dim' },
      { text: '1.10.9#stable', color: 'white', bold: true },
      { text: '}', color: 'dim' },
    ]),
    mkLine([
      { text: '|_ -| . ', color: 'yellow' },
      { text: '[', color: 'white' },
      { text: ',', color: 'red' },
      { text: ']', color: 'white' },
      { text: "     | .'| . |", color: 'yellow' },
    ]),
    mkLine([
      { text: '|___|_  ', color: 'yellow' },
      { text: '[', color: 'white' },
      { text: '.', color: 'red' },
      { text: ']', color: 'white' },
      { text: '_|_|_|__,|  _|', color: 'yellow' },
    ]),
    mkLine([
      { text: '      |_|V...       |_|   ', color: 'yellow' },
      { text: 'https://sqlmap.org', color: 'cyan' },
    ]),
    txt(''),
  ];

  if (mode === 'version') {
    return [txt('1.10.9#stable')];
  }

  const lines: TerminalLine[] = [
    ...banner,
    txt('Usage: python3 sqlmap [options]', 'white', true),
    txt(''),
    txt('Options:', 'cyan', true),
    txt('  -h, --help            Show basic help message and exit'),
    txt('  -hh                   Show advanced help message and exit'),
    txt("  --version             Show program's version number and exit"),
    txt('  -v VERBOSE            Verbosity level: 0-6 (default 1)'),
    txt(''),
    txt('  Target:', 'bright-green', true),
    txt('    At least one of these options has to be provided to define the'),
    txt('    target(s)'),
    txt(''),
    txt('    -u URL, --url=URL   Target URL (e.g. "http://www.site.com/vuln.php?id=1")'),
    txt('    -g GOOGLEDORK       Process Google dork results as target URLs'),
    ...(mode === 'advanced'
      ? [
          txt('    -d DIRECT           Connection string for direct database connection'),
          txt('    -l LOGFILE          Parse target(s) from Burp or WebScarab proxy log file'),
          txt('    -m BULKFILE         Scan multiple targets given in a textual file'),
          txt('    -r REQUESTFILE      Load HTTP request from a file'),
          txt('    -c CONFIGFILE       Load options from a configuration INI file'),
        ]
      : []),
    txt(''),
    txt('  Request:', 'bright-green', true),
    txt('    These options can be used to specify how to connect to the target URL'),
    txt(''),
    txt('    --data=DATA         Data string to be sent through POST (e.g. "id=1")'),
    txt('    --cookie=COOKIE     HTTP Cookie header value (e.g. "PHPSESSID=a8d127e..")'),
    txt('    --random-agent      Use randomly selected HTTP User-Agent header value'),
    txt('    --proxy=PROXY       Use a proxy to connect to the target URL'),
    txt('    --tor               Use Tor anonymity network'),
    txt('    --check-tor         Check to see if Tor is used properly'),
    ...(mode === 'advanced'
      ? [
          txt('    --method=METHOD     Force usage of given HTTP method (e.g. PUT)'),
          txt('    --param-del=PDEL    Character used for splitting parameter values'),
          txt('    --user-agent=AGENT  HTTP User-Agent header value'),
          txt('    --host=HOST         HTTP Host header value'),
          txt('    --referer=REFERER   HTTP Referer header value'),
          txt('    -H HEADER, --header=..  Extra header (e.g. "X-Forwarded-For: 127.0.0.1")'),
          txt('    --headers=HEADERS   Extra headers (e.g. "Accept-Language: fr\\nETag: 123")'),
          txt('    --auth-type=TYPE    HTTP authentication type (Basic, Digest, Bearer, ...)'),
          txt('    --auth-cred=CRED    HTTP authentication credentials (name:password)'),
          txt('    --delay=DELAY       Delay in seconds between each HTTP request'),
          txt('    --timeout=TIMEOUT   Seconds to wait before timeout connection (default 30)'),
          txt('    --retries=RETRIES   Retries when the connection timeouts (default 3)'),
          txt('    --skip-urlencode    Skip URL encoding of payload data'),
          txt('    --csrf-token=TOKEN  Parameter used to hold anti-CSRF token'),
        ]
      : []),
    txt(''),
    ...(mode === 'advanced'
      ? [
          txt('  Optimization:', 'bright-green', true),
          txt('    These options can be used to optimize the performance of sqlmap'),
          txt(''),
          txt('    -o                  Turn on all optimization switches'),
          txt('    --predict-output    Predict common queries output'),
          txt('    --keep-alive        Use persistent HTTP(s) connections'),
          txt('    --null-connection   Retrieve page length without actual HTTP response body'),
          txt('    --threads=THREADS   Max number of concurrent HTTP(s) requests (default 1)'),
          txt(''),
        ]
      : []),
    txt('  Injection:', 'bright-green', true),
    txt('    These options can be used to specify which parameters to test for,'),
    txt('    provide custom injection payloads and optional tampering scripts'),
    txt(''),
    txt('    -p TESTPARAMETER    Testable parameter(s)'),
    txt('    --dbms=DBMS         Force back-end DBMS to provided value'),
    ...(mode === 'advanced'
      ? [
          txt('    --skip=SKIP         Skip testing for given parameter(s)'),
          txt('    --dbms-cred=CRED    DBMS authentication credentials (user:password)'),
          txt('    --os=OS             Force back-end DBMS operating system to provided value'),
          txt('    --prefix=PREFIX     Injection payload prefix string'),
          txt('    --suffix=SUFFIX     Injection payload suffix string'),
          txt('    --tamper=TAMPER     Use given script(s) for tampering injection data'),
        ]
      : []),
    txt(''),
    txt('  Detection:', 'bright-green', true),
    txt('    These options can be used to customize the detection phase'),
    txt(''),
    txt('    --level=LEVEL       Level of tests to perform (1-5, default 1)'),
    txt('    --risk=RISK         Risk of tests to perform (1-3, default 1)'),
    ...(mode === 'advanced'
      ? [
          txt('    --string=STRING     String to match when query is evaluated to True'),
          txt('    --not-string=STR    String to match when query is evaluated to False'),
          txt('    --regexp=REGEXP     Regexp to match when query is evaluated to True'),
          txt('    --code=CODE         HTTP code to match when query is evaluated to True'),
          txt('    --text-only         Compare pages based only on the textual content'),
          txt('    --titles            Compare pages based only on their titles'),
        ]
      : []),
    txt(''),
    txt('  Techniques:', 'bright-green', true),
    txt('    These options can be used to tweak testing of specific SQL injection'),
    txt('    techniques'),
    txt(''),
    txt('    --technique=TECH..  SQL injection techniques to use (default "BEUSTQ")'),
    ...(mode === 'advanced'
      ? [
          txt('    --time-sec=TIMESEC  Seconds to delay the DBMS response (default 5)'),
          txt('    --union-cols=COLS   Range of columns to test for UNION query SQL injection'),
          txt('    --union-char=CHAR   Character to use for bruteforcing number of columns'),
          txt('    --dns-domain=DOM..  Domain name used for DNS exfiltration attack'),
          txt('    --second-url=URL    Resulting page URL searched for second-order response'),
        ]
      : []),
    txt(''),
    ...(mode === 'advanced'
      ? [
          txt('  Fingerprint:', 'bright-green', true),
          txt('    -f, --fingerprint   Perform an extensive DBMS version fingerprint'),
          txt(''),
        ]
      : []),
    txt('  Enumeration:', 'bright-green', true),
    txt('    These options can be used to enumerate the back-end database'),
    txt('    management system information, structure and data contained in the'),
    txt('    tables'),
    txt(''),
    txt('    -a, --all           Retrieve everything'),
    txt('    -b, --banner        Retrieve DBMS banner'),
    txt('    --current-user      Retrieve DBMS current user'),
    txt('    --current-db        Retrieve DBMS current database'),
    txt('    --passwords         Enumerate DBMS users passwords hashes'),
    txt('    --dbs               Enumerate DBMS databases'),
    txt('    --tables            Enumerate DBMS database tables'),
    txt('    --columns           Enumerate DBMS database table columns'),
    txt('    --schema            Enumerate DBMS schema'),
    txt('    --dump              Dump DBMS database table entries'),
    txt('    --dump-all          Dump all DBMS database systems tables entries'),
    txt('    -D DB               DBMS database to enumerate'),
    txt('    -T TBL              DBMS database table(s) to enumerate'),
    txt('    -C COL              DBMS database table column(s) to enumerate'),
    ...(mode === 'advanced'
      ? [
          txt('    --hostname          Retrieve DBMS server hostname'),
          txt('    --is-dba            Detect if the DBMS current user is DBA'),
          txt('    --users             Enumerate DBMS users'),
          txt('    --privileges        Enumerate DBMS users privileges'),
          txt('    --roles             Enumerate DBMS users roles'),
          txt('    --count             Retrieve number of entries for table(s)'),
          txt('    --where=DUMPWHERE   Use WHERE condition while table dumping'),
          txt('    --sql-query=QUERY   SQL statement to be executed'),
          txt('    --sql-shell         Prompt for an interactive SQL shell'),
        ]
      : []),
    txt(''),
    ...(mode === 'advanced'
      ? [
          txt('  Brute force:', 'bright-green', true),
          txt('    --common-tables     Check existence of common tables'),
          txt('    --common-columns    Check existence of common columns'),
          txt('    --common-files      Check existence of common files'),
          txt(''),
          txt('  File system access:', 'bright-green', true),
          txt('    --file-read=FILE    Read a file from the back-end DBMS file system'),
          txt('    --file-write=FILE   Write a local file on the back-end DBMS file system'),
          txt('    --file-dest=FILE    Back-end DBMS absolute filepath to write to'),
          txt(''),
        ]
      : []),
    txt('  Operating system access:', 'bright-green', true),
    txt('    These options can be used to access the back-end database member'),
    txt('    underlying operating system'),
    txt(''),
    txt('    --os-shell          Prompt for an interactive operating system shell'),
    txt('    --os-pwn            Prompt for an OOB out-of-band shell, meterpreter or VNC'),
    ...(mode === 'advanced'
      ? [
          txt('    --os-cmd=OSCMD      Execute an operating system command'),
          txt('    --os-smbrelay       One click prompt for an OOB SMB relay attack'),
          txt('    --priv-esc          Database process user privilege escalation'),
        ]
      : []),
    txt(''),
    txt('  General:', 'bright-green', true),
    txt('    These options can be used to set some general working options'),
    txt(''),
    txt('    --batch             Never ask for user input, use the default behavior'),
    txt('    --flush-session     Flush session files for current target'),
    ...(mode === 'advanced'
      ? [
          txt('    --forms             Parse and test forms on target URL'),
          txt('    --crawl=CRAWLDEPTH  Crawl the website starting from the target URL'),
          txt('    --dump-format=FMT   Format of dumped data (CSV (default), HTML, SQLITE)'),
          txt('    --output-dir=DIR    Custom output directory path'),
          txt('    --answers=ANSWERS   Set predefined answers (e.g. "quit=N,follow=N")'),
        ]
      : []),
    txt(''),
    txt('  Miscellaneous:', 'bright-green', true),
    txt('    These options can be used to set some other miscellaneous options'),
    txt(''),
    txt('    --wizard            Simple wizard interface for beginner users'),
    ...(mode === 'advanced'
      ? [
          txt('    --list-tampers      Display list of available tamper scripts'),
          txt('    --purge             Safely remove all content from sqlmap data directory'),
          txt('    --update            Update sqlmap'),
        ]
      : [
          txt(''),
          txt("[!] to see full list of options run with '-hh'", 'yellow'),
        ]),
  ];
  return lines;
}

function getSpecificToolHelp(cmdLower: string, mode: HelpMode, tool?: KaliToolEntry): TerminalLine[] | null {
  switch (cmdLower) {
    case 'sqlmap':
      return getSqlmapHelp(mode);

    case 'nmap':
      if (mode === 'version') {
        return [
          txt('Nmap version 7.95 ( https://nmap.org )', 'cyan'),
          txt('Platform: x86_64-pc-linux-gnu'),
          txt('Compiled with: liblua-5.4.6 openssl-3.2.2 libssh2-1.11.0 libz-1.3.1 libpcre2-10.42'),
        ];
      }
      return [
        txt('Nmap 7.95 ( https://nmap.org )', 'cyan', true),
        txt('Usage: nmap [Scan Type(s)] [Options] {target specification}'),
        txt('TARGET SPECIFICATION:', 'bright-green'),
        txt('  Can pass hostnames, IP addresses, networks, etc.'),
        txt('  Ex: scanme.nmap.org, microsoft.com/24, 192.168.0.1; 10.0.0-255.1-254'),
        txt('HOST DISCOVERY:', 'bright-green'),
        txt('  -sL: List Scan - simply list targets to scan'),
        txt('  -sn: Ping Scan - disable port scan'),
        txt('  -Pn: Treat all hosts as online -- skip host discovery'),
        txt('SCAN TECHNIQUES:', 'bright-green'),
        txt('  -sS/sT/sA/sW/sM: TCP SYN/Connect()/ACK/Window/Maimon scans'),
        txt('  -sU: UDP Scan'),
        txt('  -sN/sF/sX: TCP Null, FIN, and Xmas scans'),
        txt('PORT SPECIFICATION AND SCAN ORDER:', 'bright-green'),
        txt('  -p <port ranges>: Only scan specified ports (Ex: -p22; -p1-65535; -p-)'),
        txt('  -F: Fast mode - Scan fewer ports than the default scan'),
        txt('SERVICE/VERSION DETECTION:', 'bright-green'),
        txt('  -sV: Probe open ports to determine service/version info'),
        txt('SCRIPT SCAN:', 'bright-green'),
        txt('  -sC: equivalent to --script=default'),
        txt('  --script=<Lua scripts>: <Lua scripts> is a comma separated list of scripts'),
        txt('OS DETECTION:', 'bright-green'),
        txt('  -O: Enable OS detection'),
        txt('TIMING AND PERFORMANCE:', 'bright-green'),
        txt('  -T<0-5>: Set timing template (higher is faster; -T2 stealth, -T4 aggressive)'),
        txt('OUTPUT:', 'bright-green'),
        txt('  -oN/-oX/-oS/-oG <file>: Output scan in normal, XML, s|<rIpt kIddi3, and Grepable format'),
        txt('  -oA <basename>: Output in the three major formats at once'),
        txt('MISC:', 'bright-green'),
        txt('  -A: Enable OS detection, version detection, script scanning, and traceroute'),
        txt('  -v: Increase verbosity level (use -vv or more for greater effect)'),
        txt('  -h: Print this help summary page.'),
        txt('EXAMPLES:', 'yellow'),
        txt('  nmap -v -A 10.10.1.10'),
        txt('  nmap -sS -sV -T2 -p 22,80 10.10.1.20'),
      ];

    case 'gobuster':
      if (mode === 'version') return [txt('Gobuster 3.6')];
      return [
        txt('===============================================================', 'cyan'),
        txt('Gobuster v3.6', 'cyan', true),
        txt('by OJ Reeves (@TheColonial) & Christian Mehlmauer (@firefart)', 'dim'),
        txt('===============================================================', 'cyan'),
        txt('Usage:'),
        txt('  gobuster [command]'),
        txt(''),
        txt('Available Commands:', 'bright-green'),
        txt('  dir         Uses directory/file enumeration mode'),
        txt('  dns         Uses DNS subdomain enumeration mode'),
        txt('  fuzz        Uses fuzzing mode. Replaces the keyword FUZZ in the URL, Headers and the body'),
        txt('  vhost       Uses VHOST enumeration mode (you most probably want to use the IP address as the URL)'),
        txt('  s3          Uses aws bucket enumeration mode'),
        txt('  gcs         Uses gcs bucket enumeration mode'),
        txt('  tftp        Uses TFTP enumeration mode'),
        txt('  completion  Generate the autocompletion script for the specified shell'),
        txt('  help        Help about any command'),
        txt('  version     shows the current version'),
        txt(''),
        txt('Flags:', 'bright-green'),
        txt('      --delay duration    Time each thread waits between requests (e.g. 1500ms)'),
        txt('  -h, --help              help for gobuster'),
        txt('      --no-error          Don\'t display errors'),
        txt('  -z, --no-progress       Don\'t display progress'),
        txt('  -o, --output string     Output file to write results to (defaults to stdout)'),
        txt('  -q, --quiet             Don\'t print the banner and other noise'),
        txt('  -t, --threads int       Number of concurrent threads (default 10)'),
        txt('  -w, --wordlist string   Path to the wordlist. Set to - to use STDIN.'),
        txt('  -u, --url string        The target URL (for dir/vhost/fuzz)'),
        txt('  -x, --extensions string File extension(s) to search for (e.g. php,txt,html)'),
        txt('  -k, --no-tls-validation Skip TLS certificate verification'),
        txt(''),
        txt('Use "gobuster [command] --help" for more information about a command.', 'dim'),
      ];

    case 'ffuf':
      if (mode === 'version') return [txt('ffuf version: 2.1.0-kali1')];
      return [
        txt('        /\'___\\  /\'___\\           /\'___\\', 'cyan'),
        txt('       /\\ \\__/ /\\ \\__/  __  __  /\\ \\__/', 'cyan'),
        txt('       \\ \\ ,__\\\\ \\ ,__\\/\\ \\/\\ \\ \\ \\ ,__\\', 'cyan'),
        txt('        \\ \\ \\_/ \\ \\ \\_/\\ \\ \\_\\ \\ \\ \\ \\_/', 'cyan'),
        txt('         \\ \\_\\   \\ \\_\\  \\ \\____/  \\ \\_\\', 'cyan'),
        txt('          \\/_/    \\/_/   \\/___/    \\/_/   v2.1.0', 'cyan'),
        txt(''),
        txt('Fuzz Faster U Fool - v2.1.0', 'white', true),
        txt(''),
        txt('HTTP OPTIONS:', 'bright-green'),
        txt('  -H                  Header `"Name: Value"`, separated by colon. Multiple -H flags are accepted.'),
        txt('  -X                  HTTP method to use'),
        txt('  -b                  Cookie data `"NAME1=VALUE1; NAME2=VALUE2"` for copy as curl functionality.'),
        txt('  -d                  POST data'),
        txt('  -r                  Follow redirects (default: false)'),
        txt('  -u                  Target URL'),
        txt('  -x                  Proxy URL (SOCKS5 or HTTP). For example: http://127.0.0.1:8080'),
        txt(''),
        txt('GENERAL OPTIONS:', 'bright-green'),
        txt('  -V                  Show version information. (default: false)'),
        txt('  -ac                 Automatically calibrate filtering options (default: false)'),
        txt('  -c                  Colorize output. (default: false)'),
        txt('  -h                  Show help message and exit.'),
        txt('  -mc                 Match HTTP status codes, or "all" for everything. (default: 200-299,301,302,307,401,403,405,500)'),
        txt('  -fc                 Filter HTTP status codes from response. Comma separated list of codes and ranges'),
        txt('  -fs                 Filter HTTP response size. Comma separated list of sizes and ranges'),
        txt('  -t                  Number of concurrent threads. (default: 40)'),
        txt(''),
        txt('INPUT OPTIONS:', 'bright-green'),
        txt('  -w                  Wordlist file path and (optional) keyword separated by colon. eg. "/path/to/wordlist:KEYWORD"'),
        txt('  -e                  Comma separated list of extensions. Extends FUZZ keyword.'),
        txt(''),
        txt('EXAMPLE USAGE:', 'yellow'),
        txt('  ffuf -w /usr/share/wordlists/dirb/common.txt -u http://10.10.1.10/FUZZ'),
      ];

    case 'dirb':
      if (mode === 'version') return [txt('DIRB v2.22 By The Dark Raver')];
      return [
        txt('-----------------', 'cyan'),
        txt('DIRB v2.22', 'cyan', true),
        txt('By The Dark Raver', 'dim'),
        txt('-----------------', 'cyan'),
        txt(''),
        txt('dirb <url_base> [<wordlist_file(s)>] [options]'),
        txt(''),
        txt('========================= NOTES =========================', 'bright-green'),
        txt(' <url_base> : Base URL to scan. (Use -resume for session resuming)'),
        txt(' <wordlist_file(s)> : List of wordfiles. (wordfile1,wordfile2,wordfile3...)'),
        txt(''),
        txt('======================== OPTIONS ========================', 'bright-green'),
        txt(' -a <agent_string> : Specify your custom USER_AGENT.'),
        txt(' -c <cookie_string> : Set a cookie for the HTTP request.'),
        txt(' -f : Fine tunning of NOT_FOUND (404) detection.'),
        txt(' -H <header_string> : Add a custom header to the HTTP request.'),
        txt(' -i : Use case-insensitive search.'),
        txt(' -l : Print "Location" header when found.'),
        txt(' -N <nf_code>: Ignore responses with this HTTP code.'),
        txt(' -o <output_file> : Save output to disk.'),
        txt(' -p <proxy[:port]> : Use this proxy. (Default port is 1080)'),
        txt(' -r : Don\'t search recursively.'),
        txt(' -S : Silent Mode. Don\'t show tested words. (For dumb terminals)'),
        txt(' -w : Don\'t stop on WARNING messages.'),
        txt(' -X <extensions> : Append each word with this extensions.'),
        txt(' -z <millisecs> : Add a milliseconds delay to not cause excessive Flood.'),
        txt(''),
        txt('======================== EXAMPLES =======================', 'yellow'),
        txt(' dirb http://10.10.1.10/ /usr/share/wordlists/dirb/common.txt'),
      ];

    case 'wfuzz':
      if (mode === 'version') return [txt('wfuzz 3.1.0')];
      return [
        txt('********************************************************', 'cyan'),
        txt('* Wfuzz 3.1.0 - The Web Fuzzer                         *', 'cyan', true),
        txt('********************************************************', 'cyan'),
        txt(''),
        txt('Usage: wfuzz [options] -z payload,params <url>'),
        txt(''),
        txt('Options:', 'bright-green'),
        txt('  -h/--help               : This help'),
        txt('  --hh                    : Advanced help'),
        txt('  --version               : Wfuzz version details'),
        txt('  -c                      : Output with colors'),
        txt('  -v                      : Verbose information'),
        txt('  -t N                    : Specify the number of concurrent connections (10 default)'),
        txt('  -w wordlist             : Specify a wordlist file (alias for -z file,wordlist)'),
        txt('  -z payload[,params]     : Specify a payload for each FUZZ keyword used in the form of name[,parameters]'),
        txt('  -H "Header: Value"      : Use headers (ex: "Host:example.com")'),
        txt('  -b cookie               : Specify a cookie for the requests'),
        txt('  -d postdata             : Use post data (ex: "id=FUZZ&catalogue=1")'),
        txt('  -X method               : Specify an HTTP method for the request (ie. HEAD or FUZZ)'),
        txt('  --hc/hl/hw/hh N[,N]+    : Hide responses with the specified code/lines/words/chars'),
        txt('  --sc/sl/sw/sh N[,N]+    : Show responses with the specified code/lines/words/chars'),
        txt(''),
        txt('Example:', 'yellow'),
        txt('  wfuzz -c -w /usr/share/wordlists/dirb/common.txt --hc 404 http://10.10.1.10/FUZZ'),
      ];

    case 'nikto':
      if (mode === 'version') return [txt('Nikto main 2.5.0')];
      return [
        txt('- Nikto v2.5.0', 'cyan', true),
        txt('---------------------------------------------------------------------------', 'cyan'),
        txt('   Usage: nikto [options]', 'white', true),
        txt(''),
        txt('       -ask+               Whether to ask about submitting updates'),
        txt('       -Cgidirs+           Scan these CGI dirs: "none", "all", or values like "/cgi/ /cgi-a/"'),
        txt('       -config+            Use this config file'),
        txt('       -Display+           Turn on/off display outputs (1,2,3,4,D,E,P,S,V)'),
        txt('       -evasion+           Encoding technique (1-8, A, B)'),
        txt('       -Format+            Save file (-o) format (csv, htm, nbe, sql, txt, xml)'),
        txt('       -Help               Extended help information'),
        txt('       -host+              Target host/URL'),
        txt('       -id+                Host authentication to use, format is id:pass or id:pass:realm'),
        txt('       -maxtime+           Maximum testing time per host (e.g., 1h, 60m, 3600s)'),
        txt('       -nolookup           Disables DNS lookups'),
        txt('       -output+            Write output to this file'),
        txt('       -Pause+             Pause between tests (seconds)'),
        txt('       -port+              Port to use (default 80)'),
        txt('       -ssl                Force ssl mode on port'),
        txt('       -Tuning+            Scan tuning (0-9, a, b, c, x)'),
        txt('       -timeout+           Timeout for requests (default 10 seconds)'),
        txt('       -useragent          Overwrites the default useragent'),
        txt('       -Version            Print plugin and database versions'),
        txt(''),
        txt('   + requires a value', 'dim'),
        txt('   Example: nikto -h http://10.10.1.10', 'yellow'),
      ];

    case 'wpscan':
      if (mode === 'version') return [txt('WPScan v3.8.27')];
      return [
        txt('_______________________________________________________________', 'cyan'),
        txt('         __          _______   _____', 'cyan'),
        txt('         \\ \\        / /  __ \\ / ____|', 'cyan'),
        txt('          \\ \\  /\\  / /| |__) | (___   ___  __ _ _ __', 'cyan'),
        txt("           \\ \\/  \\/ / |  ___/ \\___ \\ / __|/ _` | '_ \\", 'cyan'),
        txt('            \\  /\\  /  | |     ____) | (__| (_| | | | |', 'cyan'),
        txt('             \\/  \\/   |_|    |_____/ \\___|\\__,_|_| |_|', 'cyan'),
        txt(''),
        txt('         WordPress Security Scanner by the WPScan Team', 'white'),
        txt('                         Version 3.8.27', 'dim'),
        txt('_______________________________________________________________', 'cyan'),
        txt(''),
        txt('Usage: wpscan [options]', 'white', true),
        txt('        --url URL                 The URL of the blog to scan'),
        txt('    -h, --help                    Display the simple help and exit'),
        txt('        --hh                      Display the full help and exit'),
        txt('        --version                 Display the version and exit'),
        txt('    -v, --verbose                 Verbose mode'),
        txt('    -o, --output FILE             Output to FILE'),
        txt('    -f, --format FORMAT           Output results in the format supplied (cli, json)'),
        txt('        --detection-mode MODE     Default: mixed (mixed, passive, aggressive)'),
        txt('    -e, --enumerate [OPTS]        Enumeration: vp, ap, p, vt, at, t, tt, cb, dbe, u, m'),
        txt('    -P, --passwords FILE-PATH     List of passwords to use during the password attack'),
        txt('    -U, --usernames LIST          List of usernames to use during the password attack'),
        txt('        --api-token TOKEN         The WPScan API Token to display vulnerability data'),
        txt('        --random-user-agent       Use a random user-agent for each scan'),
        txt('        --disable-tls-checks      Disables SSL/TLS certificate verification'),
      ];

    case 'nuclei':
      if (mode === 'version') return [txt('[INF] Nuclei Engine Version: v3.2.9')];
      return [
        txt('                     __     _', 'cyan'),
        txt('   ____  __  _______/ /__  (_)', 'cyan'),
        txt('  / __ \\/ / / / ___/ / _ \\/ /', 'cyan'),
        txt(' / / / / /_/ / /__/ /  __/ /', 'cyan'),
        txt('/_/ /_/\\__,_/\\___/_/\\___/_/   v3.2.9', 'cyan'),
        txt(''),
        txt('Nuclei is a fast, template based vulnerability scanner focusing'),
        txt('on extensive configurability, massive extensibility and ease of use.'),
        txt(''),
        txt('Usage:'),
        txt('  nuclei [flags]', 'white', true),
        txt(''),
        txt('TARGET:', 'bright-green'),
        txt('   -u, -target string[]       target URLs/hosts to scan'),
        txt('   -l, -list string           path to file containing a list of target URLs/hosts to scan'),
        txt('TEMPLATES:', 'bright-green'),
        txt('   -t, -templates string[]    list of template or template directory to run'),
        txt('   -tags string[]             templates to run based on tags (cve, sqli, lfi, rce)'),
        txt('   -s, -severity value[]      templates to run based on severity (info, low, medium, high, critical)'),
        txt('OUTPUT:', 'bright-green'),
        txt('   -o, -output string         output file to write found issues/vulnerabilities'),
        txt('   -silent                    display findings only'),
        txt('   -v, -verbose               show verbose output'),
        txt('   -version                   show nuclei version'),
      ];

    case 'hydra':
      if (mode === 'version') return [txt('Hydra v9.5 (c) 2023 by van Hauser/THC & David Maciejak')];
      return [
        txt('Hydra v9.5 (c) 2023 by van Hauser/THC & David Maciejak - Please do not use in military or secret service organizations, or for illegal purposes.', 'cyan'),
        txt(''),
        txt('Syntax: hydra [[[-l LOGIN|-L FILE] [-p PASS|-P FILE]] | [-C FILE]] [-e nsr] [-o FILE] [-t TASKS] [-M FILE [-T TASKS]] [-w TIME] [-W TIME] [-f] [-s PORT] [-x MIN:MAX:CHARSET] [-c TIME] [-ISOuvVd46] [service://server[:PORT][/OPT]]', 'white', true),
        txt(''),
        txt('Options:', 'bright-green'),
        txt('  -R        restore a previous aborted/crashed session'),
        txt('  -S        perform an SSL connect'),
        txt('  -s PORT   if the service is on a different default port, define it here'),
        txt('  -l LOGIN or -L FILE  login with LOGIN name, or load several logins from FILE'),
        txt('  -p PASS  or -P FILE  try password PASS, or load several passwords from FILE'),
        txt('  -x MIN:MAX:CHARSET   password bruteforce generation'),
        txt('  -e nsr    try "n" null password, "s" login as pass and/or "r" reversed login'),
        txt('  -u        loop around users, not passwords (effective! implied with -x)'),
        txt('  -f / -F   exit when a login/pass pair is found (-M: -f per host, -F global)'),
        txt('  -t TASKS  run TASKS number of connects in parallel per target (default: 16)'),
        txt('  -w / -W TIME  wait time for a response (32) / between connects per thread (0)'),
        txt('  -v / -V   verbose mode / show login+pass for each attempt'),
        txt('  -h        more command line options'),
        txt(''),
        txt('Supported services: ssh ftp http-get http-post-form smb mysql postgres rdp vnc telnet ...', 'dim'),
        txt('Example: hydra -l devuser -P /usr/share/wordlists/rockyou.txt ssh://10.10.1.20', 'yellow'),
      ];

    case 'john':
      if (mode === 'version') return [txt('John the Ripper 1.9.0-jumbo-1 OMP [linux-gnu 64-bit x86_64 AVX2 AC]')];
      return [
        txt('John the Ripper 1.9.0-jumbo-1 OMP [linux-gnu 64-bit x86_64 AVX2 AC]', 'cyan', true),
        txt('Copyright (c) 1996-2019 by Solar Designer and others', 'dim'),
        txt('Usage: john [OPTIONS] [PASSWORD-FILES]', 'white', true),
        txt('--single[=SECTION]        "single crack" mode, using default or named rules'),
        txt('--wordlist[=FILE] --stdin wordlist mode, read words from FILE or stdin'),
        txt('                  --pipe  like --stdin, but bulk reads, and allows rules'),
        txt('--rules[=SECTION]         enable word mangling rules for wordlist mode'),
        txt('--incremental[=MODE]      "incremental" mode [using section MODE]'),
        txt('--mask[=MASK]             mask mode using MASK'),
        txt('--show[=LEFT]             show cracked passwords [if =LEFT, then uncracked]'),
        txt('--test[=TIME]             run tests and benchmarks for TIME seconds each'),
        txt('--users=[-]LOGIN|UID[,..] [do not] load this (these) user(s) only'),
        txt('--format=NAME             force hash of type NAME'),
        txt('--list=WHAT               list capabilities, see --list=help or doc/OPTIONS'),
      ];

    case 'hashcat':
      if (mode === 'version') return [txt('v6.2.6')];
      return [
        txt('hashcat (v6.2.6) starting in help mode', 'cyan', true),
        txt(''),
        txt('Usage: hashcat [options]... hash|hashfile|hccapxfile [dictionary|mask|directory]...', 'white', true),
        txt(''),
        txt('- [ Options ] -', 'bright-green'),
        txt('  -m, --hash-type=NUM          Hash-type, see references below (0=MD5, 100=SHA1, 1000=NTLM, 1800=sha512crypt)'),
        txt('  -a, --attack-mode=NUM        Attack-mode (0=Straight, 1=Combination, 3=Brute-force, 6=Hybrid)'),
        txt('  -V, --version                Print version'),
        txt('  -h, --help                   Print help'),
        txt('      --quiet                  Suppress output'),
        txt('      --show                   Compare hashlist with potfile; show cracked hashes'),
        txt('      --username               Enable ignoring of usernames in hashfile'),
        txt('  -r, --rules-file=FILE        Multiple rules applied to each word'),
        txt('  -o, --output-file=FILE       Output-file for recovered hashes'),
        txt('      --force                  Ignore warnings'),
        txt(''),
        txt('Example: hashcat -m 0 hashes.txt /usr/share/wordlists/rockyou.txt', 'yellow'),
      ];

    case 'msfconsole':
      if (mode === 'version') return [txt('Framework Version: 6.4.18-dev')];
      return [
        txt('       =[ metasploit v6.4.18-dev                          ]', 'cyan'),
        txt('+ -- --=[ 2438 exploits - 1255 auxiliary - 429 post       ]'),
        txt('+ -- --=[ 1468 payloads - 47 encoders - 11 nops           ]'),
        txt(''),
        txt('Usage: msfconsole [options]', 'white', true),
        txt('Common options:', 'bright-green'),
        txt('    -E, --environment ENVIRONMENT  Set Rails environment, defaults to RAIL_ENV environment variable'),
        txt('    -m, --module-path DIRECTORY    Load an additional module path'),
        txt('    -o, --output FILE              Output to the specified file'),
        txt('    -p, --plugin PLUGIN            Load a plugin on startup'),
        txt('    -q, --quiet                    Do not print the banner on startup'),
        txt('    -r, --resource FILE            Execute the specified resource file (- for stdin)'),
        txt('    -x, --execute-command COMMAND  Execute the specified console commands (use ; for multiples)'),
        txt('    -v, -V, --version              Show version'),
        txt('    -h, --help                     Show this message'),
      ];

    case 'msfvenom':
      if (mode === 'version') return [txt('Framework Version: 6.4.18-dev')];
      return [
        txt('MsfVenom - a Metasploit standalone payload generator.', 'cyan', true),
        txt('Also a replacement for msfpayload and msfencode.'),
        txt('Usage: /usr/bin/msfvenom [options] <var=val>', 'white', true),
        txt('Example: /usr/bin/msfvenom -p windows/meterpreter/reverse_tcp LHOST=<IP> -f exe -o payload.exe', 'yellow'),
        txt(''),
        txt('Options:', 'bright-green'),
        txt('    -l, --list            <type>     List all modules for [type]. Types are: payloads, encoders, nops, platforms, archs, encrypt, formats, all'),
        txt('    -p, --payload         <payload>  Payload to use (--list payloads to list, --list-options for arguments). Specify \'-\' or STDIN for custom'),
        txt('    -f, --format          <format>   Output format (use --list formats to list)'),
        txt('    -e, --encoder         <encoder>  The encoder to use'),
        txt('    -a, --arch            <arch>     The architecture to use for --payload and --encoders (use --list archs to list)'),
        txt('        --platform        <platform> The platform for --payload (use --list platforms to list)'),
        txt('    -b, --bad-chars       <list>     Characters to avoid example: \'\\x00\\xff\''),
        txt('    -i, --iterations      <count>    The number of times to encode the payload'),
        txt('    -o, --out             <path>     Save the payload to a file'),
        txt('    -h, --help                       Show this message'),
      ];

    case 'searchsploit':
      if (mode === 'version') return [txt('searchsploit (Exploit-DB 2024.08)')];
      return [
        txt('  Usage: searchsploit [options] term1 [term2] ... [termN]', 'cyan', true),
        txt(''),
        txt('==========', 'bright-green'),
        txt(' Examples ', 'bright-green', true),
        txt('==========', 'bright-green'),
        txt('  searchsploit afd windows local'),
        txt('  searchsploit -t oracle windows'),
        txt('  searchsploit -p 39446'),
        txt('  searchsploit linux kernel 3.2 --exclude="(PoC)|/dos/"'),
        txt('  searchsploit -s Apache 2.4.49'),
        txt(''),
        txt('=========', 'bright-green'),
        txt(' Options ', 'bright-green', true),
        txt('=========', 'bright-green'),
        txt('## Search Terms'),
        txt('   -c, --case     [term]      Perform a case-sensitive search (Default is inSensitive)'),
        txt('   -e, --exact    [term]      Perform an EXACT & order match on exploit title'),
        txt('   -s, --strict               Perform a strict search, so input values must exist'),
        txt('   -t, --title    [term]      Search JUST the exploit title (Default is title AND the file\'s path)'),
        txt('## Output'),
        txt('   -j, --json     [term]      Show result in JSON format'),
        txt('   -w, --www      [term]      Show URLs to Exploit-DB.com rather than the local path'),
        txt('   -x, --examine  [EDB-ID]    Examine (opens) the exploit using $PAGER'),
        txt('   -m, --mirror   [EDB-ID]    Mirror (copies) an exploit to the current working directory'),
        txt('   -h, --help                 Show this help screen'),
      ];

    case 'commix':
      if (mode === 'version') return [txt('commix v3.9')];
      return [
        txt('                                       __', 'yellow'),
        txt('   ___   ___     ___ ___     ___ ___ /\\_\\   __  _', 'yellow'),
        txt("  /'___\\ / __`\\ /' __` __`\\ /' __` __`\\/\\ \\ /\\ \\/'\\", 'yellow'),
        txt(' /\\ \\__//\\ \\L\\ \\/\\ \\/\\ \\/\\ \\/\\ \\/\\ \\/\\ \\ \\ \\\\/>  </', 'yellow'),
        txt(' \\ \\____\\ \\____/\\ \\_\\ \\_\\ \\_\\ \\_\\ \\_\\ \\_\\ \\_\\/\\_/\\_\\', 'yellow'),
        txt('  \\/____/\\/___/  \\/_/\\/_/\\/_/\\/_/\\/_/\\/_/\\/_/\\//\\/_/', 'yellow'),
        txt('  +-- Automated All-in-One OS Command Injection Exploitation Tool --+ v3.9', 'cyan'),
        txt(''),
        txt('Usage: python3 commix.py [options]', 'white', true),
        txt('Options:', 'bright-green'),
        txt('  -h, --help            Show help and exit.'),
        txt('  --version             Show version number and exit.'),
        txt('  -u URL, --url=URL     Target URL.'),
        txt('  --data=DATA           Data string to be sent through POST.'),
        txt('  --cookie=COOKIE       HTTP Cookie header value.'),
        txt('  --os-cmd=OS_CMD       Execute a single operating system command.'),
        txt('  --batch               Never ask for user input, use the default behaviour.'),
        txt('  --level=LEVEL         Level of tests to perform (1-3, Default: 1).'),
      ];

    case 'netexec':
    case 'nxc':
      if (mode === 'version') return [txt('1.2.0 - SmoothCriminal')];
      return [
        txt('usage: nxc [-h] [--version] [-t THREADS] [--timeout TIMEOUT] [--jitter INTERVAL] [--verbose] [--debug] [--no-progress] {smb,winrm,ssh,ldap,mssql,ftp,rdp,wmi,vnc} ...', 'cyan'),
        txt(''),
        txt('  NetExec - The Network Execution Tool (v1.2.0)', 'white', true),
        txt(''),
        txt('options:', 'bright-green'),
        txt('  -h, --help            show this help message and exit'),
        txt('  --version             Display nxc version'),
        txt('  -t, --threads THREADS set how many concurrent threads to use (default: 100)'),
        txt('  --verbose             enable verbose output'),
        txt(''),
        txt('protocols:', 'bright-green'),
        txt('  {smb,winrm,ssh,ldap,mssql,ftp,rdp,wmi,vnc}'),
        txt('    smb                 own stuff using SMB'),
        txt('    winrm               own stuff using WINRM'),
        txt('    ssh                 own stuff using SSH'),
        txt('    ldap                own stuff using LDAP'),
        txt('    mssql               own stuff using MSSQL'),
        txt('    ftp                 own stuff using FTP'),
      ];

    case 'responder':
      if (mode === 'version') return [txt('Responder 3.1.4.0')];
      return [
        txt('                                         __', 'cyan'),
        txt('  .----.-----.-----.-----.-----.-----.--|  |.-----.----.', 'cyan'),
        txt('  |   _|  -__|__ --|  _  |  _  |     |  _  ||  -__|   _|', 'cyan'),
        txt('  |__| |_____|_____|   __|_____|__|__|_____||_____|__|', 'cyan'),
        txt('                   |__|   NBT-NS, LLMNR & MDNS Responder 3.1.4.0', 'white'),
        txt(''),
        txt('Usage: responder -I eth0 [OPTIONS]', 'white', true),
        txt('Options:', 'bright-green'),
        txt('  --version             show program\'s version number and exit'),
        txt('  -h, --help            show this help message and exit'),
        txt('  -A, --analyze         Analyze mode. This option allows you to see NBT-NS, BROWSER, LLMNR requests without responding.'),
        txt('  -I eth0, --interface=eth0  Network interface to use'),
        txt('  -w, --wpad            Start the WPAD rogue proxy server. Default value is False'),
        txt('  -d, --DHCP            Enable answers for DHCP broadcast requests.'),
        txt('  -v, --verbose         Increase verbosity.'),
      ];

    case 'feroxbuster':
      if (mode === 'version') return [txt('feroxbuster 2.10.4')];
      return [
        txt(' ___  ___  __   __     __      __         __   ___', 'cyan'),
        txt('|__  |__  |__) /  \\ \\_/ |__) | /__` |    |  \\ |__ ', 'cyan'),
        txt('|    |___ |  \\ \\__/ / \\ |__) | .__/ |    |__/ |___  v2.10.4', 'cyan'),
        txt(''),
        txt('A fast, simple, recursive content discovery tool written in Rust.', 'white'),
        txt(''),
        txt('Usage: feroxbuster [OPTIONS]', 'white', true),
        txt('Options:', 'bright-green'),
        txt('  -u, --url <URL>                    The target URL (required, unless [--stdin || --resume-from] used)'),
        txt('  -w, --wordlist <FILE>              Path to the wordlist'),
        txt('  -t, --threads <THREADS>            Number of concurrent threads (default: 50)'),
        txt('  -x, --extensions <FILE_EXTENSION>  File extension(s) to search for (e.g. -x php -x pdf js)'),
        txt('  -n, --no-recursion                 Do not scan recursively'),
        txt('  -d, --depth <RECURSION_DEPTH>      Maximum recursion depth (default: 4)'),
        txt('  -s, --status-codes <STATUS_CODE>   Status Codes to include (allow list)'),
        txt('  -C, --filter-status <STATUS_CODE>  Status Codes to filter out (deny list)'),
        txt('  -k, --insecure                     Disables TLS certificate validation'),
        txt('  -h, --help                         Print help (see more with \'--help\')'),
        txt('  -V, --version                      Print version'),
      ];

    case 'curl':
      if (mode === 'version') return [txt('curl 8.8.0 (x86_64-pc-linux-gnu) libcurl/8.8.0 OpenSSL/3.2.2 zlib/1.3.1')];
      return [
        txt('Usage: curl [options...] <url>', 'cyan', true),
        txt(' -d, --data <data>           HTTP POST data'),
        txt(' -f, --fail                  Fail fast with no output on HTTP errors'),
        txt(' -h, --help <category>       Get help for commands'),
        txt(' -H, --header <header/@file> Pass custom header(s) to server'),
        txt(' -i, --include               Include protocol response headers in the output'),
        txt(' -I, --head                  Show document info only'),
        txt(' -k, --insecure              Allow insecure server connections'),
        txt(' -L, --location              Follow redirects'),
        txt(' -o, --output <file>         Write to file instead of stdout'),
        txt(' -s, --silent                Silent mode'),
        txt(' -u, --user <user:password>  Server user and password'),
        txt(' -v, --verbose               Make the operation more talkative'),
        txt(' -V, --version               Show version number and quit'),
        txt(' -X, --request <method>      Specify request method to use'),
        txt('     --path-as-is            Do not squash .. sequences in URL path'),
      ];

    case 'wget':
      if (mode === 'version') return [txt('GNU Wget 1.24.5 built on linux-gnu.')];
      return [
        txt('GNU Wget 1.24.5, a non-interactive network retriever.', 'cyan', true),
        txt('Usage: wget [OPTION]... [URL]...'),
        txt(''),
        txt('Startup:', 'bright-green'),
        txt('  -V,  --version                   display the version of Wget and exit'),
        txt('  -h,  --help                      print this help'),
        txt('  -b,  --background                go to background after startup'),
        txt('Download:', 'bright-green'),
        txt('  -O,  --output-document=FILE      write documents to FILE'),
        txt('  -q,  --quiet                     quiet (no output)'),
        txt('  -r,  --recursive                 specify recursive download'),
        txt('  -np, --no-parent                 don\'t ascend to the parent directory'),
        txt('       --no-check-certificate      don\'t validate the server\'s certificate'),
      ];

    case 'dig':
      if (mode === 'version') return [txt('DiG 9.19.24-Debian')];
      return [
        txt('Usage:  dig [@global-server] [domain] [q-type] [q-class] {q-opt}', 'cyan', true),
        txt('            {global-d-opt} host [@local-server] {local-d-opt}'),
        txt('            [ host [@local-server] {local-d-opt} [...]]'),
        txt('Where:  domain    is in the Domain Name System'),
        txt('        q-class  is one of (in,hs,ch,...) [default: in]'),
        txt('        q-type   is one of (a,any,mx,ns,soa,hinfo,axfr,txt,...) [default:a]'),
        txt('        q-opt    is one of:'),
        txt('                 -x dot-notation     (shortcut for reverse lookups)'),
        txt('                 -p port             (specify port number)'),
        txt('                 +short              (short answer format)'),
        txt('                 +trace              (trace delegation down from root)'),
        txt('Example: dig @10.10.1.70 AXFR corp.local', 'yellow'),
      ];

    case 'ssh':
      if (mode === 'version') return [txt('OpenSSH_9.7p1 Debian-7, OpenSSL 3.2.2 4 Jun 2024')];
      return [
        txt('usage: ssh [-46AaCfGgKkMNnqsTtVvXxYy] [-B bind_interface] [-b bind_address]', 'cyan'),
        txt('           [-c cipher_spec] [-D [bind_address:]port] [-E log_file]'),
        txt('           [-e escape_char] [-F configfile] [-I pkcs11] [-i identity_file]'),
        txt('           [-J destination] [-L address] [-l login_name] [-m mac_spec]'),
        txt('           [-O ctl_cmd] [-o option] [-p port] [-R address] [-S ctl_path]'),
        txt('           [-W host:port] [-w local_tun[:remote_tun]] destination [command [argument ...]]'),
        txt('Lab quick flags: -i <key_file> -p <port> -P <password>', 'yellow'),
      ];

    case 'nc':
    case 'netcat':
      if (mode === 'version') return [txt('OpenBSD netcat (Debian patchlevel 1.226-1.1)')];
      return [
        txt('OpenBSD netcat (Debian patchlevel 1.226-1.1)', 'cyan'),
        txt('usage: nc [-46CDdFhklNnrStUuvZz] [-I length] [-i interval] [-M ttl]'),
        txt('          [-m minttl] [-O length] [-P proxy_username] [-p source_port]'),
        txt('          [-q seconds] [-s sourceaddr] [-T keyword] [-V rtable] [-W recvlimit]'),
        txt('          [-w timeout] [-X proxy_protocol] [-x proxy_address[:port]]'),
        txt('          [destination] [port]'),
        txt('  -z   Zero-I/O mode (used for scanning / port knocking)', 'bright-green'),
        txt('  -l   Listen mode, for inbound connects'),
        txt('  -v   Verbose'),
      ];

    case 'ncat':
      if (mode === 'version') return [txt('Ncat: Version 7.95 ( https://nmap.org/ncat )')];
      return [
        txt('Ncat 7.95 ( https://nmap.org/ncat )', 'cyan', true),
        txt('Usage: ncat [options] [hostname] [port]'),
        txt('  -l, --listen               Bind and listen for incoming connections'),
        txt('  -p, --source-port port     Specify source port to use'),
        txt('  -v, --verbose              Set verbosity level (can be used several times)'),
        txt('  -n, --nodns                Do not resolve hostnames via DNS'),
        txt('  -e, --exec <command>       Executes the given command'),
        txt('      --ssl                  Connect or listen with SSL'),
        txt('  -h, --help                 Display this help screen'),
        txt('      --version              Display Ncat\'s version information and exit'),
      ];

    case 'masscan':
      if (mode === 'version') return [txt('Masscan version 1.3.2')];
      return [
        txt('MASSCAN - Mass IP port scanner (v1.3.2)', 'cyan', true),
        txt('usage: masscan -p80,8000-8100 10.0.0.0/8 --rate=10000'),
        txt('  -p <ports>     ports to scan (e.g. -p80,443 or -p0-65535)'),
        txt('  --rate <pps>   packets per second transmit rate'),
        txt('  --banners      grab banners from open ports'),
        txt('  -e <ifname>    network interface to use'),
        txt('  -oJ <file>     output results in JSON format'),
        txt('  -h, --help     show this help screen'),
      ];

    case 'rustscan':
      if (mode === 'version') return [txt('rustscan 2.3.0')];
      return [
        txt('RustScan: The Modern Port Scanner (v2.3.0)', 'cyan', true),
        txt('Find all open ports quickly and pipe them into Nmap automatically.'),
        txt(''),
        txt('USAGE: rustscan [OPTIONS] [-- <COMMAND>...]'),
        txt('  -a, --addresses <ADDRESSES>...  Comma-separated list of CIDRs, IPs, or hosts'),
        txt('  -p, --ports <PORTS>...          Comma-separated list of ports to scan'),
        txt('  -r, --range <RANGE>             A range of ports with format start-end (e.g. 1-1000)'),
        txt('  -b, --batch-size <BATCH_SIZE>   The batch size for port scanning (default: 4500)'),
        txt('  -t, --timeout <TIMEOUT>         Timeout in milliseconds before port is assumed closed (default: 1500)'),
        txt('  -u, --ulimit <ULIMIT>           Automatically ups the ULIMIT with the value you provided'),
        txt('  -h, --help                      Print help'),
        txt('  -V, --version                   Print version'),
      ];

    case 'gdb':
      if (mode === 'version') return [txt('GNU gdb (Debian 15.1-1) 15.1')];
      return [
        txt('This is the GNU debugger (GDB 15.1).', 'cyan', true),
        txt('Usage: gdb [options] [executable-file [core-file or process-id]]'),
        txt('Selection of debuggee and its files:', 'bright-green'),
        txt('  -q, --quiet, --silent      Do not print introductory and copyright messages.'),
        txt('  -ex, --eval-command=CMD    Execute a single GDB command.'),
        txt('  -x, --command=FILE         Execute GDB commands from FILE.'),
        txt('  -p, --pid=PID              Attach to running process PID.'),
        txt('  -h, --help                 Print this message and then exit.'),
        txt('  -v, --version              Print version information and then exit.'),
      ];

    case 'radare2':
    case 'r2':
      if (mode === 'version') return [txt('radare2 5.9.4 0 @ linux-x86-64')];
      return [
        txt('Usage: radare2 [-ACdfLMnNqStuvwzX] [-P patch] [-p prj] [-a arch] [-b bits] [-i file]', 'cyan'),
        txt('               [-s addr] [-B baddr] [-m maddr] [-c cmd] [-e k=v] file|pid|-|--|=', 'cyan'),
        txt(' -a [arch]    set asm.arch'),
        txt(' -A           run \'aaa\' command to analyze all referenced code'),
        txt(' -b [bits]    set asm.bits'),
        txt(' -d           debug the executable \'file\' or running process \'pid\''),
        txt(' -q           quiet mode (no prompt) and quit after -i'),
        txt(' -w           open file in write mode'),
        txt(' -v           show radare2 version'),
        txt(' -h           show help message'),
      ];

    case 'binwalk':
      if (mode === 'version') return [txt('Binwalk v2.3.4')];
      return [
        txt('Binwalk v2.3.4', 'cyan', true),
        txt('Craig Heffner, ReFirmLabs', 'dim'),
        txt(''),
        txt('Usage: binwalk [OPTIONS] [FILE1] [FILE2] [FILE3] ...'),
        txt('Signature Scan Options:', 'bright-green'),
        txt('    -B, --signature              Scan target file(s) for common file signatures'),
        txt('    -R, --raw=<str>              Scan target file(s) for the specified sequence of bytes'),
        txt('    -A, --opcodes                Scan target file(s) for common executable opcode signatures'),
        txt('Extraction Options:', 'bright-green'),
        txt('    -e, --extract                Automatically extract known file types'),
        txt('    -M, --matryoshka             Recursively scan extracted files'),
        txt('    -C, --directory=<str>        Extract files/folders to a custom directory'),
        txt('Entropy Analysis Options:', 'bright-green'),
        txt('    -E, --entropy                Calculate file entropy'),
        txt('    -h, --help                   Show help output'),
      ];

    case 'mysql':
      if (mode === 'version') return [txt('mysql from 11.4.2-MariaDB, client 15.2 for debian-linux-gnu (x86_64)')];
      return [
        txt('mysql from 11.4.2-MariaDB, client 15.2 for debian-linux-gnu (x86_64)', 'cyan', true),
        txt('Usage: mysql [OPTIONS] [database]'),
        txt('  -h, --host=name     Connect to host.'),
        txt('  -u, --user=name     User for login if not current user.'),
        txt('  -p, --password[=name] Password to use when connecting to server.'),
        txt('  -P, --port=#        Port number to use for connection (default 3306).'),
        txt('  -e, --execute=name  Execute command and quit.'),
        txt('  -D, --database=name Database to use.'),
        txt('  -V, --version       Output version information and exit.'),
        txt('  -?, --help          Display this help and exit.'),
      ];

    case 'redis-cli':
      if (mode === 'version') return [txt('redis-cli 7.0.15')];
      return [
        txt('redis-cli 7.0.15', 'cyan', true),
        txt('Usage: redis-cli [OPTIONS] [cmd [arg [arg ...]]]'),
        txt('  -h <hostname>      Server hostname (default: 127.0.0.1).'),
        txt('  -p <port>          Server port (default: 6379).'),
        txt('  -a <password>      Password to use when connecting to the server.'),
        txt('  -n <db>            Database number.'),
        txt('  --scan             List all keys using the SCAN command.'),
        txt('  --help             Output this help and exit.'),
        txt('  -v, --version      Output version and exit.'),
      ];

    case 'ip':
      if (mode === 'version') return [txt('ip utility, iproute2-6.9.0')];
      return [
        txt('Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }', 'cyan'),
        txt('       ip [ -force ] -batch filename'),
        txt('where  OBJECT := { address | addrlabel | fou | help | ila | ioam | l2tp | link |'),
        txt('                   macsec | maddress | monitor | mptcp | mroute | mrule |'),
        txt('                   neighbor | neighbour | netconf | netns | nexthop | ntable |'),
        txt('                   route | rule | sr | stats | tap | tcpmetrics | token | tunnel |'),
        txt('                   tuntap | vrf | xfrm }'),
        txt('       OPTIONS := { -V[ersion] | -s[tatistics] | -d[etails] | -r[esolve] |'),
        txt('                    -h[uman-readable] | -iec | -j[son] | -p[retty] |'),
        txt('                    -f[amily] { inet | inet6 | mpls | bridge | link } | -4 | -6 | -c[olor] }'),
      ];

    case 'ss':
      if (mode === 'version') return [txt('ss utility, iproute2-6.9.0')];
      return [
        txt('Usage: ss [ OPTIONS ]', 'cyan'),
        txt('       ss [ OPTIONS ] [ FILTER ]'),
        txt('   -h, --help          this message'),
        txt('   -V, --version       output version information'),
        txt('   -n, --numeric       don\'t resolve service names'),
        txt('   -a, --all           display all sockets'),
        txt('   -l, --listening     display listening sockets'),
        txt('   -p, --processes     show process using socket'),
        txt('   -t, --tcp           display only TCP sockets'),
        txt('   -u, --udp           display only UDP sockets'),
      ];

    case 'systemctl':
      if (mode === 'version') return [txt('systemd 256 (256.5-1)')];
      return [
        txt('systemctl [OPTIONS...] COMMAND ...', 'cyan', true),
        txt('Query or send control commands to the system manager.'),
        txt('Unit Commands:', 'bright-green'),
        txt('  list-units [PATTERN...]         List units currently in memory'),
        txt('  status [PATTERN...|PID...]      Show runtime status of one or more units'),
        txt('  start UNIT...                   Start (activate) one or more units'),
        txt('  stop UNIT...                    Stop (deactivate) one or more units'),
        txt('  restart UNIT...                 Restart one or more units'),
        txt('  enable [UNIT...|PATH...]        Enable one or more unit files'),
        txt('  disable UNIT...                 Disable one or more unit files'),
      ];

    case 'ufw':
      if (mode === 'version') return [txt('ufw 0.36.2')];
      return [
        txt('Usage: ufw COMMAND', 'cyan', true),
        txt('Commands:', 'bright-green'),
        txt(' enable                          enables the firewall'),
        txt(' disable                         disables the firewall'),
        txt(' default ARG                     set default policy'),
        txt(' allow ARGS                      add allow rule'),
        txt(' deny ARGS                       add deny rule'),
        txt(' limit ARGS                      add limit rule'),
        txt(' status                          show firewall status'),
        txt(' status numbered                 show firewall status as numbered list of RULES'),
        txt(' --version                       show program\'s version number and exit'),
        txt(' -h, --help                      show help message'),
      ];

    case 'whatweb':
      if (mode === 'version') return [txt('WhatWeb version 0.5.5')];
      return [
        txt('WhatWeb - Next generation web scanner version 0.5.5.', 'cyan', true),
        txt('Usage: whatweb [options] <URLs>'),
        txt('TARGET SELECTION:', 'bright-green'),
        txt('  <URLs>                Enter URLs, hostnames, IP addresses, filenames or CIDR ranges'),
        txt('AGGRESSION:', 'bright-green'),
        txt('  --aggression=LEVEL    1 (stealthy), 3 (aggressive), 4 (heavy)'),
        txt('  -a LEVEL              Short form of --aggression'),
        txt('OUTPUT:', 'bright-green'),
        txt('  -v, --verbose         Verbose output includes plugin descriptions'),
        txt('  --log-json=FILE       Log JSON formatted output'),
        txt('  -h, --help            This help'),
        txt('  --version             Display version information'),
      ];

    case 'burp':
    case 'burpsuite':
      if (mode === 'version') return [txt('Burp Suite Community Edition v2024.7.5')];
      return [
        txt('Burp Suite Community Edition v2024.7.5 (CLI / Proxy Launcher)', 'cyan', true),
        txt('Usage: burpsuite [options] [target_url]'),
        txt('  --project-file=FILE       Open or create project file'),
        txt('  --config-file=FILE        Load user/project JSON configuration'),
        txt('  --unpause-spider-and-scanner  Start active tasks automatically'),
        txt('  -u, --url <URL>           Inspect target HTTP endpoints via built-in proxy'),
        txt('  -h, --help                Display this help message'),
        txt('  --version                 Print Burp Suite version'),
      ];

    case 'zap':
    case 'zaproxy':
    case 'owasp-zap':
      if (mode === 'version') return [txt('OWASP ZAP 2.15.0')];
      return [
        txt('OWASP Zed Attack Proxy (ZAP) v2.15.0', 'cyan', true),
        txt('Usage: owasp-zap [options]'),
        txt('  -cmd                      Run inline (exits when command completes)'),
        txt('  -daemon                   Starts ZAP in daemon mode, without a UI'),
        txt('  -port <port>              Overrides the default proxy port (8080)'),
        txt('  -quickurl <url>           Target URL to spider and scan'),
        txt('  -quickout <file>          Path to write XML/HTML/JSON report'),
        txt('  -h, --help                Display command line options'),
        txt('  -version                  Show ZAP version'),
      ];

    case 'caido':
      if (mode === 'version') return [txt('caido-cli 0.41.0')];
      return [
        txt('Caido - Lightweight Web Security Auditing Toolkit (v0.41.0)', 'cyan', true),
        txt('Usage: caido [OPTIONS] [TARGET_URL]'),
        txt('  -l, --listen <ADDR>       Listen address for proxy (default: 127.0.0.1:8080)'),
        txt('  -u, --url <URL>           Target URL for sitemap inspection'),
        txt('  -h, --help                Print help'),
        txt('  -V, --version             Print version'),
      ];

    case 'xsser':
      if (mode === 'version') return [txt('XSSer v1.8.4 (beta)')];
      return [
        txt('===========================================================================', 'cyan'),
        txt('XSSer v1.8.4 - Cross Site "Scripter" (https://xsser.03c8.net)', 'cyan', true),
        txt('===========================================================================', 'cyan'),
        txt('Usage: xsser [OPTIONS] [-u <url> | -i <file>]'),
        txt('  -u URL, --url=URL         Target URL to audit for XSS'),
        txt('  -g GET, --get=GET         Send GET payload parameters'),
        txt('  -p POST, --post=POST      Send POST payload parameters'),
        txt('  --auto                    Inject automated XSS vectors list'),
        txt('  -h, --help                Show basic help message and exit'),
        txt('  --version                 Show program version and exit'),
      ];

    case 'weevely':
      if (mode === 'version') return [txt('Weevely 4.0.1')];
      return [
        txt('[+] weevely 4.0.1 — Weaponized Web Shell', 'cyan', true),
        txt('Usage: weevely <URL> <password> [cmd]'),
        txt('       weevely generate <password> <path>'),
        txt('  generate <pass> <path>    Generate obfuscated PHP agent'),
        txt('  <url> <pass>              Connect to existing web shell agent'),
        txt('  -h, --help                Show this help message'),
      ];

    case 'whois':
      if (mode === 'version') return [txt('Version 5.5.22.')];
      return [
        txt('Usage: whois [OPTION]... OBJECT...', 'cyan', true),
        txt('  -h HOST, --host HOST      connect to server HOST'),
        txt('  -p PORT, --port PORT      connect to PORT'),
        txt('  -H                        hide legal disclaimers'),
        txt('  --verbose                 explain what is being done'),
        txt('  --help                    display this help and exit'),
        txt('  --version                 output version information and exit'),
      ];

    case 'dnsrecon':
      if (mode === 'version') return [txt('dnsrecon version 1.2.0')];
      return [
        txt('usage: dnsrecon [-h] [-d DOMAIN] [-n NS_SERVER] [-r RANGE] [-D DICTIONARY] [-t TYPE] [-a] [-v]', 'cyan'),
        txt('options:', 'bright-green'),
        txt('  -h, --help            show this help message and exit'),
        txt('  -d, --domain DOMAIN   Target domain.'),
        txt('  -n, --name_server NS  Domain server to use.'),
        txt('  -t, --type TYPE       Type of enumeration: std, rvl, brt, srv, axfr, bing, crt, snoop, tld, zonewalk'),
        txt('  -a                    Perform AXFR with standard enumeration.'),
        txt('  -D, --dictionary FILE Dictionary file of subdomain and hostnames to use for brute force.'),
        txt('  -v, --verbose         Enable verbose'),
      ];

    case 'theharvester':
      if (mode === 'version') return [txt('theHarvester 4.6.0')];
      return [
        txt('*******************************************************************', 'cyan'),
        txt('*  _   _                                            _             *', 'cyan'),
        txt('* | |_| |__   ___  /\\  /\\__ _ _ ____   _____  ___| |_ ___ _ __  *', 'cyan'),
        txt('* | __| \'_ \\ / _ \\/ /_/ / _` | \'__\\ \\ / / _ \\/ __| __/ _ \\ \'__| *', 'cyan'),
        txt('* | |_| | | |  __/ __  / (_| | |   \\ V /  __/\\__ \\ ||  __/ |    *', 'cyan'),
        txt('*  \\__|_| |_|\\___\\/ /_/ \\__,_|_|    \\_/ \\___||___/\\__\\___|_|    *', 'cyan'),
        txt('* theHarvester 4.6.0                                              *', 'white'),
        txt('*******************************************************************', 'cyan'),
        txt('usage: theHarvester [-h] -d DOMAIN [-l LIMIT] [-b SOURCE] [-f FILENAME]'),
        txt('  -d, --domain DOMAIN   Company name or domain to search.'),
        txt('  -l, --limit LIMIT     Limit the number of search results (default 500).'),
        txt('  -b, --source SOURCE   baidu, bing, certspotter, crtsh, dnsdumpster, duckduckgo, github-code, all'),
        txt('  -f, --filename FILE   Save the results to an XML and JSON file.'),
      ];

    case 'amass':
      if (mode === 'version') return [txt('v4.2.0')];
      return [
        txt('OWASP Amass v4.2.0 — In-depth Attack Surface Mapping and Asset Discovery', 'cyan', true),
        txt('Usage: amass intel|enum|viz|track|db [options]'),
        txt('Subcommands:', 'bright-green'),
        txt('  enum       Perform enumerations and network mapping (e.g. amass enum -d corp.local)'),
        txt('  intel      Discover targets for enumerations'),
        txt('  db         Manipulate the Amass graph database'),
        txt('  -h, --help Show this help'),
        txt('  -version   Print the version number'),
      ];

    case 'subfinder':
      if (mode === 'version') return [txt('[INF] Current Version: v2.6.6')];
      return [
        txt('               __    _____           __', 'cyan'),
        txt('   _______  __/ /_  / __(_)___  ____/ /__  _____', 'cyan'),
        txt('  / ___/ / / / __ \\/ /_/ / __ \\/ __  / _ \\/ ___/', 'cyan'),
        txt(' (__  ) /_/ / /_/ / __/ / / / / /_/ /  __/ /', 'cyan'),
        txt('/____/\\__,_/_.___/_/ /_/_/ /_/\\__,_/\\___/_/   v2.6.6', 'cyan'),
        txt('Usage: subfinder [flags]'),
        txt('  -d, -domain string[]   domains to find subdomains for'),
        txt('  -o, -output string     file to write output to'),
        txt('  -silent                show only subdomains in output'),
        txt('  -all                   use all sources for enumeration (slow)'),
        txt('  -h, -help              display this help'),
      ];

    case 'httpx':
      if (mode === 'version') return [txt('[INF] Current Version: v1.6.7')];
      return [
        txt('    __    __  __       _', 'cyan'),
        txt('   / /_  / /_/ /_____ | |__', 'cyan'),
        txt('  / __ \\/ __/ __/ __ \\|  _/', 'cyan'),
        txt(' / / / / /_/ /_/ /_/ /|  \\', 'cyan'),
        txt('/_/ /_/\\__/\\__/ .___/ |_\\_\\  v1.6.7', 'cyan'),
        txt('             /_/', 'cyan'),
        txt('Usage: httpx [flags]'),
        txt('  -u, -target string[]   input target host(s) to probe'),
        txt('  -l, -list string       input file containing list of hosts to process'),
        txt('  -sc, -status-code      display response status-code'),
        txt('  -title                 display page title'),
        txt('  -td, -tech-detect      display technology in use based on wappalyzer dataset'),
      ];

    case 'arjun':
      if (mode === 'version') return [txt('Arjun 2.2.7')];
      return [
        txt('    _         _', 'cyan'),
        txt('   /_\\  _ _  (_)_  _ _ _', 'cyan'),
        txt('  / _ \\| \'_| | | || | \' \\', 'cyan'),
        txt(' /_/ \\_\\_|  _/ |\\_,_|_||_|  v2.2.7', 'cyan'),
        txt('           |__/', 'cyan'),
        txt('usage: arjun [-h] [-u URL] [-m METHOD] [-d DATA] [-t THREADS] [-oJ FILE]'),
        txt('  -u URL       Target URL'),
        txt('  -m METHOD    Request method to use: GET/POST/XML/JSON (default: GET)'),
        txt('  -t THREADS   Number of concurrent threads (default: 5)'),
        txt('  -w WORDLIST  Wordlist file path'),
      ];

    case 'arp-scan':
      if (mode === 'version') return [txt('arp-scan 1.10.0')];
      return [
        txt('Usage: arp-scan [options] [hosts...]', 'cyan', true),
        txt('  -l, --localnet          Generate addresses from network interface configuration'),
        txt('  -I, --interface=<s>     Use network interface <s>'),
        txt('  -g, --ignoredups        Don\'t display duplicate packets'),
        txt('  -h, --help              Display this usage message and exit'),
        txt('  -V, --version           Display program version and exit'),
      ];

    case 'netdiscover':
      if (mode === 'version') return [txt('netdiscover 0.10')];
      return [
        txt('Netdiscover 0.10 [Active/passive arp reconnaissance tool]', 'cyan', true),
        txt('Usage: netdiscover [-i device] [-r range | -l file | -p] [-m file] [-F filter] [-s time] [-c count] [-n node] [-dfPLNS]'),
        txt('  -i device   your network device'),
        txt('  -r range    scan a given range instead of auto scan. 192.168.6.0/24,/16,/8'),
        txt('  -p          passive mode: do not send anything, only sniff'),
        txt('  -P          print results in a format suitable for parsing by another program'),
        txt('  -h          this help screen'),
      ];

    case 'enum4linux':
    case 'enum4linux-ng':
      if (mode === 'version') return [txt(`${cmdLower} ${tool?.version || '0.9.1'}`)];
      return [
        txt(`${cmdLower} v${tool?.version || '0.9.1'} - Windows/Samba Enumeration Tool`, 'cyan', true),
        txt(`Usage: ${cmdLower} [options] ip`),
        txt('  -U        get userlist'),
        txt('  -S        get sharelist'),
        txt('  -G        get group and member list'),
        txt('  -P        get password policy information'),
        txt('  -a        Do all simple enumeration (-U -S -G -P -r -o -n -i)'),
        txt('  -u user   specify username to use (default "")'),
        txt('  -p pass   specify password to use (default "")'),
      ];

    case 'tcpdump':
      if (mode === 'version') return [txt('tcpdump version 4.99.4\nlibpcap version 1.10.4')];
      return [
        txt('tcpdump version 4.99.4', 'cyan', true),
        txt('Usage: tcpdump [-AbdDefhHIJKlLnNOpqStuUvxX#] [-c count] [-i interface] [-r file] [-w file] [expression]'),
        txt('  -i <iface>    Listen on interface (e.g. eth0, any)'),
        txt('  -c <count>    Exit after receiving count packets'),
        txt('  -n            Don\'t convert host addresses to names'),
        txt('  -w <file>     Write raw packets to file'),
        txt('  -r <file>     Read packets from file'),
        txt('  -A / -X       Print each packet in ASCII / hex and ASCII'),
      ];

    case 'tshark':
      if (mode === 'version') return [txt('TShark (Wireshark) 4.2.6')];
      return [
        txt('TShark (Wireshark) 4.2.6', 'cyan', true),
        txt('Dump and analyze network traffic.'),
        txt('Usage: tshark [options] ...'),
        txt('  -i <interface>        name or idx of interface (def: first non-loopback)'),
        txt('  -f <capture filter>   packet filter in libpcap filter syntax'),
        txt('  -Y <display filter>   packet display filter in Wireshark display filter syntax'),
        txt('  -r <infile>           set the filename to read from'),
        txt('  -w <outfile>          write packets to a pcapng-format file'),
        txt('  -V                    add output of packet tree (Packet Details)'),
        txt('  -h, --help            display this help and exit'),
      ];

    case 'linpeas':
    case 'linpeas.sh':
      if (mode === 'version') return [txt('linPEAS ng 2024.08')];
      return [
        txt('Linux Privilege Escalation Awesome Script (linPEAS)', 'cyan', true),
        txt('Usage: ./linpeas.sh [OPTIONS]'),
        txt('  -a        All checks (includes slow/noisy checks)'),
        txt('  -s        Superfast & stealth mode'),
        txt('  -P <pw>   Pass password for sudo -l check'),
        txt('  -q        Quiet mode (do not print the banner)'),
        txt('  -h        Display help'),
      ];

    case 'pspy64':
      if (mode === 'version') return [txt('pspy v1.2.1')];
      return [
        txt('pspy - unprivileged linux process snooping (v1.2.1)', 'cyan', true),
        txt('Usage: pspy64 [flags]'),
        txt('  -p          Enable printing commands to stdout (default true)'),
        txt('  -f          Enable printing file system events to stdout'),
        txt('  -r strings  Comma-separated list of directories to watch with inotify'),
        txt('  -i int      Interval in ms for scanning /proc (default 100)'),
        txt('  -h, --help  help for pspy64'),
      ];

    case 'chisel':
      if (mode === 'version') return [txt('chisel v1.10.0')];
      return [
        txt('chisel v1.10.0 — A fast TCP/UDP tunnel, transported over HTTP, secured via SSH.', 'cyan', true),
        txt('Usage: chisel [command] [--help]'),
        txt('Commands:', 'bright-green'),
        txt('  server   Runs chisel in server mode (e.g. chisel server -p 8000 --reverse)'),
        txt('  client   Runs chisel in client mode (e.g. chisel client <ip>:8000 R:socks)'),
      ];

    case 'proxychains4':
    case 'proxychains':
      if (mode === 'version') return [txt('[proxychains] 4.17')];
      return [
        txt('ProxyChains-NG 4.17 (http://proxychains.sf.net)', 'cyan', true),
        txt('Usage: proxychains4 [-q] [-f config_file] program_name [arguments]'),
        txt('  -q             makes proxychains quiet - this overrides the config setting'),
        txt('  -f config_file allows one to manually specify a configfile to use (default /etc/proxychains4.conf)'),
      ];

    case 'evil-winrm':
      if (mode === 'version') return [txt('Evil-WinRM v3.7')];
      return [
        txt('Evil-WinRM v3.7', 'cyan', true),
        txt('Usage: evil-winrm -i IP -u USER [-p PASS | -H HASH] [options]'),
        txt('  -i, --ip IP           Remote host IP or hostname (required)'),
        txt('  -u, --user USER       Username (required)'),
        txt('  -p, --password PASS   Password'),
        txt('  -H, --hash HASH       NTHash'),
        txt('  -P, --port PORT       Remote WinRM port (default 5985)'),
        txt('  -S, --ssl             Enable SSL (default port 5986)'),
        txt('  -h, --help            Display this help message'),
      ];

    case 'steghide':
      if (mode === 'version') return [txt('steghide version 0.5.1')];
      return [
        txt('steghide version 0.5.1', 'cyan', true),
        txt('Usage: steghide <command> [arguments]'),
        txt('Commands:', 'bright-green'),
        txt('  embed    embed data into cover file'),
        txt('  extract  extract embedded data from stego file (e.g. steghide extract -sf image.jpg)'),
        txt('  info     display information about cover/stego file'),
        txt('Options:', 'bright-green'),
        txt('  -sf <file>    select stego file'),
        txt('  -cf <file>    select cover file'),
        txt('  -p <pass>     specify passphrase'),
      ];

    case 'exiftool':
      if (mode === 'version') return [txt('12.92')];
      return [
        txt('Syntax: exiftool [OPTIONS] FILE', 'cyan', true),
        txt('Consult the exiftool documentation for a full list of options.'),
        txt('  -ver              Print exiftool version number'),
        txt('  -all=             Delete all metadata tags'),
        txt('  -j, -json         Export/import tags in JSON format'),
        txt('  -u, -unknown      Extract values of unknown tags'),
      ];

    case 'foremost':
      if (mode === 'version') return [txt('foremost version 1.5.7 by Jesse Kornblum, Kris Kendall, and Nick Mikus')];
      return [
        txt('foremost version 1.5.7', 'cyan', true),
        txt('Usage: foremost [-v|-V|-h|-T|-Q|-q|-a|-w-d] [-t <type>] [-s <blocks>] [-k <size>] [-b <size>] [-c <file>] [-o <dir>] [-i <file>]'),
        txt('  -i <file>   Specify input file (default is stdin)'),
        txt('  -o <dir>    Set output directory (defaults to output)'),
        txt('  -t <type>   Specify file type (e.g. jpg, pdf, png, zip, all)'),
        txt('  -v          Verbose mode'),
        txt('  -V          Display copyright information and exit'),
      ];

    case 'yara':
      if (mode === 'version') return [txt('4.5.1')];
      return [
        txt('YARA 4.5.1, the pattern matching swiss army knife.', 'cyan', true),
        txt('Usage: yara [OPTION]... [NAMESPACE:]RULES_FILE... FILE | DIR | PID'),
        txt('  -r, --recursive        recursively search directories'),
        txt('  -s, --print-strings    print matching strings'),
        txt('  -m, --print-meta       print metadata'),
        txt('  -v, --version          show version information'),
        txt('  -h, --help             show this help and exit'),
      ];

    case 'volatility3':
    case 'vol':
    case 'volatility':
      if (mode === 'version') return [txt('Volatility 3 Framework 2.7.0')];
      return [
        txt('Volatility 3 Framework 2.7.0', 'cyan', true),
        txt('usage: vol [-h] [-c CONFIG] [-f FILE] [-o OUTPUT_DIR] [-v] plugin ...'),
        txt('  -f, --file FILE       Shorthand for --single-location=file://... (memory dump)'),
        txt('  -o, --output-dir DIR  Directory in which to output any generated files'),
        txt('  -v, --verbose         Increase output verbosity'),
        txt('Common plugins: windows.pslist, windows.netscan, windows.cmdline, linux.pslist', 'yellow'),
      ];

    case 'aircrack-ng':
      if (mode === 'version') return [txt('Aircrack-ng 1.7')];
      return [
        txt('  Aircrack-ng 1.7 - (C) 2006-2022 Thomas d\'Otreppe', 'cyan', true),
        txt('  usage: aircrack-ng [options] <input file(s)>'),
        txt('  Common options:', 'bright-green'),
        txt('      -a <amode> : force attack mode (1/WEP, 2/WPA-PSK)'),
        txt('      -b <bssid> : select target network based on access point MAC'),
        txt('      -w <words> : path to wordlist(s) filename(s)'),
        txt('      --help     : Displays this usage screen'),
      ];

    case 'exploit':
      if (mode === 'version') return [txt('NetStrike Exploit Runner v6.4.18')];
      return [
        txt('NetStrike Exploit Runner — CVE / Vulnerability Module Launcher', 'cyan', true),
        txt('Usage: exploit <CVE-ID | cmdinj | cron> [target_ip] [port]'),
        txt('Available Lab Modules:', 'bright-green'),
        txt('  CVE-2011-2523    vsftpd 2.3.4 Smiley Backdoor'),
        txt('  CVE-2021-41773    Apache 2.4.49 Path Traversal / RCE'),
        txt('  CVE-2021-44228    Apache Log4j2 JNDI RCE'),
        txt('  CVE-2021-3156     Sudo Baron Samedit Local Privesc'),
        txt('  cmdinj            Web Diagnostic Command Injection'),
        txt('  cron              Writable Root Cron Job Privilege Escalation'),
      ];

    default:
      return null;
  }
}

function getCategoryFlags(category: KaliToolEntry['category']): string[] {
  switch (category) {
    case 'reconnaissance':
    case 'discovery':
      return [
        '  -t, --target <HOST>   Target IP address, CIDR, or domain name',
        '  -p, --ports <PORTS>   Port specification or range',
        '  -o, --output <FILE>   Save scan output to file',
        '  -v, --verbose         Enable verbose diagnostic output',
      ];
    case 'initial_access':
      return [
        '  -u, --url <URL>       Target HTTP/HTTPS URL',
        '  -H, --header <HDR>    Custom HTTP header (e.g. Cookie, Authorization)',
        '  -d, --data <DATA>     HTTP POST body payload',
        '  -o, --output <FILE>   Write findings report to file',
      ];
    case 'credential_access':
      return [
        '  -w, --wordlist <FILE> Wordlist path (e.g. /usr/share/wordlists/rockyou.txt)',
        '  -u, --user <USER>     Target username or username list',
        '  -t, --threads <N>     Number of parallel worker threads',
        '  -o, --output <FILE>   Save cracked credentials to file',
      ];
    case 'forensics':
    case 'resource_development':
      return [
        '  -f, --file <FILE>     Input binary, image, or memory dump file',
        '  -o, --output <DIR>    Output directory for extracted artifacts',
        '  -v, --verbose         Print detailed analysis metadata',
      ];
    case 'collection_sniffing':
      return [
        '  -i, --interface <IF>  Network interface to monitor (default: eth0)',
        '  -w, --write <PCAP>    Write raw packets to pcap file',
        '  -r, --read <PCAP>     Read packets from pcap file',
      ];
    case 'command_control':
    case 'lateral_movement':
    case 'defense_evasion':
      return [
        '  -i, --target <HOST>   Remote target host or IP address',
        '  -p, --port <PORT>     Target or local listener port',
        '  -u, --user <USER>     Username for authentication',
        '  -v, --verbose         Verbose tunnel/connection logging',
      ];
    default:
      return [
        '  -v, --verbose         Increase output verbosity',
        '  -o, --output <FILE>   Save output to file',
      ];
  }
}

export function getToolCliHelp(
  cmdLower: string,
  args: string[],
  kaliTool?: KaliToolEntry
): TerminalLine[] | null {
  const mode = detectCliHelpMode(cmdLower, args);
  if (!mode) return null;

  const specific = getSpecificToolHelp(cmdLower, mode, kaliTool);
  if (specific) return specific;

  if (!kaliTool) {
    // Non-Kali system utilities when invoked with --help / -h / --version
    if (mode === 'version') {
      return [txt(`${cmdLower} (GNU/Kali system utility) 2.39`)];
    }
    return [
      txt(`Usage: ${cmdLower} [OPTION]... [ARG]...`, 'cyan', true),
      txt(`Try '${cmdLower} --version' for version information.`),
      txt(`  -h, --help            display this help and exit`),
      txt(`      --version         output version information and exit`),
    ];
  }

  if (mode === 'version') {
    return [txt(`${kaliTool.cmd} ${kaliTool.version} (Kali GNU/Linux package: ${kaliTool.pkg})`)];
  }

  const cat = KALI_CATEGORIES.find((c) => c.id === kaliTool.category);
  const catFlags = getCategoryFlags(kaliTool.category);
  const lines: TerminalLine[] = [
    txt(`====================================================================`, 'cyan'),
    txt(`  ${kaliTool.cmd.toUpperCase()} v${kaliTool.version} — ${cat?.name || kaliTool.category}`, 'cyan', true),
    txt(`  Package: ${kaliTool.pkg} | ${kaliTool.summary}`, 'dim'),
    txt(`====================================================================`, 'cyan'),
    txt(''),
    txt(`Usage: ${kaliTool.usage}`, 'white', true),
    txt(''),
    txt('Options:', 'bright-green', true),
    txt('  -h, --help            Show help message and exit'),
    ...(mode === 'advanced' ? [txt('  -hh                   Show extended module options and exit')] : []),
    txt('      --version         Show program version number and exit'),
    ...catFlags.map((f) => txt(f)),
  ];

  if (mode === 'advanced') {
    lines.push(txt(''));
    lines.push(txt('Advanced / Kali Integration:', 'bright-green', true));
    lines.push(txt(`  Metapackage           ${cat?.metapackage || 'kali-linux-large'}`));
    lines.push(txt(`  Aliases               ${kaliTool.aliases?.join(', ') || 'none'}`));
    lines.push(txt(`  Default Installed     ${kaliTool.defaultInstalled ? 'yes (kali-linux-default)' : 'no (via apt install)'}`));
  } else {
    lines.push(txt(''));
    lines.push(txt(`Example: ${kaliTool.usage}`, 'yellow'));
  }

  return lines;
}
