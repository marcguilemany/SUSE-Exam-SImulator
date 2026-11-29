// =============================================================================
// SECTION 6: CLUSTERED STORAGE (OCFS2, DLM, cLVM, DRBD)
// =============================================================================
// [Topic Overview]
// This section covers Active/Passive vs Active/Active shared storage, the
// Distributed Lock Manager (DLM), OCFS2 cluster filesystem administration,
// Clustered LVM with lvmlockd in SLE HA 15, Clustered MD RAID (cluster-md),
// and DRBD replication, resource management, and split-brain recovery.
// -----------------------------------------------------------------------------
//
// * Shared Storage Architectures (Active/Passive vs Active/Active, STONITH)
// * Distributed Lock Manager (ocf:pacemaker:controld, clone, port 21064, dlm_tool)
// * OCFS2 (mkfs.ocfs2, pcmk stack, fsck.ocfs2, tunefs.ocfs2, cloned Filesystem)
// * Clustered LVM (lvmlockd + dlm, vgcreate --shared, LVM-activate, system_id)
// * Clustered MD RAID (mdadm --bitmap=clustered, cluster-md, ocf:heartbeat:Raid1)
// * DRBD (Protocols A/B/C, Primary/Secondary vs Dual-Primary, drbdadm,
//         split-brain recovery, ocf:linbit:drbd Promotable Clone, /etc/drbd.d/)
//
// =============================================================================
window.loadTopic("Clustered Storage (OCFS2, DLM, cLVM, DRBD)", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "Why is it strictly unsafe to mount a standard local filesystem such as XFS or ext4 in read-write mode on two cluster nodes simultaneously over shared SAN storage?",
        options: [
            { text: "Local filesystems lack distributed locking and cluster-aware metadata coordination, causing rapid filesystem corruption", correct: true },
            { text: "The Linux kernel physically blocks mounting XFS on any iSCSI or Fibre Channel LUN", correct: false },
            { text: "XFS and ext4 do not support journaling on block devices larger than 2 TB", correct: false },
            { text: "Corosync automatically unmounts local filesystems whenever two nodes join the ring", correct: false }
        ],
        rationale: "Local filesystems cache metadata in each node's kernel memory without cluster-wide lock coordination. Concurrent read-write mounts from multiple nodes immediately corrupt metadata and user data."
    },
    {
        type: "SINGLE",
        text: "In an Active/Passive shared storage setup managed by Pacemaker, how can a standard XFS or ext4 filesystem safely be used on a shared SAN LUN?",
        options: [
            { text: "By ensuring only ONE node mounts the filesystem at any time, enforced by Pacemaker with working STONITH fencing", correct: true },
            { text: "By enabling the Distributed Lock Manager (DLM) on top of XFS", correct: false },
            { text: "By formatting the LUN with mkfs.xfs --cluster-stack=pcmk", correct: false },
            { text: "By mounting the filesystem read-write on all nodes with the 'sync' mount option", correct: false }
        ],
        rationale: "Active/Passive clusters can safely use local filesystems (XFS, ext4, Btrfs) on shared storage because Pacemaker guarantees exclusive single-node access and uses STONITH to fence unresponsive nodes before mounting elsewhere."
    },
    {
        type: "SINGLE",
        text: "Which OCF resource agent manages the Distributed Lock Manager (DLM) daemon (dlm_controld) in SLE HA 15?",
        options: [
            { text: "ocf:pacemaker:controld", correct: true },
            { text: "ocf:heartbeat:dlm_lockd", correct: false },
            { text: "ocf:suse:dlm", correct: false },
            { text: "ocf:linbit:controld", correct: false }
        ],
        rationale: "In SLE HA 15, DLM is managed by the ocf:pacemaker:controld resource agent, which must be configured as a clone resource so it runs on all nodes accessing clustered storage."
    },
    {
        type: "SINGLE",
        text: "Which network port must be allowed through the firewall between cluster nodes for DLM (Distributed Lock Manager) kernel lock communication?",
        options: [
            { text: "TCP/SCTP port 21064", correct: true },
            { text: "UDP port 5405", correct: false },
            { text: "TCP port 7788", correct: false },
            { text: "TCP port 3260", correct: false }
        ],
        rationale: "DLM communicates lock messages between cluster nodes over TCP or SCTP port 21064 (5405 is Corosync, 7788 is commonly DRBD, and 3260 is iSCSI)."
    },
    {
        type: "SINGLE",
        text: "Why MUST the 'ocf:pacemaker:controld' (DLM) resource be configured as a Clone resource rather than a standalone primitive?",
        options: [
            { text: "Because every node participating in clustered storage (OCFS2, lvmlockd, cluster-md) must run a local dlm_controld instance", correct: true },
            { text: "Because DLM requires a Promotable Clone with a single Master node", correct: false },
            { text: "Because Pacemaker rejects non-cloned ocf:pacemaker agents in the CIB", correct: false },
            { text: "Because DLM only replicates locks across nodes when clone-max is set to 1", correct: false }
        ],
        rationale: "DLM is a distributed lock manager: every node that mounts OCFS2, activates shared LVM VGs, or uses cluster-md must run its own local instance of dlm_controld."
    },
    {
        type: "SINGLE",
        text: "What happens to DLM lockspaces when a cluster node participating in OCFS2 or clustered LVM fails ungracefully and STONITH is NOT configured or fails?",
        options: [
            { text: "DLM freezes all lock operations indefinitely until fencing succeeds, preventing data corruption", correct: true },
            { text: "DLM automatically releases the failed node's locks after 10 seconds", correct: false },
            { text: "DLM converts all active mounts to read-only and continues without fencing", correct: false },
            { text: "DLM restarts Corosync on the surviving nodes to clear the lockspace", correct: false }
        ],
        rationale: "DLM relies on Pacemaker fencing to guarantee a failed node is completely dead before releasing its locks. Without successful STONITH, DLM halts lock recovery to protect shared storage integrity."
    },
    {
        type: "SINGLE",
        text: "Which command-line utility is used to inspect active DLM lockspaces, lock status, and daemon state on a SLE HA 15 node?",
        options: [
            { text: "dlm_tool status", correct: true },
            { text: "dlmctl --show", correct: false },
            { text: "crm_dlm -L", correct: false },
            { text: "lockspace --info", correct: false }
        ],
        rationale: "The 'dlm_tool' utility (with subcommands such as 'status', 'ls', 'lockdump', and 'dump') is the standard diagnostic tool for inspecting DLM lockspaces and daemon status."
    },
    {
        type: "SINGLE",
        text: "When formatting a shared block device with OCFS2 for use with a SLE HA 15 Pacemaker cluster, which cluster stack option must be specified in mkfs.ocfs2?",
        options: [
            { text: "--cluster-stack=pcmk", correct: true },
            { text: "--cluster-stack=o2cb", correct: false },
            { text: "--cluster-stack=cman", correct: false },
            { text: "--cluster-stack=corosync", correct: false }
        ],
        rationale: "SLE HA 15 integrates OCFS2 with Pacemaker and DLM using the 'pcmk' user-space cluster stack (--cluster-stack=pcmk), not the legacy standalone 'o2cb' stack."
    },
    {
        type: "SINGLE",
        text: "You are creating an OCFS2 filesystem on /dev/vg_shared/lv_data for a 4-node SLE HA 15 cluster named 'hacluster'. Which mkfs.ocfs2 command is correct?",
        options: [
            { text: "mkfs.ocfs2 -N 4 --cluster-stack=pcmk --cluster-name=hacluster /dev/vg_shared/lv_data", correct: true },
            { text: "mkfs.ocfs2 -n 4 --stack=o2cb /dev/vg_shared/lv_data", correct: false },
            { text: "mkfs.ocfs2 --nodes=4 --dlm=enable /dev/vg_shared/lv_data", correct: false },
            { text: "mkfs.ocfs2 -c 4 --cluster-stack=cman /dev/vg_shared/lv_data", correct: false }
        ],
        rationale: "In mkfs.ocfs2, -N specifies the number of node slots (concurrently mounting nodes), --cluster-stack=pcmk selects Pacemaker, and --cluster-name matches the Corosync cluster_name."
    },
    {
        type: "SINGLE",
        text: "Your SLE HA 15 cluster expands from 4 nodes to 6 nodes, and your existing OCFS2 filesystem was created with only 4 node slots (-N 4). Which command increases the number of OCFS2 node slots without reformatting?",
        options: [
            { text: "tunefs.ocfs2 -N 6 /dev/vg_shared/lv_data", correct: true },
            { text: "fsck.ocfs2 -N 6 /dev/vg_shared/lv_data", correct: false },
            { text: "resize2fs -N 6 /dev/vg_shared/lv_data", correct: false },
            { text: "ocfs2_hb_ctl -N 6 /dev/vg_shared/lv_data", correct: false }
        ],
        rationale: "tunefs.ocfs2 adjusts OCFS2 filesystem parameters on an unmounted volume, including increasing node slots (-N), resizing the filesystem (-S), or updating cluster stack info."
    },
    {
        type: "SINGLE",
        text: "Before running 'fsck.ocfs2 -f' to repair a corrupted OCFS2 filesystem, what prerequisite must be satisfied?",
        options: [
            { text: "The OCFS2 filesystem must be unmounted on ALL cluster nodes", correct: true },
            { text: "The OCFS2 filesystem must remain mounted read-write on the Designated Coordinator", correct: false },
            { text: "Corosync and Pacemaker must be completely uninstalled from all nodes", correct: false },
            { text: "DLM must be switched to the o2cb stack", correct: false }
        ],
        rationale: "Running fsck.ocfs2 on a mounted filesystem causes severe corruption. The OCFS2 volume must be cleanly unmounted across every node in the cluster first."
    },
    {
        type: "SINGLE",
        text: "Which command displays all OCFS2 volumes detected on a node along with which cluster nodes currently have each volume mounted?",
        options: [
            { text: "mounted.ocfs2 -f", correct: true },
            { text: "ocfs2_stat -m", correct: false },
            { text: "tunefs.ocfs2 -L", correct: false },
            { text: "dlm_tool mounts", correct: false }
        ],
        rationale: "'mounted.ocfs2 -d' lists detected OCFS2 devices and UUIDs, while 'mounted.ocfs2 -f' lists the nodes that currently have each OCFS2 filesystem mounted."
    },
    {
        type: "SINGLE",
        text: "When configuring an OCFS2 cloned Filesystem resource ('cl_ocfs2') that depends on a cloned DLM resource ('cl_dlm'), why should 'interleave=true' be set on the clone meta-attributes?",
        options: [
            { text: "It allows each node's local cl_ocfs2 instance to start as soon as that node's local cl_dlm instance is running, without waiting for cl_dlm on all other nodes", correct: true },
            { text: "It stripes OCFS2 data blocks across multiple SAN LUNs in RAID 0 fashion", correct: false },
            { text: "It forces cl_ocfs2 to mount on only one node at a time", correct: false },
            { text: "It disables DLM locking between nodes to improve write throughput", correct: false }
        ],
        rationale: "Setting interleave=true on dependent clones ensures per-node ordering: if node2 fails or restarts cl_dlm, only node2's cl_ocfs2 is affected, rather than restarting cl_ocfs2 on every healthy node."
    },
    {
        type: "SINGLE",
        text: "In SLE HA 15, which locking daemon replaces the legacy 'clvmd' daemon from SLE 11/12 for Clustered LVM?",
        options: [
            { text: "lvmlockd", correct: true },
            { text: "lvmetad", correct: false },
            { text: "sanlockd", correct: false },
            { text: "multipathd", correct: false }
        ],
        rationale: "In SLE HA 15, legacy clvmd is removed and replaced by lvmlockd, which coordinates LVM metadata and LV activation locks across nodes using DLM (or sanlock)."
    },
    {
        type: "SINGLE",
        text: "Which parameter must be set in /etc/lvm/lvm.conf on all cluster nodes to enable Clustered LVM with lvmlockd in SLE HA 15?",
        options: [
            { text: "use_lvmlockd = 1", correct: true },
            { text: "locking_type = 3", correct: false },
            { text: "use_clvmd = 1", correct: false },
            { text: "cluster_locking = dlm", correct: false }
        ],
        rationale: "In SLE 15 (LVM2 with lvmlockd), 'use_lvmlockd = 1' in /etc/lvm/lvm.conf enables lvmlockd support. Legacy 'locking_type = 3' was used for clvmd in older releases."
    },
    {
        type: "SINGLE",
        text: "Which command creates a new Clustered LVM Volume Group named 'vg_cluster' using lvmlockd and DLM on /dev/sdb?",
        options: [
            { text: "vgcreate --shared vg_cluster /dev/sdb", correct: true },
            { text: "vgcreate --clustered y vg_cluster /dev/sdb", correct: false },
            { text: "vgcreate --dlm vg_cluster /dev/sdb", correct: false },
            { text: "vgcreate --exclusive vg_cluster /dev/sdb", correct: false }
        ],
        rationale: "With lvmlockd in SLE 15, shared (clustered) volume groups are created using 'vgcreate --shared <vg_name> <pv>' (which defaults to --lock-type dlm when DLM is active)."
    },
    {
        type: "SINGLE",
        text: "Before activating logical volumes inside a shared volume group ('vg_cluster') managed by lvmlockd on a node, what LVM lockspace operation must occur on that node?",
        options: [
            { text: "vgchange --lock-start vg_cluster", correct: true },
            { text: "vgchange -cy vg_cluster", correct: false },
            { text: "lvchange --dlm-init vg_cluster", correct: false },
            { text: "pvscan --cache --lock vg_cluster", correct: false }
        ],
        rationale: "Each node must join the VG's DLM lockspace via 'vgchange --lock-start <vg>' before it can read/modify metadata or activate logical volumes in that shared VG."
    },
    {
        type: "SINGLE",
        text: "Which OCF resource agent is used in SLE HA 15 to activate and monitor LVM Volume Groups or Logical Volumes in both Active/Passive (system_id) and Active/Active (lvmlockd) clusters?",
        options: [
            { text: "ocf:heartbeat:LVM-activate", correct: true },
            { text: "ocf:pacemaker:clvmd", correct: false },
            { text: "ocf:suse:LVM2", correct: false },
            { text: "ocf:heartbeat:lvmlockd", correct: false }
        ],
        rationale: "ocf:heartbeat:LVM-activate replaces the legacy ocf:heartbeat:LVM agent in SLE HA 15 and supports vg_access_mode values including 'lvmlockd' and 'system_id'."
    },
    {
        type: "SINGLE",
        text: "You are configuring an 'ocf:heartbeat:LVM-activate' resource for a shared VG hosting an Active/Active OCFS2 filesystem on multiple nodes. Which parameters must be set on the LVM-activate primitive?",
        options: [
            { text: "vg_access_mode=lvmlockd and activation_mode=shared", correct: true },
            { text: "vg_access_mode=system_id and activation_mode=shared", correct: false },
            { text: "vg_access_mode=lvmlockd and activation_mode=exclusive", correct: false },
            { text: "vg_access_mode=clvmd and activation_mode=exclusive", correct: false }
        ],
        rationale: "An Active/Active OCFS2 filesystem requires the underlying LV to be active on multiple nodes simultaneously, which requires vg_access_mode=lvmlockd and activation_mode=shared (as a cloned resource)."
    },
    {
        type: "SINGLE",
        text: "In an Active/Passive SLE HA 15 cluster where an LVM Volume Group hosts an XFS filesystem (mounted on only one node at a time) WITHOUT using DLM or lvmlockd, which 'vg_access_mode' is recommended for 'ocf:heartbeat:LVM-activate'?",
        options: [
            { text: "system_id", correct: true },
            { text: "lvmlockd", correct: false },
            { text: "tagging", correct: false },
            { text: "clvmd", correct: false }
        ],
        rationale: "Using vg_access_mode=system_id (with system_id_source='uname' in lvm.conf) provides safe, lightweight Active/Passive LVM failover without requiring DLM or lvmlockd."
    },
    {
        type: "SINGLE",
        text: "What happens if you configure 'ocf:heartbeat:LVM-activate' with 'vg_access_mode=lvmlockd' and 'activation_mode=exclusive'?",
        options: [
            { text: "The LV is activated exclusively on a single node at a time while still allowing shared VG metadata locking across the cluster", correct: true },
            { text: "The LV is activated read-write on all nodes simultaneously", correct: false },
            { text: "DLM is automatically disabled for that volume group", correct: false },
            { text: "The volume group is converted into a DRBD resource", correct: false }
        ],
        rationale: "activation_mode=exclusive acquires an exclusive lvmlockd lock on the LV so only one node activates it at a time (ideal for an XFS/ext4 LV inside a shared VG)."
    },
    {
        type: "SINGLE",
        text: "Which prerequisite cluster resource must be running on every node BEFORE a Clustered MD RAID (cluster-md) array can be assembled and managed by Pacemaker?",
        options: [
            { text: "DLM (ocf:pacemaker:controld)", correct: true },
            { text: "DRBD (ocf:linbit:drbd)", correct: false },
            { text: "OCFS2 (ocf:heartbeat:Filesystem)", correct: false },
            { text: "iSCSI target (ocf:heartbeat:iSCSITarget)", correct: false }
        ],
        rationale: "Clustered MD RAID (cluster-md) uses DLM lockspaces to coordinate write-intent bitmaps and resynchronization across cluster nodes, so a cloned DLM resource is mandatory."
    },
    {
        type: "SINGLE",
        text: "When creating a Clustered MD RAID1 array with mdadm on shared storage in SLE HA 15, which option enables clustered write-intent bitmaps?",
        options: [
            { text: "--bitmap=clustered", correct: true },
            { text: "--cluster-stack=pcmk", correct: false },
            { text: "--shared=yes", correct: false },
            { text: "--lock-type=dlm", correct: false }
        ],
        rationale: "Clustered MD RAID requires '--bitmap=clustered' (and optionally '--nodes=N') during mdadm --create (or mdadm --grow --bitmap=clustered) to allocate per-node write-intent bitmaps coordinated via DLM."
    },
    {
        type: "SINGLE",
        text: "Which OCF resource agent manages a Clustered MD RAID1 array in a SLE HA 15 Pacemaker cluster?",
        options: [
            { text: "ocf:heartbeat:Raid1", correct: true },
            { text: "ocf:pacemaker:mdadm", correct: false },
            { text: "ocf:suse:ClusterMD", correct: false },
            { text: "ocf:heartbeat:MD-activate", correct: false }
        ],
        rationale: "The ocf:heartbeat:Raid1 resource agent assembles, monitors, and stops MD RAID arrays (including cluster-md RAID1 arrays when cloned)."
    },
    {
        type: "SINGLE",
        text: "In DRBD (Distributed Replicated Block Device), which replication protocol guarantees fully synchronous replication where a write is considered complete ONLY after it is written to BOTH local and remote disks?",
        options: [
            { text: "Protocol C", correct: true },
            { text: "Protocol A", correct: false },
            { text: "Protocol B", correct: false },
            { text: "Protocol D", correct: false }
        ],
        rationale: "DRBD Protocol C is fully synchronous: local write completion is reported only after both the local disk and the peer node's disk have confirmed the write, preventing data loss on node failure."
    },
    {
        type: "SINGLE",
        text: "How does DRBD Protocol A handle write acknowledgments?",
        options: [
            { text: "Asynchronous: a write is considered complete as soon as it is written to the local disk and placed in the local TCP send buffer", correct: true },
            { text: "Memory synchronous: a write is complete once received in the peer node's RAM buffer", correct: false },
            { text: "Fully synchronous: a write is complete only after both local and remote disks confirm persistence", correct: false },
            { text: "Quorum-based: a write requires acknowledgment from at least three peer nodes", correct: false }
        ],
        rationale: "Protocol A is asynchronous replication, commonly used over high-latency WAN links. Writes complete locally once persisted locally and queued in the local TCP send buffer."
    },
    {
        type: "SINGLE",
        text: "How does DRBD Protocol B differ from Protocol A and Protocol C?",
        options: [
            { text: "It is memory-synchronous: a write completes once written to local disk AND received in the remote node's memory buffer (before remote disk flush)", correct: true },
            { text: "It encrypts all replicated blocks using IPSec", correct: false },
            { text: "It replicates data only during scheduled cron windows", correct: false },
            { text: "It is required exclusively for Dual-Primary OCFS2 configurations", correct: false }
        ],
        rationale: "Protocol B (semi-synchronous / memory-synchronous) acknowledges a write once it hits the local disk and arrives in the peer's RAM buffer, without waiting for the peer's disk write."
    },
    {
        type: "SINGLE",
        text: "Which DRBD configuration directive is required inside the 'net' section to allow a DRBD resource to operate in Dual-Primary mode (for example, to host an Active/Active OCFS2 filesystem)?",
        options: [
            { text: "allow-two-primaries yes;", correct: true },
            { text: "dual-master enable;", correct: false },
            { text: "multi-primary true;", correct: false },
            { text: "shared-primary on;", correct: false }
        ],
        rationale: "By default, DRBD runs in Primary/Secondary mode. Enabling Dual-Primary mode requires 'allow-two-primaries yes;' (typically paired with Protocol C and a clustered filesystem like OCFS2)."
    },
    {
        type: "SINGLE",
        text: "Where are individual DRBD resource configuration files (*.res) and global defaults stored on SLE HA 15?",
        options: [
            { text: "/etc/drbd.d/", correct: true },
            { text: "/etc/corosync/drbd/", correct: false },
            { text: "/var/lib/drbd/conf/", correct: false },
            { text: "/usr/share/drbd/", correct: false }
        ],
        rationale: "DRBD uses /etc/drbd.conf as an entry point that includes /etc/drbd.d/global_common.conf and /etc/drbd.d/*.res resource definition files."
    },
    {
        type: "SINGLE",
        text: "When initializing a brand-new DRBD resource named 'r0' for the first time, which command creates the DRBD metadata on the backing block device?",
        options: [
            { text: "drbdadm create-md r0", correct: true },
            { text: "drbdadm init-meta r0", correct: false },
            { text: "drbdsetup format r0", correct: false },
            { text: "mkfs.drbd r0", correct: false }
        ],
        rationale: "'drbdadm create-md <resource>' initializes the internal or external DRBD metadata area on the backing disk before bringing the resource up with 'drbdadm up <resource>'."
    },
    {
        type: "SINGLE",
        text: "In a Pacemaker cluster managing DRBD via the 'ocf:linbit:drbd' resource agent, what resource type MUST be used so Pacemaker can manage Primary and Secondary roles?",
        options: [
            { text: "A Promotable Clone (ms / clone with promotable=true)", correct: true },
            { text: "A standard non-cloned primitive", correct: false },
            { text: "A non-promotable anonymous clone", correct: false },
            { text: "A resource group", correct: false }
        ],
        rationale: "DRBD has distinct Primary (Promoted/Master) and Secondary (Unpromoted/Slave) roles. Pacemaker manages this via a Promotable Clone (ms resource or clone with meta promotable=true) with notify=true."
    },
    {
        type: "SINGLE",
        text: "Why must the meta-attribute 'notify=true' be enabled on a Pacemaker Promotable Clone for 'ocf:linbit:drbd'?",
        options: [
            { text: "So the DRBD resource agent receives pre- and post-action notifications about peer state changes to maintain accurate promotion scores", correct: true },
            { text: "So DRBD sends email alerts to root on every block write", correct: false },
            { text: "So Pacemaker bypasses STONITH when DRBD loses connectivity", correct: false },
            { text: "So DRBD switches automatically from Protocol C to Protocol A during high load", correct: false }
        ],
        rationale: "The ocf:linbit:drbd agent relies on Pacemaker notify actions (notify=true) to track peer state transitions and update crm_master promotion scores safely."
    },
    {
        type: "SINGLE",
        text: "During manual DRBD split-brain recovery on a two-node cluster, you have designated node2 as the split-brain victim (whose data will be discarded and overwritten by node1). Which command sequence is run on node2?",
        options: [
            { text: "drbdadm secondary r0 && drbdadm disconnect r0 && drbdadm connect --discard-my-data r0", correct: true },
            { text: "drbdadm primary --force r0 && drbdadm invalidate-remote r0", correct: false },
            { text: "drbdadm create-md --force r0 && drbdadm down r0", correct: false },
            { text: "drbdadm verify --discard r0 && drbdadm primary r0", correct: false }
        ],
        rationale: "On the split-brain victim node, demote it to Secondary, ensure it is disconnected, and reconnect with '--discard-my-data'. On the surviving node, run 'drbdadm disconnect r0' (if needed) and 'drbdadm connect r0' to resync."
    },
    {
        type: "SINGLE",
        text: "To prevent DRBD split-brain in a Pacemaker cluster when the replication link fails while both nodes are still alive, which fencing handler script is configured in the DRBD 'handlers' section?",
        options: [
            { text: "/usr/lib/drbd/crm-fence-peer.sh (or crm-fence-peer.9.sh)", correct: true },
            { text: "/usr/sbin/stonith_admin --fence-drbd", correct: false },
            { text: "/usr/lib/ocf/resource.d/heartbeat/drbd-fence", correct: false },
            { text: "/etc/drbd.d/split-brain-auto.sh", correct: false }
        ],
        rationale: "With 'fencing resource-only;' (or 'resource-and-stonith;') in DRBD disk config, DRBD calls crm-fence-peer.sh to insert a Pacemaker location constraint preventing the outdated peer from being promoted."
    },
    {
        type: "SINGLE",
        text: "You run 'drbdadm status r0' on node1 and see 'role:Primary disk:UpToDate' locally, and 'peer-role:Secondary peer-disk:Inconsistent' with 'replication:SyncSource'. What does this indicate?",
        options: [
            { text: "node1 is the active Primary and is currently resynchronizing data blocks to the Secondary peer", correct: true },
            { text: "A split-brain has occurred and both nodes are in StandAlone state", correct: false },
            { text: "node1's local backing disk has failed and is operating diskless", correct: false },
            { text: "DRBD is paused because the peer node has been permanently removed", correct: false }
        ],
        rationale: "SyncSource with peer-disk:Inconsistent indicates normal initial or post-outage resynchronization from the UpToDate Primary (SyncSource) to the Secondary peer (SyncTarget)."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which two cluster components or resources are REQUIRED on every node before mounting an Active/Active OCFS2 filesystem over a Clustered LVM logical volume in SLE HA 15? (Select 2 options)",
        options: [
            { text: "A cloned DLM resource (ocf:pacemaker:controld)", correct: true },
            { text: "A cloned lvmlockd resource (ocf:heartbeat:lvmlockd) and cloned LVM-activate resource", correct: true },
            { text: "A legacy clvmd systemd service", correct: false },
            { text: "A standalone o2cb cluster service", correct: false }
        ],
        rationale: "In SLE HA 15, Active/Active OCFS2 on clustered LVM requires a cloned DLM resource, a cloned lvmlockd resource, and a cloned LVM-activate resource (with activation_mode=shared) below the cloned Filesystem resource."
    },
    {
        type: "MULTI",
        text: "Which two constraints must be configured between a cloned OCFS2 Filesystem resource ('cl_ocfs2') and a cloned DLM resource ('cl_dlm') in Pacemaker? (Select 2 options)",
        options: [
            { text: "A mandatory colocation constraint: colocation col_ocfs2_dlm inf: cl_ocfs2 cl_dlm", correct: true },
            { text: "A mandatory order constraint: order ord_dlm_ocfs2 Mandatory: cl_dlm cl_ocfs2", correct: true },
            { text: "An anti-colocation constraint keeping cl_ocfs2 off nodes running cl_dlm", correct: false },
            { text: "A Serialize order constraint with symmetrical=false", correct: false }
        ],
        rationale: "cl_ocfs2 must run on nodes where cl_dlm is running (colocation inf: cl_ocfs2 cl_dlm) and must start after cl_dlm starts and stop before cl_dlm stops (Mandatory order: cl_dlm cl_ocfs2)."
    },
    {
        type: "MULTI",
        text: "Which three tasks can be performed using 'tunefs.ocfs2' on an unmounted OCFS2 volume? (Select 3 options)",
        options: [
            { text: "Increase the number of node slots (-N)", correct: true },
            { text: "Resize the OCFS2 filesystem to fill an expanded block device (-S)", correct: true },
            { text: "Change the volume label (-L) or update the cluster stack (--update-cluster-stack)", correct: true },
            { text: "Convert an XFS filesystem in-place to OCFS2", correct: false },
            { text: "Repair corrupted inodes while the filesystem is mounted read-write", correct: false }
        ],
        rationale: "tunefs.ocfs2 modifies OCFS2 parameters such as node slots (-N), volume size (-S), label (-L), and cluster stack metadata on unmounted volumes."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe the difference between 'vg_access_mode=lvmlockd' and 'vg_access_mode=system_id' in 'ocf:heartbeat:LVM-activate'? (Select 2 options)",
        options: [
            { text: "lvmlockd supports Active/Active shared LV activation across multiple nodes using DLM", correct: true },
            { text: "system_id is designed for Active/Passive exclusive VG activation without requiring DLM or lvmlockd", correct: true },
            { text: "system_id allows simultaneous read-write OCFS2 mounts across all nodes", correct: false },
            { text: "lvmlockd eliminates the need for STONITH fencing on shared storage", correct: false }
        ],
        rationale: "lvmlockd enables clustered LVM with DLM (supporting both shared and exclusive LV activation), while system_id provides simple Active/Passive VG failover without DLM. Both require STONITH."
    },
    {
        type: "MULTI",
        text: "Which two commands are valid when administering a Clustered LVM Volume Group managed by lvmlockd? (Select 2 options)",
        options: [
            { text: "vgcreate --shared vg_data /dev/sdb", correct: true },
            { text: "vgchange --lock-start vg_data", correct: true },
            { text: "vgcreate --clvmd vg_data /dev/sdb", correct: false },
            { text: "systemctl enable clvmd.service", correct: false }
        ],
        rationale: "With lvmlockd in SLE 15, shared VGs are created with 'vgcreate --shared' and their lockspaces are started per node via 'vgchange --lock-start'."
    },
    {
        type: "MULTI",
        text: "Which two requirements apply when deploying a Clustered MD RAID1 (cluster-md) array in SLE HA 15? (Select 2 options)",
        options: [
            { text: "The array must be created or grown with '--bitmap=clustered'", correct: true },
            { text: "A cloned DLM resource (ocf:pacemaker:controld) must be active on all participating nodes", correct: true },
            { text: "Only RAID 5 and RAID 6 levels are supported for cluster-md in SLE HA 15", correct: false },
            { text: "DRBD must be installed underneath every cluster-md member disk", correct: false }
        ],
        rationale: "Clustered MD RAID in SLE HA 15 relies on DLM and '--bitmap=clustered' (supporting RAID1/RAID10 clustered arrays, not RAID 5/6)."
    },
    {
        type: "MULTI",
        text: "When configuring an Active/Passive DRBD resource ('ms_drbd') with an XFS filesystem ('fs_drbd') in Pacemaker, which two constraints are required so 'fs_drbd' mounts ONLY on the Primary DRBD node after promotion? (Select 2 options)",
        options: [
            { text: "colocation col_fs_drbd inf: fs_drbd ms_drbd:Master", correct: true },
            { text: "order ord_drbd_fs Mandatory: ms_drbd:promote fs_drbd:start", correct: true },
            { text: "colocation col_fs_drbd inf: ms_drbd:Master fs_drbd", correct: false },
            { text: "order ord_drbd_fs Optional: fs_drbd:start ms_drbd:promote", correct: false }
        ],
        rationale: "fs_drbd must be colocated WITH the Master/Promoted role of ms_drbd (fs_drbd listed first) and ordered to start strictly after ms_drbd is promoted (ms_drbd:promote before fs_drbd:start)."
    },
    {
        type: "MULTI",
        text: "Which two DRBD configuration settings are required or strongly recommended when running DRBD in Dual-Primary mode with OCFS2? (Select 2 options)",
        options: [
            { text: "protocol C; (synchronous replication)", correct: true },
            { text: "allow-two-primaries yes; in the net section", correct: true },
            { text: "protocol A; (asynchronous replication)", correct: false },
            { text: "fencing dont-care; to disable peer fencing", correct: false }
        ],
        rationale: "Dual-Primary DRBD requires 'allow-two-primaries yes;' and synchronous replication ('protocol C;') along with proper fencing and a cluster-aware filesystem like OCFS2."
    },
    {
        type: "MULTI",
        text: "Which two indicators in 'drbdadm status' or kernel logs confirm that a DRBD split-brain has occurred? (Select 2 options)",
        options: [
            { text: "Both nodes report connection state 'StandAlone' after a network partition heals", correct: true },
            { text: "Kernel logs (dmesg / journalctl) report 'Split-Brain detected, dropping connection!'", correct: true },
            { text: "Both nodes report 'Connected' and 'UpToDate/UpToDate'", correct: false },
            { text: "One node reports 'SyncSource' while the other reports 'SyncTarget'", correct: false }
        ],
        rationale: "When DRBD detects diverging data generations (split-brain), it drops the network link, logs 'Split-Brain detected, dropping connection!', and leaves the resource in StandAlone state."
    },
    {
        type: "MULTI",
        text: "Which two statements are true about managing DRBD with Pacemaker in SLE HA 15? (Select 2 options)",
        options: [
            { text: "The drbd.service systemd unit should be disabled at boot so Pacemaker controls starting and stopping DRBD", correct: true },
            { text: "The ocf:linbit:drbd clone should have meta-attribute 'notify=true'", correct: true },
            { text: "drbd.service must be enabled in systemd so both nodes promote to Primary before Corosync starts", correct: false },
            { text: "DRBD replaces the need for Corosync quorum in a 2-node cluster", correct: false }
        ],
        rationale: "Cluster-managed resources must never be enabled in systemd (Pacemaker must own their lifecycle), and ocf:linbit:drbd requires notify=true on its Promotable Clone."
    },
    {
        type: "MULTI",
        text: "Which two layers in a SLE HA 15 Active/Active clustered storage stack directly rely on DLM (ocf:pacemaker:controld) for lock coordination? (Select 2 options)",
        options: [
            { text: "OCFS2 (Oracle Cluster File System 2)", correct: true },
            { text: "Clustered LVM via lvmlockd", correct: true },
            { text: "Standard XFS in an Active/Passive failover group", correct: false },
            { text: "IPaddr2 virtual IP resources", correct: false }
        ],
        rationale: "OCFS2, lvmlockd (Clustered LVM), and cluster-md all depend on DLM lockspaces to coordinate cluster-wide access. Standard Active/Passive XFS and IPaddr2 do not use DLM."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "What OCF resource agent (full provider:type format) manages the Distributed Lock Manager (DLM) daemon in SLE HA 15?",
        answer: "ocf:pacemaker:controld",
        validAnswers: ["ocf:pacemaker:controld", "pacemaker:controld"],
        rationale: "ocf:pacemaker:controld manages dlm_controld and must be configured as a clone resource on all nodes using clustered storage."
    },
    {
        type: "FILL",
        text: "What TCP/SCTP port number does DLM use for inter-node lock communication?",
        answer: "21064",
        validAnswers: ["21064", "21064/tcp", "21064/sctp"],
        rationale: "DLM listens on TCP/SCTP port 21064 for kernel-to-kernel lock communication between cluster nodes."
    },
    {
        type: "FILL",
        text: "What cluster stack name must be passed to 'mkfs.ocfs2 --cluster-stack=<name>' when formatting an OCFS2 filesystem for SLE HA 15?",
        answer: "pcmk",
        validAnswers: ["pcmk"],
        rationale: "SLE HA 15 uses the 'pcmk' (Pacemaker) user-space cluster stack for OCFS2 rather than the legacy 'o2cb' stack."
    },
    {
        type: "FILL",
        text: "What LVM locking daemon replaces legacy 'clvmd' in SLE HA 15 for Clustered LVM?",
        answer: "lvmlockd",
        validAnswers: ["lvmlockd"],
        rationale: "lvmlockd coordinates LVM metadata and LV activation locks across cluster nodes using DLM in SLE 15."
    },
    {
        type: "FILL",
        text: "What OCF resource agent (full provider:type format) is used in SLE HA 15 to activate and monitor LVM Volume Groups or Logical Volumes with lvmlockd or system_id?",
        answer: "ocf:heartbeat:LVM-activate",
        validAnswers: ["ocf:heartbeat:LVM-activate", "heartbeat:LVM-activate"],
        rationale: "ocf:heartbeat:LVM-activate is the modern SLE 15 LVM resource agent supporting vg_access_mode=lvmlockd and vg_access_mode=system_id."
    },
    {
        type: "FILL",
        text: "What mdadm option value is passed to '--bitmap=' when creating a Clustered MD RAID (cluster-md) array?",
        answer: "clustered",
        validAnswers: ["clustered", "--bitmap=clustered"],
        rationale: "Passing '--bitmap=clustered' to mdadm allocates per-node write-intent bitmaps synchronized via DLM."
    },
    {
        type: "FILL",
        text: "Which DRBD replication protocol (single letter) provides fully synchronous replication, confirming writes only after both local and remote disks have persisted the data?",
        answer: "C",
        validAnswers: ["C", "Protocol C"],
        rationale: "DRBD Protocol C is fully synchronous and guarantees zero data loss on single-node failure."
    },
    {
        type: "FILL",
        text: "What 'drbdadm connect' option is used on the split-brain victim node to discard its diverging writes and resynchronize from the surviving peer?",
        answer: "--discard-my-data",
        validAnswers: ["--discard-my-data", "discard-my-data"],
        rationale: "Running 'drbdadm connect --discard-my-data <res>' on the Secondary victim node resolves split-brain by allowing the surviving peer to overwrite its blocks."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Place the following resources in the exact bottom-to-top START order required for an Active/Active OCFS2 filesystem hosted on a Clustered LVM logical volume in SLE HA 15.",
        items: [
            "Start cloned DLM resource (ocf:pacemaker:controld)",
            "Start cloned lvmlockd resource (ocf:heartbeat:lvmlockd)",
            "Start cloned LVM-activate resource (activation_mode=shared)",
            "Start cloned OCFS2 Filesystem resource (ocf:heartbeat:Filesystem)"
        ],
        correct: [
            "Start cloned DLM resource (ocf:pacemaker:controld)",
            "Start cloned lvmlockd resource (ocf:heartbeat:lvmlockd)",
            "Start cloned LVM-activate resource (activation_mode=shared)",
            "Start cloned OCFS2 Filesystem resource (ocf:heartbeat:Filesystem)"
        ],
        rationale: "DLM must start first, then lvmlockd (which uses DLM), then LVM-activate (which starts the VG lockspace and activates the shared LV), and finally the OCFS2 Filesystem mounts on top."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to initialize and perform the first full synchronization of a new DRBD resource named 'r0' between node1 (initial Primary) and node2.",
        items: [
            "Create the /etc/drbd.d/r0.res configuration file identically on both node1 and node2",
            "Run drbdadm create-md r0 on both node1 and node2 to initialize metadata",
            "Run drbdadm up r0 on both node1 and node2 to attach disks and connect peers",
            "Run drbdadm primary --force r0 on node1 to start initial block synchronization"
        ],
        correct: [
            "Create the /etc/drbd.d/r0.res configuration file identically on both node1 and node2",
            "Run drbdadm create-md r0 on both node1 and node2 to initialize metadata",
            "Run drbdadm up r0 on both node1 and node2 to attach disks and connect peers",
            "Run drbdadm primary --force r0 on node1 to start initial block synchronization"
        ],
        rationale: "Configure identical .res files on both nodes, initialize metadata with create-md, bring up the resource on both nodes, and force-promote one node to Primary to begin initial sync."
    },
    {
        type: "ORDER",
        text: "Order the manual steps to recover from a DRBD split-brain on resource 'r0' where node1 is the survivor (keep data) and node2 is the victim (discard data).",
        items: [
            "On node2 (victim), run drbdadm secondary r0 and drbdadm disconnect r0",
            "On node2 (victim), run drbdadm connect --discard-my-data r0",
            "On node1 (survivor), run drbdadm disconnect r0 (if needed) followed by drbdadm connect r0",
            "Verify with drbdadm status r0 that resynchronization completes and both disks reach UpToDate"
        ],
        correct: [
            "On node2 (victim), run drbdadm secondary r0 and drbdadm disconnect r0",
            "On node2 (victim), run drbdadm connect --discard-my-data r0",
            "On node1 (survivor), run drbdadm disconnect r0 (if needed) followed by drbdadm connect r0",
            "Verify with drbdadm status r0 that resynchronization completes and both disks reach UpToDate"
        ],
        rationale: "Demote and disconnect the victim, instruct it to discard its data on reconnect, reconnect the survivor to push authoritative blocks, and verify UpToDate status."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to prepare and format a new Clustered LVM Volume Group and OCFS2 filesystem on a shared SAN disk (/dev/sdb) in SLE HA 15.",
        items: [
            "Enable use_lvmlockd = 1 in /etc/lvm/lvm.conf on all nodes and ensure cloned DLM and lvmlockd are running",
            "Create the shared volume group with vgcreate --shared vg_ocfs2 /dev/sdb",
            "Start the VG lockspace on nodes (vgchange --lock-start vg_ocfs2) and create the logical volume with lvcreate",
            "Format the logical volume using mkfs.ocfs2 --cluster-stack=pcmk and configure the cloned Filesystem resource"
        ],
        correct: [
            "Enable use_lvmlockd = 1 in /etc/lvm/lvm.conf on all nodes and ensure cloned DLM and lvmlockd are running",
            "Create the shared volume group with vgcreate --shared vg_ocfs2 /dev/sdb",
            "Start the VG lockspace on nodes (vgchange --lock-start vg_ocfs2) and create the logical volume with lvcreate",
            "Format the logical volume using mkfs.ocfs2 --cluster-stack=pcmk and configure the cloned Filesystem resource"
        ],
        rationale: "Configure lvmlockd and start DLM/lvmlockd first, then create the shared VG, start its lockspace and carve out the LV, and finally format with mkfs.ocfs2 using the pcmk stack."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each OCF resource agent with the clustered storage component it manages in SLE HA 15.",
        pairs: [
            { term: "ocf:pacemaker:controld", def: "Manages the Distributed Lock Manager (DLM) daemon across cluster nodes" },
            { term: "ocf:heartbeat:LVM-activate", def: "Activates and monitors LVM volume groups or logical volumes via lvmlockd or system_id" },
            { term: "ocf:heartbeat:Raid1", def: "Assembles and monitors MD RAID1 and cluster-md arrays" },
            { term: "ocf:linbit:drbd", def: "Manages DRBD replicated block devices as a Promotable Clone" }
        ],
        rationale: "Knowing the exact OCF provider and agent name for DLM, LVM-activate, Raid1, and DRBD is essential for SLE HA 15 exam configurations."
    },
    {
        type: "MATCHING",
        text: "Match each OCFS2 administration utility with its exact function.",
        pairs: [
            { term: "mkfs.ocfs2", def: "Formats a block device with an OCFS2 filesystem and sets node slots and cluster stack" },
            { term: "tunefs.ocfs2", def: "Modifies parameters such as node slots or size on an existing unmounted OCFS2 volume" },
            { term: "fsck.ocfs2", def: "Checks and repairs filesystem metadata inconsistencies on an unmounted OCFS2 volume" },
            { term: "mounted.ocfs2", def: "Lists detected OCFS2 devices and displays which cluster nodes have them mounted" }
        ],
        rationale: "OCFS2 provides dedicated tools for creation (mkfs.ocfs2), tuning (tunefs.ocfs2), repair (fsck.ocfs2), and mount visibility (mounted.ocfs2)."
    },
    {
        type: "MATCHING",
        text: "Match each DRBD replication protocol or mode with its technical description.",
        pairs: [
            { term: "Protocol A", def: "Asynchronous replication completing once written locally and queued in TCP send buffer" },
            { term: "Protocol B", def: "Memory-synchronous replication completing once received in peer RAM buffer" },
            { term: "Protocol C", def: "Fully synchronous replication completing only after both local and remote disks confirm write" },
            { term: "Dual-Primary mode", def: "Allows both peer nodes to hold the Primary role simultaneously for clustered filesystems" }
        ],
        rationale: "DRBD supports Protocols A, B, and C for latency vs durability trade-offs, plus Primary/Secondary or Dual-Primary topologies."
    },
    {
        type: "MATCHING",
        text: "Match each Clustered LVM / LVM-activate concept in SLE HA 15 with its role.",
        pairs: [
            { term: "lvmlockd", def: "Daemon coordinating shared LVM metadata and activation locks via DLM in SLE 15" },
            { term: "vgcreate --shared", def: "Creates a clustered LVM volume group enabled for lvmlockd lockspaces" },
            { term: "activation_mode=shared", def: "Allows a logical volume to be activated concurrently on multiple nodes for OCFS2" },
            { term: "vg_access_mode=system_id", def: "Provides lightweight Active/Passive LVM failover without requiring DLM or lvmlockd" }
        ],
        rationale: "SLE HA 15 replaces legacy clvmd with lvmlockd for Active/Active shared LVM and recommends system_id for Active/Passive LVM."
    },
    {
        type: "MATCHING",
        text: "Match each DRBD command or state with its meaning.",
        pairs: [
            { term: "drbdadm create-md", def: "Initializes DRBD metadata structures on the backing storage device" },
            { term: "drbdadm status", def: "Displays current local and peer roles, disk states, and replication status" },
            { term: "StandAlone", def: "Connection state indicating DRBD dropped the link, often due to a split-brain" },
            { term: "crm-fence-peer.sh", def: "DRBD fencing handler that adds a Pacemaker constraint to block an outdated peer" }
        ],
        rationale: "Effective DRBD administration requires familiarity with metadata initialization, status inspection, split-brain states, and Pacemaker fencing integration."
    }
]);
