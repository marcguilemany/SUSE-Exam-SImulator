// =============================================================================
// SECTION 2: CLUSTER INSTALLATION & BOOTSTRAP
// =============================================================================
// [Topic Overview]
// This section covers SLE HA Extension 15 registration and package installation,
// cluster prerequisites, firewall ports, automated cluster bootstrap with crmsh,
// YaST Cluster configuration, csync2 file synchronization, and service startup.
// -----------------------------------------------------------------------------
//
// Product Registration & Installation
//    |- SUSEConnect -p sle-ha/15.x/x86_64 & Extension Listing
//    └─ Installing patterns-ha-ha_sles via zypper
//
// Cluster Prerequisites & Firewall
//    |- Time Sync (Chrony), Hostname Resolution (/etc/hosts & DNS)
//    |- Passwordless SSH, Redundant Networks & Watchdog/SBD Readiness
//    └─ Firewall Ports: 2224, 3121, 5404/5405, 7630, 21064, 30865
//
// Cluster Bootstrap & Node Lifecycle
//    |- crm cluster init (and legacy ha-cluster-init)
//    |- crm cluster join & crm cluster remove
//    └─ YaST Cluster Module (yast2 cluster)
//
// File Synchronization & Service Startup
//    |- csync2 (/etc/csync2/csync2.cfg, key_hagroup, csync2 -xv)
//    └─ pacemaker.service, corosync.service & sbd.service Dependencies
//
// =============================================================================
window.loadTopic("Cluster Installation & Bootstrap", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "Which command registers the SUSE Linux Enterprise High Availability Extension 15 SP5 add-on product on an already registered SLES 15 SP5 x86_64 server?",
        options: [
            { text: "SUSEConnect -p sle-ha/15.5/x86_64 -r <REG_CODE>", correct: true },
            { text: "zypper register sle-ha/15.5/x86_64 -r <REG_CODE>", correct: false },
            { text: "crm cluster register sle-ha-15.5 <REG_CODE>", correct: false },
            { text: "SUSEConnect --install-pattern ha_sles -r <REG_CODE>", correct: false }
        ],
        rationale: "SUSEConnect -p sle-ha/15.x/x86_64 -r <REG_CODE> activates the SLE HA Extension repository against SUSE Customer Center (SCC) or RMT."
    },
    {
        type: "SINGLE",
        text: "Before registering the SLE HA Extension on SLES 15, you want to verify the exact product identifier string available for your service pack. Which command should you run?",
        options: [
            { text: "SUSEConnect --list-extensions", correct: true },
            { text: "zypper products --ha", correct: false },
            { text: "crm status --extensions", correct: false },
            { text: "rpm -qa | grep sle-ha", correct: false }
        ],
        rationale: "SUSEConnect --list-extensions queries the registration server and displays all available modules and extensions along with their exact activation commands."
    },
    {
        type: "SINGLE",
        text: "After activating the SLE HA Extension repository, which zypper command installs the standard High Availability software pattern on a SLES 15 node?",
        options: [
            { text: "zypper install -t pattern ha_sles", correct: true },
            { text: "zypper install -t package sle-ha-all", correct: false },
            { text: "zypper pattern-add pacemaker-corosync", correct: false },
            { text: "zypper install -t product sle-ha", correct: false }
        ],
        rationale: "The HA pattern is named ha_sles (provided by package patterns-ha-ha_sles) and is installed with zypper install -t pattern ha_sles (or zypper in patterns-ha-ha_sles)."
    },
    {
        type: "SINGLE",
        text: "Which package provides the core SLES 15 High Availability pattern containing Pacemaker, Corosync, crmsh, Hawk2, csync2, and resource agents?",
        options: [
            { text: "patterns-ha-ha_sles", correct: true },
            { text: "patterns-base-cluster", correct: false },
            { text: "sle-ha-release-pattern", correct: false },
            { text: "pacemaker-bundle-sles15", correct: false }
        ],
        rationale: "patterns-ha-ha_sles is the official RPM pattern package that pulls in the complete SLE HA 15 cluster stack."
    },
    {
        type: "SINGLE",
        text: "Why is accurate time synchronization via Chrony (NTP) a strict prerequisite for all nodes in a SLES 15 HA cluster?",
        options: [
            { text: "Accurate timestamps are required for correlating cluster logs (hb_report), evaluating csync2 file modification times, and avoiding authentication or lease timing anomalies.", correct: true },
            { text: "Corosync refuses to start if chronyd.service is not listed in /etc/corosync/corosync.conf.", correct: false },
            { text: "Pacemaker uses the NTP server as a third-party quorum vote tie-breaker.", correct: false },
            { text: "STONITH devices only accept reset commands sent at exact UTC minute boundaries.", correct: false }
        ],
        rationale: "Clock drift across nodes breaks csync2 auto-conflict resolution (which compares mtimes), corrupts log correlation during troubleshooting (crm report / hb_report), and can disrupt time-sensitive tokens and leases."
    },
    {
        type: "SINGLE",
        text: "Which command verifies that Chrony is actively synchronized to an NTP source on a SLES 15 HA node?",
        options: [
            { text: "chronyc tracking", correct: true },
            { text: "ntpq -c cluster", correct: false },
            { text: "timedatectl --corosync", correct: false },
            { text: "crm_time --verify", correct: false }
        ],
        rationale: "chronyc tracking (along with chronyc sources) displays the current NTP reference server, stratum, system time offset, and leap status on SLES 15."
    },
    {
        type: "SINGLE",
        text: "Why is it considered a best practice to populate /etc/hosts with all cluster node hostnames and IP addresses even when a corporate DNS server is available?",
        options: [
            { text: "To ensure cluster nodes can still resolve each other's hostnames during a DNS outage or network partition.", correct: true },
            { text: "Because Corosync cannot use DNS and exclusively parses /etc/hosts.", correct: false },
            { text: "Because crm cluster init deletes /etc/resolv.conf during bootstrap.", correct: false },
            { text: "Because Hawk2 only authenticates users listed in /etc/hosts.", correct: false }
        ],
        rationale: "Relying solely on external DNS introduces a Single Point of Failure (SPOF). Adding all cluster nodes to /etc/hosts guarantees reliable local name resolution even if DNS becomes unreachable."
    },
    {
        type: "SINGLE",
        text: "Which firewall TCP port must be open between cluster nodes to allow Hawk2 web console access?",
        options: [
            { text: "TCP 7630", correct: true },
            { text: "TCP 2224", correct: false },
            { text: "TCP 3121", correct: false },
            { text: "TCP 21064", correct: false }
        ],
        rationale: "Hawk2 (HA Web Konsole) listens on HTTPS TCP port 7630 by default."
    },
    {
        type: "SINGLE",
        text: "Which TCP port is used by the Distributed Lock Manager (DLM) daemon (dlm_controld) for cluster lock traffic?",
        options: [
            { text: "TCP 21064", correct: true },
            { text: "TCP 30865", correct: false },
            { text: "TCP 5405", correct: false },
            { text: "TCP 7630", correct: false }
        ],
        rationale: "DLM communicates over TCP port 21064 (and SCTP 21064 if configured) between cluster nodes."
    },
    {
        type: "SINGLE",
        text: "Which TCP port is used by Pacemaker Remote (pacemaker_remoted) for communication between full cluster nodes and remote or guest nodes?",
        options: [
            { text: "TCP 3121", correct: true },
            { text: "TCP 2224", correct: false },
            { text: "TCP 5405", correct: false },
            { text: "TCP 30865", correct: false }
        ],
        rationale: "pacemaker_remoted listens on TCP port 3121 to accept TLS-encrypted control connections from the main Pacemaker cluster."
    },
    {
        type: "SINGLE",
        text: "Which TCP port is used by csync2 to synchronize configuration files across cluster nodes?",
        options: [
            { text: "TCP 30865", correct: true },
            { text: "TCP 21064", correct: false },
            { text: "TCP 2224", correct: false },
            { text: "TCP 7630", correct: false }
        ],
        rationale: "csync2 listens via systemd socket activation (csync2.socket) on TCP port 30865."
    },
    {
        type: "SINGLE",
        text: "Which TCP port is used by pcsd (Pacemaker Configuration System daemon) when enabled on HA nodes?",
        options: [
            { text: "TCP 2224", correct: true },
            { text: "TCP 3121", correct: false },
            { text: "TCP 7630", correct: false },
            { text: "TCP 5405", correct: false }
        ],
        rationale: "pcsd listens on TCP port 2224 and is included in the standard firewalld high-availability service definition."
    },
    {
        type: "SINGLE",
        text: "Which firewalld service definition on SLES 15 opens the standard ports required for Corosync, Hawk2, DLM, Pacemaker Remote, pcsd, and csync2 in a single command?",
        options: [
            { text: "high-availability", correct: true },
            { text: "sle-ha-cluster", correct: false },
            { text: "pacemaker-full", correct: false },
            { text: "corosync-knet", correct: false }
        ],
        rationale: "Running firewall-cmd --permanent --add-service=high-availability followed by firewall-cmd --reload opens the standard SLE HA cluster ports in firewalld."
    },
    {
        type: "SINGLE",
        text: "Which modern crmsh command initializes a brand-new SLES 15 HA cluster on the first (seed) node?",
        options: [
            { text: "crm cluster init", correct: true },
            { text: "crm configure bootstrap", correct: false },
            { text: "corosync-init --cluster", correct: false },
            { text: "pacemaker-setup --new", correct: false }
        ],
        rationale: "crm cluster init (which replaced the legacy ha-cluster-init wrapper) automates SSH key setup, csync2, Corosync, SBD, Pacemaker, and Hawk2 configuration on the first node."
    },
    {
        type: "SINGLE",
        text: "What is the relationship between 'ha-cluster-init' and 'crm cluster init' in SLES 15 HA?",
        options: [
            { text: "ha-cluster-init is the legacy wrapper command for crm cluster init; crm cluster init is the current recommended syntax.", correct: true },
            { text: "ha-cluster-init configures Corosync only, whereas crm cluster init configures Pacemaker only.", correct: false },
            { text: "ha-cluster-init is used for two-node clusters, whereas crm cluster init is only for 3+ node clusters.", correct: false },
            { text: "ha-cluster-init launches the YaST graphical wizard, whereas crm cluster init is CLI-only.", correct: false }
        ],
        rationale: "In SLES 15 HA, crmsh integrated the bootstrap scripts directly as crm cluster init/join/remove. The older ha-cluster-* scripts remain as legacy aliases/wrappers."
    },
    {
        type: "SINGLE",
        text: "You want to bootstrap a new HA cluster non-interactively on node1, binding Corosync to interface eth1 and initializing an SBD device at /dev/disk/by-id/scsi-SBD_LUN1. Which command is correct?",
        options: [
            { text: "crm cluster init -y -i eth1 -s /dev/disk/by-id/scsi-SBD_LUN1", correct: true },
            { text: "crm cluster init --auto --ring eth1 --fence /dev/disk/by-id/scsi-SBD_LUN1", correct: false },
            { text: "crm cluster join -y -i eth1 -s /dev/disk/by-id/scsi-SBD_LUN1", correct: false },
            { text: "yast2 cluster init -i eth1 -s /dev/disk/by-id/scsi-SBD_LUN1", correct: false }
        ],
        rationale: "In crm cluster init, -y accepts defaults non-interactively, -i specifies the network interface for Corosync, and -s specifies the shared block device for SBD fencing."
    },
    {
        type: "SINGLE",
        text: "What does the '-A <IP_ADDRESS>' option do when passed to 'crm cluster init'?",
        options: [
            { text: "It creates a virtual administration IP address resource (IPaddr2) in the cluster for accessing Hawk2 and administrative services.", correct: true },
            { text: "It configures the Booth Geo Clustering Arbitrator IP address.", correct: false },
            { text: "It restricts Corosync authentication to a single management subnet.", correct: false },
            { text: "It sets the secondary redundant ring IP address for Kronosnet.", correct: false }
        ],
        rationale: "crm cluster init -A <IP> configures a floating virtual IP address (admin-ip) managed by Pacemaker so administrators can connect to Hawk2 reliably regardless of which node is active."
    },
    {
        type: "SINGLE",
        text: "Which command is executed on a newly provisioned second server (node2) to add it to an existing HA cluster bootstrapped on node1 (192.168.10.11)?",
        options: [
            { text: "crm cluster join -c 192.168.10.11", correct: true },
            { text: "crm cluster init -c 192.168.10.11", correct: false },
            { text: "crm node add 192.168.10.11", correct: false },
            { text: "corosync-cfgtool --join 192.168.10.11", correct: false }
        ],
        rationale: "crm cluster join -c <seed_node> connects via SSH to the existing cluster node, synchronizes SSH keys, csync2, and Corosync configuration, updates the nodelist, and starts the HA services on the joining node."
    },
    {
        type: "SINGLE",
        text: "During 'crm cluster join -c node1', how does node2 obtain the Corosync authentication key (/etc/corosync/authkey) and /etc/corosync/corosync.conf?",
        options: [
            { text: "It authenticates to node1 over SSH, exchanges csync2 credentials, and synchronizes the files via csync2.", correct: true },
            { text: "It downloads them unencrypted over UDP port 5405 from the Designated Coordinator.", correct: false },
            { text: "It reads them from the shared SBD block device header.", correct: false },
            { text: "The administrator must manually copy them with a USB drive before running join.", correct: false }
        ],
        rationale: "crm cluster join uses SSH to node1 to configure passwordless root access and csync2, then triggers csync2 synchronization to pull /etc/corosync/authkey, corosync.conf, and other cluster files."
    },
    {
        type: "SINGLE",
        text: "You need to permanently decommission and remove node3 from a running 3-node SLES 15 HA cluster. Which command should you run from one of the remaining nodes (e.g., node1)?",
        options: [
            { text: "crm cluster remove -c node3", correct: true },
            { text: "crm resource delete node3", correct: false },
            { text: "corosync-quorumtool --remove node3", correct: false },
            { text: "systemctl disable pacemaker --node=node3", correct: false }
        ],
        rationale: "crm cluster remove -c <node> stops HA services on the target node, removes it from the Pacemaker CIB, removes it from /etc/corosync/corosync.conf and /etc/csync2/csync2.cfg, reloads Corosync, and syncs configuration."
    },
    {
        type: "SINGLE",
        text: "What happens to the 'two_node: 1' setting in /etc/corosync/corosync.conf when you use 'crm cluster join' to add a third node to an existing two-node cluster?",
        options: [
            { text: "crm cluster join automatically removes/disables two_node: 1 and updates the nodelist and quorum configuration for a 3-node cluster.", correct: true },
            { text: "two_node: 1 remains enabled, causing the third node to be rejected by Corosync.", correct: false },
            { text: "The cluster must be completely destroyed and re-initialized from scratch.", correct: false },
            { text: "Pacemaker automatically converts the third node into a Booth arbitrator.", correct: false }
        ],
        rationale: "crm cluster join (and crm cluster remove) intelligently updates corosync.conf quorum settings, disabling two_node when scaling from 2 to 3 nodes and re-enabling it if scaling back down to 2 nodes."
    },
    {
        type: "SINGLE",
        text: "Which command launches the YaST Cluster configuration module from a terminal on SLES 15?",
        options: [
            { text: "yast2 cluster", correct: true },
            { text: "yast2 pacemaker", correct: false },
            { text: "yast2 corosync", correct: false },
            { text: "yast2 ha-bootstrap", correct: false }
        ],
        rationale: "yast2 cluster opens the YaST Cluster module (provided by package yast2-cluster), which provides a guided ncurses/GUI interface for configuring Corosync, security/authkey, csync2, conntrackd, and service startup."
    },
    {
        type: "SINGLE",
        text: "Where is the main configuration file for csync2 located on SLES 15 HA?",
        options: [
            { text: "/etc/csync2/csync2.cfg", correct: true },
            { text: "/etc/corosync/csync2.conf", correct: false },
            { text: "/etc/pacemaker/csync2.cfg", correct: false },
            { text: "/var/lib/csync2/csync2.cfg", correct: false }
        ],
        rationale: "csync2 reads its group definitions, host lists, shared key path, and include/exclude file lists from /etc/csync2/csync2.cfg."
    },
    {
        type: "SINGLE",
        text: "Which command forces csync2 to check for modified files listed in /etc/csync2/csync2.cfg and synchronize them verbosely to all peer nodes in the group?",
        options: [
            { text: "csync2 -xv", correct: true },
            { text: "csync2 --push-all", correct: false },
            { text: "csync2 -r", correct: false },
            { text: "crm csync2 sync", correct: false }
        ],
        rationale: "csync2 -x runs a check and update (sync) cycle, and -v enables verbose output so the administrator can verify which files were transferred or if any conflicts occurred."
    },
    {
        type: "SINGLE",
        text: "After modifying /etc/hosts on both node1 and node2 simultaneously, running 'csync2 -xv' reports a file synchronization conflict. You want node1's version of /etc/hosts to win. Which command sequence resolves the conflict from node1?",
        options: [
            { text: "csync2 -f /etc/hosts && csync2 -xv", correct: true },
            { text: "csync2 -T /etc/hosts && csync2 -c", correct: false },
            { text: "rm /etc/csync2/key_hagroup && csync2 -xv", correct: false },
            { text: "csync2 --overwrite /etc/hosts", correct: false }
        ],
        rationale: "csync2 -f <file> marks the local file as forced-dirty (authoritative) so that the subsequent csync2 -xv overwrites the conflicting copy on peer nodes."
    },
    {
        type: "SINGLE",
        text: "Which csync2 command compares the local copies of managed files against peer nodes and displays differences without modifying any files?",
        options: [
            { text: "csync2 -T", correct: true },
            { text: "csync2 -x", correct: false },
            { text: "csync2 -f", correct: false },
            { text: "csync2 -k", correct: false }
        ],
        rationale: "csync2 -T tests and compares local files with remote peers (adding -U displays unified diffs) without pushing any changes."
    },
    {
        type: "SINGLE",
        text: "Which systemd unit listens on TCP port 30865 and spawns the csync2 daemon on demand when a peer initiates file synchronization?",
        options: [
            { text: "csync2.socket", correct: true },
            { text: "csync2d.service", correct: false },
            { text: "corosync-csync2.service", correct: false },
            { text: "pacemaker-sync.socket", correct: false }
        ],
        rationale: "On SLES 15, csync2 uses systemd socket activation via csync2.socket rather than running as a persistent background daemon."
    },
    {
        type: "SINGLE",
        text: "In /etc/csync2/csync2.cfg, what is the default pre-shared key file generated by 'crm cluster init' to authenticate csync2 peers?",
        options: [
            { text: "/etc/csync2/key_hagroup", correct: true },
            { text: "/etc/corosync/authkey", correct: false },
            { text: "/etc/csync2/csync2.key", correct: false },
            { text: "/root/.ssh/id_rsa", correct: false }
        ],
        rationale: "crm cluster init creates a csync2 group named ha_group and generates its shared authentication key at /etc/csync2/key_hagroup."
    },
    {
        type: "SINGLE",
        text: "How is the startup dependency between pacemaker.service and corosync.service defined in systemd on SLES 15 HA?",
        options: [
            { text: "pacemaker.service Requires= and After= corosync.service, so starting pacemaker.service automatically starts corosync.service first.", correct: true },
            { text: "corosync.service Requires= pacemaker.service, so starting corosync.service automatically starts Pacemaker.", correct: false },
            { text: "They have no systemd dependencies and must always be started manually in separate terminals.", correct: false },
            { text: "pacemaker.service conflicts with corosync.service and stops Corosync once the CIB is loaded.", correct: false }
        ],
        rationale: "pacemaker.service declares Requires=corosync.service and After=corosync.service. Therefore, running systemctl start pacemaker automatically starts corosync first, and stopping corosync stops pacemaker."
    },
    {
        type: "SINGLE",
        text: "What happens if an administrator runs 'systemctl stop corosync.service' while pacemaker.service is running on a node?",
        options: [
            { text: "systemd automatically stops pacemaker.service first (because pacemaker Requires=corosync.service) and then stops corosync.service.", correct: true },
            { text: "Pacemaker continues running normally without Corosync in standalone mode.", correct: false },
            { text: "The command fails with an error until all resources are deleted from the CIB.", correct: false },
            { text: "Only pacemaker-execd stops while pacemaker-controld remains active.", correct: false }
        ],
        rationale: "Because pacemaker.service has Requires=corosync.service, stopping corosync.service cascades and cleanly stops pacemaker.service as well."
    },
    {
        type: "SINGLE",
        text: "Which crmsh command cleanly starts the entire cluster stack (corosync, sbd if configured, and pacemaker) on the local node?",
        options: [
            { text: "crm cluster start", correct: true },
            { text: "crm node start", correct: false },
            { text: "crm resource start all", correct: false },
            { text: "corosync-start", correct: false }
        ],
        rationale: "crm cluster start (and crm cluster stop / crm cluster restart) provides a convenient wrapper around systemd to start or stop the local cluster stack (or all nodes with --all)."
    },
    {
        type: "SINGLE",
        text: "Why do some enterprise HA administrators intentionally keep 'pacemaker.service' DISABLED at boot (systemctl disable pacemaker) in certain production environments?",
        options: [
            { text: "To prevent a node that was fenced due to a hardware or network fault from automatically rejoining the cluster in a repeated reboot/fencing loop before root-cause analysis is completed.", correct: true },
            { text: "Because systemd cannot start pacemaker.service during boot on SLES 15.", correct: false },
            { text: "Because enabling pacemaker.service disables Corosync Kronosnet encryption.", correct: false },
            { text: "Because Hawk2 automatically starts pacemaker.service whenever a browser connects.", correct: false }
        ],
        rationale: "If a faulty node (e.g., intermittent NIC or storage path) automatically rejoins after being fenced, it can cause repeated fencing cycles or resource flapping. Keeping pacemaker disabled at boot allows manual inspection before rejoining, though many environments enable it for automated recovery."
    },
    {
        type: "SINGLE",
        text: "During 'crm cluster init', what does the script do if you do not specify a hardware watchdog device and SBD is enabled?",
        options: [
            { text: "It checks for a hardware watchdog kernel module and, if none is available, can fall back to loading the software watchdog module (softdog) with a warning.", correct: true },
            { text: "It aborts immediately and refuses to install Corosync.", correct: false },
            { text: "It disables STONITH permanently in the CIB.", correct: false },
            { text: "It formats /dev/sda as an SBD partition.", correct: false }
        ],
        rationale: "SBD requires a working /dev/watchdog device. While a hardware watchdog (such as ipmi_watchdog or iTCO_wdt) is strongly recommended in production, crm cluster init can load softdog as a fallback if no hardware watchdog is present."
    },
    {
        type: "SINGLE",
        text: "When running 'crm cluster init', which user account's password is used by default to log into the Hawk2 web interface unless changed?",
        options: [
            { text: "hacluster", correct: true },
            { text: "corosync", correct: false },
            { text: "pacemaker", correct: false },
            { text: "hawkadmin", correct: false }
        ],
        rationale: "The hacluster system account (member of the haclient group) is the default administrative login for Hawk2. Administrators should set a strong password for hacluster using passwd hacluster."
    },
    {
        type: "SINGLE",
        text: "Which command allows you to initialize a cluster with multiple redundant Kronosnet network interfaces (eth0 and eth1) directly during 'crm cluster init'?",
        options: [
            { text: "crm cluster init -i eth0 -i eth1", correct: true },
            { text: "crm cluster init --dual-ring eth0,eth1", correct: false },
            { text: "crm cluster init -r0 eth0 -r1 eth1", correct: false },
            { text: "crm cluster init --knet-bond eth0+eth1", correct: false }
        ],
        rationale: "Passing the -i flag multiple times (e.g., crm cluster init -i eth0 -i eth1) configures multiple redundant Corosync Kronosnet links (ring0_addr and ring1_addr) automatically."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which three prerequisites should be configured and verified on all nodes BEFORE running 'crm cluster init' and 'crm cluster join'? (Select 3 options)",
        options: [
            { text: "Synchronized system clocks using Chrony (NTP)", correct: true },
            { text: "Consistent hostname resolution via /etc/hosts and/or DNS", correct: true },
            { text: "Firewall rules allowing SLE HA cluster ports (high-availability service)", correct: true },
            { text: "Pre-creating /var/lib/pacemaker/cib/cib.xml manually with vim", correct: false },
            { text: "Disabling SSH root login and removing sshd", correct: false }
        ],
        rationale: "Time synchronization, reliable hostname resolution, and open firewall ports (plus SSH connectivity and registered HA repositories) are core prerequisites prior to cluster bootstrap."
    },
    {
        type: "MULTI",
        text: "Which three tasks are automatically performed by 'crm cluster init' during cluster bootstrap on SLES 15 HA? (Select 3 options)",
        options: [
            { text: "Generating /etc/corosync/authkey and /etc/corosync/corosync.conf", correct: true },
            { text: "Configuring csync2 (/etc/csync2/csync2.cfg and /etc/csync2/key_hagroup) and enabling csync2.socket", correct: true },
            { text: "Enabling and starting pacemaker.service, corosync.service, and hawk.service", correct: true },
            { text: "Registering the server with SUSE Customer Center (SCC)", correct: false },
            { text: "Installing the SLES 15 operating system kernel", correct: false }
        ],
        rationale: "crm cluster init automates SSH key setup, csync2 configuration, Corosync config/authkey generation, optional SBD initialization, and starting Pacemaker/Corosync/Hawk2. Registration and OS installation occur beforehand."
    },
    {
        type: "MULTI",
        text: "Which three files are typically included in /etc/csync2/csync2.cfg by default on a SLES 15 HA cluster? (Select 3 options)",
        options: [
            { text: "/etc/corosync/corosync.conf", correct: true },
            { text: "/etc/corosync/authkey", correct: true },
            { text: "/etc/hosts", correct: true },
            { text: "/var/lib/pacemaker/cib/cib.xml", correct: false },
            { text: "/proc/sys/kernel/hostname", correct: false }
        ],
        rationale: "csync2 synchronizes static configuration files such as /etc/corosync/corosync.conf, /etc/corosync/authkey, /etc/hosts, /etc/sysconfig/sbd, and /etc/csync2/csync2.cfg. The CIB is NEVER synced by csync2 because pacemaker-based replicates it natively."
    },
    {
        type: "MULTI",
        text: "Which two ports are included in the firewalld 'high-availability' service on SLES 15 HA? (Select 2 options)",
        options: [
            { text: "UDP 5405 (Corosync)", correct: true },
            { text: "TCP 7630 (Hawk2)", correct: true },
            { text: "TCP 3306 (MariaDB)", correct: false },
            { text: "TCP 8080 (HTTP Proxy)", correct: false },
            { text: "UDP 161 (SNMP)", correct: false }
        ],
        rationale: "The firewalld high-availability service opens Corosync (UDP 5404-5405), Hawk2 (TCP 7630), DLM (TCP 21064), Pacemaker Remote (TCP 3121), pcsd (TCP 2224), and csync2 (TCP 30865)."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe the 'crm cluster remove' command? (Select 2 options)",
        options: [
            { text: "It removes the target node from the Pacemaker CIB and from /etc/corosync/corosync.conf.", correct: true },
            { text: "It updates /etc/csync2/csync2.cfg and synchronizes the updated configuration to the remaining cluster nodes.", correct: true },
            { text: "It automatically uninstalls all SLE HA RPM packages from the removed node.", correct: false },
            { text: "It requires shutting down the entire cluster before removing a single node.", correct: false }
        ],
        rationale: "crm cluster remove cleanly removes a node from a running cluster by stopping its HA services, deleting it from the CIB, corosync.conf, and csync2.cfg, and reloading Corosync on the surviving nodes."
    },
    {
        type: "MULTI",
        text: "Which two statements about the YaST Cluster module (yast2 cluster) are true? (Select 2 options)",
        options: [
            { text: "It can configure Corosync communication channels, nodelist, and authentication key.", correct: true },
            { text: "It can configure csync2 host lists, sync file lists, and generate the csync2 pre-shared key.", correct: true },
            { text: "It is the only tool capable of creating Pacemaker resource constraints.", correct: false },
            { text: "It replaces Corosync with Heartbeat v1.", correct: false }
        ],
        rationale: "yast2 cluster provides GUI/ncurses configuration for Corosync communication channels, security/authkey, csync2, conntrackd, and cluster service boot behavior."
    },
    {
        type: "MULTI",
        text: "Which two reasons explain why passwordless SSH for root (via SSH keys) is configured between nodes during 'crm cluster init' and 'crm cluster join'? (Select 2 options)",
        options: [
            { text: "To allow crmsh bootstrap commands (join/remove) to configure and start services on remote nodes automatically.", correct: true },
            { text: "To enable cluster-wide diagnostic log collection via 'crm report' (hb_report) and 'crm cluster run'.", correct: true },
            { text: "Because Corosync tunnels all Totem heartbeat packets over SSH TCP port 22.", correct: false },
            { text: "Because Pacemaker uses SSH to replicate the CIB XML database.", correct: false }
        ],
        rationale: "Passwordless SSH between cluster nodes is used by administrative tools like crm cluster join/remove, crm cluster run, and crm report (hb_report), not by Corosync or Pacemaker runtime daemons."
    },
    {
        type: "MULTI",
        text: "Which two commands can be used to install the SLE HA 15 software stack after registering the SLE HA Extension? (Select 2 options)",
        options: [
            { text: "zypper install -t pattern ha_sles", correct: true },
            { text: "zypper install patterns-ha-ha_sles", correct: true },
            { text: "SUSEConnect --install ha_sles", correct: false },
            { text: "crm cluster install-packages", correct: false },
            { text: "yast2 cluster --install-os", correct: false }
        ],
        rationale: "Both zypper install -t pattern ha_sles and zypper install patterns-ha-ha_sles install the SLE HA pattern and all its required dependencies."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe the systemd service relationship between sbd.service, corosync.service, and pacemaker.service on SLES 15 HA? (Select 2 options)",
        options: [
            { text: "pacemaker.service requires corosync.service to be running first.", correct: true },
            { text: "When SBD is enabled, sbd.service is bound as PartOf=corosync.service and starts before corosync.service.", correct: true },
            { text: "Stopping pacemaker.service automatically powers off the node via sbd.service.", correct: false },
            { text: "corosync.service must be manually masked when pacemaker.service is enabled.", correct: false }
        ],
        rationale: "In SLE HA 15, sbd.service is tied to corosync.service (PartOf=corosync.service, RequiredBy=corosync.service), and pacemaker.service Requires=corosync.service and After=corosync.service."
    },
    {
        type: "MULTI",
        text: "Which two network design best practices should be followed before bootstrapping a production SLES 15 HA cluster? (Select 2 options)",
        options: [
            { text: "Configure at least two redundant network paths (e.g., dual Kronosnet links on separate switches or redundant bonded NICs) for Corosync traffic.", correct: true },
            { text: "Ensure low-latency, reliable Layer 2/Layer 3 connectivity between cluster nodes without aggressive firewall packet drops.", correct: true },
            { text: "Route Corosync traffic exclusively over a single shared Wi-Fi interface.", correct: false },
            { text: "Assign dynamic DHCP IP addresses with short 5-minute leases to all Corosync cluster interfaces.", correct: false }
        ],
        rationale: "Production HA clusters require static IP addresses, low-latency connectivity, and redundant physical network paths (separate switches/NICs) to prevent single network failures from causing split-brain or fencing."
    },
    {
        type: "MULTI",
        text: "Which two options can be passed to 'crm cluster init' to customize cluster naming and non-interactive execution? (Select 2 options)",
        options: [
            { text: "-n <cluster_name>", correct: true },
            { text: "-y", correct: true },
            { text: "--force-cib-overwrite", correct: false },
            { text: "-k <kerberos_realm>", correct: false },
            { text: "--disable-corosync", correct: false }
        ],
        rationale: "crm cluster init accepts -n <name> to specify the cluster_name in corosync.conf and -y to run non-interactively using default answers."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "Enter the exact zypper pattern name (not the RPM package name) used to install the SLES 15 High Availability Extension software stack.",
        answer: "ha_sles",
        validAnswers: ["ha_sles"],
        rationale: "The pattern name is ha_sles, installed via zypper install -t pattern ha_sles."
    },
    {
        type: "FILL",
        text: "Enter the exact crmsh subcommand used to initialize a new HA cluster on the first node (without any flags).",
        answer: "crm cluster init",
        validAnswers: ["crm cluster init"],
        rationale: "crm cluster init bootstraps a new SLES 15 HA cluster on the initial seed node."
    },
    {
        type: "FILL",
        text: "Enter the exact crmsh subcommand used on a new node to join an existing HA cluster (without any flags).",
        answer: "crm cluster join",
        validAnswers: ["crm cluster join"],
        rationale: "crm cluster join (with -c <seed_node>) joins an additional node to an already initialized HA cluster."
    },
    {
        type: "FILL",
        text: "Enter the full absolute path to the main csync2 configuration file on SLES 15 HA.",
        answer: "/etc/csync2/csync2.cfg",
        validAnswers: ["/etc/csync2/csync2.cfg"],
        rationale: "csync2 reads its host groups, key file path, and synchronized file list from /etc/csync2/csync2.cfg."
    },
    {
        type: "FILL",
        text: "Enter the default TCP port number used by the Hawk2 web interface.",
        answer: "7630",
        validAnswers: ["7630", "7630/tcp", "tcp/7630"],
        rationale: "Hawk2 listens on HTTPS TCP port 7630 by default."
    },
    {
        type: "FILL",
        text: "Enter the default TCP port number used by csync2 for configuration file synchronization.",
        answer: "30865",
        validAnswers: ["30865", "30865/tcp", "tcp/30865"],
        rationale: "csync2.socket listens on TCP port 30865 for incoming synchronization connections from peer nodes."
    },
    {
        type: "FILL",
        text: "Enter the exact command (including flags) to trigger a verbose csync2 check and synchronization cycle across peer nodes.",
        answer: "csync2 -xv",
        validAnswers: ["csync2 -xv", "csync2 -vx", "csync2 -x -v"],
        rationale: "csync2 -xv checks for local file modifications and verbosely synchronizes them to all configured peer nodes."
    },
    {
        type: "FILL",
        text: "Enter the exact firewalld service name on SLES 15 that opens all standard SLE HA cluster ports.",
        answer: "high-availability",
        validAnswers: ["high-availability"],
        rationale: "The predefined firewalld service for SLE HA 15 is high-availability (enabled with firewall-cmd --permanent --add-service=high-availability)."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Arrange the end-to-end deployment steps for a new 2-node SLES 15 HA cluster in the correct chronological order.",
        items: [
            "Register the SLE HA Extension with SUSEConnect and install the ha_sles pattern on both nodes",
            "Configure prerequisites on both nodes (Chrony NTP, /etc/hosts, static IPs, firewalld high-availability)",
            "Run 'crm cluster init' on node1 to bootstrap the cluster",
            "Run 'crm cluster join -c node1' on node2 to join the cluster"
        ],
        correct: [
            "Register the SLE HA Extension with SUSEConnect and install the ha_sles pattern on both nodes",
            "Configure prerequisites on both nodes (Chrony NTP, /etc/hosts, static IPs, firewalld high-availability)",
            "Run 'crm cluster init' on node1 to bootstrap the cluster",
            "Run 'crm cluster join -c node1' on node2 to join the cluster"
        ],
        rationale: "You must first register and install the HA software, configure OS/network/time/firewall prerequisites, initialize the first node with crm cluster init, and finally join node2 with crm cluster join."
    },
    {
        type: "ORDER",
        text: "Place the systemd startup order of core HA services on a SLES 15 node with SBD fencing enabled from FIRST to LAST.",
        items: [
            "network-online.target & chronyd.service",
            "sbd.service (attaches watchdog and SBD block device)",
            "corosync.service (forms cluster ring and quorum)",
            "pacemaker.service (loads CIB and starts cluster resources)"
        ],
        correct: [
            "network-online.target & chronyd.service",
            "sbd.service (attaches watchdog and SBD block device)",
            "corosync.service (forms cluster ring and quorum)",
            "pacemaker.service (loads CIB and starts cluster resources)"
        ],
        rationale: "Networking and time sync start first; sbd.service starts before corosync.service; corosync.service establishes membership and quorum; finally pacemaker.service starts on top of Corosync."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to safely edit /etc/corosync/corosync.conf on node1 and apply the change across a running cluster without restarting Corosync.",
        items: [
            "Edit /etc/corosync/corosync.conf on node1",
            "Run 'csync2 -xv' to synchronize /etc/corosync/corosync.conf to all peer nodes",
            "Run 'corosync-cfgtool -R' to reload the configuration dynamically across the cluster",
            "Verify the updated ring and runtime settings with 'corosync-cfgtool -s' and 'corosync-cmapctl'"
        ],
        correct: [
            "Edit /etc/corosync/corosync.conf on node1",
            "Run 'csync2 -xv' to synchronize /etc/corosync/corosync.conf to all peer nodes",
            "Run 'corosync-cfgtool -R' to reload the configuration dynamically across the cluster",
            "Verify the updated ring and runtime settings with 'corosync-cfgtool -s' and 'corosync-cmapctl'"
        ],
        rationale: "Always edit corosync.conf on one node, push it to all peers via csync2 -xv so every node has an identical copy, trigger a live reload with corosync-cfgtool -R, and verify with corosync-cfgtool -s / corosync-cmapctl."
    },
    {
        type: "ORDER",
        text: "Arrange the steps performed internally by 'crm cluster join -c node1' when executed on node2.",
        items: [
            "Establish SSH authentication to node1 and configure passwordless SSH keys",
            "Pull csync2 configuration and key from node1 and synchronize cluster configuration files",
            "Add node2 to /etc/corosync/corosync.conf, sync via csync2, and reload Corosync on existing nodes",
            "Enable and start pacemaker.service (and corosync.service) on node2 so it joins the CIB"
        ],
        correct: [
            "Establish SSH authentication to node1 and configure passwordless SSH keys",
            "Pull csync2 configuration and key from node1 and synchronize cluster configuration files",
            "Add node2 to /etc/corosync/corosync.conf, sync via csync2, and reload Corosync on existing nodes",
            "Enable and start pacemaker.service (and corosync.service) on node2 so it joins the CIB"
        ],
        rationale: "crm cluster join first sets up SSH trust, then initializes csync2 and pulls cluster files, updates and reloads corosync.conf with the new node entry, and finally starts the HA stack on node2."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each firewall port with the corresponding SLE HA 15 service that uses it.",
        pairs: [
            { term: "UDP 5405", def: "Corosync cluster messaging and heartbeat traffic" },
            { term: "TCP 7630", def: "Hawk2 web-based cluster management console" },
            { term: "TCP 3121", def: "Pacemaker Remote daemon for guest and remote nodes" },
            { term: "TCP 21064", def: "Distributed Lock Manager (DLM) lock traffic" }
        ],
        rationale: "Corosync uses UDP 5405, Hawk2 uses TCP 7630, Pacemaker Remote uses TCP 3121, and DLM uses TCP 21064."
    },
    {
        type: "MATCHING",
        text: "Match each crmsh cluster lifecycle command with its administrative action.",
        pairs: [
            { term: "crm cluster init", def: "Bootstraps a brand-new HA cluster on the initial seed node" },
            { term: "crm cluster join", def: "Adds a new node to an already initialized HA cluster" },
            { term: "crm cluster remove", def: "Permanently removes a node from CIB, Corosync, and csync2" },
            { term: "crm cluster start", def: "Starts the local cluster stack services via systemd" }
        ],
        rationale: "crm cluster init, join, remove, and start manage the complete lifecycle of SLES 15 HA cluster nodes."
    },
    {
        type: "MATCHING",
        text: "Match each csync2 command or file with its specific function.",
        pairs: [
            { term: "/etc/csync2/csync2.cfg", def: "Defines csync2 peer hosts, groups, and synchronized file paths" },
            { term: "/etc/csync2/key_hagroup", def: "Pre-shared authentication key used by csync2 peers" },
            { term: "csync2 -xv", def: "Checks for local changes and verbosely synchronizes files to peers" },
            { term: "csync2 -f <file>", def: "Marks a local file as authoritative to resolve a sync conflict" }
        ],
        rationale: "csync2 uses csync2.cfg for policy, key_hagroup for authentication, -xv for verbose synchronization, and -f to force conflict resolution."
    },
    {
        type: "MATCHING",
        text: "Match each 'crm cluster init' option flag with its purpose.",
        pairs: [
            { term: "-y", def: "Runs bootstrap non-interactively by accepting default answers" },
            { term: "-i <interface>", def: "Specifies the network interface used for Corosync communication" },
            { term: "-s <device>", def: "Initializes and configures a shared block device for SBD fencing" },
            { term: "-A <ip_address>", def: "Creates a floating virtual IP address resource for cluster administration" }
        ],
        rationale: "These four flags are the most commonly used crm cluster init options for automated, repeatable SLES 15 HA deployments."
    },
    {
        type: "MATCHING",
        text: "Match each cluster prerequisite with the failure scenario it prevents.",
        pairs: [
            { term: "Chrony time synchronization", def: "Prevents csync2 timestamp conflicts and misaligned cluster logs" },
            { term: "Static /etc/hosts entries", def: "Prevents cluster node name resolution failure during DNS outages" },
            { term: "Passwordless root SSH", def: "Allows crm cluster join, remove, and crm report to operate across nodes" },
            { term: "Redundant knet network links", def: "Prevents a single switch or NIC failure from triggering split-brain" }
        ],
        rationale: "Each prerequisite eliminates a specific operational failure mode during bootstrap, day-2 administration, or hardware faults."
    }
]);
