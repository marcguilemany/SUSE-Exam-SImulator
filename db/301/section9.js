// =============================================================================
// 🧂 SECTION 9: CONFIGURATION MANAGEMENT WITH SALT
// =============================================================================
// [💡 Topic Overview] 
// This section covers infrastructure-as-code orchestration using SaltStack,
// master/minion topologies, state management, and declarative configuration.
// -----------------------------------------------------------------------------
//
// 📡 Salt Overview
//    └─ Understand Salt architecture (ZeroMQ bus, Master/Minion keys, and pillars)
//
// ⚙️ Deployment
//    └─ Install and Configure Salt (Bootstrapping minions & configuration files)
//
// 🛠️ Execution Modules
//    └─ Understand Execution Modules (Ad-hoc remote execution commands via salt '*')
//
// 📝 Salt State System
//    └─ Understand the Salt State System (Idempotent enforcement using SLS files)
//
// =============================================================================
window.loadTopic("Configuration Management with Salt", [
    {
        type: "SINGLE",
        text: "In a standard ZeroMQ-based Salt architecture, which TCP ports must be open on the Salt Master firewall to allow minions to receive published jobs and return results?",
        options: [
            { text: "TCP 4505 (Publish) and TCP 4506 (Return/Request)", correct: true },
            { text: "TCP 22 (SSH) and TCP 443 (HTTPS)", correct: false },
            { text: "TCP 4500 (Publish) and TCP 4501 (Return/Request)", correct: false },
            { text: "UDP 4505 (Publish) and UDP 4506 (Return/Request)", correct: false }
        ],
        rationale: "Salt Minions initiate outbound persistent TCP connections to the Salt Master on port 4505 (the ZeroMQ publisher interface for broadcasting commands) and port 4506 (the request/return server for authentication, file serving, and job returns)."
    },
    {
        type: "SINGLE",
        text: "Why do Salt Minions NOT require incoming firewall ports to be opened for the Salt Master to execute commands on them?",
        options: [
            { text: "Because Salt Minions initiate outbound persistent TCP connections to the Salt Master on ports 4505 and 4506.", correct: true },
            { text: "Because the Salt Master communicates with minions exclusively over ICMP packets.", correct: false },
            { text: "Because Salt automatically disables firewalld on all minions during installation.", correct: false },
            { text: "Because Salt Minions poll the Master over HTTP port 80 every hour.", correct: false }
        ],
        rationale: "Salt uses a pull/subscription ZeroMQ architecture where minions connect outbound to the master's ports 4505 and 4506, eliminating the need to open inbound ports on managed nodes."
    },
    {
        type: "SINGLE",
        text: "After starting salt-minion on a newly deployed SLES 15 server, you want to view all pending, accepted, rejected, and denied minion keys on the Salt Master. Which command do you run?",
        options: [
            { text: "salt-key -L", correct: true },
            { text: "salt '*' key.list", correct: false },
            { text: "salt-master --list-keys", correct: false },
            { text: "salt-call key.status", correct: false }
        ],
        rationale: "'salt-key -L' (or '--list-all') lists all minion public keys categorized into Accepted, Denied, Unaccepted, and Rejected keys on the Salt Master."
    },
    {
        type: "SINGLE",
        text: "Which command accepts ONLY the pending key for a specific minion named 'web01.example.com' on the Salt Master?",
        options: [
            { text: "salt-key -a web01.example.com", correct: true },
            { text: "salt-key -A web01.example.com", correct: false },
            { text: "salt-key -d web01.example.com", correct: false },
            { text: "salt-key -r web01.example.com", correct: false }
        ],
        rationale: "'-a <minion_id>' accepts a single matching key (or glob), whereas '-A' accepts all unaccepted keys, '-d' deletes a key, and '-r' rejects a key."
    },
    {
        type: "SINGLE",
        text: "Before accepting an unaccepted minion key on the Salt Master, how can an administrator verify that the key genuinely belongs to the intended minion?",
        options: [
            { text: "Compare the key fingerprint from 'salt-key -f <minion_id>' on the Master with 'salt-call --local key.finger' on the Minion.", correct: true },
            { text: "Run 'salt <minion_id> test.ping' before accepting the key.", correct: false },
            { text: "Compare /etc/salt/minion_id with /etc/hosts on the Master.", correct: false },
            { text: "Check if the minion's SSH host key matches /etc/salt/pki/master/master.pub.", correct: false }
        ],
        rationale: "Comparing the cryptographic fingerprint on the Master ('salt-key -f <id>') against the Minion's local fingerprint ('salt-call --local key.finger') prevents man-in-the-middle key spoofing."
    },
    {
        type: "SINGLE",
        text: "What is the primary difference between Salt Grains and Salt Pillars?",
        options: [
            { text: "Grains are static system properties collected locally on the Minion, whereas Pillars are secure, Master-defined data compiled per minion and sent only to targeted minions.", correct: true },
            { text: "Grains are stored encrypted on the Salt Master, whereas Pillars are discovered automatically from minion hardware.", correct: false },
            { text: "Grains are used exclusively in top.sls, whereas Pillars can only be queried with cmd.run.", correct: false },
            { text: "Grains are temporary variables cleared after every job, whereas Pillars cannot be updated without reinstalling salt-minion.", correct: false }
        ],
        rationale: "Grains describe minion attributes (OS, IP, CPU, memory, custom static tags) generated on the minion. Pillars are centrally managed on the Master (/srv/pillar) and securely scoped to specific minions, making them ideal for passwords, API keys, and sensitive config."
    },
    {
        type: "SINGLE",
        text: "Where are Salt state files (.sls) stored by default on a Salt Master for the 'base' environment?",
        options: [
            { text: "/srv/salt", correct: true },
            { text: "/etc/salt/states", correct: false },
            { text: "/var/lib/salt/sls", correct: false },
            { text: "/srv/pillar", correct: false }
        ],
        rationale: "By default, 'file_roots' in /etc/salt/master maps the 'base' environment to '/srv/salt', while 'pillar_roots' maps 'base' to '/srv/pillar'."
    },
    {
        type: "SINGLE",
        text: "On a newly installed Salt Minion, where should you place a custom drop-in configuration file to specify 'master: salt.example.com' without editing the main /etc/salt/minion file directly?",
        options: [
            { text: "/etc/salt/minion.d/master.conf", correct: true },
            { text: "/etc/salt/master.d/minion.conf", correct: false },
            { text: "/srv/salt/minion.conf", correct: false },
            { text: "/var/cache/salt/minion/master.conf", correct: false }
        ],
        rationale: "Salt automatically reads all *.conf files in /etc/salt/minion.d/ (and /etc/salt/master.d/ on the Master), which is best practice for preserving custom settings across package updates."
    },
    {
        type: "SINGLE",
        text: "Which command tests basic communication and responsiveness from all accepted Salt Minions?",
        options: [
            { text: "salt '*' test.ping", correct: true },
            { text: "salt '*' network.ping", correct: false },
            { text: "salt-key --ping-all", correct: false },
            { text: "salt-run test.echo", correct: false }
        ],
        rationale: "'salt '*' test.ping' sends a lightweight remote execution call to all minions, which return 'True' if they are connected and responsive."
    },
    {
        type: "SINGLE",
        text: "You want to target ONLY minions running SUSE Linux Enterprise Server by matching the 'os' grain equal to 'SUSE'. Which Salt command uses grain targeting?",
        options: [
            { text: "salt -G 'os:SUSE' test.ping", correct: true },
            { text: "salt -I 'os:SUSE' test.ping", correct: false },
            { text: "salt -L 'os:SUSE' test.ping", correct: false },
            { text: "salt -E 'os:SUSE' test.ping", correct: false }
        ],
        rationale: "The '-G' flag targets minions by Grain key:value pairs. '-I' targets by Pillar, '-L' targets a comma-separated list of minion IDs, and '-E' targets by PCRE regular expression."
    },
    {
        type: "SINGLE",
        text: "Which Salt command targets ONLY minions whose Pillar data defines 'role:database'?",
        options: [
            { text: "salt -I 'role:database' service.status mariadb", correct: true },
            { text: "salt -P 'role:database' service.status mariadb", correct: false },
            { text: "salt -G 'role:database' service.status mariadb", correct: false },
            { text: "salt -N 'role:database' service.status mariadb", correct: false }
        ],
        rationale: "The '-I' flag specifies Pillar targeting in Salt CLI commands."
    },
    {
        type: "SINGLE",
        text: "Which command uses compound targeting to run 'test.ping' on minions that have the grain 'os_family:Suse' AND whose minion ID matches the glob 'web*'?",
        options: [
            { text: "salt -C 'G@os_family:Suse and web*' test.ping", correct: true },
            { text: "salt -G 'os_family:Suse && web*' test.ping", correct: false },
            { text: "salt -M 'G@os_family:Suse + web*' test.ping", correct: false },
            { text: "salt -L 'G@os_family:Suse and web*' test.ping", correct: false }
        ],
        rationale: "Compound targeting ('-C') combines multiple matcher types (such as G@ for grains, I@ for pillars, E@ for regex, and default globs) using boolean operators 'and', 'or', and 'not'."
    },
    {
        type: "SINGLE",
        text: "You need to target exactly two minions named 'app01.example.com' and 'db02.example.com' in a single ad-hoc Salt command. Which targeting option is most appropriate?",
        options: [
            { text: "salt -L 'app01.example.com,db02.example.com' test.ping", correct: true },
            { text: "salt -G 'app01.example.com,db02.example.com' test.ping", correct: false },
            { text: "salt -S 'app01.example.com,db02.example.com' test.ping", correct: false },
            { text: "salt -I 'app01.example.com,db02.example.com' test.ping", correct: false }
        ],
        rationale: "The '-L' (list) matcher accepts a comma-separated list of explicit minion IDs."
    },
    {
        type: "SINGLE",
        text: "Which Salt execution module command installs the 'nginx' package across all minions matching 'web*' using the minion's native package manager (zypper on SLES 15)?",
        options: [
            { text: "salt 'web*' pkg.install nginx", correct: true },
            { text: "salt 'web*' zypper.add nginx", correct: false },
            { text: "salt 'web*' package.present nginx", correct: false },
            { text: "salt 'web*' state.pkg nginx", correct: false }
        ],
        rationale: "The 'pkg' execution module abstracts the underlying OS package manager (zypper on SLES, dnf/yum on RHEL, apt on Debian), so 'pkg.install nginx' installs nginx consistently."
    },
    {
        type: "SINGLE",
        text: "You want to view the built-in documentation and usage examples for all functions inside the 'service' execution module directly from the Salt Master CLI. Which command should you run?",
        options: [
            { text: "salt '*' sys.doc service", correct: true },
            { text: "salt-doc service", correct: false },
            { text: "salt '*' help.module service", correct: false },
            { text: "salt-run doc.service", correct: false }
        ],
        rationale: "The 'sys.doc' execution function returns the docstrings and CLI examples for any execution module or specific function (for example, 'sys.doc service.restart')."
    },
    {
        type: "SINGLE",
        text: "An administrator is troubleshooting a minion locally and wants to test a Salt execution function or apply a local state tree without communicating with a Salt Master. Which command should be executed on the minion?",
        options: [
            { text: "salt-call --local state.apply", correct: true },
            { text: "salt --standalone state.apply", correct: false },
            { text: "salt-minion --apply-local", correct: false },
            { text: "salt-run --local state.apply", correct: false }
        ],
        rationale: "'salt-call --local' runs Salt execution modules and states directly on the minion using local files (/srv/salt) without requiring a connection to a Salt Master."
    },
    {
        type: "SINGLE",
        text: "Which command executed on the Salt Master displays all Grains currently reported by the minion 'sles01'?",
        options: [
            { text: "salt 'sles01' grains.items", correct: true },
            { text: "salt 'sles01' grains.show_all", correct: false },
            { text: "salt 'sles01' pillar.grains", correct: false },
            { text: "salt-key -G sles01", correct: false }
        ],
        rationale: "'grains.items' returns the full dictionary of all Grain keys and values on the targeted minion(s), while 'grains.get <key>' retrieves a single value."
    },
    {
        type: "SINGLE",
        text: "After modifying a Pillar SLS file in /srv/pillar/ on the Salt Master, which command forces all minions to reload their in-memory Pillar data?",
        options: [
            { text: "salt '*' saltutil.refresh_pillar", correct: true },
            { text: "salt '*' pillar.reload_all", correct: false },
            { text: "salt-run pillar.sync", correct: false },
            { text: "systemctl reload salt-master", correct: false }
        ],
        rationale: "'saltutil.refresh_pillar' instructs minions to asynchronously refresh their compiled Pillar data from the Salt Master."
    },
    {
        type: "SINGLE",
        text: "What does 'idempotency' mean in the context of the Salt State System?",
        options: [
            { text: "Applying the same SLS state repeatedly produces the exact same desired system state without making unnecessary changes if the system is already compliant.", correct: true },
            { text: "A state file can only ever be executed once per minion lifetime.", correct: false },
            { text: "All commands in a state file execute in parallel without any dependency ordering.", correct: false },
            { text: "State files automatically revert all configuration changes upon minion reboot.", correct: false }
        ],
        rationale: "Idempotent states check the current system condition first (for example, whether a package is installed or a file matches its template) and apply changes only when drift is detected."
    },
    {
        type: "SINGLE",
        text: "How do you perform a dry-run (simulation) of applying the 'webserver' state to minion 'web01' to preview what would change without actually modifying the system?",
        options: [
            { text: "salt 'web01' state.apply webserver test=True", correct: true },
            { text: "salt 'web01' state.apply webserver --dry-run", correct: false },
            { text: "salt 'web01' state.simulate webserver", correct: false },
            { text: "salt 'web01' test.state webserver", correct: false }
        ],
        rationale: "Appending 'test=True' to 'state.apply' or 'state.highstate' runs states in dry-run mode and reports planned changes without altering the minion."
    },
    {
        type: "SINGLE",
        text: "In the Salt State System, what is the purpose of /srv/salt/top.sls?",
        options: [
            { text: "It maps environments and minion target expressions to the list of SLS state files applied during a highstate.", correct: true },
            { text: "It defines the Salt Master's ZeroMQ TCP ports and worker thread counts.", correct: false },
            { text: "It lists the accepted RSA public keys of all Salt Minions.", correct: false },
            { text: "It stores the execution history and return codes of previous ad-hoc commands.", correct: false }
        ],
        rationale: "/srv/salt/top.sls is the entry point for 'state.highstate' (or 'state.apply' with no arguments), defining which states apply to which minions per environment (such as 'base:')."
    },
    {
        type: "SINGLE",
        text: "If you create a directory /srv/salt/apache/ containing an 'init.sls' file, how do you reference that state in top.sls or with 'state.apply'?",
        options: [
            { text: "apache", correct: true },
            { text: "apache/init.sls", correct: false },
            { text: "init.apache", correct: false },
            { text: "/srv/salt/apache", correct: false }
        ],
        rationale: "Salt resolves a directory name containing 'init.sls' using the directory name itself (e.g., 'salt '*' state.apply apache'). Sub-states in that directory use dot notation such as 'apache.vhosts'."
    },
    {
        type: "SINGLE",
        text: "In a Salt SLS file, which state module and function ensures that /etc/nginx/nginx.conf is copied from the Salt Master's file server (salt://nginx/nginx.conf) with specific ownership and permissions?",
        options: [
            { text: "file.managed", correct: true },
            { text: "file.copy", correct: false },
            { text: "cp.get_file", correct: false },
            { text: "pkg.file_present", correct: false }
        ],
        rationale: "'file.managed' is the declarative state function for deploying, templating (with Jinja), and enforcing ownership/permissions on managed files from 'salt://...'."
    },
    {
        type: "SINGLE",
        text: "In an SLS file, you want the 'nginx' service state ('service.running') to automatically restart/reload whenever '/etc/nginx/nginx.conf' ('file.managed') is modified. Which requisite should you configure on the service state?",
        options: [
            { text: "watch", correct: true },
            { text: "require", correct: false },
            { text: "prereq", correct: false },
            { text: "order", correct: false }
        ],
        rationale: "The 'watch' requisite ensures both ordering (like 'require') AND triggers the state's mod_watch behavior (restarting or reloading the service) whenever the watched state reports changes."
    },
    {
        type: "SINGLE",
        text: "In an SLS file, what is the difference between the 'require' and 'onchanges' requisites?",
        options: [
            { text: "'require' ensures the referenced state runs and succeeds before the current state executes, whereas 'onchanges' only executes the current state if the referenced state actually made changes.", correct: true },
            { text: "'onchanges' runs before the referenced state, whereas 'require' runs after.", correct: false },
            { text: "'require' triggers a service restart, whereas 'onchanges' only verifies package installation.", correct: false },
            { text: "There is no functional difference; 'onchanges' is a deprecated alias for 'require'.", correct: false }
        ],
        rationale: "'require' enforces dependency order and success regardless of whether changes occurred. 'onchanges' conditionally runs the dependent state (such as a cmd.run reload or rebuild) ONLY when the watched state produced changes."
    },
    {
        type: "SINGLE",
        text: "When writing a Jinja2-enabled Salt SLS file or managed configuration template, which syntax retrieves the value of the 'fqdn' Grain?",
        options: [
            { text: "{{ grains['fqdn'] }}", correct: true },
            { text: "${grains.fqdn}", correct: false },
            { text: "%(grains:fqdn)%", correct: false },
            { text: "[[ salt.grain('fqdn') ]]", correct: false }
        ],
        rationale: "Salt renders SLS files and 'template: jinja' files using Jinja2, where '{{ ... }}' outputs expressions such as '{{ grains['fqdn'] }}' or '{{ salt['grains.get']('fqdn') }}'."
    },
    {
        type: "SINGLE",
        text: "Which command executes all states assigned to every minion in /srv/salt/top.sls?",
        options: [
            { text: "salt '*' state.highstate", correct: true },
            { text: "salt '*' state.top", correct: false },
            { text: "salt '*' sls.apply_all", correct: false },
            { text: "salt-run state.highstate", correct: false }
        ],
        rationale: "'salt '*' state.highstate' (or 'salt '*' state.apply' with no state argument) evaluates top.sls and applies all assigned states to each minion."
    },
    {
        type: "SINGLE",
        text: "Which Salt Master runner command lists all minions that are currently reachable ('up') and unreachable ('down')?",
        options: [
            { text: "salt-run manage.status", correct: true },
            { text: "salt '*' manage.status", correct: false },
            { text: "salt-key --status", correct: false },
            { text: "salt-call manage.up", correct: false }
        ],
        rationale: "'salt-run' executes runner modules directly on the Salt Master. 'salt-run manage.status' queries all accepted minions and categorizes them into 'up' and 'down' lists."
    },
    {
        type: "SINGLE",
        text: "In a Salt SLS file, which state declaration ensures the 'sshd' systemd service is both running and enabled to start at boot?",
        options: [
            { text: "service.running with 'enable: True'", correct: true },
            { text: "service.enabled with 'running: True'", correct: false },
            { text: "service.active with 'boot: True'", correct: false },
            { text: "systemd.started with 'persist: True'", correct: false }
        ],
        rationale: "The 'service.running' state function ensures a service is active, and adding 'enable: True' configures systemd to start the service automatically at boot."
    },
    {
        type: "SINGLE",
        text: "Why is 'cmd.run' inside a Salt SLS state file generally considered non-idempotent unless guarded with options such as 'creates', 'unless', or 'onlyif'?",
        options: [
            { text: "Because without a guard condition, 'cmd.run' executes the shell command every single time the state is applied.", correct: true },
            { text: "Because 'cmd.run' cannot be used inside YAML SLS files.", correct: false },
            { text: "Because 'cmd.run' always deletes the minion's local cache after execution.", correct: false },
            { text: "Because 'cmd.run' ignores 'require' and 'onchanges' requisites.", correct: false }
        ],
        rationale: "Native Salt state modules (like pkg.installed or file.managed) are inherently idempotent, whereas 'cmd.run' blindly runs on every invocation unless constrained with 'creates', 'unless', 'onlyif', or 'onchanges'."
    },
    {
        type: "SINGLE",
        text: "Where does a Salt Minion cache its resolved Minion ID after initial startup if 'id:' is not explicitly hardcoded in /etc/salt/minion?",
        options: [
            { text: "/etc/salt/minion_id", correct: true },
            { text: "/etc/salt/pki/minion/id.txt", correct: false },
            { text: "/var/log/salt/minion_id", correct: false },
            { text: "/srv/salt/minion_id", correct: false }
        ],
        rationale: "On first start, salt-minion determines its ID (usually the FQDN/hostname) and writes it to /etc/salt/minion_id so subsequent hostname changes do not silently break its Master PKI identity."
    },
    {
        type: "MULTI",
        text: "Which statements accurately describe Salt's communication and security architecture? (Select 3 options)",
        options: [
            { text: "Minions authenticate to the Master using RSA public/private key pairs managed via salt-key.", correct: true },
            { text: "After key acceptance, the Master distributes an AES session key to encrypt communication over ZeroMQ.", correct: true },
            { text: "The Salt Master listens on TCP ports 4505 (publish) and 4506 (return/request) by default.", correct: true },
            { text: "The Salt Master requires root SSH login enabled on every minion to run 'salt * test.ping'.", correct: false },
            { text: "Minions store the Salt Master's private RSA key in /etc/salt/pki/minion/.", correct: false }
        ],
        rationale: "Standard Salt ZeroMQ mode uses RSA PKI for initial authentication and AES for encrypted message transport over TCP 4505/4506. SSH is not required (except in optional salt-ssh mode), and minions only receive the Master's public key."
    },
    {
        type: "MULTI",
        text: "Which of the following are valid Salt CLI targeting flags? (Select 3 options)",
        options: [
            { text: "-G (Grain targeting)", correct: true },
            { text: "-I (Pillar targeting)", correct: true },
            { text: "-E (PCRE regular expression targeting)", correct: true },
            { text: "-Z (ZeroMQ socket targeting)", correct: false },
            { text: "-Y (YAML file targeting)", correct: false }
        ],
        rationale: "Salt supports targeting by glob (default), list (-L), grain (-G), pillar (-I), regex (-E), subnet (-S), nodegroup (-N), and compound expressions (-C)."
    },
    {
        type: "MULTI",
        text: "Which use cases are best suited for Salt Pillars rather than Salt Grains? (Select 2 options)",
        options: [
            { text: "Storing sensitive database passwords, TLS private keys, and API tokens scoped to specific minions", correct: true },
            { text: "Defining centralized environment-specific configuration variables controlled strictly by the Salt Master", correct: true },
            { text: "Auto-detecting a minion's CPU core count, kernel release, and network interface IP addresses", correct: false },
            { text: "Allowing any minion to read another minion's private configuration data", correct: false }
        ],
        rationale: "Pillars are compiled on the Master and delivered only to targeted minions, making them ideal for secrets and master-controlled variables. Hardware/OS facts belong in Grains."
    },
    {
        type: "MULTI",
        text: "Which Salt State modules are commonly used together in an SLS file to deploy and manage a network service like Apache or Nginx? (Select 3 options)",
        options: [
            { text: "pkg.installed", correct: true },
            { text: "file.managed", correct: true },
            { text: "service.running", correct: true },
            { text: "test.ping", correct: false },
            { text: "saltutil.refresh_pillar", correct: false }
        ],
        rationale: "The classic Salt 'package-file-service' pattern uses pkg.installed, file.managed, and service.running linked with 'require' and 'watch' requisites. test.ping and saltutil.refresh_pillar are execution functions, not state modules."
    },
    {
        type: "MULTI",
        text: "Which options are valid 'salt-key' operations on a Salt Master? (Select 3 options)",
        options: [
            { text: "salt-key -A (Accept all pending unaccepted minion keys)", correct: true },
            { text: "salt-key -d <minion_id> (Delete a minion's key from the Master)", correct: true },
            { text: "salt-key -F (Display fingerprints of Master and Minion keys)", correct: true },
            { text: "salt-key -S (Apply highstate to all accepted minions)", correct: false },
            { text: "salt-key -M (Mirror SUSE repositories from SCC)", correct: false }
        ],
        rationale: "salt-key manages PKI keys on the Master: -L lists, -a/-A accepts, -d/-D deletes, -r/-R rejects, and -f/-F displays fingerprints."
    },
    {
        type: "MULTI",
        text: "Which statements are true about writing Salt SLS files in YAML? (Select 2 options)",
        options: [
            { text: "Indentation must use spaces (typically 2 spaces per level) and never literal Tab characters.", correct: true },
            { text: "By default, Salt renders SLS files through Jinja2 first and then parses the result as YAML.", correct: true },
            { text: "SLS files must end with the .yml.salt extension to be recognized by top.sls.", correct: false },
            { text: "Every state ID inside a single SLS file can be duplicated as many times as needed.", correct: false }
        ],
        rationale: "Salt's default renderer pipeline is 'jinja | yaml'. YAML forbids tabs for indentation, state files use the .sls extension, and state IDs must be unique within a highstate compilation."
    },
    {
        type: "MULTI",
        text: "Which execution module commands can inspect system state or gather diagnostics from SLES 15 minions? (Select 3 options)",
        options: [
            { text: "salt '*' disk.usage", correct: true },
            { text: "salt '*' network.ip_addrs", correct: true },
            { text: "salt '*' service.status sshd", correct: true },
            { text: "salt '*' state.require sshd", correct: false },
            { text: "salt '*' pillar.install sshd", correct: false }
        ],
        rationale: "disk.usage, network.ip_addrs, and service.status are standard built-in Salt execution functions for gathering live operational information from minions."
    },
    {
        type: "MULTI",
        text: "Which parameters are commonly used inside a 'file.managed' state declaration in an SLS file? (Select 3 options)",
        options: [
            { text: "source: salt://path/to/file", correct: true },
            { text: "user / group / mode", correct: true },
            { text: "template: jinja", correct: true },
            { text: "enable: True", correct: false },
            { text: "pkgs: [nginx, curl]", correct: false }
        ],
        rationale: "file.managed accepts source, user, group, mode, template (such as jinja), makedirs, and context. 'enable' belongs to service.running and 'pkgs' belongs to pkg.installed."
    },
    {
        type: "MULTI",
        text: "Which commands can be used to inspect or validate a Salt state before applying it in production? (Select 2 options)",
        options: [
            { text: "salt 'web01' state.apply webserver test=True", correct: true },
            { text: "salt 'web01' state.show_sls webserver", correct: true },
            { text: "salt 'web01' state.force_commit webserver", correct: false },
            { text: "salt-key --validate-sls webserver", correct: false }
        ],
        rationale: "'state.apply <sls> test=True' performs a dry-run, and 'state.show_sls <sls>' renders Jinja/YAML and displays the compiled low-data structure without executing any changes."
    },
    {
        type: "MULTI",
        text: "Which two files or directories are used on a Salt Minion to define custom static Grains locally? (Select 2 options)",
        options: [
            { text: "/etc/salt/grains", correct: true },
            { text: "A 'grains:' block inside /etc/salt/minion or /etc/salt/minion.d/*.conf", correct: true },
            { text: "/srv/pillar/top.sls on the Salt Master", correct: false },
            { text: "/etc/salt/master.d/grains.conf on the Salt Master", correct: false }
        ],
        rationale: "Custom static Grains are defined on the minion either in /etc/salt/grains (YAML format) or under a 'grains:' key in /etc/salt/minion (or /etc/salt/minion.d/*.conf), or set dynamically with 'grains.setval'."
    },
    {
        type: "FILL",
        text: "Enter the two default TCP ports used by the Salt Master for ZeroMQ publish and return communication, separated by a comma (e.g., 80,443).",
        answer: "4505,4506",
        validAnswers: ["4505,4506", "4505, 4506"],
        rationale: "The Salt Master listens on TCP 4505 (ZeroMQ publish port) and TCP 4506 (request/return/file server port)."
    },
    {
        type: "FILL",
        text: "Provide the default directory path on a Salt Master where state (.sls) files for the 'base' environment are stored.",
        answer: "/srv/salt",
        validAnswers: ["/srv/salt", "/srv/salt/"],
        rationale: "By default, Salt's file_roots base environment is located at /srv/salt."
    },
    {
        type: "FILL",
        text: "Provide the default directory path on a Salt Master where Pillar (.sls) files for the 'base' environment are stored.",
        answer: "/srv/pillar",
        validAnswers: ["/srv/pillar", "/srv/pillar/"],
        rationale: "By default, Salt's pillar_roots base environment is located at /srv/pillar."
    },
    {
        type: "FILL",
        text: "Provide the full path to the main Salt Master configuration file on SLES 15.",
        answer: "/etc/salt/master",
        validAnswers: ["/etc/salt/master"],
        rationale: "The Salt Master reads its primary configuration from /etc/salt/master and drop-in files in /etc/salt/master.d/*.conf."
    },
    {
        type: "FILL",
        text: "Enter the exact filename of the Salt State file in /srv/salt/ that maps minion targets to assigned states for 'state.highstate'.",
        answer: "top.sls",
        validAnswers: ["top.sls", "/srv/salt/top.sls"],
        rationale: "top.sls defines which SLS state files are assigned to which targeted minions during a highstate."
    },
    {
        type: "FILL",
        text: "What argument is appended to 'salt '*' state.apply' to run the state in dry-run (simulation) mode without modifying the minions?",
        answer: "test=True",
        validAnswers: ["test=True", "test=true"],
        rationale: "Passing 'test=True' instructs Salt to simulate state execution and display what would be changed without applying any modifications."
    },
    {
        type: "FILL",
        text: "What command-line utility is used on a Salt Minion to run Salt execution modules or states locally (especially with --local)?",
        answer: "salt-call",
        validAnswers: ["salt-call", "/usr/bin/salt-call"],
        rationale: "'salt-call' executes Salt module functions directly on a minion, and with '--local' operates completely standalone without a Salt Master."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct chronological sequence to bootstrap a new SLES 15 Salt Minion and verify connectivity from the Salt Master.",
        items: [
            "Accept the minion key on the Master with 'salt-key -a <minion_id>'",
            "Install 'salt-minion' and set 'master: <master_ip>' in /etc/salt/minion.d/master.conf",
            "Verify communication from the Master with 'salt <minion_id> test.ping'",
            "Enable and start 'salt-minion.service' so it sends its public key to the Master"
        ],
        correct: [
            "Install 'salt-minion' and set 'master: <master_ip>' in /etc/salt/minion.d/master.conf",
            "Enable and start 'salt-minion.service' so it sends its public key to the Master",
            "Accept the minion key on the Master with 'salt-key -a <minion_id>'",
            "Verify communication from the Master with 'salt <minion_id> test.ping'"
        ],
        rationale: "After installing and pointing the minion to the Master, starting salt-minion submits its public key; once accepted via salt-key, 'test.ping' confirms bidirectional encrypted communication."
    },
    {
        type: "ORDER",
        text: "Place the Salt State execution phases in the correct order when running a package-file-service SLS deployment with 'require' and 'watch' requisites.",
        items: [
            "Ensure the service is running and reload/restart if the config changed (service.running with watch)",
            "Install the required RPM package (pkg.installed)",
            "Render SLS Jinja2 templates and compile YAML into state data",
            "Deploy the managed configuration file (file.managed requiring the package)"
        ],
        correct: [
            "Render SLS Jinja2 templates and compile YAML into state data",
            "Install the required RPM package (pkg.installed)",
            "Deploy the managed configuration file (file.managed requiring the package)",
            "Ensure the service is running and reload/restart if the config changed (service.running with watch)"
        ],
        rationale: "Salt first renders Jinja2/YAML into state definitions, then executes the package installation, deploys the configuration file, and finally starts or reloads the service."
    },
    {
        type: "ORDER",
        text: "Order the steps to safely roll out a new Salt State via top.sls to a group of production web servers.",
        items: [
            "Apply the state to production minions with 'salt \"web*\" state.highstate'",
            "Author the state file /srv/salt/webserver/init.sls and map it in /srv/salt/top.sls",
            "Inspect the compiled state structure using 'salt \"web01\" state.show_sls webserver'",
            "Run a dry-run simulation using 'salt \"web*\" state.highstate test=True'"
        ],
        correct: [
            "Author the state file /srv/salt/webserver/init.sls and map it in /srv/salt/top.sls",
            "Inspect the compiled state structure using 'salt \"web01\" state.show_sls webserver'",
            "Run a dry-run simulation using 'salt \"web*\" state.highstate test=True'",
            "Apply the state to production minions with 'salt \"web*\" state.highstate'"
        ],
        rationale: "Best practice is to author the SLS and top.sls, verify YAML/Jinja rendering with state.show_sls, simulate changes with test=True, and only then enforce the live highstate."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to configure and distribute sensitive Pillar data from a Salt Master to targeted database minions.",
        items: [
            "Verify the targeted minion receives the secret with 'salt \"db*\" pillar.items'",
            "Create /srv/pillar/db_secrets.sls containing the YAML key-value data",
            "Refresh Pillar data on minions using 'salt \"db*\" saltutil.refresh_pillar'",
            "Map 'db*' minions to 'db_secrets' inside /srv/pillar/top.sls"
        ],
        correct: [
            "Create /srv/pillar/db_secrets.sls containing the YAML key-value data",
            "Map 'db*' minions to 'db_secrets' inside /srv/pillar/top.sls",
            "Refresh Pillar data on minions using 'salt \"db*\" saltutil.refresh_pillar'",
            "Verify the targeted minion receives the secret with 'salt \"db*\" pillar.items'"
        ],
        rationale: "Pillar files must be created under /srv/pillar, assigned to specific minions in /srv/pillar/top.sls, refreshed with saltutil.refresh_pillar, and verified with pillar.items."
    },
    {
        type: "MATCHING",
        text: "Match each Salt targeting flag with the matcher type it activates.",
        pairs: [
            { term: "-G", def: "Matches minions based on Grain key and value pairs" },
            { term: "-I", def: "Matches minions based on Pillar key and value pairs" },
            { term: "-L", def: "Matches an explicit comma-separated list of minion IDs" },
            { term: "-C", def: "Combines multiple matchers using boolean operators such as and or not" }
        ],
        rationale: "Flexible targeting allows administrators to scope ad-hoc execution and states precisely across large SLES fleets."
    },
    {
        type: "MATCHING",
        text: "Match each Salt architectural component or data store with its primary role.",
        pairs: [
            { term: "Grains", def: "Static hardware and OS facts collected locally on each minion" },
            { term: "Pillars", def: "Master-compiled sensitive configuration data scoped to specific minions" },
            { term: "top.sls", def: "Maps environments and target expressions to assigned state files" },
            { term: "ZeroMQ Bus", def: "High-speed asynchronous messaging transport on TCP ports 4505 and 4506" }
        ],
        rationale: "Grains, Pillars, top.sls, and the ZeroMQ event bus form the foundational building blocks of Salt configuration management."
    },
    {
        type: "MATCHING",
        text: "Match each Salt State module function with the declarative task it enforces.",
        pairs: [
            { term: "pkg.installed", def: "Ensures specified software packages are installed via the native package manager" },
            { term: "file.managed", def: "Deploys and templates files while enforcing ownership and permissions" },
            { term: "service.running", def: "Ensures a system daemon is active and optionally enabled at boot" },
            { term: "user.present", def: "Ensures a local system user account exists with defined attributes" }
        ],
        rationale: "Salt state modules provide idempotent, OS-independent abstractions for managing packages, files, services, and users."
    },
    {
        type: "MATCHING",
        text: "Match each Salt State requisite with how it controls execution behavior.",
        pairs: [
            { term: "require", def: "Ensures the referenced state executes and succeeds before the current state" },
            { term: "watch", def: "Requires the referenced state and triggers a service reload or restart on changes" },
            { term: "onchanges", def: "Executes the current state only if the referenced state actually made changes" },
            { term: "order", def: "Assigns an explicit numeric priority or keyword like first or last" }
        ],
        rationale: "Requisites define deterministic dependency graphs and event-driven reactions between Salt states."
    }
]);
