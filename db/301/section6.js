// =============================================================================
// 💾 SECTION 6: ADVANCED STORAGE ADMINISTRATION
// =============================================================================
// [💡 Topic Overview] 
// This section covers enterprise-grade block storage networking via iSCSI,
// target/initiator configuration, and high-availability storage paths using MPIO.
// -----------------------------------------------------------------------------
//
// 🌐 iSCSI (Internet Small Computer System Interface)
//    ├─ Understand iSCSI Concepts (IQNs, Portals, Targets, and Initiators)
//    ├─ Configure and Manage the LIO iSCSI Target (targetcli orchestration)
//    └─ Configure and Manage the iSCSI Initiator (iscsiadm & persistence)
//
// 🛣️ MPIO (Multipath I/O)
//    ├─ Understand MPIO (Fault tolerance, load balancing, and SAN fabrics)
//    └─ Configure and Manage Device Mapper Multipath I/O (multipath.conf & multipathd)
//
// =============================================================================
window.loadTopic("Advanced Storage Administration", [
    {
        type: "SINGLE",
        text: "Which TCP port is used by default for iSCSI target-to-initiator communication and SendTargets discovery?",
        options: [
            { text: "TCP port 3260", correct: true },
            { text: "TCP port 2049", correct: false },
            { text: "UDP port 3260", correct: false },
            { text: "TCP port 860 only", correct: false }
        ],
        rationale: "Standard iSCSI targets listen on TCP port 3260 (port 860 is reserved for iSCSI system/discovery in RFC 3720, but TCP 3260 is the default operational port used by LIO and open-iscsi)."
    },
    {
        type: "SINGLE",
        text: "Which of the following is a properly formatted iSCSI Qualified Name (IQN) according to RFC 3720?",
        options: [
            { text: "iqn.2024-06.com.example.storage:san01.lun0", correct: true },
            { text: "iqn.06-2024.example.com:san01", correct: false },
            { text: "iscsi.2024-06.com.example:target1", correct: false },
            { text: "iqn.2024.com.example.storage/lun0", correct: false }
        ],
        rationale: "An IQN follows the strict format 'iqn.yyyy-mm.<reversed-domain-name>:<unique-identifier>', where yyyy-mm is the year and month the naming authority acquired the domain."
    },
    {
        type: "SINGLE",
        text: "In iSCSI terminology, what is the role of an iSCSI Initiator?",
        options: [
            { text: "It acts as the storage client that sends SCSI commands encapsulated in TCP/IP packets to a remote storage server", correct: true },
            { text: "It acts as the storage array exposing raw block devices over Ethernet", correct: false },
            { text: "It is the Layer 2 Fibre Channel fabric switch managing WWIDs", correct: false },
            { text: "It is the local filesystem driver that formats XFS volumes on the storage server", correct: false }
        ],
        rationale: "In iSCSI client-server architecture, the Initiator is the client host requesting block storage, while the Target is the server providing the block storage LUNs."
    },
    {
        type: "SINGLE",
        text: "In an LIO iSCSI Target configuration, what is a Target Portal Group (TPG)?",
        options: [
            { text: "A logical container inside an iSCSI target that groups network portals (IP:port), exposed LUNs, and initiator ACLs", correct: true },
            { text: "A hardware RAID controller card installed on the iSCSI initiator", correct: false },
            { text: "A Linux bonding interface dedicated exclusively to NFS traffic", correct: false },
            { text: "A multipath device queue inside /dev/mapper/", correct: false }
        ],
        rationale: "Within an LIO target IQN, a TPG (such as tpg1) aggregates portals (listening IP address and TCP port), LUN mappings from backstores, and ACLs/authentication attributes."
    },
    {
        type: "SINGLE",
        text: "Which command-line shell is used on SLES 15 to interactively configure and manage the Linux-IO (LIO) in-kernel iSCSI target?",
        options: [
            { text: "targetcli", correct: true },
            { text: "iscsiadm", correct: false },
            { text: "multipathd", correct: false },
            { text: "ietadm", correct: false }
        ],
        rationale: "SLES 15 uses the in-kernel LIO SCSI target subsystem, which is administered from the command line with 'targetcli' (or via the YaST iSCSI LIO Server module)."
    },
    {
        type: "SINGLE",
        text: "Which LIO backstore type should you use in targetcli when exporting a dedicated physical disk, partition, or LVM Logical Volume directly for optimal block I/O performance?",
        options: [
            { text: "block (iblock)", correct: true },
            { text: "fileio", correct: false },
            { text: "ramdisk", correct: false },
            { text: "pscsi", correct: false }
        ],
        rationale: "The 'block' backstore connects directly to Linux block devices (disks, partitions, LVM LVs, MD arrays) without filesystem overhead, providing the best performance and reliability for production SANs."
    },
    {
        type: "SINGLE",
        text: "Which LIO backstore type allows an administrator to export a regular image file located on an existing filesystem as an iSCSI LUN?",
        options: [
            { text: "fileio", correct: true },
            { text: "block", correct: false },
            { text: "pscsi", correct: false },
            { text: "loopback", correct: false }
        ],
        rationale: "The 'fileio' backstore creates or uses a regular file on a local filesystem (e.g., /srv/iscsi/disk1.img) as the backing store for a virtual SCSI LUN."
    },
    {
        type: "SINGLE",
        text: "Where does targetcli persist the LIO iSCSI target configuration by default on SLES 15 when you execute 'saveconfig'?",
        options: [
            { text: "/etc/target/saveconfig.json", correct: true },
            { text: "/etc/iscsi/target.conf", correct: false },
            { text: "/var/lib/iscsi/lio.xml", correct: false },
            { text: "/etc/sysconfig/lio-target", correct: false }
        ],
        rationale: "LIO stores its persistent JSON configuration in /etc/target/saveconfig.json, which is automatically restored at boot by target.service (or targetcli.service)."
    },
    {
        type: "SINGLE",
        text: "Which systemd service must be enabled on a SLES 15 LIO iSCSI target server to automatically restore /etc/target/saveconfig.json on system reboot?",
        options: [
            { text: "targetcli.service (or target.service)", correct: true },
            { text: "iscsid.service", correct: false },
            { text: "multipathd.service", correct: false },
            { text: "nfs-server.service", correct: false }
        ],
        rationale: "On SLES 15, enabling targetcli.service (provided by targetcli-fb; also aliased/implemented as target.service on some distros) loads the saved LIO configuration from /etc/target/saveconfig.json at boot."
    },
    {
        type: "SINGLE",
        text: "In targetcli, why must you create an ACL entry under /iscsi/<target_iqn>/tpg1/acls/ matching the client's initiator IQN when generate_node_acls is set to 0 (the default)?",
        options: [
            { text: "Because LIO enforces explicit initiator access control by default and denies login or LUN visibility to unlisted initiators", correct: true },
            { text: "Because ACLs are required to assign an IP address to the iSCSI portal", correct: false },
            { text: "Because without an ACL, the kernel cannot load the block backstore driver", correct: false },
            { text: "Because ACLs automatically encrypt all iSCSI traffic using TLS 1.3", correct: false }
        ],
        rationale: "With default LIO security settings (generate_node_acls=0), only initiators explicitly registered under the TPG's acls/ directory are permitted to log in and see mapped LUNs."
    },
    {
        type: "SINGLE",
        text: "Which file on a SLES 15 iSCSI initiator defines the host's unique InitiatorName IQN?",
        options: [
            { text: "/etc/iscsi/initiatorname.iscsi", correct: true },
            { text: "/etc/iscsi/iscsid.conf", correct: false },
            { text: "/etc/target/initiator.json", correct: false },
            { text: "/etc/sysconfig/iscsi-initiator", correct: false }
        ],
        rationale: "/etc/iscsi/initiatorname.iscsi contains the 'InitiatorName=iqn....' line that uniquely identifies the initiator host to iSCSI targets."
    },
    {
        type: "SINGLE",
        text: "Which command performs a SendTargets discovery against an iSCSI target portal at IP address 192.168.50.10 on a SLES 15 initiator?",
        options: [
            { text: "iscsiadm -m discovery -t st -p 192.168.50.10", correct: true },
            { text: "iscsiadm -m session -t sendtargets -p 192.168.50.10", correct: false },
            { text: "iscsiadm -m node --discover 192.168.50.10", correct: false },
            { text: "targetcli discover 192.168.50.10", correct: false }
        ],
        rationale: "'iscsiadm -m discovery -t st -p <portal_ip>' (where '-t st' stands for SendTargets) queries the portal on TCP 3260 and records discovered targets in /var/lib/iscsi/nodes/."
    },
    {
        type: "SINGLE",
        text: "After discovering a target IQN on 192.168.50.10:3260, which command logs in to that specific iSCSI target node?",
        options: [
            { text: "iscsiadm -m node -T iqn.2024-06.com.example:target1 -p 192.168.50.10:3260 --login", correct: true },
            { text: "iscsiadm -m discovery -T iqn.2024-06.com.example:target1 --login", correct: false },
            { text: "iscsiadm -m session --connect iqn.2024-06.com.example:target1", correct: false },
            { text: "iscsiadm -m target --attach 192.168.50.10", correct: false }
        ],
        rationale: "Node mode ('-m node') with '-T <target_iqn>', '-p <portal>', and '--login' (or '-l') establishes an active iSCSI session to the target."
    },
    {
        type: "SINGLE",
        text: "Which command displays all currently active iSCSI sessions on an initiator host?",
        options: [
            { text: "iscsiadm -m session", correct: true },
            { text: "iscsiadm -m discovery -l", correct: false },
            { text: "iscsiadm -m active", correct: false },
            { text: "targetcli sessions", correct: false }
        ],
        rationale: "'iscsiadm -m session' (add '-P 3' for detailed LUN and device node mappings) lists every active iSCSI session currently established by open-iscsi."
    },
    {
        type: "SINGLE",
        text: "When adding an iSCSI-backed filesystem to /etc/fstab on SLES 15, which mount option MUST be included so systemd waits until the network and iSCSI services are active before attempting to mount the volume?",
        options: [
            { text: "_netdev", correct: true },
            { text: "nofail_iscsi", correct: false },
            { text: "remote_block", correct: false },
            { text: "iscsi_wait", correct: false }
        ],
        rationale: "The '_netdev' mount option tells systemd that the block device resides on a network transport, ensuring mount ordering occurs after network-online.target and iscsi.service, and unmounting happens cleanly before network shutdown."
    },
    {
        type: "SINGLE",
        text: "In /etc/iscsi/iscsid.conf, which setting ensures that discovered iSCSI target sessions are automatically logged in at boot when iscsi.service starts?",
        options: [
            { text: "node.startup = automatic", correct: true },
            { text: "node.boot = persistent", correct: false },
            { text: "discovery.startup = always", correct: false },
            { text: "session.autologin = yes", correct: false }
        ],
        rationale: "Setting 'node.startup = automatic' in /etc/iscsi/iscsid.conf (before discovery, or updated per node via iscsiadm) causes iscsi.service to automatically log in to saved target nodes on startup."
    },
    {
        type: "SINGLE",
        text: "Which authentication protocol is natively supported by iSCSI to verify initiator identity (one-way) or both initiator and target identities (mutual)?",
        options: [
            { text: "CHAP (Challenge-Handshake Authentication Protocol)", correct: true },
            { text: "Kerberos v5 GSSAPI", correct: false },
            { text: "RADIUS EAP-TLS", correct: false },
            { text: "SSH Public Key Authentication", correct: false }
        ],
        rationale: "iSCSI supports one-way CHAP (target authenticates initiator) and mutual/bidirectional CHAP (both target and initiator authenticate each other) using shared usernames and passwords."
    },
    {
        type: "SINGLE",
        text: "What is the primary purpose of Device Mapper Multipath I/O (MPIO) in an enterprise SAN environment?",
        options: [
            { text: "To aggregate multiple physical I/O paths to the same LUN into a single logical block device providing automatic path failover and optional load balancing", correct: true },
            { text: "To stripe data across independent local SATA disks using RAID 0", correct: false },
            { text: "To expose local block devices over Ethernet as an iSCSI target", correct: false },
            { text: "To compress block data before writing it to an XFS filesystem", correct: false }
        ],
        rationale: "DM-Multipath detects multiple SCSI paths (e.g., /dev/sdb and /dev/sdc) pointing to the same physical SAN LUN via its unique WWID and combines them into a resilient logical device under /dev/mapper/."
    },
    {
        type: "SINGLE",
        text: "How does Device Mapper Multipath determine that two separate kernel block devices (such as /dev/sdb and /dev/sdc) actually represent two redundant paths to the same underlying SAN LUN?",
        options: [
            { text: "By querying the device's globally unique World Wide Identifier (WWID) via SCSI inquiry/udev", correct: true },
            { text: "By comparing the filesystem UUIDs formatted on /dev/sdb1 and /dev/sdc1", correct: false },
            { text: "By verifying that both devices have identical /dev/sdX minor numbers", correct: false },
            { text: "By checking whether both devices were discovered on the same MAC address", correct: false }
        ],
        rationale: "Every SAN LUN exposes a unique WWID (SCSI VPD page 0x83). Multipath groups all paths sharing the exact same WWID into a single multipath map."
    },
    {
        type: "SINGLE",
        text: "Which command displays the current multipath topology, including WWIDs, path groups, priorities, path checker states, and active/ready path status?",
        options: [
            { text: "multipath -ll", correct: true },
            { text: "multipathd -show", correct: false },
            { text: "dmsetup --mpio", correct: false },
            { text: "lsblk --multipath", correct: false }
        ],
        rationale: "'multipath -ll' queries sysfs and multipathd to display a complete, detailed view of all configured multipath maps, their path groups, policies, and individual path states."
    },
    {
        type: "SINGLE",
        text: "Which system daemon continuously monitors multipath paths in the background, detects failed links, and automatically reinstates recovered paths on SLES 15?",
        options: [
            { text: "multipathd", correct: true },
            { text: "iscsid", correct: false },
            { text: "lvmetad", correct: false },
            { text: "udevadm", correct: false }
        ],
        rationale: "multipathd (managed by multipathd.service) polls path health using the configured path_checker, fails broken paths immediately, and automatically brings restored paths back into service."
    },
    {
        type: "SINGLE",
        text: "Where is the primary configuration file for Device Mapper Multipath located on SLES 15?",
        options: [
            { text: "/etc/multipath.conf", correct: true },
            { text: "/etc/sysconfig/multipath", correct: false },
            { text: "/etc/iscsi/multipath.conf", correct: false },
            { text: "/etc/dm/mpio.cfg", correct: false }
        ],
        rationale: "/etc/multipath.conf contains the defaults, blacklist, blacklist_exceptions, devices, and multipaths sections that govern multipathd behavior."
    },
    {
        type: "SINGLE",
        text: "What is the effect of setting 'user_friendly_names yes' in the defaults section of /etc/multipath.conf?",
        options: [
            { text: "Multipath devices are named /dev/mapper/mpatha, mpathb, etc., instead of using the raw hexadecimal WWID string", correct: true },
            { text: "Multipath devices are automatically mounted under /mnt/san1 and /mnt/san2", correct: false },
            { text: "Local internal disks are automatically excluded from multipath", correct: false },
            { text: "iSCSI target IQNs are replaced with DNS hostnames", correct: false }
        ],
        rationale: "When 'user_friendly_names yes' is enabled, multipath maps WWIDs to human-readable names (/dev/mapper/mpatha, mpathb) tracked in /etc/multipath/bindings."
    },
    {
        type: "SINGLE",
        text: "Why is it often recommended to set 'user_friendly_names no' (or use explicit aliases in the multipaths {} section) in multi-node SUSE Linux Enterprise High Availability clusters?",
        options: [
            { text: "Because mpatha/mpathb bindings are generated locally per node and may map to different LUNs on different cluster nodes, whereas WWIDs or explicit aliases are consistent everywhere", correct: true },
            { text: "Because user_friendly_names disables active-active load balancing", correct: false },
            { text: "Because Pacemaker cannot read devices under /dev/mapper/", correct: false },
            { text: "Because user_friendly_names limits the host to a maximum of 4 LUNs", correct: false }
        ],
        rationale: "Automatic mpatha/mpathb names depend on discovery order and local /etc/multipath/bindings files. Using raw WWIDs or identical explicit 'alias' definitions in /etc/multipath.conf guarantees consistent device naming across all cluster nodes."
    },
    {
        type: "SINGLE",
        text: "Which path_grouping_policy in /etc/multipath.conf places all available paths into a single path group for active-active load balancing across all paths?",
        options: [
            { text: "multibus", correct: true },
            { text: "failover", correct: false },
            { text: "group_by_serial", correct: false },
            { text: "single_active", correct: false }
        ],
        rationale: "'multibus' combines all paths to a LUN into one active path group so I/O is load-balanced across all paths simultaneously (ideal for symmetric active-active storage arrays)."
    },
    {
        type: "SINGLE",
        text: "Which path_grouping_policy places each individual path into its own separate path group so that only one path handles I/O at a time and other paths remain strictly standby?",
        options: [
            { text: "failover", correct: true },
            { text: "multibus", correct: false },
            { text: "group_by_prio", correct: false },
            { text: "round_robin", correct: false }
        ],
        rationale: "'failover' creates one path group per path (1 path per group), directing all I/O through a single active path and switching to another path only upon failure."
    },
    {
        type: "SINGLE",
        text: "In an asymmetric active-active SAN array supporting ALUA (Asymmetric Logical Unit Access), which combination of multipath settings ensures I/O prefers optimized paths and only fails over to non-optimized paths when necessary?",
        options: [
            { text: "prio 'alua' combined with path_grouping_policy 'group_by_prio'", correct: true },
            { text: "prio 'const' combined with path_grouping_policy 'multibus'", correct: false },
            { text: "prio 'random' combined with path_grouping_policy 'failover'", correct: false },
            { text: "find_multipaths 'no' combined with user_friendly_names 'yes'", correct: false }
        ],
        rationale: "The 'alua' prioritizer queries the array's Target Port Group states (active/optimized vs. active/non-optimized), and 'group_by_prio' groups paths with equal priority together so optimized paths are always preferred."
    },
    {
        type: "SINGLE",
        text: "What does the 'find_multipaths yes' directive in the defaults section of /etc/multipath.conf accomplish?",
        options: [
            { text: "It instructs multipathd to automatically create multipath devices only when multiple paths with the same WWID are detected (or already listed in wwids), avoiding accidental multipathing of single-path local disks", correct: true },
            { text: "It automatically performs iSCSI SendTargets discovery across the entire local subnet", correct: false },
            { text: "It disables all blacklist rules in /etc/multipath.conf", correct: false },
            { text: "It forces every single block device on the server to be wrapped in a multipath map", correct: false }
        ],
        rationale: "'find_multipaths yes' (or 'strict') prevents single-path local drives from being claimed by DM-Multipath unless they have multiple paths or their WWID is already registered in /etc/multipath/wwids."
    },
    {
        type: "SINGLE",
        text: "Which command flushes an unused multipath map named mpatha safely without affecting other active multipath devices?",
        options: [
            { text: "multipath -f mpatha", correct: true },
            { text: "multipath -F", correct: false },
            { text: "multipath -r mpatha", correct: false },
            { text: "multipathd -k'del mpatha'", correct: false }
        ],
        rationale: "'multipath -f <device>' flushes a single unused multipath map. By contrast, '-F' flushes ALL unused multipath maps, and '-r' forces a reload of multipath maps."
    },
    {
        type: "SINGLE",
        text: "Which interactive command reloads /etc/multipath.conf changes into a running multipathd daemon without interrupting active I/O?",
        options: [
            { text: "multipathd reconfigure (or systemctl reload multipathd)", correct: true },
            { text: "multipath -F && multipath -ll", correct: false },
            { text: "iscsiadm -m multipath --reload", correct: false },
            { text: "dmsetup clear --all", correct: false }
        ],
        rationale: "'multipathd reconfigure' (or 'systemctl reload multipathd') applies configuration changes from /etc/multipath.conf cleanly without dropping active multipath I/O."
    },
    {
        type: "SINGLE",
        text: "Why should you always mount, format, or create LVM Physical Volumes on the /dev/mapper/<multipath_name> device rather than on an underlying /dev/sdX path?",
        options: [
            { text: "Accessing /dev/sdX directly bypasses DM-Multipath, eliminating failover protection and risking I/O failure or data corruption if that single path drops", correct: true },
            { text: "Linux does not allow creating XFS filesystems on /dev/sdX devices", correct: false },
            { text: "/dev/sdX devices are read-only whenever multipathd is installed", correct: false },
            { text: "LVM ignores /dev/mapper/ devices unless /dev/sdX is formatted first", correct: false }
        ],
        rationale: "DM-Multipath manages path failover and queuing only when I/O flows through the logical device mapper node (/dev/mapper/<alias_or_wwid>). Direct /dev/sdX access bypasses MPIO entirely."
    },
    {
        type: "MULTI",
        text: "Which LIO backstore types are supported in targetcli on SLES 15? (Select 3 options)",
        options: [
            { text: "block", correct: true },
            { text: "fileio", correct: true },
            { text: "ramdisk", correct: true },
            { text: "nfsio", correct: false },
            { text: "btrfs-subvol", correct: false }
        ],
        rationale: "LIO supports four primary backstore plugins: block (iblock), fileio, pscsi (pass-through physical SCSI), and ramdisk (memory-backed testing LUNs)."
    },
    {
        type: "MULTI",
        text: "Which components are configured inside a Target Portal Group (tpg1) under /iscsi/<iqn>/tpg1/ in targetcli? (Select 3 options)",
        options: [
            { text: "acls (authorized initiator IQNs)", correct: true },
            { text: "luns (mapped backstore storage objects)", correct: true },
            { text: "portals (listening IP addresses and TCP ports)", correct: true },
            { text: "multipath_bindings (local mpatha names)", correct: false },
            { text: "fstab_entries (client mount points)", correct: false }
        ],
        rationale: "Each LIO TPG contains three core subdirectories: acls (client IQN access control), luns (exported backstore mappings), and portals (network endpoints IP:port)."
    },
    {
        type: "MULTI",
        text: "Which systemd services are involved on a SLES 15 iSCSI Initiator to manage the open-iscsi daemon and automatic session login at boot? (Select 2 options)",
        options: [
            { text: "iscsid.service (or iscsid.socket)", correct: true },
            { text: "iscsi.service", correct: true },
            { text: "targetcli.service", correct: false },
            { text: "tgtd.service", correct: false }
        ],
        rationale: "On SLES 15 initiators, iscsid.service (often socket-activated by iscsid.socket) runs the control daemon, while iscsi.service logs in to persistent automatic target sessions at boot and logs out on shutdown."
    },
    {
        type: "MULTI",
        text: "Which configuration sections can be defined inside /etc/multipath.conf on SLES 15? (Select 3 options)",
        options: [
            { text: "defaults", correct: true },
            { text: "blacklist", correct: true },
            { text: "multipaths", correct: true },
            { text: "backstores", correct: false },
            { text: "initiators", correct: false }
        ],
        rationale: "/etc/multipath.conf is organized into sections including defaults, blacklist, blacklist_exceptions, devices, multipaths, and overrides."
    },
    {
        type: "MULTI",
        text: "Which benefits does implementing Multipath I/O (MPIO) with multiple independent NICs/HBAs and switches provide in an enterprise SAN? (Select 2 options)",
        options: [
            { text: "High availability and fault tolerance if a cable, NIC/HBA, switch, or storage controller port fails", correct: true },
            { text: "Increased aggregate I/O throughput via load balancing across multiple active paths", correct: true },
            { text: "Automatic filesystem-level snapshots similar to Snapper", correct: false },
            { text: "Elimination of the need for TCP/IP addressing on iSCSI portals", correct: false }
        ],
        rationale: "MPIO removes single points of failure along the storage fabric path and can distribute I/O across multiple active paths for improved performance."
    },
    {
        type: "MULTI",
        text: "Which steps should be performed before logging out of an active iSCSI session on a SLES 15 initiator? (Select 2 options)",
        options: [
            { text: "Unmount any filesystems mounted from the iSCSI block device", correct: true },
            { text: "Deactivate any LVM Volume Groups or flush multipath maps referencing the iSCSI LUN", correct: true },
            { text: "Delete /etc/iscsi/initiatorname.iscsi", correct: false },
            { text: "Run dracut --force before unmounting", correct: false }
        ],
        rationale: "To prevent data corruption or hung I/O, all upper storage layers (filesystems, LVM, DM-Multipath) using the iSCSI block device must be cleanly unmounted and deactivated before executing 'iscsiadm -m node -u'."
    },
    {
        type: "MULTI",
        text: "Which commands can be used to inspect the WWID (World Wide Identifier) of a SCSI or iSCSI disk /dev/sdb on SLES 15? (Select 2 options)",
        options: [
            { text: "/usr/lib/udev/scsi_id --whitelisted --device=/dev/sdb", correct: true },
            { text: "ls -l /dev/disk/by-id/", correct: true },
            { text: "iscsiadm --wwid /dev/sdb", correct: false },
            { text: "targetcli wwid /dev/sdb", correct: false }
        ],
        rationale: "Both '/usr/lib/udev/scsi_id --whitelisted --device=/dev/sdb' and inspecting udev symlinks under '/dev/disk/by-id/' reveal the disk's SCSI WWID."
    },
    {
        type: "MULTI",
        text: "When configuring one-way CHAP authentication on an iSCSI initiator in /etc/iscsi/iscsid.conf, which parameters must be set? (Select 3 options)",
        options: [
            { text: "node.session.auth.authmethod = CHAP", correct: true },
            { text: "node.session.auth.username = <user>", correct: true },
            { text: "node.session.auth.password = <secret>", correct: true },
            { text: "target.tpg.chap_enforce = true", correct: false },
            { text: "multipath.chap.key = <secret>", correct: false }
        ],
        rationale: "One-way CHAP in /etc/iscsi/iscsid.conf requires enabling authmethod=CHAP along with the initiator's username and password (for mutual CHAP, username_in and password_in are also configured)."
    },
    {
        type: "MULTI",
        text: "In /etc/multipath.conf, which criteria can be used inside a 'blacklist {}' section to exclude specific devices from DM-Multipath? (Select 3 options)",
        options: [
            { text: "wwid (specific World Wide Identifier)", correct: true },
            { text: "devnode (regular expression matching kernel device names like ^sda$)", correct: true },
            { text: "device { vendor ... product ... }", correct: true },
            { text: "iqn (iSCSI Qualified Name)", correct: false },
            { text: "mountpoint (filesystem mount directory)", correct: false }
        ],
        rationale: "DM-Multipath supports blacklisting by wwid, devnode regex, device vendor/product pairs, property, or protocol."
    },
    {
        type: "MULTI",
        text: "Which best practices apply when configuring persistent iSCSI mounts in /etc/fstab on SLES 15? (Select 2 options)",
        options: [
            { text: "Reference the filesystem by UUID= or /dev/disk/by-id/ (or /dev/mapper/<alias>) rather than volatile /dev/sdX names", correct: true },
            { text: "Include the _netdev option in the mount options column", correct: true },
            { text: "Always use /dev/sdb1 because iSCSI LUNs never change kernel drive letters across reboots", correct: false },
            { text: "Set the fsck pass column (6th field) to 1 for all remote iSCSI volumes", correct: false }
        ],
        rationale: "Kernel /dev/sdX naming can change across reboots depending on discovery timing; persistent identifiers (UUID, by-id, /dev/mapper/) combined with '_netdev' ensure reliable mounts."
    },
    {
        type: "FILL",
        text: "Enter the exact interactive command-line tool used to administer the LIO iSCSI target on SLES 15.",
        answer: "targetcli",
        validAnswers: [
            "targetcli"
        ],
        rationale: "targetcli is the standard administration shell for the Linux-IO (LIO) in-kernel SCSI target subsystem."
    },
    {
        type: "FILL",
        text: "Enter the exact file path where the iSCSI initiator stores its unique IQN on SLES 15.",
        answer: "/etc/iscsi/initiatorname.iscsi",
        validAnswers: [
            "/etc/iscsi/initiatorname.iscsi"
        ],
        rationale: "/etc/iscsi/initiatorname.iscsi defines the 'InitiatorName=' IQN used by open-iscsi."
    },
    {
        type: "FILL",
        text: "Enter the exact command to display all currently active iSCSI sessions on an initiator host.",
        answer: "iscsiadm -m session",
        validAnswers: [
            "iscsiadm -m session",
            "iscsiadm --mode session"
        ],
        rationale: "'iscsiadm -m session' lists all established iSCSI sessions."
    },
    {
        type: "FILL",
        text: "Enter the exact /etc/fstab mount option required for filesystems hosted on remote iSCSI block devices.",
        answer: "_netdev",
        validAnswers: [
            "_netdev"
        ],
        rationale: "The '_netdev' option informs systemd that the device requires networking to be online before mounting and must be unmounted before networking stops."
    },
    {
        type: "FILL",
        text: "Enter the exact command to display detailed multipath topology, WWIDs, path groups, and path statuses on SLES 15.",
        answer: "multipath -ll",
        validAnswers: [
            "multipath -ll"
        ],
        rationale: "'multipath -ll' outputs the full multipath device map including WWIDs, path grouping policy, prioritizer, and path states."
    },
    {
        type: "FILL",
        text: "Enter the exact path to the primary Device Mapper Multipath configuration file.",
        answer: "/etc/multipath.conf",
        validAnswers: [
            "/etc/multipath.conf"
        ],
        rationale: "/etc/multipath.conf controls multipathd defaults, blacklists, device overrides, and custom multipath aliases."
    },
    {
        type: "FILL",
        text: "Enter the exact file path where targetcli saves the persistent LIO iSCSI target configuration.",
        answer: "/etc/target/saveconfig.json",
        validAnswers: [
            "/etc/target/saveconfig.json"
        ],
        rationale: "Running 'saveconfig' in targetcli writes the active LIO configuration to /etc/target/saveconfig.json."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to configure and export a block-backed LUN using targetcli on a SLES 15 LIO iSCSI target server.",
        items: [
            "Save the configuration with 'saveconfig' and enable targetcli.service",
            "Create a block backstore under /backstores/block pointing to /dev/vg_san/lv_lun0",
            "Create an iSCSI target IQN under /iscsi (which automatically creates tpg1)",
            "Map the backstore to a LUN under /iscsi/<iqn>/tpg1/luns/",
            "Add the client's initiator IQN under /iscsi/<iqn>/tpg1/acls/ and verify the listening portal"
        ],
        correct: [
            "Create a block backstore under /backstores/block pointing to /dev/vg_san/lv_lun0",
            "Create an iSCSI target IQN under /iscsi (which automatically creates tpg1)",
            "Map the backstore to a LUN under /iscsi/<iqn>/tpg1/luns/",
            "Add the client's initiator IQN under /iscsi/<iqn>/tpg1/acls/ and verify the listening portal",
            "Save the configuration with 'saveconfig' and enable targetcli.service"
        ],
        rationale: "In targetcli, you first define the backstore, create the target IQN and TPG, map the backstore as a LUN, add the initiator ACL (and verify the portal), and finally saveconfig and enable the target service."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to connect a SLES 15 iSCSI initiator to a remote target and mount a persistent filesystem.",
        items: [
            "Format the new block device and add an entry to /etc/fstab using its UUID and the _netdev option",
            "Verify /etc/iscsi/initiatorname.iscsi and ensure the target ACL permits that IQN",
            "Discover available targets using 'iscsiadm -m discovery -t st -p <target_ip>'",
            "Log in to the target using 'iscsiadm -m node -T <iqn> -p <target_ip> --login'",
            "Enable iscsi.service and verify the new block device appears via lsblk or 'iscsiadm -m session -P 3'"
        ],
        correct: [
            "Verify /etc/iscsi/initiatorname.iscsi and ensure the target ACL permits that IQN",
            "Discover available targets using 'iscsiadm -m discovery -t st -p <target_ip>'",
            "Log in to the target using 'iscsiadm -m node -T <iqn> -p <target_ip> --login'",
            "Enable iscsi.service and verify the new block device appears via lsblk or 'iscsiadm -m session -P 3'",
            "Format the new block device and add an entry to /etc/fstab using its UUID and the _netdev option"
        ],
        rationale: "First confirm the initiator IQN matches the target ACL, run SendTargets discovery, log in to the node, enable iscsi.service and confirm device detection, then format and persist the mount in /etc/fstab with _netdev."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to safely decommission and log out of a mounted iSCSI LUN on a SLES 15 initiator.",
        items: [
            "Delete the target node record from the open-iscsi database using 'iscsiadm -m node -o delete -T <iqn>'",
            "Remove or comment out the volume's entry in /etc/fstab",
            "Unmount the filesystem using 'umount /mnt/iscsi_data'",
            "Log out of the active iSCSI session using 'iscsiadm -m node -T <iqn> -p <portal> --logout'"
        ],
        correct: [
            "Unmount the filesystem using 'umount /mnt/iscsi_data'",
            "Remove or comment out the volume's entry in /etc/fstab",
            "Log out of the active iSCSI session using 'iscsiadm -m node -T <iqn> -p <portal> --logout'",
            "Delete the target node record from the open-iscsi database using 'iscsiadm -m node -o delete -T <iqn>'"
        ],
        rationale: "Always unmount the filesystem first, remove its fstab entry so it will not block future boots, log out of the active session cleanly, and then delete the node record if no longer needed."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to enable and verify Device Mapper Multipath I/O for a dual-path SAN LUN on SLES 15.",
        items: [
            "Enable and start multipathd.service using 'systemctl enable --now multipathd'",
            "Install the multipath-tools package and create or customize /etc/multipath.conf",
            "Verify the aggregated multipath device and active paths using 'multipath -ll'",
            "Create the filesystem on /dev/mapper/<alias_or_wwid> and mount it persistently"
        ],
        correct: [
            "Install the multipath-tools package and create or customize /etc/multipath.conf",
            "Enable and start multipathd.service using 'systemctl enable --now multipathd'",
            "Verify the aggregated multipath device and active paths using 'multipath -ll'",
            "Create the filesystem on /dev/mapper/<alias_or_wwid> and mount it persistently"
        ],
        rationale: "First ensure multipath-tools is installed and /etc/multipath.conf is configured, start and enable multipathd, confirm both paths are healthy under 'multipath -ll', and then format/mount the /dev/mapper/ device."
    },
    {
        type: "MATCHING",
        text: "Match each iSCSI component to its exact architectural role.",
        pairs: [
            { term: "Initiator", def: "Client host sending encapsulated SCSI commands over TCP/IP" },
            { term: "Target", def: "Storage server exposing block storage LUNs over the network" },
            { term: "Portal", def: "Network endpoint defined by an IP address and TCP port such as 3260" },
            { term: "IQN", def: "Globally unique naming identifier formatted as iqn.yyyy-mm.domain:id" }
        ],
        rationale: "The initiator is the client, the target is the storage server, the portal is the IP:port endpoint, and the IQN uniquely identifies both targets and initiators."
    },
    {
        type: "MATCHING",
        text: "Match each LIO backstore type to its underlying storage mechanism.",
        pairs: [
            { term: "block", def: "Exports raw local block devices such as disks, partitions, or LVM LVs directly" },
            { term: "fileio", def: "Exports a regular image file stored on an existing local filesystem" },
            { term: "pscsi", def: "Provides direct SCSI pass-through to physical SCSI hardware devices" },
            { term: "ramdisk", def: "Creates volatile in-memory block storage used for testing and benchmarking" }
        ],
        rationale: "block uses raw block devices, fileio uses filesystem files, pscsi passes through physical SCSI devices, and ramdisk allocates volatile RAM."
    },
    {
        type: "MATCHING",
        text: "Match each Device Mapper Multipath policy or parameter to its behavior.",
        pairs: [
            { term: "multibus", def: "Places all paths into one active path group for active-active load balancing" },
            { term: "failover", def: "Assigns one path per path group so only a single path handles I/O at a time" },
            { term: "group_by_prio", def: "Groups paths by priority value to support ALUA optimized and non-optimized paths" },
            { term: "user_friendly_names", def: "Maps hexadecimal WWIDs to readable names such as mpatha and mpathb" }
        ],
        rationale: "multibus load-balances across all paths, failover uses one active path at a time, group_by_prio groups ALUA paths by priority, and user_friendly_names assigns mpatha/mpathb aliases."
    },
    {
        type: "MATCHING",
        text: "Match each iscsiadm operational mode to the administrative task it performs.",
        pairs: [
            { term: "-m discovery", def: "Queries a target portal using SendTargets to find available target IQNs" },
            { term: "-m node", def: "Manages persistent target records and performs login, logout, or updates" },
            { term: "-m session", def: "Displays or rescans currently active iSCSI connections and LUN mappings" },
            { term: "-m iface", def: "Configures binding of iSCSI sessions to specific host network interfaces" }
        ],
        rationale: "iscsiadm operates in distinct modes: discovery finds targets, node manages saved target records and logins, session inspects active connections, and iface binds sessions to specific NICs."
    }
]);
