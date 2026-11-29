// =============================================================================
// SECTION 4: DISTRIBUTED STORAGE WITH LONGHORN
// =============================================================================
// [Topic Overview]
// This section covers SUSE Storage (Longhorn) inside SUSE Virtualization
// (Harvester HCI), including Longhorn control and data plane architecture,
// adding and managing extra disks on Harvester hosts, custom StorageClasses,
// volume encryption, storage tiering, volume lifecycle operations, and
// degraded/faulted volume recovery.
// -----------------------------------------------------------------------------
//
// * Longhorn Architecture in Harvester
//   - Longhorn Manager, Engine, Replicas, Instance Manager, CSI Driver
//
// * Host Disk Management
//   - Adding extra disks (Host -> Edit Config -> Storage), BlockDevice CRD,
//     disk/node tags, scheduling enabled/disabled, eviction requested
//
// * StorageClasses & Volume Encryption
//   - harvester-longhorn, numberOfReplicas, dataLocality (disabled,
//     best-effort, strict-local), staleReplicaTimeout, disk/node selectors,
//     LUKS volume encryption (crypto)
//
// * Volume Lifecycle Operations
//   - Creating, attaching/detaching, resizing/expanding, cloning, exporting
//     volume to VM image
//
// * Storage Tiering
//   - Separating NVMe/SSD and HDD pools via disk tags and StorageClasses
//
// * Rebuild & Degraded Volume Recovery
//   - Healthy/Degraded/Faulted states, automatic rebuilds, replica eviction,
//     auto-balance, and faulted volume salvage
//
// =============================================================================
window.loadTopic("Distributed Storage with Longhorn", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "In SUSE Virtualization (Harvester), how does Longhorn's microservice architecture isolate storage operations for each Virtual Machine disk volume?",
        options: [
            { text: "Each attached volume gets its own dedicated Longhorn Engine controller process that synchronously replicates writes to multiple Replica processes across nodes", correct: true },
            { text: "A single monolithic storage daemon on the first control-plane node handles all I/O for every VM volume in the cluster", correct: false },
            { text: "Longhorn relies on an external NFS server to coordinate locking across all VM disks", correct: false },
            { text: "Each VM directly formats raw physical drives on remote hosts over SSHFS", correct: false }
        ],
        rationale: "Longhorn follows a microservice-per-volume model: every attached volume has its own Engine process that exposes a block device and synchronously replicates data to distributed Replica processes across cluster nodes."
    },
    {
        type: "SINGLE",
        text: "Which Longhorn component runs as a DaemonSet on every Harvester node, manages Longhorn CRDs, and orchestrates volume attachment, replica scheduling, and lifecycle API calls?",
        options: [
            { text: "Longhorn Manager (longhorn-manager)", correct: true },
            { text: "Longhorn Share Manager (share-manager)", correct: false },
            { text: "Longhorn UI (longhorn-ui)", correct: false },
            { text: "Harvester Webhook (harvester-webhook)", correct: false }
        ],
        rationale: "The longhorn-manager DaemonSet runs on every node in the longhorn-system namespace, watches Longhorn CRDs, communicates with the Kubernetes API server, and orchestrates engines and replicas."
    },
    {
        type: "SINGLE",
        text: "What is the role of the Longhorn Instance Manager pod running on each Harvester node?",
        options: [
            { text: "It hosts and manages the lifecycle of Longhorn Engine and Replica processes for volumes running on that node", correct: true },
            { text: "It serves the Harvester web dashboard over HTTPS port 443", correct: false },
            { text: "It manages DHCP leases and VLAN tagging for guest VM network interfaces", correct: false },
            { text: "It converts uploaded QCOW2 files into Kubernetes ConfigMaps", correct: false }
        ],
        rationale: "The Instance Manager consolidates Longhorn Engine and Replica processes into a lightweight pod per node, drastically reducing Kubernetes pod overhead while maintaining per-volume engine isolation."
    },
    {
        type: "SINGLE",
        text: "Which component bridges Kubernetes PersistentVolumeClaim (PVC) requests from KubeVirt/Harvester to Longhorn's backend volume creation and node attachment operations?",
        options: [
            { text: "Longhorn CSI Driver (driver.longhorn.io)", correct: true },
            { text: "Longhorn Backing Image Manager", correct: false },
            { text: "KubeVirt virt-handler", correct: false },
            { text: "Node Disk Manager (NDM)", correct: false }
        ],
        rationale: "The Longhorn CSI Driver (provisioner: driver.longhorn.io) implements the Kubernetes Container Storage Interface to dynamically provision, attach, mount, resize, snapshot, and delete Longhorn volumes."
    },
    {
        type: "SINGLE",
        text: "In which Kubernetes namespace are Longhorn's core system pods (longhorn-manager, instance-manager, longhorn-csi-plugin) deployed inside a Harvester cluster?",
        options: [
            { text: "longhorn-system", correct: true },
            { text: "harvester-storage", correct: false },
            { text: "kube-storage", correct: false },
            { text: "cattle-longhorn", correct: false }
        ],
        rationale: "Harvester deploys Longhorn in the standard longhorn-system namespace, while Harvester's own controllers reside in harvester-system."
    },
    {
        type: "SINGLE",
        text: "Which Harvester component automatically discovers unformatted physical disks attached to Harvester nodes and exposes them as Kubernetes BlockDevice resources?",
        options: [
            { text: "Harvester Node Disk Manager (harvester-node-disk-manager)", correct: true },
            { text: "Longhorn Instance Manager", correct: false },
            { text: "RKE2 Containerd Snapshotter", correct: false },
            { text: "KubeVirt CDI Importer", correct: false }
        ],
        rationale: "Harvester Node Disk Manager (NDM) runs as a DaemonSet on every host, monitors udev for physical block devices, and creates BlockDevice CRDs so administrators can add extra disks from the Harvester UI."
    },
    {
        type: "SINGLE",
        text: "Where in the Harvester web UI do you navigate to add a newly installed physical NVMe or SSD drive to a specific Harvester host for Longhorn storage?",
        options: [
            { text: "Hosts -> select the host -> Edit Config -> Storage -> Add Disk", correct: true },
            { text: "Volumes -> Create -> Attach Physical Block Device", correct: false },
            { text: "Advanced -> StorageClasses -> Add Host Disk", correct: false },
            { text: "Dashboard -> Cluster Capacity -> Scan PCI Bus", correct: false }
        ],
        rationale: "Extra disks are added per host via Hosts -> Edit Config -> Storage -> Add Disk, where NDM lists available unmounted block devices for provisioning into Longhorn."
    },
    {
        type: "SINGLE",
        text: "When you add an extra disk to a Harvester host via the UI with 'Provision' enabled, how does Harvester prepare the disk for Longhorn?",
        options: [
            { text: "Node Disk Manager formats the disk (ext4 by default), mounts it under /var/lib/harvester/extra-disks/, and registers it with Longhorn", correct: true },
            { text: "Harvester adds the disk to a host-level mdadm RAID-5 array across all nodes", correct: false },
            { text: "Harvester creates a ZFS zpool named harvester-tank and shares it over NFS", correct: false },
            { text: "Longhorn writes directly to the unformatted partition table without mounting a filesystem", correct: false }
        ],
        rationale: "For the default Longhorn V1 data engine, NDM formats the newly added block device with ext4, mounts it persistently under /var/lib/harvester/extra-disks/<uuid>, and registers the mount path as a schedulable Longhorn disk."
    },
    {
        type: "SINGLE",
        text: "You plan to physically replace a failing SSD on a Harvester host. Before removing the disk from the host's Storage configuration, what two settings should you configure on that disk in Host -> Edit Config -> Storage?",
        options: [
            { text: "Set Enable Scheduling to False and set Eviction Requested to True", correct: true },
            { text: "Set Enable Scheduling to True and delete the host's Node object", correct: false },
            { text: "Set Storage Reserved to 0 GiB and reboot the node immediately", correct: false },
            { text: "Remove all Disk Tags and set dataLocality to strict-local", correct: false }
        ],
        rationale: "Disabling scheduling prevents new replicas from landing on the failing disk, while setting Eviction Requested to True instructs Longhorn to migrate existing replicas off that disk to healthy disks/nodes before removal."
    },
    {
        type: "SINGLE",
        text: "What does the 'Storage Reserved' parameter control on a Harvester host disk configured for Longhorn?",
        options: [
            { text: "The amount of disk space reserved for the host OS or non-Longhorn data that Longhorn will not schedule replicas into", correct: true },
            { text: "The minimum size of any single VM volume that can be created on that disk", correct: false },
            { text: "The amount of RAM pinned to the Longhorn Instance Manager pod", correct: false },
            { text: "The percentage of disk space permanently locked for VM swap files", correct: false }
        ],
        rationale: "Storage Reserved tells Longhorn to leave a specified capacity unused on that disk (important especially on the root/OS disk where /var/lib/harvester/defaultdisk shares space with the OS and container images)."
    },
    {
        type: "SINGLE",
        text: "What is the name of the default StorageClass preconfigured in SUSE Virtualization (Harvester) for VM volumes?",
        options: [
            { text: "harvester-longhorn", correct: true },
            { text: "longhorn-default-v1", correct: false },
            { text: "suse-hci-block", correct: false },
            { text: "kubevirt-local-path", correct: false }
        ],
        rationale: "Harvester creates and marks harvester-longhorn as the default StorageClass, using the driver.longhorn.io provisioner with migratable enabled for KubeVirt live migration."
    },
    {
        type: "SINGLE",
        text: "Why does the default harvester-longhorn StorageClass include the parameter migratable: 'true'?",
        options: [
            { text: "It allows Longhorn to attach a ReadWriteMany (RWX) block volume simultaneously to source and target nodes during KubeVirt VM live migration", correct: true },
            { text: "It automatically migrates cold data from NVMe disks to S3 object storage", correct: false },
            { text: "It enables live migration of VMs even when a physical PCI GPU is passed through", correct: false },
            { text: "It converts the StorageClass from Longhorn to NFSv4 during upgrades", correct: false }
        ],
        rationale: "KubeVirt live migration requires the VM's block volume to be briefly attached on both the source and destination hosts simultaneously. Setting migratable: 'true' on Longhorn block volumes enables this capability."
    },
    {
        type: "SINGLE",
        text: "Which StorageClass parameter determines how many full copies of a volume's data Longhorn maintains across different nodes for high availability?",
        options: [
            { text: "numberOfReplicas", correct: true },
            { text: "replicaCountLimit", correct: false },
            { text: "redundancyFactor", correct: false },
            { text: "minAvailableCopies", correct: false }
        ],
        rationale: "The numberOfReplicas parameter in a Longhorn StorageClass (default 3 in multi-node clusters) defines the target number of synchronous data replicas maintained for each volume."
    },
    {
        type: "SINGLE",
        text: "When configuring dataLocality in a Harvester Longhorn StorageClass, what behavior does 'best-effort' provide?",
        options: [
            { text: "Longhorn tries to keep at least one replica on the same node as the running VM to reduce read latency, but still allows the VM to run if a local replica cannot be scheduled", correct: true },
            { text: "Longhorn strictly refuses to start the VM unless the sole replica resides on the local node", correct: false },
            { text: "Longhorn places all replicas on remote nodes and forbids any replica on the VM's host node", correct: false },
            { text: "Longhorn disables synchronous replication and caches all writes in host RAM", correct: false }
        ],
        rationale: "dataLocality: best-effort balances read performance with high availability by preferring a local replica on the workload's node without blocking scheduling or failover when local space is unavailable."
    },
    {
        type: "SINGLE",
        text: "What is a mandatory restriction when setting dataLocality to 'strict-local' in a Longhorn StorageClass?",
        options: [
            { text: "numberOfReplicas must be set to 1, and the volume cannot be live-migrated to another node", correct: true },
            { text: "numberOfReplicas must be set to at least 3 across three failure domains", correct: false },
            { text: "The volume must use LUKS encryption with an external HashiCorp Vault KMS", correct: false },
            { text: "The volume can only be attached to Windows VMs over a SATA bus", correct: false }
        ],
        rationale: "strict-local enforces that data resides exclusively on the local node (numberOfReplicas: 1) for lowest possible I/O latency, which sacrifices cross-node replication and live migration."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of the staleReplicaTimeout parameter (specified in minutes) in a Longhorn StorageClass?",
        options: [
            { text: "It defines how long Longhorn waits before automatically cleaning up a failed/disconnected replica and scheduling a fresh rebuild", correct: true },
            { text: "It defines the maximum idle time before an unattached volume is permanently deleted", correct: false },
            { text: "It sets the timeout for downloading a QCOW2 image from an external HTTP server", correct: false },
            { text: "It specifies how often Longhorn flushes dirty pages from guest RAM to disk", correct: false }
        ],
        rationale: "staleReplicaTimeout controls how long Longhorn retains a failed replica's data (in case the node returns quickly and can reuse existing blocks) before deleting the stale replica and rebuilding it elsewhere."
    },
    {
        type: "SINGLE",
        text: "How do you configure Storage Tiering in Harvester so that high-performance database VMs use NVMe disks while archival VMs use HDD disks?",
        options: [
            { text: "Assign disk tags (such as nvme and hdd) to the respective host disks and create separate StorageClasses using the diskSelector parameter", correct: true },
            { text: "Place NVMe hosts and HDD hosts in completely separate Kubernetes namespaces", correct: false },
            { text: "Rename the physical block devices in /dev to /dev/fast0 and /dev/slow0", correct: false },
            { text: "Set dataLocality to strict-local for NVMe and disabled for HDD", correct: false }
        ],
        rationale: "Storage tiering in Harvester/Longhorn is implemented by tagging disks (e.g., nvme, ssd, hdd) under Host -> Edit Config -> Storage and creating custom StorageClasses whose diskSelector matches those tags."
    },
    {
        type: "SINGLE",
        text: "You create a custom StorageClass with diskSelector: 'nvme,fast'. How does Longhorn evaluate multiple comma-separated tags in diskSelector?",
        options: [
            { text: "Logical AND: a disk must have BOTH the 'nvme' tag and the 'fast' tag to be eligible for replica scheduling", correct: true },
            { text: "Logical OR: a disk with either 'nvme' or 'fast' is eligible for replica scheduling", correct: false },
            { text: "Priority order: Longhorn uses 'nvme' first and falls back to 'fast' when full", correct: false },
            { text: "Exclusion: Longhorn schedules on 'nvme' disks while excluding any disk tagged 'fast'", correct: false }
        ],
        rationale: "Longhorn treats multiple tags in diskSelector and nodeSelector as a logical AND condition; every listed tag must be present on the target disk or node."
    },
    {
        type: "SINGLE",
        text: "How does Harvester implement Volume Encryption at rest for Longhorn volumes?",
        options: [
            { text: "By creating a StorageClass with encrypted: 'true' and referencing a Kubernetes Secret containing a CRYPTO_KEY_VALUE used by dm-crypt/LUKS", correct: true },
            { text: "By enabling TLS 1.3 on the Harvester web UI ingress controller", correct: false },
            { text: "By forcing every guest OS to run BitLocker or LUKS inside the VM via Cloud-Init", correct: false },
            { text: "By encrypting only the etcd database while leaving Longhorn replica files in plaintext", correct: false }
        ],
        rationale: "Longhorn supports CSI-level block encryption using Linux dm-crypt/LUKS. Administrators create a Secret containing CRYPTO_KEY_VALUE (and crypto parameters) and reference it in an encrypted StorageClass."
    },
    {
        type: "SINGLE",
        text: "In a Harvester Volume Encryption Kubernetes Secret, which key holds the actual encryption passphrase used by Longhorn's crypto layer?",
        options: [
            { text: "CRYPTO_KEY_VALUE", correct: true },
            { text: "LONGHORN_AES_TOKEN", correct: false },
            { text: "LUKS_MASTER_CERT", correct: false },
            { text: "HARVESTER_STORAGE_KEY", correct: false }
        ],
        rationale: "Longhorn expects the encryption Secret to define CRYPTO_KEY_VALUE (along with CRYPTO_KEY_PROVIDER: secret, CRYPTO_KEY_CIPHER, CRYPTO_KEY_HASH, and CRYPTO_KEY_SIZE)."
    },
    {
        type: "SINGLE",
        text: "You need to expand a VM's root or data Longhorn volume from 50 GiB to 100 GiB in Harvester. What is a critical requirement before resizing the volume in Harvester?",
        options: [
            { text: "The VM must be stopped (volume detached) because Longhorn requires offline expansion for VM block volumes, and afterward the guest partition/filesystem must be grown", correct: true },
            { text: "The volume must first be exported to an ISO image and re-uploaded", correct: false },
            { text: "All replicas except one must be manually deleted before clicking Edit Config", correct: false },
            { text: "The StorageClass reclaimPolicy must be changed from Delete to Retain", correct: false }
        ],
        rationale: "In Harvester, expanding a Longhorn volume requires the volume to be detached (VM stopped). Once Longhorn expands the block device and the VM starts, the guest OS partition and filesystem (e.g., growpart + resize2fs/xfs_growfs, or cloud-init growpart) must be expanded to use the new space."
    },
    {
        type: "SINGLE",
        text: "Which Harvester Volume action allows you to turn an existing configured VM disk (for example, a customized golden SLES 15 root disk) into a reusable OS image under the Images page?",
        options: [
            { text: "Export Image", correct: true },
            { text: "Clone Volume", correct: false },
            { text: "Take Snapshot", correct: false },
            { text: "Convert to Template", correct: false }
        ],
        rationale: "Export Image creates a new VirtualMachineImage (and Longhorn BackingImage) directly from an existing volume, making it easy to build golden images for deploying new VMs."
    },
    {
        type: "SINGLE",
        text: "What is the operational state of a 3-replica Longhorn volume when one of the three Harvester nodes hosting a replica loses power, while the other two replicas remain healthy?",
        options: [
            { text: "Degraded — the volume remains online and fully accessible for VM reads and writes while Longhorn attempts to rebuild the missing replica", correct: true },
            { text: "Faulted — the VM immediately crashes and the volume becomes completely inaccessible", correct: false },
            { text: "Read-Only — the guest filesystem is automatically remounted read-only until the node returns", correct: false },
            { text: "Detached — Longhorn unmounts the volume to prevent split-brain", correct: false }
        ],
        rationale: "A volume with at least one healthy replica but fewer than its configured numberOfReplicas enters the Degraded state. The VM continues operating normally without downtime while Longhorn schedules a replica rebuild on an available node."
    },
    {
        type: "SINGLE",
        text: "When does a Longhorn volume enter the 'Faulted' state?",
        options: [
            { text: "When all replicas of the volume have failed or become unavailable, causing the volume to detach unexpectedly", correct: true },
            { text: "Whenever a single replica out of three is rebuilding on a new node", correct: false },
            { text: "Whenever a volume's StorageClass has dataLocality set to disabled", correct: false },
            { text: "When a VM is gracefully shut down via qemu-guest-agent", correct: false }
        ],
        rationale: "A volume becomes Faulted only when zero healthy replicas remain (for example, simultaneous failure of all nodes holding its replicas). Once underlying nodes recover, Longhorn can auto-salvage or allow manual salvage of the last known good replica."
    },
    {
        type: "SINGLE",
        text: "After a brief multi-node power outage, a Longhorn volume is in the Faulted state, even though the physical nodes and disks have come back online. Which Longhorn recovery mechanism restores the volume using the last usable replica?",
        options: [
            { text: "Salvage (Auto-Salvage or manual Salvage in Longhorn)", correct: true },
            { text: "Eviction Requested", correct: false },
            { text: "Export Image", correct: false },
            { text: "Storage Over-Provisioning", correct: false }
        ],
        rationale: "Longhorn's Salvage feature inspects the failed replicas after nodes recover, selects the replica with the most recent valid data, marks it healthy, and allows the volume to reattach and rebuild remaining replicas."
    },
    {
        type: "SINGLE",
        text: "In a 3-node Harvester cluster, a volume has numberOfReplicas: 3. Node 3 goes offline permanently. Why does the volume remain Degraded (2/3 replicas) instead of immediately rebuilding a third replica on Node 1 or Node 2 by default?",
        options: [
            { text: "Longhorn's default replica node-level anti-affinity prevents placing two replicas of the same volume on the same node unless Replica Node Level Soft Anti-Affinity is enabled", correct: true },
            { text: "Longhorn disables automatic rebuilds whenever fewer than five nodes exist in a cluster", correct: false },
            { text: "Rebuilds can only be triggered manually from the CLI using kubectl", correct: false },
            { text: "Node 1 and Node 2 automatically switch to ReadOnly mode when Node 3 fails", correct: false }
        ],
        rationale: "By default, Longhorn enforces hard node-level anti-affinity so each replica resides on a distinct host for true fault tolerance. With only 2 nodes left, a 3rd replica cannot be scheduled unless replica-soft-anti-affinity is enabled or a 3rd node is added."
    },
    {
        type: "SINGLE",
        text: "You add a 4th node to a 3-node Harvester cluster to expand storage capacity. Which Longhorn setting can automatically redistribute existing replicas onto the newly added node to balance disk utilization?",
        options: [
            { text: "Replica Auto Balance (best-effort or least-effort)", correct: true },
            { text: "Data Locality (strict-local)", correct: false },
            { text: "Stale Replica Timeout", correct: false },
            { text: "Concurrent Automatic Engine Upgrade Per Node Limit", correct: false }
        ],
        rationale: "Longhorn's Replica Auto Balance setting (least-effort or best-effort) automatically schedules new replicas on underutilized nodes/zones and removes redundant replicas to rebalance storage across the cluster."
    },
    {
        type: "SINGLE",
        text: "How can an administrator access the embedded Longhorn UI from a Harvester cluster to inspect low-level replica rebuild progress and engine metrics?",
        options: [
            { text: "Via the Harvester dashboard Advanced -> Longhorn link (or by exposing/port-forwarding the longhorn-frontend service in longhorn-system)", correct: true },
            { text: "By logging into SSH port 2222 on any worker node", correct: false },
            { text: "Longhorn UI is completely removed from Harvester and cannot be accessed under any circumstances", correct: false },
            { text: "By opening the VNC console of the first running VM", correct: false }
        ],
        rationale: "Harvester integrates a direct link to the embedded Longhorn dashboard (and administrators can also port-forward longhorn-frontend in longhorn-system) for deep storage diagnostics, replica rebuild monitoring, and Longhorn settings."
    },
    {
        type: "SINGLE",
        text: "What happens if a Harvester host disk's available space drops below the Longhorn 'Storage Minimal Available Percentage' threshold (default 25%)?",
        options: [
            { text: "Longhorn stops scheduling new replicas onto that disk until free space rises above the threshold", correct: true },
            { text: "Longhorn immediately deletes the oldest VM volumes on that disk to reclaim space", correct: false },
            { text: "Harvester automatically powers off the host node", correct: false },
            { text: "Longhorn converts all replicas on that disk into compressed tarballs", correct: false }
        ],
        rationale: "Storage Minimal Available Percentage acts as a safety watermark: once a disk's available capacity falls below the threshold, Longhorn marks it unschedulable for new replicas to protect existing volumes and snapshots from running out of space."
    },
    {
        type: "SINGLE",
        text: "Which Longhorn setting allows total allocated virtual volume size on a disk to exceed the disk's physical capacity because VM volumes are thin-provisioned?",
        options: [
            { text: "Storage Over Provisioning Percentage", correct: true },
            { text: "Storage Minimal Available Percentage", correct: false },
            { text: "Guaranteed Instance Manager CPU", correct: false },
            { text: "Replica Replenishment Wait Interval", correct: false }
        ],
        rationale: "Because Longhorn volumes are thin-provisioned sparse files, Storage Over Provisioning Percentage (default 200%) controls how much nominal volume capacity Longhorn can schedule onto a disk relative to its schedulable space."
    },
    {
        type: "SINGLE",
        text: "When cloning a standalone Longhorn volume in Harvester, what is created?",
        options: [
            { text: "A brand-new, independent PVC and Longhorn volume pre-populated with a point-in-time copy of the source volume's data", correct: true },
            { text: "A symbolic link pointing to the source volume so both VMs write to the exact same blocks", correct: false },
            { text: "A read-only ISO file stored in /tmp on the management node", correct: false },
            { text: "A Kubernetes ConfigMap containing the source volume's partition table", correct: false }
        ],
        rationale: "Volume cloning creates an independent Longhorn volume copied from the source volume. Subsequent writes to the clone do not affect the original volume and vice versa."
    },
    {
        type: "SINGLE",
        text: "In Harvester, what is the default Longhorn disk path created during installation on the host's primary/data disk?",
        options: [
            { text: "/var/lib/harvester/defaultdisk", correct: true },
            { text: "/mnt/longhorn-root", correct: false },
            { text: "/opt/suse/storage/primary", correct: false },
            { text: "/etc/longhorn/volumes", correct: false }
        ],
        rationale: "During Harvester OS installation, the initial data partition is mounted at /var/lib/harvester/defaultdisk and registered automatically as the node's default Longhorn storage disk."
    },
    {
        type: "SINGLE",
        text: "Why is it important to limit the number of Longhorn snapshots retained on a heavily written database VM volume?",
        options: [
            { text: "Longhorn snapshots use a copy-on-write chain; excessive snapshots consume extra disk space and can degrade read/write performance and lengthen replica rebuilds", correct: true },
            { text: "Longhorn snapshots permanently lock the VM in the Paused state", correct: false },
            { text: "Each snapshot reduces the volume's numberOfReplicas by one", correct: false },
            { text: "Snapshots disable VirtIO-SCSI support until deleted", correct: false }
        ],
        rationale: "Longhorn snapshots are implemented as a chain of sparse differencing files. Keeping too many snapshots increases disk usage, adds lookup overhead, and slows down replica rebuilds and snapshot purging."
    },
    {
        type: "SINGLE",
        text: "You configure a StorageClass with nodeSelector: 'storage-zone-a' and diskSelector: 'ssd'. Which replica placement rule will Longhorn enforce?",
        options: [
            { text: "Replicas will only be scheduled on disks tagged 'ssd' that reside on Harvester nodes tagged 'storage-zone-a'", correct: true },
            { text: "Replicas will be scheduled on any disk on any node as long as either tag exists somewhere in the cluster", correct: false },
            { text: "Replicas will ignore disk tags whenever nodeSelector is specified", correct: false },
            { text: "Longhorn will automatically apply the 'ssd' tag to every disk on 'storage-zone-a' nodes", correct: false }
        ],
        rationale: "When both nodeSelector and diskSelector are specified in a StorageClass, Longhorn requires BOTH conditions to be satisfied: the host must have the matching node tag AND the target disk on that host must have the matching disk tag."
    },
    {
        type: "SINGLE",
        text: "What happens to a Longhorn volume's data on disk when you delete a PVC whose StorageClass has reclaimPolicy set to 'Delete'?",
        options: [
            { text: "Kubernetes deletes the bound PersistentVolume and Longhorn permanently removes the underlying volume and all its replicas", correct: true },
            { text: "Longhorn keeps all replicas indefinitely in Released state until manually purged", correct: false },
            { text: "Harvester exports the volume into a VirtualMachineImage before deleting the PVC", correct: false },
            { text: "The volume is moved to the longhorn-trash namespace for 30 days", correct: false }
        ],
        rationale: "With reclaimPolicy: Delete (the default for dynamic provisioning), deleting the PVC triggers deletion of the PV and the underlying Longhorn volume and replica data."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which components are core parts of the Longhorn storage architecture running inside a Harvester cluster? (Select 3 options)",
        options: [
            { text: "Longhorn Manager (longhorn-manager)", correct: true },
            { text: "Longhorn Instance Manager (hosts Engine and Replica processes)", correct: true },
            { text: "Longhorn CSI Driver (driver.longhorn.io)", correct: true },
            { text: "Ceph Monitor (ceph-mon)", correct: false },
            { text: "GlusterFS Brick Daemon (glusterd)", correct: false }
        ],
        rationale: "Harvester uses Longhorn as its built-in distributed block storage engine, composed of longhorn-manager, instance-manager (running per-volume engines and replicas), and the Longhorn CSI driver."
    },
    {
        type: "MULTI",
        text: "Which dataLocality modes are valid options when creating a custom Longhorn StorageClass in Harvester? (Select 3 options)",
        options: [
            { text: "disabled", correct: true },
            { text: "best-effort", correct: true },
            { text: "strict-local", correct: true },
            { text: "always-remote", correct: false },
            { text: "quorum-local", correct: false }
        ],
        rationale: "Longhorn supports three dataLocality values: disabled (no locality preference), best-effort (prefer local replica when possible), and strict-local (single local-only replica)."
    },
    {
        type: "MULTI",
        text: "Which operations can be performed directly on a Longhorn volume from the Harvester Volumes page? (Select 3 options)",
        options: [
            { text: "Clone Volume", correct: true },
            { text: "Export Image (create a VM image from the volume)", correct: true },
            { text: "Take Snapshot", correct: true },
            { text: "Format physical host BIOS RAID arrays", correct: false },
            { text: "Configure BGP routing tables for the host NIC", correct: false }
        ],
        rationale: "From the Harvester Volumes view, administrators can clone volumes, export volumes to reusable VM images, take snapshots, resize (when detached), and delete volumes."
    },
    {
        type: "MULTI",
        text: "When adding and configuring an extra storage disk on a Harvester host (Host -> Edit Config -> Storage), which settings can you configure per disk? (Select 3 options)",
        options: [
            { text: "Disk Tags (for storage tiering via diskSelector)", correct: true },
            { text: "Enable Scheduling (True/False)", correct: true },
            { text: "Eviction Requested (True/False)", correct: true },
            { text: "Guest VM Cloud-Init User Data", correct: false },
            { text: "Kubernetes API Server TLS certificate", correct: false }
        ],
        rationale: "Per-disk settings in Harvester include Storage Reserved, Disk Tags, Enable Scheduling, and Eviction Requested, giving granular control over storage tiering and disk maintenance."
    },
    {
        type: "MULTI",
        text: "Which parameters are commonly configured when defining a custom Longhorn StorageClass in Harvester? (Select 3 options)",
        options: [
            { text: "numberOfReplicas", correct: true },
            { text: "staleReplicaTimeout", correct: true },
            { text: "diskSelector", correct: true },
            { text: "qemuGuestAgentEnabled", correct: false },
            { text: "vlanTrunkId", correct: false }
        ],
        rationale: "Longhorn StorageClasses accept parameters such as numberOfReplicas, dataLocality, staleReplicaTimeout, diskSelector, nodeSelector, migratable, and encrypted."
    },
    {
        type: "MULTI",
        text: "Which two items are required to provision encrypted Longhorn volumes in Harvester using CSI Volume Encryption? (Select 2 options)",
        options: [
            { text: "A Kubernetes Secret containing CRYPTO_KEY_VALUE and crypto provider/cipher settings", correct: true },
            { text: "A StorageClass with encrypted: 'true' referencing the provisioner and node-publish secret name and namespace", correct: true },
            { text: "A hardware TPM 2.0 chip installed inside every guest VM", correct: false },
            { text: "Setting dataLocality to strict-local on all encrypted volumes", correct: false }
        ],
        rationale: "CSI volume encryption in Harvester/Longhorn requires a Kubernetes Secret holding the LUKS crypto key parameters and a StorageClass with encrypted: 'true' pointing to that Secret."
    },
    {
        type: "MULTI",
        text: "Which statements are true regarding Storage Tiering in SUSE Virtualization (Harvester)? (Select 2 options)",
        options: [
            { text: "You can mix NVMe/SSD and HDD disks within the same Harvester host and isolate them using distinct Disk Tags", correct: true },
            { text: "A single VM can attach its root OS disk from an NVMe StorageClass and a secondary archive disk from an HDD StorageClass", correct: true },
            { text: "Harvester requires every disk on a host to be the exact same media type and capacity", correct: false },
            { text: "Storage tiering automatically moves individual 4 KB blocks between NVMe and HDD every minute", correct: false }
        ],
        rationale: "Disk tags + StorageClasses let you mix different drive tiers on the same hosts and assign different StorageClasses to individual disks attached to the same VM."
    },
    {
        type: "MULTI",
        text: "Which events can trigger a Longhorn volume to enter the Degraded state and initiate a replica rebuild? (Select 2 options)",
        options: [
            { text: "A Harvester host node hosting one of the volume's replicas goes offline or loses network connectivity", correct: true },
            { text: "An administrator sets Eviction Requested to True on a disk holding one of the volume's replicas", correct: true },
            { text: "An administrator opens the Web VNC console on the VM", correct: false },
            { text: "The VM's guest OS rotates its systemd journal logs", correct: false }
        ],
        rationale: "Losing a host/disk holding a replica or explicitly requesting replica eviction causes Longhorn to build a replacement replica on another eligible disk/node to restore full redundancy."
    },
    {
        type: "MULTI",
        text: "Which two factors affect how quickly a Degraded Longhorn volume completes its replica rebuild? (Select 2 options)",
        options: [
            { text: "Available East-West storage network bandwidth between the Harvester nodes", correct: true },
            { text: "The amount of actual written data and snapshot chain size in the volume, along with disk I/O throughput", correct: true },
            { text: "The screen resolution configured in the VM's VNC display", correct: false },
            { text: "Whether the VM boots with Legacy BIOS or UEFI", correct: false }
        ],
        rationale: "Replica rebuilding streams active blocks and snapshots over the cluster/storage network from a healthy replica to the new replica, so network bandwidth, disk I/O speed, and actual written data/snapshot size determine rebuild duration."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe expanding (resizing) a Longhorn VM volume in Harvester? (Select 2 options)",
        options: [
            { text: "You can only increase a volume's size; shrinking a Longhorn volume is not supported", correct: true },
            { text: "After Longhorn expands the underlying block device, the guest OS partition and filesystem must be extended to use the added space", correct: true },
            { text: "Resizing a volume automatically deletes all existing data and reformats the disk", correct: false },
            { text: "Volume expansion is only possible when numberOfReplicas is set to 1", correct: false }
        ],
        rationale: "Longhorn supports offline volume expansion (increasing size only, never shrinking) across all replicas without data loss, after which the guest OS extends its partition/filesystem."
    },
    {
        type: "MULTI",
        text: "Before physically removing a healthy extra disk from a Harvester host for hardware replacement, which two conditions must be verified? (Select 2 options)",
        options: [
            { text: "All Longhorn replicas have been evicted from the disk (0 scheduled replicas remaining)", correct: true },
            { text: "Scheduling has been disabled on the disk and the disk entry has been deleted from Host -> Edit Config -> Storage", correct: true },
            { text: "All VMs in the entire cluster have been permanently deleted", correct: false },
            { text: "The harvester-longhorn StorageClass has been deleted", correct: false }
        ],
        rationale: "Always disable scheduling, request eviction, wait until 0 replicas remain on the disk, and remove the disk from the host's Storage configuration before physically pulling the drive."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "What is the name of the default StorageClass created by SUSE Virtualization (Harvester) for VM volumes?",
        answer: "harvester-longhorn",
        validAnswers: ["harvester-longhorn"],
        rationale: "harvester-longhorn is the built-in default StorageClass in Harvester backed by driver.longhorn.io."
    },
    {
        type: "FILL",
        text: "Enter the Kubernetes namespace where Longhorn's manager, CSI driver, and instance manager pods run inside a Harvester cluster.",
        answer: "longhorn-system",
        validAnswers: ["longhorn-system"],
        rationale: "All core Longhorn components are deployed in the longhorn-system namespace."
    },
    {
        type: "FILL",
        text: "Which Longhorn StorageClass parameter controls how many synchronous copies of a volume are maintained across nodes?",
        answer: "numberOfReplicas",
        validAnswers: ["numberOfReplicas", "numberofreplicas"],
        rationale: "numberOfReplicas specifies the replica count (typically 3 in production multi-node Harvester clusters)."
    },
    {
        type: "FILL",
        text: "Which dataLocality value instructs Longhorn to try to keep a replica on the same node as the VM without blocking scheduling if local storage is unavailable?",
        answer: "best-effort",
        validAnswers: ["best-effort", "best effort"],
        rationale: "dataLocality: best-effort optimizes read latency by preferring a local replica while preserving HA failover."
    },
    {
        type: "FILL",
        text: "Which Longhorn StorageClass parameter matches tags assigned to individual host disks to implement storage tiering (for example, NVMe vs HDD)?",
        answer: "diskSelector",
        validAnswers: ["diskSelector", "diskselector"],
        rationale: "diskSelector filters eligible Longhorn disks by their configured disk tags."
    },
    {
        type: "FILL",
        text: "Enter the Kubernetes Secret key name that stores the encryption passphrase for Longhorn CSI Volume Encryption.",
        answer: "CRYPTO_KEY_VALUE",
        validAnswers: ["CRYPTO_KEY_VALUE", "crypto_key_value"],
        rationale: "Longhorn's dm-crypt/LUKS volume encryption reads the encryption passphrase from the CRYPTO_KEY_VALUE key in the referenced Kubernetes Secret."
    },
    {
        type: "FILL",
        text: "What is the default mount path on a Harvester host where the initial primary Longhorn storage partition is mounted?",
        answer: "/var/lib/harvester/defaultdisk",
        validAnswers: ["/var/lib/harvester/defaultdisk", "/var/lib/harvester/defaultdisk/"],
        rationale: "Harvester mounts its default Longhorn storage partition at /var/lib/harvester/defaultdisk during node installation."
    },
    {
        type: "FILL",
        text: "What is the CSI provisioner string used by Longhorn StorageClasses in Kubernetes and Harvester?",
        answer: "driver.longhorn.io",
        validAnswers: ["driver.longhorn.io"],
        rationale: "Longhorn registers its CSI provisioner as driver.longhorn.io."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to configure an NVMe storage tier in Harvester and deploy a VM using it.",
        items: [
            "Create a new StorageClass with diskSelector set to nvme",
            "Add the new physical NVMe drives to each host under Host -> Edit Config -> Storage",
            "Create a VM and select the NVMe StorageClass for its volume",
            "Assign the disk tag nvme to the newly added NVMe disks on each host"
        ],
        correct: [
            "Add the new physical NVMe drives to each host under Host -> Edit Config -> Storage",
            "Assign the disk tag nvme to the newly added NVMe disks on each host",
            "Create a new StorageClass with diskSelector set to nvme",
            "Create a VM and select the NVMe StorageClass for its volume"
        ],
        rationale: "First provision the physical NVMe disks on the hosts, tag them as nvme, create a StorageClass targeting diskSelector: nvme, and then provision VM volumes using that StorageClass."
    },
    {
        type: "ORDER",
        text: "Order the steps to safely decommission and physically remove an extra data disk from a Harvester host without causing data loss.",
        items: [
            "Delete the empty disk entry from Host -> Edit Config -> Storage and physically remove the drive",
            "Navigate to Host -> Edit Config -> Storage and locate the target disk",
            "Wait until Longhorn finishes rebuilding replicas elsewhere and 0 replicas remain on the disk",
            "Set Enable Scheduling to False and Eviction Requested to True, then save"
        ],
        correct: [
            "Navigate to Host -> Edit Config -> Storage and locate the target disk",
            "Set Enable Scheduling to False and Eviction Requested to True, then save",
            "Wait until Longhorn finishes rebuilding replicas elsewhere and 0 replicas remain on the disk",
            "Delete the empty disk entry from Host -> Edit Config -> Storage and physically remove the drive"
        ],
        rationale: "Disabling scheduling and requesting eviction drains all replicas safely to other disks/nodes; only after 0 replicas remain should the disk be removed from configuration and hardware."
    },
    {
        type: "ORDER",
        text: "Arrange the steps required to expand a Linux VM's Longhorn data volume from 40 GiB to 100 GiB in Harvester.",
        items: [
            "Start the VM and extend the partition and filesystem inside the guest OS (e.g., growpart and xfs_growfs/resize2fs)",
            "Stop the VM so the Longhorn volume transitions to the Detached state",
            "Navigate to Volumes, edit the target volume, increase the Size to 100 GiB, and save",
            "Wait for Longhorn to finish expanding the underlying volume across all replicas"
        ],
        correct: [
            "Stop the VM so the Longhorn volume transitions to the Detached state",
            "Navigate to Volumes, edit the target volume, increase the Size to 100 GiB, and save",
            "Wait for Longhorn to finish expanding the underlying volume across all replicas",
            "Start the VM and extend the partition and filesystem inside the guest OS (e.g., growpart and xfs_growfs/resize2fs)"
        ],
        rationale: "Longhorn expands VM volumes offline (detached), then once expansion completes, the VM is restarted and the guest OS grows its partition and filesystem to claim the new capacity."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct order to enable Longhorn CSI Volume Encryption for a new VM workload in Harvester.",
        items: [
            "Create a new VM or standalone volume using the encrypted StorageClass",
            "Create a Kubernetes Secret containing CRYPTO_KEY_VALUE and crypto provider/cipher parameters",
            "Create a custom StorageClass with encrypted set to true and reference the Secret name and namespace",
            "Verify the newly provisioned volume shows as encrypted and attaches cleanly to the VM"
        ],
        correct: [
            "Create a Kubernetes Secret containing CRYPTO_KEY_VALUE and crypto provider/cipher parameters",
            "Create a custom StorageClass with encrypted set to true and reference the Secret name and namespace",
            "Create a new VM or standalone volume using the encrypted StorageClass",
            "Verify the newly provisioned volume shows as encrypted and attaches cleanly to the VM"
        ],
        rationale: "The encryption Secret must exist first so the encrypted StorageClass can reference it, after which new volumes provisioned from that StorageClass are automatically encrypted with dm-crypt/LUKS."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Longhorn architectural component with its primary responsibility in Harvester.",
        pairs: [
            { term: "Longhorn Manager", def: "Runs on every node to manage Longhorn CRDs and orchestrate volume lifecycle" },
            { term: "Longhorn Engine", def: "Per-volume controller that synchronously replicates I/O to distributed replicas" },
            { term: "Instance Manager", def: "Node-level pod hosting Engine and Replica processes for local volumes" },
            { term: "Longhorn CSI Driver", def: "Connects Kubernetes PVC lifecycle operations to Longhorn backend volumes" }
        ],
        rationale: "Understanding the separation between control plane (Manager, CSI) and data plane (Instance Manager, Engine, Replicas) is essential for troubleshooting Harvester storage."
    },
    {
        type: "MATCHING",
        text: "Match each Longhorn volume health state with its operational meaning.",
        pairs: [
            { term: "Healthy", def: "All configured replicas are online and synchronized with full redundancy" },
            { term: "Degraded", def: "Volume remains online with reduced redundancy while waiting to rebuild missing replicas" },
            { term: "Faulted", def: "All replicas have failed and the volume is unavailable until salvaged" },
            { term: "Detached", def: "Volume is intact on disk but not currently attached to any running VM" }
        ],
        rationale: "Recognizing Healthy, Degraded, Faulted, and Detached states lets administrators immediately assess workload impact and take the right recovery action."
    },
    {
        type: "MATCHING",
        text: "Match each Longhorn StorageClass parameter with its function.",
        pairs: [
            { term: "numberOfReplicas", def: "Sets the target count of synchronous data copies across nodes" },
            { term: "dataLocality", def: "Controls whether Longhorn tries to place a replica on the workload node" },
            { term: "staleReplicaTimeout", def: "Sets minutes to wait before cleaning up a failed replica and rebuilding" },
            { term: "diskSelector", def: "Restricts replica placement to host disks carrying matching tags" }
        ],
        rationale: "These four StorageClass parameters govern availability, read performance, recovery timing, and hardware tiering in Harvester."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester host disk configuration option with its operational purpose.",
        pairs: [
            { term: "Enable Scheduling", def: "Controls whether Longhorn may place new replicas onto the disk" },
            { term: "Eviction Requested", def: "Instructs Longhorn to migrate existing replicas off the disk to other disks" },
            { term: "Storage Reserved", def: "Reserves disk capacity for host OS or non-Longhorn files" },
            { term: "Disk Tags", def: "Labels a disk by media tier or purpose for StorageClass matching" }
        ],
        rationale: "Configuring these per-disk options under Host -> Edit Config -> Storage enables safe disk maintenance, capacity protection, and storage tiering."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester Volume lifecycle operation with its outcome.",
        pairs: [
            { term: "Export Image", def: "Creates a reusable VirtualMachineImage backed by a Longhorn BackingImage" },
            { term: "Clone Volume", def: "Creates a new independent volume copied from an existing volume" },
            { term: "Take Snapshot", def: "Captures a point-in-time copy-on-write state of a volume" },
            { term: "Salvage", def: "Recovers a Faulted volume by restoring the last known valid replica" }
        ],
        rationale: "Mastering volume operations from golden-image creation (Export Image) to disaster recovery (Salvage) is core to managing Longhorn in Harvester."
    }
]);
