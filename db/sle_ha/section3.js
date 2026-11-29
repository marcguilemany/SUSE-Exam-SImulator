// =============================================================================
// 📚 SECTION 3: QUORUM, SPLIT-BRAIN PREVENTION & STONITH/SBD
// =============================================================================
// [💡 Topic Overview]
// This section covers cluster quorum calculations, split-brain prevention,
// Corosync votequorum, QDevice/QNetd tie-breaking, STONITH fencing architecture,
// fencing topologies, and SBD (STONITH Block Device) with hardware watchdogs.
// -----------------------------------------------------------------------------
//
// 🧮 Quorum Mathematics & Split-Brain Prevention
//    ├─ N/2 + 1 Formula & Fault Tolerance
//    ├─ Split-Brain Data Corruption Scenarios
//    └─ Pacemaker no-quorum-policy Options
//
// 🗳️ Corosync votequorum & QDevice / QNetd
//    ├─ two_node, wait_for_all & expected_votes
//    ├─ corosync-qdevice & corosync-qnetd Architecture
//    └─ ffsplit vs lms Tie-Breaker Algorithms
//
// 🔌 STONITH & Fencing Architecture
//    ├─ pacemaker-fenced, stonith-enabled & stonith-action
//    ├─ IPMI, Hypervisor & Cloud Fencing Agents
//    └─ Fencing Topology & Fencing Race Prevention
//
// 💾 SBD (STONITH Block Device) & Watchdogs
//    ├─ SBD Device Initialization (1 vs 3 Devices & Diskless Mode)
//    ├─ Watchdog & msgwait Timeout Ratios
//    └─ /etc/sysconfig/sbd, external/sbd & fence_sbd
//
// =============================================================================
window.loadTopic("Quorum, Split-Brain Prevention & STONITH/SBD", [
    // --- SINGLE (35) ---
    {
        type: "SINGLE",
        text: "A SUSE Linux Enterprise High Availability 15 cluster consists of 5 voting nodes with 1 vote each. What is the minimum number of nodes required to maintain quorum?",
        options: [
            { text: "3 nodes", correct: true },
            { text: "2 nodes", correct: false },
            { text: "4 nodes", correct: false },
            { text: "5 nodes", correct: false }
        ],
        rationale: "Quorum is calculated using the strict majority formula floor(N / 2) + 1. For a 5-node cluster, floor(5 / 2) + 1 = 3 nodes."
    },
    {
        type: "SINGLE",
        text: "Why is a 4-node cluster without a QDevice generally discouraged compared to a 3-node cluster in SUSE SLE HA 15?",
        options: [
            { text: "Both 3-node and 4-node clusters can tolerate only a single node failure while maintaining quorum, but a 4-node cluster has a higher probability of a 2-vs-2 split-brain partition", correct: true },
            { text: "Corosync votequorum does not support an even number of nodes greater than 2", correct: false },
            { text: "Pacemaker automatically disables STONITH in clusters with an even number of nodes", correct: false },
            { text: "A 4-node cluster requires at least 4 votes to remain quorate", correct: false }
        ],
        rationale: "In a 4-node cluster, quorum requires 3 nodes (4/2 + 1). Therefore, losing 2 nodes causes total quorum loss, offering the exact same single-node fault tolerance as a 3-node cluster while adding extra hardware overhead and even-split risk."
    },
    {
        type: "SINGLE",
        text: "What is the primary danger of a split-brain scenario in a High Availability cluster that accesses shared block storage with a non-clustered filesystem such as ext4 or XFS?",
        options: [
            { text: "Both partitioned sub-clusters may mount the shared filesystem simultaneously and overwrite metadata, causing severe data corruption", correct: true },
            { text: "Corosync will permanently delete the /etc/corosync/corosync.conf file on the minority partition", correct: false },
            { text: "The Linux kernel will automatically convert the filesystem to read-only across all nodes without data loss", correct: false },
            { text: "Pacemaker will merge both CIB databases automatically without impacting running workloads", correct: false }
        ],
        rationale: "Non-clustered filesystems like ext4 and XFS assume exclusive single-host access and cache metadata in RAM. Concurrent read/write mounts from two partitioned nodes rapidly corrupt filesystem metadata and user data."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker cluster property value for 'no-quorum-policy' instructs a non-quorate partition to leave currently running resources active, while refusing to start any new resources or recover failed ones?",
        options: [
            { text: "freeze", correct: true },
            { text: "stop", correct: false },
            { text: "ignore", correct: false },
            { text: "demote", correct: false }
        ],
        rationale: "The 'freeze' policy keeps existing resources running on a non-quorate partition without starting new resources or migrating failed ones. 'stop' stops all resources, 'ignore' pretends quorum exists, and 'demote' demotes promotable resources while stopping others."
    },
    {
        type: "SINGLE",
        text: "In a SUSE SLE HA 15 cluster, what is the default value of the Pacemaker 'no-quorum-policy' cluster property?",
        options: [
            { text: "stop", correct: true },
            { text: "ignore", correct: false },
            { text: "freeze", correct: false },
            { text: "suicide", correct: false }
        ],
        rationale: "By default, Pacemaker sets no-quorum-policy to 'stop', which cleanly stops all managed resources on any partition that loses quorum."
    },
    {
        type: "SINGLE",
        text: "When configuring 'no-quorum-policy=suicide' in Pacemaker, what prerequisite must be met for this policy to function properly?",
        options: [
            { text: "A functioning SBD daemon with a hardware or kernel watchdog must be active so nodes can self-fence upon losing quorum", correct: true },
            { text: "STONITH must be disabled via stonith-enabled=false", correct: false },
            { text: "The cluster must have at least 7 nodes configured in corosync.conf", correct: false },
            { text: "QNetd must be installed locally on every cluster node", correct: false }
        ],
        rationale: "The 'suicide' policy instructs Pacemaker to fence all nodes in the non-quorate partition, which specifically relies on SBD/watchdog self-fencing (or stonith-watchdog-timeout) to guarantee immediate termination."
    },
    {
        type: "SINGLE",
        text: "What does the Corosync votequorum parameter 'two_node: 1' in /etc/corosync/corosync.conf do?",
        options: [
            { text: "It allows a 2-node cluster to remain quorate when only 1 node is online, and automatically enables wait_for_all", correct: true },
            { text: "It doubles the vote weight of node 1 so node 1 always wins a split-brain", correct: false },
            { text: "It disables STONITH checks between the two nodes during network partitions", correct: false },
            { text: "It prevents the second node from joining until an external QNetd server is reachable", correct: false }
        ],
        rationale: "Setting 'two_node: 1' configures votequorum for a 2-node cluster where a single surviving node retains quorum (after fencing the peer) and implicitly enables 'wait_for_all: 1' to prevent startup split-brain."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of the 'wait_for_all: 1' setting in the quorum section of /etc/corosync/corosync.conf?",
        options: [
            { text: "It prevents the cluster from gaining initial quorum at boot until all configured nodes have been seen at least once", correct: true },
            { text: "It forces Pacemaker to wait indefinitely for all resources to start before enabling STONITH", correct: false },
            { text: "It requires all nodes to remain online permanently; losing even one node halts the entire cluster", correct: false },
            { text: "It delays Corosync token timeout until all network interfaces reach 10 Gbps link speed", correct: false }
        ],
        rationale: "wait_for_all prevents a newly booted isolated node in a 2-node cluster from forming a quorate partition on its own before communicating with its peer. Once all nodes have joined at least once, normal single-node survival applies."
    },
    {
        type: "SINGLE",
        text: "Which command displays the current Corosync votequorum state, including expected votes, total votes, quorum status, and active membership?",
        options: [
            { text: "corosync-quorumtool -s", correct: true },
            { text: "crm_mon --quorum-only", correct: false },
            { text: "corosync-cfgtool -q", correct: false },
            { text: "sbd quorum status", correct: false }
        ],
        rationale: "The 'corosync-quorumtool -s' command prints a concise summary of quorum status, expected votes, highest expected, total votes, quorum threshold, flags (such as 2Node, Quorate, WaitForAll), and the membership list."
    },
    {
        type: "SINGLE",
        text: "In a Corosync QDevice architecture, where must the 'corosync-qnetd' daemon be installed and executed?",
        options: [
            { text: "On an external arbitrator host outside the cluster that is not a cluster member", correct: true },
            { text: "On the Designated Coordinator (DC) node inside the cluster", correct: false },
            { text: "On every cluster node alongside corosync-qdevice", correct: false },
            { text: "Directly on the shared SAN storage array controller", correct: false }
        ],
        rationale: "corosync-qnetd acts as an independent third-party tie-breaker and must run on a separate arbitrator host outside the cluster, while corosync-qdevice runs on each cluster node."
    },
    {
        type: "SINGLE",
        text: "Which TCP port does 'corosync-qnetd' listen on by default for TLS-encrypted connections from cluster nodes running 'corosync-qdevice'?",
        options: [
            { text: "TCP 5403", correct: true },
            { text: "UDP 5405", correct: false },
            { text: "TCP 3121", correct: false },
            { text: "TCP 2224", correct: false }
        ],
        rationale: "corosync-qnetd uses TCP port 5403 by default. UDP 5405 is Corosync totem/knet traffic, TCP 3121 is pacemaker_remote, and TCP 2224 is pcsd."
    },
    {
        type: "SINGLE",
        text: "When configuring QNetd with the 'ffsplit' (Fifty-Fifty Split) algorithm in a 2-node cluster, how does QNetd decide which partition receives the tie-breaker vote during a network split?",
        options: [
            { text: "It awards the vote to the partition that can reach QNetd and contains the tie-breaker node (by default, the node with the lowest node ID) when both partitions have equal size", correct: true },
            { text: "It always denies the vote to both partitions to force an immediate cluster shutdown", correct: false },
            { text: "It grants the vote to whichever node has the highest CPU utilization", correct: false },
            { text: "It alternates the vote between both nodes every 30 seconds", correct: false }
        ],
        rationale: "The 'ffsplit' algorithm grants the vote to the largest partition connected to QNetd, or in an exact 50/50 split (such as 1 vs 1 in a 2-node cluster), to the partition containing the configured tie-breaker (lowest node ID by default)."
    },
    {
        type: "SINGLE",
        text: "How does the QNetd 'lms' (Last Man Standing) algorithm differ from 'ffsplit'?",
        options: [
            { text: "lms allows a single partition connected to QNetd to retain quorum even after successive node failures reduce it below half of the original cluster size, provided QNetd remains reachable", correct: true },
            { text: "lms is only supported in clusters with an odd number of nodes", correct: false },
            { text: "lms disables TLS authentication between corosync-qdevice and corosync-qnetd", correct: false },
            { text: "lms automatically fences nodes without requiring a STONITH resource", correct: false }
        ],
        rationale: "The 'lms' algorithm is designed to keep a partition quorate as long as it can communicate with QNetd and only one partition is visible to QNetd, whereas 'ffsplit' specifically breaks 50/50 ties."
    },
    {
        type: "SINGLE",
        text: "What happens in a SUSE SLE HA 15 cluster if 'stonith-enabled' is left at its default value (true) but no STONITH resource is configured?",
        options: [
            { text: "Pacemaker refuses to start any cluster resources until a valid STONITH resource is configured", correct: true },
            { text: "Pacemaker automatically creates a softdog SBD resource on /dev/sda", correct: false },
            { text: "Cluster resources start normally, but a warning is logged in /var/log/messages", correct: false },
            { text: "Corosync refuses to form a cluster membership ring", correct: false }
        ],
        rationale: "With stonith-enabled=true (the default and mandatory setting for SUSE support), Pacemaker will not start any resources until at least one STONITH/fencing resource is configured."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker daemon is responsible for executing fencing operations by invoking the configured STONITH agents?",
        options: [
            { text: "pacemaker-fenced", correct: true },
            { text: "pacemaker-execd", correct: false },
            { text: "pacemaker-schedulerd", correct: false },
            { text: "pacemaker-attrd", correct: false }
        ],
        rationale: "pacemaker-fenced (formerly stonithd) manages fencing devices and executes STONITH operations requested by pacemaker-controld."
    },
    {
        type: "SINGLE",
        text: "When configuring the Pacemaker cluster property 'stonith-action', what is the difference between 'reboot' and 'off'?",
        options: [
            { text: "'reboot' power-cycles the fenced node so it can rejoin the cluster after booting, whereas 'off' powers it down and leaves it halted until an administrator intervenes", correct: true },
            { text: "'reboot' performs a graceful systemd shutdown, whereas 'off' sends a SIGKILL to Pacemaker", correct: false },
            { text: "'off' is only supported by SBD, while 'reboot' is only supported by IPMI", correct: false },
            { text: "'reboot' resets only the Corosync service, while 'off' resets the network interface", correct: false }
        ],
        rationale: "'reboot' (the default) fences the node and brings it back online automatically, while 'off' leaves the fenced node powered off to prevent repeated flapping or to allow post-mortem inspection."
    },
    {
        type: "SINGLE",
        text: "Which STONITH agent is commonly used in SUSE SLE HA 15 to fence bare-metal servers via IPMI, HPE iLO, or Dell iDRAC interfaces?",
        options: [
            { text: "stonith:fence_ipmilan", correct: true },
            { text: "ocf:heartbeat:ipmi_fence", correct: false },
            { text: "systemd:ipmitool-fence", correct: false },
            { text: "stonith:external/corosync", correct: false }
        ],
        rationale: "fence_ipmilan (from the fence-agents package) communicates over the network using the IPMI over LAN protocol to power-cycle or power-off bare-metal servers equipped with IPMI/BMC/iLO/iDRAC."
    },
    {
        type: "SINGLE",
        text: "In a 2-node cluster using IPMI fencing, both nodes lose inter-node network connectivity simultaneously and attempt to fence each other at the exact same moment. Which STONITH resource parameter prevents this 'fencing deathmatch'?",
        options: [
            { text: "pcmk_delay_max (or pcmk_delay_base)", correct: true },
            { text: "stonith-timeout", correct: false },
            { text: "op monitor interval", correct: false },
            { text: "migration-threshold", correct: false }
        ],
        rationale: "Setting pcmk_delay_max (random delay) or pcmk_delay_base (fixed delay on one node's fencing primitive) staggers fencing execution so one node completes fencing before the other initiates it, preventing mutual simultaneous power-off."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of a Pacemaker Fencing Topology?",
        options: [
            { text: "To define multiple fencing levels (fallback order) or require multiple fencing devices (such as dual PDUs) to succeed for a target node", correct: true },
            { text: "To map Corosync ring IP addresses to physical switch ports", correct: false },
            { text: "To restrict STONITH resources to run only on the Designated Coordinator", correct: false },
            { text: "To configure SBD disk replication across geographically distant data centers", correct: false }
        ],
        rationale: "Fencing topology allows administrators to group fencing devices into levels (1..9). Devices at the same level must ALL succeed (AND logic, e.g., two power strips), while higher levels serve as fallbacks (OR logic) if a lower level fails."
    },
    {
        type: "SINGLE",
        text: "Consider a fencing topology for node1 defined as: Level 1: pdu-a, pdu-b; Level 2: fence-ipmi-node1. How does Pacemaker execute this topology when fencing node1?",
        options: [
            { text: "It attempts to fence node1 using BOTH pdu-a and pdu-b; only if Level 1 fails does it fall back to Level 2 (fence-ipmi-node1)", correct: true },
            { text: "It tries pdu-a first, then pdu-b only if pdu-a fails, and never uses Level 2", correct: false },
            { text: "It executes all three devices simultaneously and succeeds if any single device returns 0", correct: false },
            { text: "It executes Level 2 first because IPMI has higher priority than PDU fencing", correct: false }
        ],
        rationale: "Within a single fencing level, all listed devices must succeed (useful for dual-power-supply servers connected to two PDUs). If any device in Level 1 fails, Pacemaker moves to Level 2."
    },
    {
        type: "SINGLE",
        text: "Which command manually initiates a STONITH fencing operation against 'node2' from the command line using crmsh?",
        options: [
            { text: "crm node fence node2", correct: true },
            { text: "crm resource fence node2", correct: false },
            { text: "crm_mon --fence node2", correct: false },
            { text: "corosync-cfgtool -k node2", correct: false }
        ],
        rationale: "The 'crm node fence <node>' command (or 'stonith_admin -F <node>') requests Pacemaker to fence the specified node via the configured STONITH mechanism."
    },
    {
        type: "SINGLE",
        text: "How does SBD (STONITH Block Device) fence a target node in shared-disk mode?",
        options: [
            { text: "A healthy node writes a 'reset' or 'off' poison-pill message into the target node's slot on the shared SBD block device, and the target node's local sbd daemon reads it and triggers an immediate kernel reset", correct: true },
            { text: "The healthy node sends an IPMI power-off packet directly to the storage array controller", correct: false },
            { text: "The healthy node formats the target node's root filesystem over iSCSI", correct: false },
            { text: "Corosync disconnects the target node's Fibre Channel HBA from the SAN fabric", correct: false }
        ],
        rationale: "In disk-based SBD, each node has a dedicated slot on the shared block device(s). The fencing node writes a poison-pill message to the target's slot; the target's sbd daemon reads it and immediately panics/resets the node (or if the target hangs and cannot read it, its hardware watchdog resets the node)."
    },
    {
        type: "SINGLE",
        text: "Why is configuring exactly 2 shared SBD block devices strongly discouraged in SUSE SLE HA 15?",
        options: [
            { text: "SBD requires a strict majority of configured devices to remain healthy; with 2 devices, losing just 1 device causes SBD quorum loss and triggers self-fencing, making it less resilient than 1 device", correct: true },
            { text: "The sbd daemon only supports 1 device or 4 devices in its header format", correct: false },
            { text: "Two SBD devices double the msgwait timeout automatically beyond Pacemaker's maximum limit", correct: false },
            { text: "Linux multipathd cannot manage an even number of LUNs", correct: false }
        ],
        rationale: "SBD requires more than half of its configured devices to be readable/writable. With 2 devices, majority is 2, so a single device failure brings down SBD—giving worse availability than 1 device. Three independent SBD devices allow tolerating 1 device failure."
    },
    {
        type: "SINGLE",
        text: "How many shared SBD block devices are recommended for maximum fault tolerance against a single storage path or array failure?",
        options: [
            { text: "3 devices on independent storage arrays or LUNs", correct: true },
            { text: "2 devices mirrored via RAID 1", correct: false },
            { text: "4 devices in an LVM volume group", correct: false },
            { text: "1 device formatted with ext4", correct: false }
        ],
        rationale: "Three independent SBD devices allow the cluster to tolerate the failure of 1 device while maintaining the required SBD majority (2 of 3). Note that SBD devices must be raw unformatted block devices (not ext4/LVM)."
    },
    {
        type: "SINGLE",
        text: "What is the minimum recommended relationship between the SBD 'msgwait' timeout and the 'watchdog' timeout?",
        options: [
            { text: "msgwait must be at least twice the watchdog timeout (msgwait >= 2 * watchdog)", correct: true },
            { text: "watchdog must be at least twice the msgwait timeout (watchdog >= 2 * msgwait)", correct: false },
            { text: "msgwait and watchdog must always be equal", correct: false },
            { text: "msgwait must be 10 times smaller than the watchdog timeout", correct: false }
        ],
        rationale: "When a node writes a poison-pill message to SBD, it waits 'msgwait' seconds before assuming the target node is dead. Setting msgwait >= 2 * watchdog guarantees that even if the target node is completely hung and cannot read SBD, its hardware watchdog will have fired and reset the machine before msgwait expires."
    },
    {
        type: "SINGLE",
        text: "What happens if the local 'sbd' daemon fails to pet (tickle) the Linux watchdog device (/dev/watchdog) within the configured watchdog timeout?",
        options: [
            { text: "The hardware or kernel watchdog immediately forces a hard reset of the server", correct: true },
            { text: "systemd gracefully restarts the sbd.service without affecting running cluster resources", correct: false },
            { text: "Pacemaker puts the node into maintenance mode automatically", correct: false },
            { text: "Corosync increases the token timeout to compensate for the stalled daemon", correct: false }
        ],
        rationale: "The watchdog acts as a dead-man's switch. If the sbd daemon freezes, crashes, or loses access to SBD/quorum and stops petting /dev/watchdog, the watchdog expires and performs an immediate hard reset of the node."
    },
    {
        type: "SINGLE",
        text: "Why does SUSE strongly recommend a hardware watchdog (such as iTCO_wdt, ipmi_watchdog, or hpwdt) over the 'softdog' kernel module in production SLE HA 15 environments?",
        options: [
            { text: "softdog runs inside the Linux kernel and may fail to trigger a reset during a severe kernel hang or deadlock, whereas a hardware watchdog operates independently of the OS", correct: true },
            { text: "softdog is incompatible with systemd on SLES 15", correct: false },
            { text: "softdog cannot be used with diskless SBD", correct: false },
            { text: "softdog requires a separate SUSE subscription license", correct: false }
        ],
        rationale: "Although softdog is useful for testing or environments without a hardware watchdog, it relies on kernel timers. A true hardware watchdog (or hypervisor virtual watchdog like i6300esb) can reset the host even when the kernel is completely frozen."
    },
    {
        type: "SINGLE",
        text: "Which command displays the SBD metadata header, including the configured watchdog timeout, allocate timeout, loop timeout, and msgwait timeout on '/dev/disk/by-id/scsi-SBD1'?",
        options: [
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 dump", correct: true },
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 list", correct: false },
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 status", correct: false },
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 info", correct: false }
        ],
        rationale: "'sbd -d <device> dump' prints the SBD header metadata including UUID, number of slots, and all timeout values. 'sbd -d <device> list' displays the node slots and their current messages."
    },
    {
        type: "SINGLE",
        text: "In a diskless SBD configuration (where no shared block device is available), how does SBD determine when a node must self-fence?",
        options: [
            { text: "SBD monitors Corosync quorum and Pacemaker health; if the node loses quorum (or Pacemaker fails), SBD stops petting the watchdog and forces an immediate self-reset", correct: true },
            { text: "SBD sends UDP broadcast poison-pill packets over the Corosync network", correct: false },
            { text: "SBD uses SSH to log into the peer node and execute 'reboot -f'", correct: false },
            { text: "Diskless SBD disables fencing and relies solely on no-quorum-policy=ignore", correct: false }
        ],
        rationale: "In diskless SBD mode (requiring a 3+ node cluster or 2 nodes + QDevice so quorum is unambiguous), the sbd daemon integrates with Corosync quorum and Pacemaker. When a node loses quorum, it stops petting the watchdog and self-fences within the watchdog timeout."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker cluster property must be set to a positive value (typically matching or exceeding the SBD watchdog timeout) when using diskless SBD so Pacemaker knows how long to wait before assuming an unreachable node has self-fenced?",
        options: [
            { text: "stonith-watchdog-timeout", correct: true },
            { text: "stonith-timeout", correct: false },
            { text: "dc-deadtime", correct: false },
            { text: "cluster-recheck-interval", correct: false }
        ],
        rationale: "In diskless SBD setups, setting stonith-watchdog-timeout (or -1 to auto-calculate from SBD_WATCHDOG_TIMEOUT) tells Pacemaker to use watchdog-only fencing and wait until the watchdog timeout guarantees the peer has reset."
    },
    {
        type: "SINGLE",
        text: "In /etc/sysconfig/sbd, what is the effect of setting 'SBD_DELAY_START=yes'?",
        options: [
            { text: "It delays the startup of sbd.service by msgwait seconds after a reboot to prevent a rapidly rebooting node from rejoining before the cluster finishes processing its fencing", correct: true },
            { text: "It delays the initialization of the hardware watchdog until all cluster resources are started", correct: false },
            { text: "It prevents SBD from starting automatically on boot until an administrator runs 'systemctl start sbd'", correct: false },
            { text: "It doubles the Corosync join timeout during rolling upgrades", correct: false }
        ],
        rationale: "If a fenced node reboots faster than msgwait (common in VMs or cloud instances), SBD_DELAY_START=yes pauses sbd startup for msgwait seconds so the surviving nodes complete fencing cleanly and avoid repeated fencing loops."
    },
    {
        type: "SINGLE",
        text: "Why should persistent device paths such as '/dev/disk/by-id/...' be used in SBD_DEVICE inside /etc/sysconfig/sbd instead of '/dev/sdb'?",
        options: [
            { text: "Kernel device names like /dev/sdb can change across reboots, whereas /dev/disk/by-id/ paths persistently identify the exact same LUN or block device", correct: true },
            { text: "The sbd daemon refuses to open any device path shorter than 15 characters", correct: false },
            { text: "/dev/sdb is read-only when multipathd is enabled", correct: false },
            { text: "Only /dev/disk/by-id/ supports hardware watchdog pass-through", correct: false }
        ],
        rationale: "Standard /dev/sdX names are assigned dynamically at boot and can shift if disks are added or SAN paths initialize in a different order. Persistent /dev/disk/by-id/ paths ensure SBD always targets the exact intended block device."
    },
    {
        type: "SINGLE",
        text: "What is the typical required size of a raw block device allocated for SBD in SUSE SLE HA 15?",
        options: [
            { text: "A very small raw LUN, typically between 1 MB and 10 MB (minimum 1 MB)", correct: true },
            { text: "At least 10 GB to store Pacemaker CIB backups", correct: false },
            { text: "Equal to the total RAM of the largest cluster node", correct: false },
            { text: "At least 500 MB formatted with XFS", correct: false }
        ],
        rationale: "SBD only stores a small metadata header and 255 node message slots (each a few kilobytes). A raw unformatted 1 MB to 10 MB LUN is completely sufficient."
    },
    {
        type: "SINGLE",
        text: "Which parameter in a STONITH resource definition maps Pacemaker node names to different target names or port IDs expected by a fencing device (such as a PDU or hypervisor)?",
        options: [
            { text: "pcmk_host_map", correct: true },
            { text: "pcmk_node_alias", correct: false },
            { text: "stonith_target_map", correct: false },
            { text: "fence_port_translate", correct: false }
        ],
        rationale: "The 'pcmk_host_map' parameter uses the syntax 'node1:port1;node2:port2' to translate Pacemaker cluster node names into the outlet numbers, VM names, or BMC identifiers required by the fencing agent."
    },
    {
        type: "SINGLE",
        text: "In SUSE SLE HA 15, which STONITH resource agent is traditionally used alongside SBD to send poison-pill messages to shared SBD devices?",
        options: [
            { text: "stonith:external/sbd (or stonith:fence_sbd)", correct: true },
            { text: "ocf:suse:sbd_fence", correct: false },
            { text: "systemd:sbd.service", correct: false },
            { text: "lsb:sbd-stonith", correct: false }
        ],
        rationale: "SUSE SLE HA 15 uses 'stonith:external/sbd' (and also supports the upstream 'stonith:fence_sbd' agent) to allow Pacemaker to write fencing messages to the shared SBD block device(s)."
    },

    // --- MULTI (11) ---
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe quorum behavior in a 6-node SUSE SLE HA 15 cluster without a QDevice? (Select 2 options)",
        options: [
            { text: "At least 4 nodes are required to maintain quorum", correct: true },
            { text: "The cluster can tolerate a maximum of 2 node failures while remaining quorate", correct: true },
            { text: "A 3-vs-3 network partition allows the partition containing node 1 to remain quorate", correct: false },
            { text: "At least 3 nodes are required to maintain quorum", correct: false }
        ],
        rationale: "For 6 nodes, quorum = floor(6/2) + 1 = 4. Thus up to 2 nodes can fail (leaving 4). In a 3-vs-3 split, neither side has 4 votes, so both partitions lose quorum."
    },
    {
        type: "MULTI",
        text: "Which TWO statements are true regarding Corosync QDevice and QNetd in SUSE SLE HA 15? (Select 2 options)",
        options: [
            { text: "A single QNetd server can serve as a tie-breaker for multiple independent HA clusters simultaneously", correct: true },
            { text: "QNetd should never run on a host that is also a member of the cluster it arbitrates", correct: true },
            { text: "QNetd requires shared SAN storage with all cluster nodes", correct: false },
            { text: "QDevice replaces the need for STONITH fencing in 2-node clusters", correct: false }
        ],
        rationale: "One corosync-qnetd instance can arbitrate multiple clusters independently over TCP 5403 and must run on an external host. It requires no shared storage and does NOT replace STONITH."
    },
    {
        type: "MULTI",
        text: "Which THREE values are valid settings for the Pacemaker 'no-quorum-policy' cluster property? (Select 3 options)",
        options: [
            { text: "stop", correct: true },
            { text: "freeze", correct: true },
            { text: "ignore", correct: true },
            { text: "migrate", correct: false },
            { text: "restart", correct: false }
        ],
        rationale: "Valid Pacemaker no-quorum-policy values are 'stop', 'freeze', 'ignore', 'demote', and 'suicide'. 'migrate' and 'restart' are not valid no-quorum-policy options."
    },
    {
        type: "MULTI",
        text: "Which TWO requirements must be satisfied for diskless SBD to operate safely and be supported in a SUSE SLE HA 15 cluster? (Select 2 options)",
        options: [
            { text: "A functioning hardware or kernel watchdog device (/dev/watchdog) must be active on every node", correct: true },
            { text: "The cluster must have an odd number of votes (3+ nodes, or 2 nodes with an external QDevice/QNetd) so quorum is unambiguous", correct: true },
            { text: "At least one shared iSCSI or Fibre Channel LUN must be formatted with OCFS2", correct: false },
            { text: "Pacemaker's stonith-enabled property must be set to false", correct: false }
        ],
        rationale: "Diskless SBD relies on unambiguous quorum (3+ nodes or 2 nodes + QDevice) and a working watchdog on every node. It uses no shared disk and still requires stonith-enabled=true."
    },
    {
        type: "MULTI",
        text: "Which THREE parameters are commonly configured in '/etc/sysconfig/sbd' on SUSE SLE HA 15 nodes? (Select 3 options)",
        options: [
            { text: "SBD_DEVICE", correct: true },
            { text: "SBD_WATCHDOG_DEV", correct: true },
            { text: "SBD_PACEMAKER", correct: true },
            { text: "SBD_COROSYNC_PORT", correct: false },
            { text: "SBD_FILESYSTEM_TYPE", correct: false }
        ],
        rationale: "/etc/sysconfig/sbd configures SBD_DEVICE (semicolon-separated shared block devices), SBD_WATCHDOG_DEV (e.g., /dev/watchdog), SBD_PACEMAKER (yes/no), SBD_STARTMODE, SBD_DELAY_START, and SBD_OPTS."
    },
    {
        type: "MULTI",
        text: "Which TWO commands can be used to verify or inspect the status of SBD slots and active poison-pill messages on a shared SBD device? (Select 2 options)",
        options: [
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 list", correct: true },
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 dump", correct: true },
            { text: "corosync-quorumtool --sbd", correct: false },
            { text: "crm_verify --sbd-slots", correct: false }
        ],
        rationale: "'sbd -d <dev> list' shows all registered node slots and their last message (e.g., clear, reset, off), while 'sbd -d <dev> dump' displays the device header and timeout parameters."
    },
    {
        type: "MULTI",
        text: "Which TWO fencing agents are appropriate for virtualized or cloud-hosted SUSE SLE HA 15 clusters? (Select 2 options)",
        options: [
            { text: "fence_vmware_rest (or fence_vmware_soap) for VMware vSphere", correct: true },
            { text: "fence_aws / fence_azure_arm / fence_gce for public cloud environments", correct: true },
            { text: "fence_ipmilan for AWS EC2 instances", correct: false },
            { text: "fence_apc for KVM virtual machines without physical PDUs", correct: false }
        ],
        rationale: "VMware vSphere uses fence_vmware_rest/fence_vmware_soap, and public clouds provide API-based fencing agents (fence_aws, fence_azure_arm, fence_gce). IPMI and physical APC PDUs are for bare-metal hardware."
    },
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe why STONITH is mandatory in SUSE SLE HA 15 clusters? (Select 2 options)",
        options: [
            { text: "An unresponsive node cannot be distinguished from a dead node over the network alone; fencing guarantees the node is truly stopped before recovery", correct: true },
            { text: "Fencing prevents split-brain data corruption on shared storage and clustered filesystems like OCFS2", correct: true },
            { text: "STONITH automatically repairs corrupted ext4 superblocks after a power failure", correct: false },
            { text: "STONITH encrypts all Corosync knet communication between nodes", correct: false }
        ],
        rationale: "In distributed systems, silence over the network could mean a dead host or a partitioned/hung host still writing to shared disks. STONITH guarantees the node is powered off/reset before resources are started elsewhere."
    },
    {
        type: "MULTI",
        text: "When configuring multiple SBD devices in '/etc/sysconfig/sbd', which TWO rules apply? (Select 2 options)",
        options: [
            { text: "Multiple device paths in SBD_DEVICE are separated by semicolons (e.g., SBD_DEVICE=\"/dev/disk/by-id/sbd1;/dev/disk/by-id/sbd2;/dev/disk/by-id/sbd3\")", correct: true },
            { text: "Every SBD device must be initialized with 'sbd -d <device> create' before starting the sbd service", correct: true },
            { text: "Each SBD device must have a different msgwait timeout value", correct: false },
            { text: "SBD devices must be combined into a Linux MD RAID 0 array first", correct: false }
        ],
        rationale: "SBD_DEVICE uses semicolons to separate up to 3 raw block devices, and each device must be initialized with 'sbd -d <dev> create' using consistent timeout parameters."
    },
    {
        type: "MULTI",
        text: "Which TWO commands can be used to list available STONITH/fencing agents and inspect their configurable parameters in SUSE SLE HA 15? (Select 2 options)",
        options: [
            { text: "crm ra list stonith", correct: true },
            { text: "crm ra info stonith:fence_ipmilan", correct: true },
            { text: "stonith_admin --install-all", correct: false },
            { text: "sbd --list-agents", correct: false }
        ],
        rationale: "'crm ra list stonith' lists all installed STONITH agents, and 'crm ra info stonith:<agent>' displays the agent's description, parameters, defaults, and operations."
    },
    {
        type: "MULTI",
        text: "Which TWO actions occur when a cluster administrator runs 'crm cluster init qdevice' or adds a QDevice using 'ha-cluster-init'? (Select 2 options)",
        options: [
            { text: "TLS certificates are generated and exchanged between the QNetd host and the cluster nodes", correct: true },
            { text: "A 'device { model: net ... }' block is added to the quorum section of /etc/corosync/corosync.conf", correct: true },
            { text: "The 'two_node: 1' option is permanently forced to 1 in corosync.conf", correct: false },
            { text: "All existing STONITH resources are removed from the CIB", correct: false }
        ],
        rationale: "Configuring QDevice sets up NSS TLS certificates with the QNetd arbitrator and adds the quorum.device (model: net) configuration to corosync.conf. In a 2-node cluster with QDevice, two_node is disabled (0) because QDevice provides the 3rd vote."
    },

    // --- FILL (8) ---
    {
        type: "FILL",
        text: "Provide the exact command to initialize an SBD metadata header on the block device '/dev/disk/by-id/scsi-SBD1' using default timeouts.",
        answer: "sbd -d /dev/disk/by-id/scsi-SBD1 create",
        validAnswers: [
            "sbd -d /dev/disk/by-id/scsi-SBD1 create",
            "sbd -d /dev/disk/by-id/scsi-SBD1 create "
        ],
        rationale: "The 'sbd -d <device> create' command writes the initial SBD metadata header and empty node slots to the raw block device."
    },
    {
        type: "FILL",
        text: "What is the full path to the SBD configuration file on SUSE Linux Enterprise High Availability 15 where SBD_DEVICE and SBD_WATCHDOG_DEV are defined?",
        answer: "/etc/sysconfig/sbd",
        validAnswers: [
            "/etc/sysconfig/sbd"
        ],
        rationale: "On SUSE systems, SBD runtime parameters such as SBD_DEVICE, SBD_WATCHDOG_DEV, SBD_PACEMAKER, and SBD_STARTMODE are stored in /etc/sysconfig/sbd."
    },
    {
        type: "FILL",
        text: "What is the name of the kernel module that provides a software-emulated watchdog when no physical hardware watchdog is present on a SLES 15 node?",
        answer: "softdog",
        validAnswers: [
            "softdog"
        ],
        rationale: "The 'softdog' kernel module creates /dev/watchdog using kernel timers when no hardware watchdog (like iTCO_wdt or ipmi_watchdog) is available."
    },
    {
        type: "FILL",
        text: "What is the exact name of the Pacemaker cluster property that determines how a partition behaves when it loses quorum?",
        answer: "no-quorum-policy",
        validAnswers: [
            "no-quorum-policy"
        ],
        rationale: "The 'no-quorum-policy' cluster property controls Pacemaker's behavior upon quorum loss (stop, freeze, ignore, demote, or suicide)."
    },
    {
        type: "FILL",
        text: "What is the exact name of the Corosync votequorum parameter in corosync.conf that ensures all configured nodes have been seen at least once before initial quorum is granted?",
        answer: "wait_for_all",
        validAnswers: [
            "wait_for_all"
        ],
        rationale: "Setting 'wait_for_all: 1' in the quorum section of /etc/corosync/corosync.conf prevents an isolated node from assuming quorum on startup before communicating with its peers."
    },
    {
        type: "FILL",
        text: "Provide the exact command to display the current Corosync votequorum status summary (expected votes, quorum state, and node list).",
        answer: "corosync-quorumtool -s",
        validAnswers: [
            "corosync-quorumtool -s",
            "corosync-quorumtool"
        ],
        rationale: "'corosync-quorumtool -s' displays the quorum summary, votes, flags, and active cluster node membership."
    },
    {
        type: "FILL",
        text: "What is the exact name of the systemd service/daemon that runs on the external tie-breaker arbitrator host in a Corosync QDevice setup?",
        answer: "corosync-qnetd",
        validAnswers: [
            "corosync-qnetd",
            "corosync-qnetd.service"
        ],
        rationale: "The 'corosync-qnetd' daemon runs on the external arbitrator host and responds to vote requests from 'corosync-qdevice' running on cluster nodes."
    },
    {
        type: "FILL",
        text: "What is the standard Linux character device path that the SBD daemon opens and periodically pets to prevent an automatic system reset?",
        answer: "/dev/watchdog",
        validAnswers: [
            "/dev/watchdog",
            "/dev/watchdog0"
        ],
        rationale: "The Linux watchdog subsystem exposes /dev/watchdog (and /dev/watchdog0), which SBD pets at regular intervals."
    },

    // --- ORDER (4) ---
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to configure disk-based SBD on a SUSE SLE HA 15 cluster from scratch.",
        items: [
            "Verify or load a watchdog kernel module so /dev/watchdog is present on all nodes",
            "Initialize the shared raw LUN with 'sbd -d /dev/disk/by-id/<lun> create' from one node",
            "Configure SBD_DEVICE and SBD_WATCHDOG_DEV in /etc/sysconfig/sbd on all nodes",
            "Enable sbd.service and create the stonith:external/sbd primitive resource in Pacemaker"
        ],
        correct: [
            "Verify or load a watchdog kernel module so /dev/watchdog is present on all nodes",
            "Initialize the shared raw LUN with 'sbd -d /dev/disk/by-id/<lun> create' from one node",
            "Configure SBD_DEVICE and SBD_WATCHDOG_DEV in /etc/sysconfig/sbd on all nodes",
            "Enable sbd.service and create the stonith:external/sbd primitive resource in Pacemaker"
        ],
        rationale: "First ensure a working watchdog device exists, then format the SBD header once from one node, populate /etc/sysconfig/sbd on all nodes, and finally enable sbd.service and configure the Pacemaker STONITH resource."
    },
    {
        type: "ORDER",
        text: "Order the internal sequence of events during a disk-based SBD fencing operation when node1 fences an unresponsive node2.",
        items: [
            "Corosync detects node2 loss and Pacemaker's DC schedules a fencing action for node2",
            "pacemaker-fenced invokes external/sbd on node1 to write a 'reset' message into node2's SBD slot",
            "node2's sbd daemon reads the 'reset' message (or its watchdog expires if hung) and resets node2",
            "After msgwait elapses (or confirmation completes), Pacemaker marks node2 fenced and recovers its resources on node1"
        ],
        correct: [
            "Corosync detects node2 loss and Pacemaker's DC schedules a fencing action for node2",
            "pacemaker-fenced invokes external/sbd on node1 to write a 'reset' message into node2's SBD slot",
            "node2's sbd daemon reads the 'reset' message (or its watchdog expires if hung) and resets node2",
            "After msgwait elapses (or confirmation completes), Pacemaker marks node2 fenced and recovers its resources on node1"
        ],
        rationale: "Membership loss triggers the DC to request fencing; pacemaker-fenced writes the poison-pill via external/sbd; node2 resets via SBD/watchdog; once msgwait guarantees termination, Pacemaker safely starts resources on node1."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct chronological order to deploy a Corosync QDevice/QNetd tie-breaker for an existing 2-node cluster.",
        items: [
            "Install and start corosync-qnetd on an external arbitrator host and open TCP port 5403",
            "Install the corosync-qdevice package on both cluster nodes",
            "Initialize QDevice integration (e.g., via 'crm cluster init qdevice') to exchange TLS certificates and update corosync.conf",
            "Verify the QDevice vote and ffsplit status using 'corosync-quorumtool -s' and 'corosync-qdevice-tool -s'"
        ],
        correct: [
            "Install and start corosync-qnetd on an external arbitrator host and open TCP port 5403",
            "Install the corosync-qdevice package on both cluster nodes",
            "Initialize QDevice integration (e.g., via 'crm cluster init qdevice') to exchange TLS certificates and update corosync.conf",
            "Verify the QDevice vote and ffsplit status using 'corosync-quorumtool -s' and 'corosync-qdevice-tool -s'"
        ],
        rationale: "The external QNetd server must be prepared first with TCP 5403 open, followed by installing corosync-qdevice on cluster nodes, running the certificate/config initialization, and verifying quorum status."
    },
    {
        type: "ORDER",
        text: "Order the steps Pacemaker follows when evaluating a two-level Fencing Topology (Level 1: pdu-a, pdu-b; Level 2: fence-ipmi) for a failed node.",
        items: [
            "pacemaker-fenced receives the fence request from pacemaker-controld",
            "pacemaker-fenced executes Level 1 devices (pdu-a and pdu-b) and checks that both succeed",
            "If either pdu-a or pdu-b fails, pacemaker-fenced falls back to Level 2 (fence-ipmi)",
            "Once a complete level succeeds, pacemaker-fenced reports fencing success back to the cluster"
        ],
        correct: [
            "pacemaker-fenced receives the fence request from pacemaker-controld",
            "pacemaker-fenced executes Level 1 devices (pdu-a and pdu-b) and checks that both succeed",
            "If either pdu-a or pdu-b fails, pacemaker-fenced falls back to Level 2 (fence-ipmi)",
            "Once a complete level succeeds, pacemaker-fenced reports fencing success back to the cluster"
        ],
        rationale: "Fencing topologies are evaluated in ascending level order. All devices in a level must succeed; failure in Level 1 triggers fallback to Level 2 before reporting completion."
    },

    // --- MATCHING (5) ---
    {
        type: "MATCHING",
        text: "Match each Pacemaker 'no-quorum-policy' value to its exact behavior when a partition loses quorum.",
        pairs: [
            { term: "stop", def: "Cleanly stops all managed resources on the non-quorate partition" },
            { term: "freeze", def: "Keeps currently running resources active but refuses to start new ones" },
            { term: "ignore", def: "Continues managing resources as if the partition still had quorum" },
            { term: "suicide", def: "Fences all nodes in the non-quorate partition using SBD or watchdog" }
        ],
        rationale: "Each no-quorum-policy balances availability against split-brain safety: stop halts workloads, freeze holds current state, ignore bypasses quorum checks, and suicide triggers immediate self-fencing."
    },
    {
        type: "MATCHING",
        text: "Match each Corosync votequorum or QDevice component to its primary role.",
        pairs: [
            { term: "two_node: 1", def: "Allows a 2-node cluster to stay quorate with 1 node and enables wait_for_all" },
            { term: "corosync-qnetd", def: "External arbitrator daemon providing a tie-breaker vote over TCP 5403" },
            { term: "ffsplit", def: "QNetd algorithm that resolves 50/50 partitions using a tie-breaker node" },
            { term: "corosync-quorumtool", def: "CLI utility used to inspect votes, quorum flags, and membership state" }
        ],
        rationale: "Understanding the distinction between votequorum settings, QNetd arbitration algorithms, and quorum inspection tools is essential for SLE HA 15 administration."
    },
    {
        type: "MATCHING",
        text: "Match each SBD timeout or configuration parameter to its purpose.",
        pairs: [
            { term: "watchdog timeout", def: "Seconds before /dev/watchdog resets the host if sbd stops petting it" },
            { term: "msgwait timeout", def: "Seconds a fencing node waits to guarantee the target node has reset" },
            { term: "SBD_DELAY_START", def: "Pauses sbd startup after boot for msgwait seconds to avoid fencing loops" },
            { term: "SBD_PACEMAKER", def: "Instructs sbd to monitor Pacemaker health and self-fence if it fails" }
        ],
        rationale: "Properly tuning watchdog, msgwait (>= 2x watchdog), SBD_DELAY_START, and SBD_PACEMAKER ensures reliable, deterministic fencing without false resets."
    },
    {
        type: "MATCHING",
        text: "Match each STONITH fencing agent to its target infrastructure.",
        pairs: [
            { term: "fence_ipmilan", def: "Bare-metal servers equipped with IPMI, HPE iLO, or Dell iDRAC" },
            { term: "external/sbd", def: "Shared block storage poison-pill fencing with hardware watchdogs" },
            { term: "fence_vmware_rest", def: "Virtual machines managed by VMware vCenter REST API" },
            { term: "fence_aws", def: "Virtual instances running in Amazon Web Services EC2" }
        ],
        rationale: "SUSE SLE HA 15 supports a wide ecosystem of fencing agents tailored to bare-metal BMCs, shared SAN block devices, hypervisors, and public cloud APIs."
    },
    {
        type: "MATCHING",
        text: "Match each STONITH parameter or Pacemaker cluster property to its function.",
        pairs: [
            { term: "stonith-enabled", def: "Cluster property that enforces mandatory fencing before starting resources" },
            { term: "stonith-action", def: "Determines whether a fenced node is power-cycled (reboot) or halted (off)" },
            { term: "pcmk_delay_max", def: "Adds a random delay to prevent simultaneous mutual fencing in 2-node splits" },
            { term: "pcmk_host_map", def: "Maps Pacemaker node names to specific PDU outlets or hypervisor VM names" }
        ],
        rationale: "These four properties control global fencing enforcement, power state after fencing, race-condition avoidance, and target name translation."
    }
]);
