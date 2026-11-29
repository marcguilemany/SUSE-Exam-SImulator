// =============================================================================
// SECTION 1: HA ARCHITECTURE, PACEMAKER & COROSYNC
// =============================================================================
// [Topic Overview]
// This section covers High Availability fundamentals, SLE HA Extension 15
// cluster stack architecture, Corosync messaging and membership (Kronosnet),
// Pacemaker core daemons, the Cluster Information Base (CIB), and Geo Clustering.
// -----------------------------------------------------------------------------
//
// High Availability Concepts
//    |- SPOF, MTBF, MTTR, RTO, RPO & Availability Nines
//    |- Active/Passive vs. Active/Active Cluster Topologies
//    └─ Split-Brain Prevention & Quorum Fundamentals
//
// SLE HA Extension 15 Stack Architecture
//    |- Messaging Layer, CRM Layer, Resource Agents & Fencing
//    └─ Geo Clustering Overview (Booth & Arbitrators)
//
// Corosync Cluster Engine
//    |- Totem Protocol & Kronosnet (knet) Transport
//    |- Redundant Links, /etc/corosync/corosync.conf & UDP Ports 5404/5405
//    └─ Diagnostics: corosync-cfgtool, corosync-cmapctl & corosync-quorumtool
//
// Pacemaker Architecture & CIB
//    |- pacemakerd, pacemaker-controld (DC), pacemaker-based (CIB)
//    |- pacemaker-schedulerd, pacemaker-execd, pacemaker-fenced, pacemaker-attrd
//    └─ CIB XML Structure (configuration vs. status sections) & cibadmin
//
// =============================================================================
window.loadTopic("HA Architecture, Pacemaker & Corosync", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "A mission-critical database service must maintain 99.99% (four nines) availability per year. Approximately how much total unplanned downtime per year is permissible under this SLA?",
        options: [
            { text: "52.56 minutes", correct: true },
            { text: "8.76 hours", correct: false },
            { text: "5.26 minutes", correct: false },
            { text: "3.65 days", correct: false }
        ],
        rationale: "99.99% availability allows 0.01% downtime over 525,600 minutes in a standard year, which equals approximately 52.56 minutes. 99.9% is ~8.76 hours, and 99.999% is ~5.26 minutes."
    },
    {
        type: "SINGLE",
        text: "Which High Availability metric defines the maximum tolerable amount of data loss measured in time following an unexpected service disruption?",
        options: [
            { text: "Recovery Point Objective (RPO)", correct: true },
            { text: "Recovery Time Objective (RTO)", correct: false },
            { text: "Mean Time Between Failures (MTBF)", correct: false },
            { text: "Mean Time To Repair (MTTR)", correct: false }
        ],
        rationale: "RPO (Recovery Point Objective) specifies the maximum acceptable age of data that must be recovered (i.e., tolerable data loss window). RTO defines the maximum acceptable downtime duration."
    },
    {
        type: "SINGLE",
        text: "Which High Availability metric represents the maximum acceptable duration of service downtime from the moment a failure occurs until normal operations are restored?",
        options: [
            { text: "Recovery Time Objective (RTO)", correct: true },
            { text: "Recovery Point Objective (RPO)", correct: false },
            { text: "Mean Time To Failure (MTTF)", correct: false },
            { text: "Service Level Indicator (SLI)", correct: false }
        ],
        rationale: "RTO (Recovery Time Objective) defines the target maximum time allowed to restore a failed service before business impact becomes unacceptable."
    },
    {
        type: "SINGLE",
        text: "In availability engineering, how is theoretical system availability calculated using Mean Time Between Failures (MTBF) and Mean Time To Repair (MTTR)?",
        options: [
            { text: "MTBF / (MTBF + MTTR)", correct: true },
            { text: "MTTR / (MTBF + MTTR)", correct: false },
            { text: "(MTBF - MTTR) / MTBF", correct: false },
            { text: "(MTBF + MTTR) / MTBF", correct: false }
        ],
        rationale: "System availability is calculated as Availability = MTBF / (MTBF + MTTR). Increasing MTBF or decreasing MTTR improves overall availability."
    },
    {
        type: "SINGLE",
        text: "In an HA architecture design review, you discover that both nodes in a two-node cluster connect to the same single power distribution unit (PDU) and the same non-redundant network switch. What is this architectural flaw called?",
        options: [
            { text: "Single Point of Failure (SPOF)", correct: true },
            { text: "Split-Brain Syndrome", correct: false },
            { text: "Quorum Partitioning", correct: false },
            { text: "Asymmetric Failover", correct: false }
        ],
        rationale: "A Single Point of Failure (SPOF) is any single component whose failure causes the entire cluster or service to become unavailable. Redundant power, network, and storage paths eliminate SPOFs."
    },
    {
        type: "SINGLE",
        text: "What distinguishes an Active/Active cluster topology from an Active/Passive cluster topology?",
        options: [
            { text: "In Active/Active, multiple nodes concurrently run services or handle workloads; in Active/Passive, standby nodes remain idle until a failover occurs.", correct: true },
            { text: "In Active/Active, fencing is disabled because both nodes are online; in Active/Passive, fencing is mandatory.", correct: false },
            { text: "Active/Active clusters do not require Corosync; Active/Passive clusters require Corosync.", correct: false },
            { text: "Active/Active clusters only support two nodes, whereas Active/Passive clusters scale up to 32 nodes.", correct: false }
        ],
        rationale: "Active/Active clusters utilize all nodes simultaneously to serve workloads (either via cloned/clustered services or distributed distinct workloads), whereas Active/Passive clusters keep one or more standby nodes idle until an active node fails."
    },
    {
        type: "SINGLE",
        text: "What is the primary role of Corosync in the SUSE Linux Enterprise High Availability Extension 15 stack?",
        options: [
            { text: "Providing cluster membership, reliable group messaging, and quorum calculation between cluster nodes.", correct: true },
            { text: "Calculating resource placement scores and executing start/stop operations on application services.", correct: false },
            { text: "Synchronizing static configuration files such as /etc/hosts across all cluster nodes.", correct: false },
            { text: "Providing a distributed lock manager for OCFS2 cluster filesystems.", correct: false }
        ],
        rationale: "Corosync forms the messaging and membership layer of the SLE HA 15 stack. It tracks which nodes are alive, delivers ordered messages across the cluster, and manages quorum via votequorum."
    },
    {
        type: "SINGLE",
        text: "Which transport protocol is the default and recommended cluster communication transport for Corosync 3 in SLES 15 HA?",
        options: [
            { text: "knet (Kronosnet)", correct: true },
            { text: "udp (Multicast)", correct: false },
            { text: "udpu (Unicast)", correct: false },
            { text: "sctp (Stream Control Transmission Protocol)", correct: false }
        ],
        rationale: "Corosync 3 in SLE HA 15 uses Kronosnet (knet) as the default transport. knet supports multiple redundant network links (up to 8), automatic link failover, built-in encryption, and compression."
    },
    {
        type: "SINGLE",
        text: "Which protocol does Corosync implement internally to guarantee reliable, ordered message delivery and consistent cluster membership views across nodes?",
        options: [
            { text: "Totem Single Ring Ordering and Membership Protocol", correct: true },
            { text: "Raft Consensus Protocol", correct: false },
            { text: "Virtual Router Redundancy Protocol (VRRP)", correct: false },
            { text: "Border Gateway Protocol (BGP)", correct: false }
        ],
        rationale: "Corosync implements the Totem Single Ring Ordering and Membership Protocol, which circulates a token around the cluster ring to provide virtual synchrony, ordered message delivery, and failure detection."
    },
    {
        type: "SINGLE",
        text: "By default, which UDP port does Corosync use to transmit and receive cluster heartbeat and Totem protocol messages for link 0?",
        options: [
            { text: "UDP 5405", correct: true },
            { text: "UDP 2224", correct: false },
            { text: "UDP 3121", correct: false },
            { text: "UDP 7630", correct: false }
        ],
        rationale: "Corosync uses UDP port 5405 (and UDP 5404 for multicast receive when applicable) by default for link 0. When additional knet links are configured, subsequent ports (e.g., 5406, 5407) are used."
    },
    {
        type: "SINGLE",
        text: "When configuring multiple redundant links with Kronosnet (knet) in /etc/corosync/corosync.conf, what is the default link_mode behavior?",
        options: [
            { text: "passive — the lowest-numbered active link carries traffic, and failover occurs if it fails.", correct: true },
            { text: "active — every packet is duplicated simultaneously across all configured links.", correct: false },
            { text: "rr — packets are strictly load-balanced in round-robin order across all links.", correct: false },
            { text: "manual — an administrator must run corosync-cfgtool to switch links.", correct: false }
        ],
        rationale: "In knet, link_mode defaults to passive, meaning the link with the lowest ID (or highest priority) is used until it fails, at which point traffic automatically fails over to the next available link."
    },
    {
        type: "SINGLE",
        text: "Which command displays the current status of Corosync communication links (rings), including whether each link is connected and active?",
        options: [
            { text: "corosync-cfgtool -s", correct: true },
            { text: "corosync-cmapctl -s", correct: false },
            { text: "crm_mon -r", correct: false },
            { text: "corosync-quorumtool -l", correct: false }
        ],
        rationale: "corosync-cfgtool -s prints the status of each configured Corosync ring/link, showing local node ID, link IP addresses, and connectivity state."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to inspect the live runtime key-value configuration database (CMAP) of Corosync, including active Totem timers and nodelist entries. Which command should they use?",
        options: [
            { text: "corosync-cmapctl", correct: true },
            { text: "corosync-keygen", correct: false },
            { text: "cibadmin --query", correct: false },
            { text: "crm configure show", correct: false }
        ],
        rationale: "corosync-cmapctl queries and modifies the Corosync Configuration Map (CMAP) database in memory, allowing inspection of live totem, nodelist, quorum, and runtime statistics."
    },
    {
        type: "SINGLE",
        text: "Which Corosync utility displays the current quorum state, total expected votes, ring ID, and per-node vote counts?",
        options: [
            { text: "corosync-quorumtool", correct: true },
            { text: "corosync-cfgtool", correct: false },
            { text: "crm_verify", correct: false },
            { text: "stonith_admin", correct: false }
        ],
        rationale: "corosync-quorumtool (often run with -s or -l) queries the votequorum service to report cluster membership, votes, expected votes, quorum threshold, and flags such as 2Node or WaitForAll."
    },
    {
        type: "SINGLE",
        text: "In /etc/corosync/corosync.conf, what is the purpose of the 'two_node: 1' directive inside the quorum section?",
        options: [
            { text: "It allows a two-node cluster to maintain quorum with only one surviving node, automatically enabling wait_for_all.", correct: true },
            { text: "It restricts the cluster so that a third node can never be joined.", correct: false },
            { text: "It disables STONITH fencing because two-node clusters cannot fence each other.", correct: false },
            { text: "It forces Corosync to use unicast (udpu) instead of Kronosnet (knet).", correct: false }
        ],
        rationale: "In a standard quorum calculation, a two-node cluster requires 2 votes for quorum, meaning a single node failure would cause quorum loss. Setting two_node: 1 allows a single surviving node to retain quorum (with fencing required) and implicitly enables wait_for_all: 1."
    },
    {
        type: "SINGLE",
        text: "What does the 'wait_for_all: 1' quorum option in /etc/corosync/corosync.conf prevent during cluster startup?",
        options: [
            { text: "It prevents a single node booting alone from gaining quorum and starting resources until all configured nodes have been seen at least once.", correct: true },
            { text: "It prevents Corosync from starting until all resource agents report a healthy status.", correct: false },
            { text: "It delays fencing operations until all nodes confirm the target node is powered off.", correct: false },
            { text: "It forces csync2 to synchronize /etc/corosync/corosync.conf before corosync.service starts.", correct: false }
        ],
        rationale: "wait_for_all: 1 ensures that after a full cluster cold boot, the cluster will not become quorate until all nodes have joined at least once, preventing a startup split-brain when nodes boot while network-isolated."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker daemon is the master supervisor process started by systemd that spawns and monitors all other Pacemaker sub-daemons?",
        options: [
            { text: "pacemakerd", correct: true },
            { text: "pacemaker-controld", correct: false },
            { text: "pacemaker-based", correct: false },
            { text: "pacemaker-execd", correct: false }
        ],
        rationale: "pacemakerd is the parent process managed by pacemaker.service. It launches and monitors pacemaker-based, pacemaker-fenced, pacemaker-execd, pacemaker-attrd, pacemaker-schedulerd, and pacemaker-controld."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker daemon serves as the cluster controller, elects the Designated Coordinator (DC), and orchestrates cluster state transitions?",
        options: [
            { text: "pacemaker-controld", correct: true },
            { text: "pacemaker-schedulerd", correct: false },
            { text: "pacemaker-based", correct: false },
            { text: "pacemaker-execd", correct: false }
        ],
        rationale: "pacemaker-controld (formerly crmd) runs on every node. One instance across the cluster is elected as the Designated Coordinator (DC) to coordinate decision-making and execute transition graphs."
    },
    {
        type: "SINGLE",
        text: "In a Pacemaker cluster, how many nodes act as the Designated Coordinator (DC) at any given time within a single quorate partition?",
        options: [
            { text: "Exactly one node", correct: true },
            { text: "Two nodes (one primary DC and one hot-standby DC)", correct: false },
            { text: "Every node that runs active resources", correct: false },
            { text: "A majority of nodes (N/2 + 1)", correct: false }
        ],
        rationale: "A Pacemaker cluster partition always elects exactly one Designated Coordinator (DC). If the current DC fails, the remaining pacemaker-controld instances automatically hold a new election."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker daemon is responsible for maintaining and replicating the Cluster Information Base (CIB) XML across all cluster nodes?",
        options: [
            { text: "pacemaker-based", correct: true },
            { text: "pacemaker-attrd", correct: false },
            { text: "pacemaker-schedulerd", correct: false },
            { text: "pacemaker-controld", correct: false }
        ],
        rationale: "pacemaker-based (formerly cib) manages the CIB in memory and on disk, ensuring all configuration and status updates are consistently synchronized across every node in the cluster."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker daemon acts as the Policy Engine, analyzing the current CIB state and constraints to compute the transition graph of actions required to reach the desired cluster state?",
        options: [
            { text: "pacemaker-schedulerd", correct: true },
            { text: "pacemaker-controld", correct: false },
            { text: "pacemaker-execd", correct: false },
            { text: "pacemaker-attrd", correct: false }
        ],
        rationale: "pacemaker-schedulerd (formerly pengine) runs on the DC to evaluate the CIB and calculate the exact sequence of resource starts, stops, promotions, and fencing actions needed."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker daemon directly executes Resource Agent scripts (OCF, systemd, LSB, STONITH) locally on each cluster node?",
        options: [
            { text: "pacemaker-execd", correct: true },
            { text: "pacemaker-controld", correct: false },
            { text: "pacemaker-schedulerd", correct: false },
            { text: "pacemaker-based", correct: false }
        ],
        rationale: "pacemaker-execd (formerly lrmd, Local Resource Management Daemon) receives action requests from pacemaker-controld and invokes the local resource agents to start, stop, or monitor services."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker daemon receives fencing requests from the cluster and invokes fence agents to power-cycle or isolate unresponsive nodes?",
        options: [
            { text: "pacemaker-fenced", correct: true },
            { text: "pacemaker-execd", correct: false },
            { text: "pacemaker-controld", correct: false },
            { text: "pacemaker-attrd", correct: false }
        ],
        rationale: "pacemaker-fenced (formerly stonithd) coordinates node fencing (STONITH) across the cluster, executing configured fence agents and confirming node termination before resources are recovered."
    },
    {
        type: "SINGLE",
        text: "What is the role of the pacemaker-attrd daemon in a Pacemaker cluster?",
        options: [
            { text: "Managing and synchronizing transient node attributes (such as ping scores or failcounts) across the cluster and writing them to the CIB.", correct: true },
            { text: "Encrypting Corosync Totem messages using AES-256.", correct: false },
            { text: "Electing the Designated Coordinator (DC) after a node failure.", correct: false },
            { text: "Providing the Hawk2 web interface on TCP port 7630.", correct: false }
        ],
        rationale: "pacemaker-attrd (formerly attrd) tracks transient node attributes like ping connectivity scores, resource failcounts, and master/promoted scores, dampening rapid fluctuations before updating the CIB."
    },
    {
        type: "SINGLE",
        text: "Where is the live Cluster Information Base (CIB) XML file stored on disk on a SLES 15 HA cluster node?",
        options: [
            { text: "/var/lib/pacemaker/cib/cib.xml", correct: true },
            { text: "/etc/pacemaker/cib.xml", correct: false },
            { text: "/etc/corosync/cib.xml", correct: false },
            { text: "/var/log/pacemaker/cib.xml", correct: false }
        ],
        rationale: "Pacemaker stores its active CIB file at /var/lib/pacemaker/cib/cib.xml (along with its .sig digest file). Administrators should never edit this file directly with a text editor while Pacemaker is running."
    },
    {
        type: "SINGLE",
        text: "Why must administrators NEVER edit /var/lib/pacemaker/cib/cib.xml directly with a text editor on a running cluster?",
        options: [
            { text: "Pacemaker maintains the live CIB in memory and validates cib.xml against a cryptographic digest (.sig); direct edits are ignored or rejected as corrupted.", correct: true },
            { text: "The file is stored in binary format and cannot be opened by standard text editors.", correct: false },
            { text: "Editing the file immediately triggers STONITH fencing on the local node.", correct: false },
            { text: "The file is read-only on an immutable squashfs partition.", correct: false }
        ],
        rationale: "pacemaker-based keeps the authoritative CIB in memory and signs the on-disk cib.xml with cib.xml.sig. Direct manual edits break the signature and will be overwritten or rejected; always use crm, cibadmin, or Hawk2."
    },
    {
        type: "SINGLE",
        text: "In the CIB XML structure, what is the primary difference between the <configuration> section and the <status> section?",
        options: [
            { text: "<configuration> is persistent on disk and defines cluster properties, resources, and constraints; <status> is dynamic, kept in memory, and tracks live node and resource states.", correct: true },
            { text: "<configuration> is only stored on the DC; <status> is replicated to all nodes.", correct: false },
            { text: "<configuration> contains Corosync ring settings; <status> contains Pacemaker resource definitions.", correct: false },
            { text: "<status> is backed up to /etc/pacemaker/status.xml on every failover; <configuration> is discarded on reboot.", correct: false }
        ],
        rationale: "The <configuration> section holds the persistent desired state (crm_config, nodes, resources, constraints, rsc_defaults, op_defaults), whereas <status> is rebuilt dynamically in memory by pacemaker-controld and is not written to cib.xml on disk."
    },
    {
        type: "SINGLE",
        text: "When a node rejoins a Pacemaker cluster, how does pacemaker-based determine which node holds the most up-to-date CIB?",
        options: [
            { text: "By comparing the version tuple (admin_epoch, epoch, num_updates) in the CIB header, preferring the highest values.", correct: true },
            { text: "By comparing the file modification timestamp (mtime) of /var/lib/pacemaker/cib/cib.xml.", correct: false },
            { text: "By always trusting the node with the lowest Corosync nodeid.", correct: false },
            { text: "By prompting the administrator via crm_mon to select the authoritative copy.", correct: false }
        ],
        rationale: "Pacemaker versions the CIB using three counters: admin_epoch (manually incremented for major resets), epoch (incremented on every configuration change), and num_updates (incremented on status changes). The highest version wins."
    },
    {
        type: "SINGLE",
        text: "Which command-line tool allows low-level XML querying, dumping, patching, and replacing of the Pacemaker CIB?",
        options: [
            { text: "cibadmin", correct: true },
            { text: "corosync-cmapctl", correct: false },
            { text: "crm_resource", correct: false },
            { text: "attrd_updater", correct: false }
        ],
        rationale: "cibadmin interacts directly with pacemaker-based to query (-Q), modify (-M), replace (-R), or erase (-E) XML elements in the CIB."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of a Pacemaker Shadow CIB?",
        options: [
            { text: "It allows an administrator to stage, test, and simulate complex configuration changes offline without affecting the live cluster until explicitly committed.", correct: true },
            { text: "It serves as an automated offsite backup of the CIB stored on a Geo Clustering arbitrator.", correct: false },
            { text: "It stores encrypted passwords for STONITH IPMI devices separately from cib.xml.", correct: false },
            { text: "It replicates the CIB to Pacemaker Remote guest nodes.", correct: false }
        ],
        rationale: "A Shadow CIB (managed via crm_shadow or crm cib new) creates an isolated copy of the CIB where changes can be tested with crm_simulate before committing them to the live cluster."
    },
    {
        type: "SINGLE",
        text: "In SUSE Linux Enterprise High Availability Geo Clustering, what is the primary component responsible for managing tickets and coordinating failover across geographically dispersed sites over high-latency WAN links?",
        options: [
            { text: "Booth (boothd)", correct: true },
            { text: "Corosync Kronosnet (knet)", correct: false },
            { text: "Distributed Lock Manager (DLM)", correct: false },
            { text: "csync2", correct: false }
        ],
        rationale: "Geo Clustering uses the Booth ticket manager (boothd) running on each site cluster and on an optional third-site arbitrator to grant or revoke tickets controlling which site runs a replicated service."
    },
    {
        type: "SINGLE",
        text: "Why is a single stretched Corosync/Pacemaker cluster generally NOT recommended across two data centers connected over a high-latency, unreliable WAN link?",
        options: [
            { text: "Corosync Totem requires low-latency, predictable network links; high WAN jitter or packet loss triggers frequent token timeouts, membership churn, and unwanted fencing.", correct: true },
            { text: "Corosync cannot route packets across Layer 3 IP subnets.", correct: false },
            { text: "Pacemaker only supports nodes located in the same time zone.", correct: false },
            { text: "Kronosnet encryption is incompatible with WAN routers.", correct: false }
        ],
        rationale: "Corosync is designed for low-latency LAN/campus networks (typically <5-10 ms RTT). Over high-latency WAN links, independent local clusters coordinated by Booth (Geo Clustering) provide much greater stability."
    },
    {
        type: "SINGLE",
        text: "In a two-site SUSE Geo Cluster using Booth, what is the role of the Arbitrator located at a third independent site?",
        options: [
            { text: "It acts as a tie-breaker in the Booth Paxos consensus algorithm so a surviving site can acquire or retain a ticket if the other site fails.", correct: true },
            { text: "It hosts a standby copy of the application workload in case both primary sites fail.", correct: false },
            { text: "It provides shared iSCSI storage to both data centers.", correct: false },
            { text: "It runs pacemaker-controld as the global Designated Coordinator for both sites.", correct: false }
        ],
        rationale: "A Booth arbitrator is a lightweight host (not running a full Pacemaker cluster) at a third site that participates in ticket voting to provide a majority (2 of 3) and prevent split-brain between two sites."
    },
    {
        type: "SINGLE",
        text: "Which daemon in the SLE HA 15 stack provides cluster-wide locking required by shared-disk cluster filesystems such as OCFS2 and GFS2, as well as Clustered LVM (lvmlockd)?",
        options: [
            { text: "dlm_controld (Distributed Lock Manager)", correct: true },
            { text: "pacemaker-attrd", correct: false },
            { text: "boothd", correct: false },
            { text: "hawk", correct: false }
        ],
        rationale: "The Distributed Lock Manager (DLM, managed by dlm_controld and the dlm kernel module) coordinates concurrent filesystem and storage locks across cluster nodes using Corosync membership."
    },
    {
        type: "SINGLE",
        text: "If the Designated Coordinator (DC) node in a 3-node Pacemaker cluster abruptly loses power, what happens to the cluster?",
        options: [
            { text: "Corosync detects the node loss, the remaining two nodes maintain quorum, elect a new DC, fence the lost node, and recover its resources.", correct: true },
            { text: "All running resources on the surviving two nodes immediately stop until the original DC boots back up.", correct: false },
            { text: "The CIB is permanently lost and must be restored from backup.", correct: false },
            { text: "The cluster enters maintenance mode automatically until an administrator manually assigns a new DC.", correct: false }
        ],
        rationale: "Because the CIB is replicated to all nodes and pacemaker-controld runs on every node, losing the DC is non-fatal: the surviving quorate nodes elect a new DC, fence the failed node, and recover its workloads."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which two statements accurately describe the Kronosnet (knet) transport in Corosync 3 on SLES 15 HA? (Select 2 options)",
        options: [
            { text: "It supports up to 8 redundant network links per cluster without requiring Linux bonding.", correct: true },
            { text: "It provides built-in packet encryption (e.g., AES-256) and authentication (e.g., SHA-256).", correct: true },
            { text: "It relies exclusively on IP multicast for all cluster node communication.", correct: false },
            { text: "It replaces Pacemaker as the Cluster Resource Manager.", correct: false },
            { text: "It requires a shared SAN LUN to exchange heartbeat tokens.", correct: false }
        ],
        rationale: "Kronosnet (knet) uses unicast IP links (supporting up to 8 links per node with automatic failover) and includes native encryption, hashing, and optional compression."
    },
    {
        type: "MULTI",
        text: "Which three daemons are core components of the Pacemaker 2 architecture in SLES 15 HA? (Select 3 options)",
        options: [
            { text: "pacemaker-controld", correct: true },
            { text: "pacemaker-schedulerd", correct: true },
            { text: "pacemaker-based", correct: true },
            { text: "corosync-qnetd", correct: false },
            { text: "csync2d", correct: false }
        ],
        rationale: "pacemaker-controld (controller/DC), pacemaker-schedulerd (policy engine), and pacemaker-based (CIB manager) are core Pacemaker daemons spawned by pacemakerd."
    },
    {
        type: "MULTI",
        text: "Which two mechanisms are essential to prevent split-brain data corruption in a High Availability cluster with shared storage? (Select 2 options)",
        options: [
            { text: "Quorum calculation (votequorum)", correct: true },
            { text: "Node-level fencing (STONITH)", correct: true },
            { text: "Disabling Corosync encryption", correct: false },
            { text: "Using Active/Passive mode without shared disks", correct: false },
            { text: "Increasing the Corosync token timeout to 300 seconds", correct: false }
        ],
        rationale: "Quorum ensures only one partition (the majority) can make decisions, while STONITH fencing guarantees that unreachable or partitioned nodes are powered off or isolated before shared resources are mounted elsewhere."
    },
    {
        type: "MULTI",
        text: "Which three sections are part of the persistent <configuration> block inside the Pacemaker CIB XML? (Select 3 options)",
        options: [
            { text: "crm_config", correct: true },
            { text: "resources", correct: true },
            { text: "constraints", correct: true },
            { text: "status", correct: false },
            { text: "totem", correct: false }
        ],
        rationale: "Inside <configuration>, Pacemaker stores <crm_config>, <nodes>, <resources>, <constraints>, <rsc_defaults>, and <op_defaults>. <status> is a sibling of <configuration>, and totem belongs to corosync.conf."
    },
    {
        type: "MULTI",
        text: "Which two factors directly improve overall system availability according to the formula MTBF / (MTBF + MTTR)? (Select 2 options)",
        options: [
            { text: "Increasing Mean Time Between Failures (MTBF) through reliable hardware and redundant components.", correct: true },
            { text: "Decreasing Mean Time To Repair (MTTR) through automated failover and monitoring.", correct: true },
            { text: "Increasing Mean Time To Repair (MTTR) by requiring manual approval before failover.", correct: false },
            { text: "Decreasing Mean Time Between Failures (MTBF) by scheduling frequent unplanned reboots.", correct: false }
        ],
        rationale: "Availability increases when failures happen less often (higher MTBF) and when recovery happens faster (lower MTTR)."
    },
    {
        type: "MULTI",
        text: "Which two parameters inside the totem section of /etc/corosync/corosync.conf control cryptographic security for Kronosnet traffic? (Select 2 options)",
        options: [
            { text: "crypto_cipher", correct: true },
            { text: "crypto_hash", correct: true },
            { text: "ssl_cert_file", correct: false },
            { text: "secauth_key_size", correct: false },
            { text: "tls_protocol", correct: false }
        ],
        rationale: "In Corosync 3 with knet, crypto_cipher (e.g., aes256) and crypto_hash (e.g., sha256) configure packet encryption and HMAC authentication using the shared key /etc/corosync/authkey."
    },
    {
        type: "MULTI",
        text: "Which two statements about the Designated Coordinator (DC) in Pacemaker are true? (Select 2 options)",
        options: [
            { text: "The DC runs pacemaker-schedulerd to compute cluster state transitions.", correct: true },
            { text: "The DC role is dynamically elected among pacemaker-controld instances and moves automatically if the DC fails.", correct: true },
            { text: "Only the DC node is allowed to run application resources.", correct: false },
            { text: "The DC must be statically assigned in /etc/corosync/corosync.conf.", correct: false }
        ],
        rationale: "The DC is dynamically elected by pacemaker-controld and uses pacemaker-schedulerd to compute transitions. Any cluster node can run resources regardless of which node is the DC."
    },
    {
        type: "MULTI",
        text: "Which two tools can be used to inspect Corosync runtime configuration, membership, or ring status from the command line? (Select 2 options)",
        options: [
            { text: "corosync-cfgtool", correct: true },
            { text: "corosync-cmapctl", correct: true },
            { text: "cibadmin", correct: false },
            { text: "stonith_admin", correct: false },
            { text: "crm_simulate", correct: false }
        ],
        rationale: "corosync-cfgtool inspects ring/link status and reloads configuration, while corosync-cmapctl inspects the live Corosync CMAP key-value store. The other tools belong to Pacemaker."
    },
    {
        type: "MULTI",
        text: "Which two link_mode values are valid for Kronosnet (knet) multi-link configurations in /etc/corosync/corosync.conf? (Select 2 options)",
        options: [
            { text: "passive", correct: true },
            { text: "active", correct: true },
            { text: "broadcast", correct: false },
            { text: "lacp", correct: false },
            { text: "multicast", correct: false }
        ],
        rationale: "Valid knet link_mode values in Corosync 3 are passive (default failover), active (send on all links simultaneously for lowest latency failover), and rr (round-robin)."
    },
    {
        type: "MULTI",
        text: "Which two components are part of a SUSE Linux Enterprise HA Geo Clustering deployment? (Select 2 options)",
        options: [
            { text: "Booth ticket daemon (boothd) managing site-level tickets", correct: true },
            { text: "Independent Pacemaker/Corosync clusters at each geographic site", correct: true },
            { text: "A single Corosync ring spanning all data centers over the Internet", correct: false },
            { text: "Shared fibre-channel SAN LUNs mounted simultaneously at all sites without replication", correct: false }
        ],
        rationale: "Geo Clustering connects independent local Pacemaker/Corosync clusters across sites using Booth (boothd) and an arbitrator to manage tickets and coordinate data replication (e.g., DRBD or storage replication)."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe the relationship between Corosync and Pacemaker in SLES 15 HA? (Select 2 options)",
        options: [
            { text: "Pacemaker relies on Corosync for cluster membership notifications and inter-node messaging.", correct: true },
            { text: "Corosync operates independently of application resource agents and does not start or stop cluster services.", correct: true },
            { text: "Corosync reads resource constraints directly from /var/lib/pacemaker/cib/cib.xml.", correct: false },
            { text: "Pacemaker replaces Corosync when Kronosnet is enabled.", correct: false }
        ],
        rationale: "Corosync handles low-level membership, quorum, and messaging, while Pacemaker sits above Corosync to manage resources, constraints, monitoring, and failover."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "Enter the full absolute path to the main Corosync configuration file on SLES 15 HA.",
        answer: "/etc/corosync/corosync.conf",
        validAnswers: ["/etc/corosync/corosync.conf"],
        rationale: "Corosync reads its cluster transport, totem, logging, quorum, and nodelist configuration from /etc/corosync/corosync.conf."
    },
    {
        type: "FILL",
        text: "Enter the full absolute path to the shared cryptographic authentication key file used by Corosync to encrypt and authenticate cluster communication.",
        answer: "/etc/corosync/authkey",
        validAnswers: ["/etc/corosync/authkey"],
        rationale: "Corosync uses the shared secret stored in /etc/corosync/authkey (generated via corosync-keygen) to authenticate and encrypt messages across all nodes."
    },
    {
        type: "FILL",
        text: "Enter the full absolute path to the Pacemaker Cluster Information Base (CIB) XML file on disk.",
        answer: "/var/lib/pacemaker/cib/cib.xml",
        validAnswers: ["/var/lib/pacemaker/cib/cib.xml"],
        rationale: "Pacemaker persists the Cluster Information Base XML configuration at /var/lib/pacemaker/cib/cib.xml."
    },
    {
        type: "FILL",
        text: "Enter the exact name of the Pacemaker 2 daemon that acts as the Policy Engine and calculates cluster state transitions.",
        answer: "pacemaker-schedulerd",
        validAnswers: ["pacemaker-schedulerd"],
        rationale: "pacemaker-schedulerd (formerly pengine) evaluates the CIB and computes the transition graph of actions required to achieve the desired cluster state."
    },
    {
        type: "FILL",
        text: "Enter the exact name of the Pacemaker 2 daemon responsible for invoking local Resource Agents on each cluster node.",
        answer: "pacemaker-execd",
        validAnswers: ["pacemaker-execd"],
        rationale: "pacemaker-execd (formerly lrmd) executes resource agent start, stop, monitor, promote, and demote operations locally on each node."
    },
    {
        type: "FILL",
        text: "Enter the exact Corosync command (including flag) used to display the status of all configured Corosync rings/links.",
        answer: "corosync-cfgtool -s",
        validAnswers: ["corosync-cfgtool -s"],
        rationale: "Running corosync-cfgtool -s outputs the status of all configured Corosync communication links and indicates whether they are connected."
    },
    {
        type: "FILL",
        text: "Enter the default UDP port number used by Corosync for link 0 cluster communication.",
        answer: "5405",
        validAnswers: ["5405", "5405/udp", "udp/5405"],
        rationale: "Corosync uses UDP port 5405 by default for link 0 Totem/Kronosnet cluster traffic."
    },
    {
        type: "FILL",
        text: "Enter the exact name of the command-line utility used to reload a modified /etc/corosync/corosync.conf into the running Corosync daemon without restarting the cluster (include the required flag).",
        answer: "corosync-cfgtool -R",
        validAnswers: ["corosync-cfgtool -R"],
        rationale: "corosync-cfgtool -R reloads /etc/corosync/corosync.conf dynamically across all nodes in the cluster without interrupting corosync.service."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Arrange the layers of the SUSE Linux Enterprise High Availability Extension 15 stack in order from the lowest layer (bottom) to the highest layer (top).",
        items: [
            "Operating System Kernel & Redundant Network/Storage Hardware",
            "Corosync (Messaging, Membership & Quorum Layer)",
            "Pacemaker (Cluster Resource Manager & Policy Engine)",
            "Resource Agents & Clustered Applications (OCF/systemd Services)"
        ],
        correct: [
            "Operating System Kernel & Redundant Network/Storage Hardware",
            "Corosync (Messaging, Membership & Quorum Layer)",
            "Pacemaker (Cluster Resource Manager & Policy Engine)",
            "Resource Agents & Clustered Applications (OCF/systemd Services)"
        ],
        rationale: "The HA stack builds upward from OS/hardware to Corosync (membership/messaging), then Pacemaker (resource orchestration), and finally Resource Agents managing the actual services."
    },
    {
        type: "ORDER",
        text: "Place the sequence of events in the correct chronological order when an active cluster node suddenly loses power in a 3-node Pacemaker/Corosync cluster.",
        items: [
            "Corosync token timeout expires and a new cluster membership without the failed node is formed",
            "pacemaker-controld on the DC updates the CIB status and invokes pacemaker-schedulerd",
            "pacemaker-fenced executes STONITH fencing to guarantee the failed node is completely isolated",
            "pacemaker-execd on a surviving node starts the failed node's resources"
        ],
        correct: [
            "Corosync token timeout expires and a new cluster membership without the failed node is formed",
            "pacemaker-controld on the DC updates the CIB status and invokes pacemaker-schedulerd",
            "pacemaker-fenced executes STONITH fencing to guarantee the failed node is completely isolated",
            "pacemaker-execd on a surviving node starts the failed node's resources"
        ],
        rationale: "Corosync first detects the failure via token timeout; the DC then calculates a transition graph; fencing executes first to ensure the lost node is dead; finally, resources are started on a surviving node."
    },
    {
        type: "ORDER",
        text: "Arrange the Pacemaker CIB processing workflow in the correct order when an administrator runs 'crm configure primitive' to add a new resource.",
        items: [
            "The crm tool submits the XML change to pacemaker-based",
            "pacemaker-based increments the CIB epoch and replicates the update to all nodes",
            "pacemaker-controld on the DC triggers pacemaker-schedulerd to calculate a transition graph",
            "The DC instructs pacemaker-execd on the target node to execute the resource agent start action"
        ],
        correct: [
            "The crm tool submits the XML change to pacemaker-based",
            "pacemaker-based increments the CIB epoch and replicates the update to all nodes",
            "pacemaker-controld on the DC triggers pacemaker-schedulerd to calculate a transition graph",
            "The DC instructs pacemaker-execd on the target node to execute the resource agent start action"
        ],
        rationale: "Configuration updates go to pacemaker-based, which replicates the CIB cluster-wide; the DC then invokes pacemaker-schedulerd to compute actions, and pacemaker-execd executes the start action on the chosen node."
    },
    {
        type: "ORDER",
        text: "Arrange the following High Availability service levels in order from LOWEST annual availability (most allowed downtime) to HIGHEST annual availability (least allowed downtime).",
        items: [
            "99% (Two nines — ~3.65 days/year)",
            "99.9% (Three nines — ~8.76 hours/year)",
            "99.99% (Four nines — ~52.56 minutes/year)",
            "99.999% (Five nines — ~5.26 minutes/year)"
        ],
        correct: [
            "99% (Two nines — ~3.65 days/year)",
            "99.9% (Three nines — ~8.76 hours/year)",
            "99.99% (Four nines — ~52.56 minutes/year)",
            "99.999% (Five nines — ~5.26 minutes/year)"
        ],
        rationale: "Each additional nine reduces permissible annual downtime by a factor of 10: 99% (~3.65 days), 99.9% (~8.76 hours), 99.99% (~52.56 minutes), and 99.999% (~5.26 minutes)."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Pacemaker 2 daemon name with its primary responsibility in the cluster.",
        pairs: [
            { term: "pacemaker-controld", def: "Cluster controller that elects the Designated Coordinator and orchestrates transitions" },
            { term: "pacemaker-based", def: "Manages and replicates the Cluster Information Base XML across all nodes" },
            { term: "pacemaker-schedulerd", def: "Policy Engine that computes resource placement and failover transition graphs" },
            { term: "pacemaker-execd", def: "Local executor that runs OCF, systemd, and LSB resource agent scripts" }
        ],
        rationale: "Pacemaker splits responsibilities cleanly across modular daemons: controld (controller/DC), based (CIB), schedulerd (Policy Engine), and execd (local resource execution)."
    },
    {
        type: "MATCHING",
        text: "Match each Pacemaker 2 daemon name with its legacy Pacemaker 1 daemon name.",
        pairs: [
            { term: "pacemaker-controld", def: "crmd" },
            { term: "pacemaker-schedulerd", def: "pengine" },
            { term: "pacemaker-execd", def: "lrmd" },
            { term: "pacemaker-fenced", def: "stonithd" }
        ],
        rationale: "Pacemaker 2 standardized daemon naming with the pacemaker- prefix: crmd became pacemaker-controld, pengine became pacemaker-schedulerd, lrmd became pacemaker-execd, and stonithd became pacemaker-fenced."
    },
    {
        type: "MATCHING",
        text: "Match each High Availability metric or concept with its accurate definition.",
        pairs: [
            { term: "RTO", def: "Maximum acceptable time duration to restore a service after a failure" },
            { term: "RPO", def: "Maximum tolerable data loss window measured backward in time" },
            { term: "MTBF", def: "Average elapsed operational time between consecutive system failures" },
            { term: "SPOF", def: "Single component whose failure causes the entire service to become unavailable" }
        ],
        rationale: "RTO governs downtime tolerance, RPO governs data loss tolerance, MTBF measures reliability between failures, and SPOF identifies non-redundant bottlenecks."
    },
    {
        type: "MATCHING",
        text: "Match each Corosync or Pacemaker CLI utility with its primary administrative purpose.",
        pairs: [
            { term: "corosync-cfgtool", def: "Inspects ring/link status and reloads corosync.conf dynamically" },
            { term: "corosync-cmapctl", def: "Queries and modifies the live Corosync in-memory key-value database" },
            { term: "corosync-quorumtool", def: "Displays cluster quorum state, expected votes, and active node votes" },
            { term: "cibadmin", def: "Performs low-level XML queries, patches, and replacements on the CIB" }
        ],
        rationale: "Each utility targets a specific layer: cfgtool for links/reload, cmapctl for live Corosync CMAP parameters, quorumtool for votequorum status, and cibadmin for direct CIB XML operations."
    },
    {
        type: "MATCHING",
        text: "Match each SLE HA Extension 15 component with its architectural function.",
        pairs: [
            { term: "Kronosnet (knet)", def: "Default Corosync 3 transport supporting multi-link failover and encryption" },
            { term: "Booth (boothd)", def: "Geo Clustering ticket manager coordinating failover across WAN sites" },
            { term: "DLM (dlm_controld)", def: "Cluster-wide distributed lock manager used by OCFS2 and Clustered LVM" },
            { term: "pacemaker-attrd", def: "Synchronizes transient node attributes like failcounts and ping scores" }
        ],
        rationale: "knet handles redundant Corosync transport, Booth manages Geo Cluster tickets, DLM provides distributed storage locking, and pacemaker-attrd synchronizes transient node attributes."
    }
]);
