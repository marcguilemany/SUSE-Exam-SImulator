// =============================================================================
// SECTION 7: BACKUP, SNAPSHOTS & DISASTER RECOVERY
// =============================================================================
// [Topic Overview]
// This section covers Harvester Backup Targets (NFS and S3-compatible storage),
// VM Backups vs Volume Snapshots, VM Restore workflows (in-place, new VM, and
// cross-cluster DR), Recurring VM Backup/Snapshot Schedules, RKE2 etcd Cluster
// Backup & Restore, Disaster Recovery strategies, and Volume Snapshot Cloning.
// -----------------------------------------------------------------------------
//
// - Backup Targets (NFS & S3-Compatible Object Storage, Credentials, Refresh)
// - VM Backups vs Volume Snapshots (In-Cluster vs Off-Cluster, Incremental)
// - Restoring VMs from Backup (Replace Existing, Create New, Cross-Cluster DR)
// - Recurring VM Schedules (vm-backup, vm-snapshot, Retention & Failure Policy)
// - Harvester Cluster etcd Backup & Restore (RKE2 etcd Snapshots)
// - Disaster Recovery Workflows & Volume Snapshot Cloning
//
// =============================================================================
window.loadTopic("Backup, Snapshots & Disaster Recovery", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (1 - 35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "Which two external storage protocols are officially supported by Harvester as a Backup Target for off-cluster Virtual Machine backups?",
        options: [
            { text: "NFS and S3-compatible object storage", correct: true },
            { text: "iSCSI and Fibre Channel", correct: false },
            { text: "SMB/CIFS and WebDAV", correct: false },
            { text: "FTP and GlusterFS", correct: false }
        ],
        rationale: "Harvester leverages Longhorn's backup engine, which officially supports NFSv4 shares and S3-compatible object storage (such as AWS S3 or MinIO) as external Backup Targets."
    },
    {
        type: "SINGLE",
        text: "Where in the Harvester Dashboard do you configure the external NFS or S3 Backup Target for the cluster?",
        options: [
            { text: "Advanced > Settings > backup-target", correct: true },
            { text: "Volumes > StorageClasses > default-backup", correct: false },
            { text: "Hosts > Node Settings > backup-endpoint", correct: false },
            { text: "Virtual Machines > Templates > backup-target", correct: false }
        ],
        rationale: "The cluster-wide external Backup Target is configured under Advanced > Settings by editing the backup-target setting (backed by the Harvester Setting CRD)."
    },
    {
        type: "SINGLE",
        text: "What is the primary architectural difference between a VM Snapshot and a VM Backup in Harvester?",
        options: [
            { text: "A VM Snapshot is stored locally within the cluster's Longhorn storage pool, whereas a VM Backup is copied to an external NFS or S3 Backup Target", correct: true },
            { text: "A VM Snapshot only backs up VM YAML metadata, whereas a VM Backup only backs up disk volumes", correct: false },
            { text: "A VM Snapshot requires the VM to be powered off, whereas a VM Backup only works on running VMs", correct: false },
            { text: "A VM Snapshot can be restored across different Harvester clusters, whereas a VM Backup is restricted to the local cluster", correct: false }
        ],
        rationale: "VM Snapshots are in-cluster point-in-time copies stored on Longhorn replicas and do not survive total cluster loss. VM Backups export volume data and VM metadata to an external NFS or S3 target for off-cluster disaster recovery."
    },
    {
        type: "SINGLE",
        text: "How does Harvester (via Longhorn) optimize storage and network bandwidth when taking subsequent VM Backups of the same virtual machine to an S3 or NFS Backup Target?",
        options: [
            { text: "It performs block-level incremental backups, uploading only changed 2 MiB data blocks since the last backup", correct: true },
            { text: "It compresses the entire raw disk image into a new tar.gz archive for every backup", correct: false },
            { text: "It relies on the guest OS rsync daemon to copy modified files over SSH", correct: false },
            { text: "It always performs a full volume copy and deduplicates blocks asynchronously once a week", correct: false }
        ],
        rationale: "Longhorn breaks volumes into 2 MiB blocks and tracks changes between snapshots, uploading only modified blocks to the external Backup Target while maintaining independent restore metadata."
    },
    {
        type: "SINGLE",
        text: "Which component must be installed and running inside a guest VM so Harvester can quiesce guest filesystems for application-consistent backups and snapshots?",
        options: [
            { text: "qemu-guest-agent", correct: true },
            { text: "longhorn-guest-sync", correct: false },
            { text: "harvester-csi-agent", correct: false },
            { text: "rke2-snapshot-agent", correct: false }
        ],
        rationale: "When qemu-guest-agent is running inside the guest OS, KubeVirt issues a filesystem freeze (fsfreeze) command before taking the snapshot/backup and thaws it immediately afterward to ensure filesystem consistency."
    },
    {
        type: "SINGLE",
        text: "What happens if you trigger a VM Backup on a running virtual machine that does NOT have the QEMU Guest Agent installed?",
        options: [
            { text: "The backup proceeds without filesystem freezing, resulting in a crash-consistent backup", correct: true },
            { text: "Harvester automatically powers off the VM before starting the backup", correct: false },
            { text: "The backup immediately fails with an unrecoverable GuestAgentMissing error", correct: false },
            { text: "Harvester skips all data volumes and backs up only the VM YAML specification", correct: false }
        ],
        rationale: "Without qemu-guest-agent, Harvester cannot freeze the guest filesystem, so Longhorn captures a crash-consistent point-in-time block snapshot instead of a quiesced application-consistent one."
    },
    {
        type: "SINGLE",
        text: "When configuring an S3-compatible Backup Target (such as an on-premises MinIO server) that uses a self-signed TLS certificate, which Harvester setting must be updated with the custom CA certificate?",
        options: [
            { text: "additional-ca", correct: true },
            { text: "s3-tls-insecure", correct: false },
            { text: "ssl-certificates", correct: false },
            { text: "backup-ca-bundle", correct: false }
        ],
        rationale: "The additional-ca Harvester setting distributes custom CA certificates to Harvester and Longhorn components so they trust self-signed certificates used by private S3 endpoints or container registries."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes Custom Resource represents both VM Backups and VM Snapshots in Harvester?",
        options: [
            { text: "VirtualMachineBackup", correct: true },
            { text: "LonghornVMArchive", correct: false },
            { text: "KubeVirtCheckpoint", correct: false },
            { text: "HarvesterRecoveryPoint", correct: false }
        ],
        rationale: "Harvester uses the VirtualMachineBackup CRD (harvesterhci.io/v1beta1) for both VM Backups (spec.type: backup) and VM Snapshots (spec.type: snapshot)."
    },
    {
        type: "SINGLE",
        text: "You want to restore a VM from a backup using the 'Replace Existing' option in Harvester. What prerequisite must be met before the restore can begin?",
        options: [
            { text: "The existing virtual machine must be stopped (powered off)", correct: true },
            { text: "The existing virtual machine must be live-migrated to a witness node", correct: false },
            { text: "All other VMs in the same namespace must be paused", correct: false },
            { text: "The Backup Target must be temporarily switched to read-only mode", correct: false }
        ],
        rationale: "An in-place restore (Replace Existing) replaces the VM configuration and underlying PVCs, which requires the target VM to be powered off first."
    },
    {
        type: "SINGLE",
        text: "When performing an in-place VM restore ('Replace Existing'), what do the 'Delete Previous Volumes' and 'Retain Previous Volumes' options control?",
        options: [
            { text: "Whether the original PVCs attached to the VM before the restore are automatically deleted or kept as detached volumes", correct: true },
            { text: "Whether the backup stored on the external S3/NFS target is deleted after restoration completes", correct: false },
            { text: "Whether local Longhorn snapshots on other VMs are pruned to free disk space", correct: false },
            { text: "Whether the VM's root disk is formatted with ext4 or XFS during restore", correct: false }
        ],
        rationale: "Setting deletionPolicy to delete removes the old PVCs after the new restored volumes are bound; setting it to retain leaves the previous PVCs in the cluster for forensic analysis or manual fallback."
    },
    {
        type: "SINGLE",
        text: "What occurs to a VM's network interface MAC addresses when you restore a VM backup using the 'Create New' option in the same cluster?",
        options: [
            { text: "Harvester generates new MAC addresses for the restored VM to avoid Layer 2 network conflicts with the original VM", correct: true },
            { text: "Harvester preserves the exact original MAC addresses and automatically disconnects the original VM's NIC", correct: false },
            { text: "Harvester removes all network interfaces and requires manual attachment after boot", correct: false },
            { text: "Harvester assigns the cluster VIP as the MAC address of the new VM", correct: false }
        ],
        rationale: "When creating a new VM from a backup (newVM: true), Harvester strips the original MAC addresses so KubeVirt generates fresh, unique MAC addresses and prevents duplicate-MAC Layer 2 collisions."
    },
    {
        type: "SINGLE",
        text: "How does a secondary Harvester cluster discover VM Backups created by a primary Harvester cluster for cross-cluster Disaster Recovery?",
        options: [
            { text: "By configuring the exact same external NFS or S3 Backup Target on the secondary cluster, which automatically syncs backup metadata", correct: true },
            { text: "By exporting each backup manually into an OVA file and uploading it via the Images page", correct: false },
            { text: "By peering the Longhorn managers of both clusters over a Layer 2 VXLAN tunnel", correct: false },
            { text: "By replicating the primary cluster's etcd database directly onto the secondary cluster's worker nodes", correct: false }
        ],
        rationale: "Harvester writes VM metadata alongside volume backups to the external Backup Target. When a second Harvester cluster points to the same Backup Target, its backup-target controller automatically synchronizes and displays the available VM Backups."
    },
    {
        type: "SINGLE",
        text: "Which Harvester setting controls how frequently Harvester polls the external Backup Target to synchronize metadata for backups created by other clusters?",
        options: [
            { text: "backup-target (refreshIntervalInSeconds field)", correct: true },
            { text: "longhorn-sync-cron", correct: false },
            { text: "dr-poll-interval", correct: false },
            { text: "vm-backup-discovery-period", correct: false }
        ],
        rationale: "Inside the backup-target setting, the refreshIntervalInSeconds parameter defines the polling interval (in seconds) used to sync VM backup metadata from the external NFS or S3 target."
    },
    {
        type: "SINGLE",
        text: "During a cross-cluster VM restore on a Disaster Recovery Harvester cluster, what must exist on the DR cluster if the backed-up VM uses a custom VLAN network?",
        options: [
            { text: "A matching NetworkAttachmentDefinition (VM Network) with the same name and namespace, or the network configuration must be updated", correct: true },
            { text: "An identical number of physical NICs on every host with the exact same PCI bus addresses", correct: false },
            { text: "The original VM must still be running on the primary cluster to stream ARP tables", correct: false },
            { text: "A dedicated NFS share mounted inside the guest OS at /etc/netplan", correct: false }
        ],
        rationale: "VM metadata references the VM Network (NetworkAttachmentDefinition) by name and namespace. For the restored VM to start cleanly on the DR cluster, the corresponding VM Network should exist on the DR cluster."
    },
    {
        type: "SINGLE",
        text: "What additional VM metadata does Harvester store in a VM Backup besides the Longhorn volume data?",
        options: [
            { text: "The VM specification, referenced SSH keys, Cloud-Init secrets, volume metadata, and backing image metadata", correct: true },
            { text: "Only the raw QCOW2 disk files without any Kubernetes YAML objects", correct: false },
            { text: "The entire Kubernetes etcd database and all Harvester host SSH keys", correct: false },
            { text: "Only the VM name and CPU/memory limits, excluding secrets and SSH keys", correct: false }
        ],
        rationale: "A Harvester VM Backup captures the full VirtualMachine spec, associated Secrets (such as Cloud-Init user/network data), SSH key references, volume definitions, and VM image metadata so the VM can be completely reconstructed."
    },
    {
        type: "SINGLE",
        text: "Which Harvester Custom Resource defines automated, recurring VM Backup or VM Snapshot schedules?",
        options: [
            { text: "ScheduleVMBackup", correct: true },
            { text: "RecurringBackupJob", correct: false },
            { text: "CronVMSnapshot", correct: false },
            { text: "BackupPolicySchedule", correct: false }
        ],
        rationale: "Harvester introduces the ScheduleVMBackup CRD (harvesterhci.io/v1beta1) to schedule recurring VM backups (task: backup) and VM snapshots (task: snapshot) using standard cron syntax."
    },
    {
        type: "SINGLE",
        text: "In a Harvester ScheduleVMBackup configuration, what does the 'maxFailure' parameter control?",
        options: [
            { text: "The maximum number of consecutive failed backup/snapshot attempts allowed before the schedule is automatically suspended", correct: true },
            { text: "The maximum number of Longhorn replicas that can fail during a backup", correct: false },
            { text: "The number of minutes a backup job waits before timing out", correct: false },
            { text: "The maximum number of corrupted blocks allowed before marking a backup invalid", correct: false }
        ],
        rationale: "The maxFailure field specifies how many consecutive failed executions can occur before Harvester automatically suspends the ScheduleVMBackup to prevent runaway failed jobs."
    },
    {
        type: "SINGLE",
        text: "In a ScheduleVMBackup resource, what is the purpose of the 'retain' field?",
        options: [
            { text: "It specifies the maximum number of backups or snapshots to keep, automatically pruning the oldest ones once exceeded", correct: true },
            { text: "It defines the minimum number of days before a backup can be restored", correct: false },
            { text: "It locks the VM from being deleted for a specified number of hours", correct: false },
            { text: "It specifies how many Longhorn replicas must remain online during the backup", correct: false }
        ],
        rationale: "The retain parameter enforces a retention count on the schedule; once the number of completed backups or snapshots exceeds retain, Harvester automatically deletes the oldest entries."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to temporarily stop a recurring VM Backup schedule during a storage maintenance window without deleting the schedule definition. Which action should they take?",
        options: [
            { text: "Suspend the VM Backup Schedule from the Schedule actions menu (or set spec.suspend: true)", correct: true },
            { text: "Delete the Backup Target configuration until maintenance finishes", correct: false },
            { text: "Set the retain parameter to 0", correct: false },
            { text: "Stop the kube-scheduler pod on all management nodes", correct: false }
        ],
        rationale: "ScheduleVMBackup supports a Suspend/Resume lifecycle (spec.suspend: true) that pauses scheduled runs while preserving the schedule configuration and existing backups."
    },
    {
        type: "SINGLE",
        text: "Which type of attached VM volume CANNOT be included in a Harvester VM Backup or VM Snapshot?",
        options: [
            { text: "A containerDisk (ephemeral OCI container image disk) or non-Longhorn local hostPath volume", correct: true },
            { text: "A Longhorn-backed PersistentVolumeClaim created from a Harvester VM Image", correct: false },
            { text: "A secondary Longhorn data volume formatted with XFS", correct: false },
            { text: "An encrypted Longhorn volume provisioned via a custom StorageClass", correct: false }
        ],
        rationale: "Harvester VM Backups and Snapshots rely on Longhorn CSI snapshot/backup capabilities. Ephemeral containerDisks and non-Longhorn volumes are not backed by Longhorn PVCs and cannot be backed up."
    },
    {
        type: "SINGLE",
        text: "What is the key difference between a Volume Snapshot and a VM Snapshot in Harvester?",
        options: [
            { text: "A Volume Snapshot captures a single volume's data, whereas a VM Snapshot captures all attached volumes plus the VM's configuration metadata", correct: true },
            { text: "A Volume Snapshot is stored on S3/NFS, whereas a VM Snapshot is stored on local NVMe", correct: false },
            { text: "A Volume Snapshot can only be created via CLI, whereas a VM Snapshot can only be created via UI", correct: false },
            { text: "A Volume Snapshot automatically clones the VM, whereas a VM Snapshot deletes the original volume", correct: false }
        ],
        rationale: "A Volume Snapshot (Kubernetes VolumeSnapshot) captures a point-in-time state of a single Longhorn PVC. A VM Snapshot (VirtualMachineBackup with type: snapshot) captures all attached PVCs and the VM YAML metadata together."
    },
    {
        type: "SINGLE",
        text: "You have an existing Volume Snapshot of a database data disk in Harvester and need to attach a writable copy of that point-in-time data to a staging VM without affecting the production VM. Which workflow should you use?",
        options: [
            { text: "Use the 'Restore' action on the Volume Snapshot to provision a new standalone Volume (PVC), then attach it to the staging VM", correct: true },
            { text: "Mount the Volume Snapshot directly as a read-write VirtIO disk on the staging VM", correct: false },
            { text: "Perform a 'Replace Existing' VM Restore on the staging VM using the Volume Snapshot", correct: false },
            { text: "Export the Volume Snapshot to etcd and import it into the staging namespace", correct: false }
        ],
        rationale: "Restoring/cloning a Volume Snapshot creates a brand-new, independent PVC populated with the snapshot's data, which can then be attached as a hot-plugged or static volume to another VM."
    },
    {
        type: "SINGLE",
        text: "Where does RKE2 store local etcd snapshots by default on Harvester management (control-plane) nodes?",
        options: [
            { text: "/var/lib/rancher/rke2/server/db/snapshots/", correct: true },
            { text: "/etc/harvester/etcd/backups/", correct: false },
            { text: "/var/lib/longhorn/etcd-snapshots/", correct: false },
            { text: "/opt/rancher/snapshots/etcd/", correct: false }
        ],
        rationale: "Because Harvester runs on RKE2, local etcd snapshots taken automatically or via 'rke2 etcd-snapshot save' are stored in /var/lib/rancher/rke2/server/db/snapshots/ on each management node."
    },
    {
        type: "SINGLE",
        text: "Which command is executed on a Harvester management node to manually trigger an immediate on-demand RKE2 etcd snapshot?",
        options: [
            { text: "rke2 etcd-snapshot save --name manual-backup", correct: true },
            { text: "harvesterctl etcd backup --output manual-backup", correct: false },
            { text: "kubectl snapshot etcd --name manual-backup", correct: false },
            { text: "longhorn-ctl etcd-dump manual-backup", correct: false }
        ],
        rationale: "RKE2 provides the built-in 'rke2 etcd-snapshot save' subcommand to create an on-demand etcd snapshot on a management node."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of backing up Harvester's RKE2 etcd database in addition to backing up individual VMs?",
        options: [
            { text: "Etcd stores the Kubernetes and Harvester cluster state (CRDs, RBAC, networks, settings, VM definitions, and Longhorn metadata), whereas VM backups store VM disk data and VM specs", correct: true },
            { text: "Etcd stores all raw VM disk blocks, eliminating the need for Longhorn VM backups", correct: false },
            { text: "Etcd backups automatically copy all ISO images from /var/lib/harvester to S3", correct: false },
            { text: "Etcd is only needed to store Prometheus metrics and Grafana dashboards", correct: false }
        ],
        rationale: "Etcd holds the entire Kubernetes control-plane state, including Harvester settings, NetworkAttachmentDefinitions, RBAC policies, StorageClasses, and Longhorn volume metadata. VM backups protect VM workloads, while etcd snapshots protect cluster control-plane state."
    },
    {
        type: "SINGLE",
        text: "When restoring a multi-node Harvester cluster's etcd from an RKE2 snapshot, which flag is passed to 'rke2 server' on the first management node to initialize a single-member cluster from the snapshot?",
        options: [
            { text: "--cluster-reset --cluster-reset-restore-path=<snapshot-path>", correct: true },
            { text: "--etcd-force-overwrite --snapshot-file=<snapshot-path>", correct: false },
            { text: "--restore-quorum --db-path=<snapshot-path>", correct: false },
            { text: "--bootstrap-from-backup=<snapshot-path>", correct: false }
        ],
        rationale: "RKE2 etcd restoration uses 'rke2 server --cluster-reset --cluster-reset-restore-path=<path>' on one management node to restore the database and reset cluster membership to that node before other management nodes rejoin."
    },
    {
        type: "SINGLE",
        text: "After restoring etcd on the first Harvester management node with '--cluster-reset', what must you do on the remaining management nodes before starting their rke2-server service so they can cleanly rejoin the restored cluster?",
        options: [
            { text: "Remove the stale /var/lib/rancher/rke2/server/db directory on each remaining management node", correct: true },
            { text: "Run '--cluster-reset' with the same snapshot on every remaining management node simultaneously", correct: false },
            { text: "Reinstall the Harvester ISO from scratch on every remaining management node", correct: false },
            { text: "Delete /etc/rancher/rke2/config.yaml on each remaining management node", correct: false }
        ],
        rationale: "Removing /var/lib/rancher/rke2/server/db on the other management nodes clears their stale etcd member state so that when rke2-server starts, they rejoin the newly reset cluster as fresh etcd members."
    },
    {
        type: "SINGLE",
        text: "Why is it strongly recommended to configure S3 off-node storage for RKE2 etcd snapshots in a production Harvester cluster?",
        options: [
            { text: "Local etcd snapshots stored on management nodes would be lost if the management nodes experience catastrophic hardware or site failure", correct: true },
            { text: "RKE2 refuses to take automatic etcd snapshots unless an S3 bucket is configured", correct: false },
            { text: "S3 storage allows etcd to stream live database transactions with zero latency", correct: false },
            { text: "Local etcd snapshots are stored in /tmp and are wiped on every reboot", correct: false }
        ],
        rationale: "By default, RKE2 stores etcd snapshots on the local filesystem of management nodes. Pushing snapshots to an external S3 target protects cluster control-plane state against total host or site loss."
    },
    {
        type: "SINGLE",
        text: "Which Harvester Custom Resource is created when you initiate a VM restore operation from either a VM Backup or a VM Snapshot?",
        options: [
            { text: "VirtualMachineRestore", correct: true },
            { text: "VolumeRecoveryRequest", correct: false },
            { text: "VMCloneOperation", correct: false },
            { text: "BackupRestoreJob", correct: false }
        ],
        rationale: "Harvester tracks and executes all VM restore operations (both in-place and new VM restores) through the VirtualMachineRestore CRD (harvesterhci.io/v1beta1)."
    },
    {
        type: "SINGLE",
        text: "What happens if you delete an intermediate VM Backup from an S3 or NFS Backup Target when newer incremental backups exist?",
        options: [
            { text: "Longhorn safely removes only unreferenced data blocks while retaining any blocks still needed by remaining backups", correct: true },
            { text: "All newer incremental backups immediately become corrupted and unusable", correct: false },
            { text: "Harvester blocks the deletion until all newer backups are deleted first", correct: false },
            { text: "Harvester automatically converts all remaining backups into local VM Snapshots", correct: false }
        ],
        rationale: "Longhorn stores backups as content-addressed 2 MiB blocks with metadata referencing the exact blocks needed for each backup. Deleting any backup safely preserves blocks still referenced by other backups."
    },
    {
        type: "SINGLE",
        text: "In a Disaster Recovery plan, your business requires an RPO (Recovery Point Objective) of 1 hour for a critical database VM in Harvester. Which configuration directly enforces this RPO?",
        options: [
            { text: "Configuring a ScheduleVMBackup with type 'backup' and an hourly cron schedule (0 * * * *) targeting an off-site S3/NFS Backup Target", correct: true },
            { text: "Increasing the Longhorn volume replica count from 3 to 5 within the same cluster", correct: false },
            { text: "Enabling Live Migration on the database VM", correct: false },
            { text: "Setting the cluster backup-target refresh interval to 60 seconds", correct: false }
        ],
        rationale: "RPO defines the maximum acceptable data loss window. Running hourly off-cluster VM backups ensures that in a site disaster, at most 1 hour of data is lost."
    },
    {
        type: "SINGLE",
        text: "Which statement accurately describes the relationship between Longhorn Volume Snapshots and storage space consumption inside a Harvester cluster?",
        options: [
            { text: "Snapshots are thin copy-on-write deltas on Longhorn replicas, so retaining too many snapshots over time consumes significant local disk space and degrades I/O performance", correct: true },
            { text: "Snapshots consume zero local disk space because they are always offloaded to the NFS Backup Target", correct: false },
            { text: "Every snapshot immediately allocates a full 100% thick-provisioned copy of the volume size", correct: false },
            { text: "Snapshots are stored in host RAM and are automatically deleted whenever a host reboots", correct: false }
        ],
        rationale: "Longhorn snapshots use copy-on-write chains on local replicas. While initially small, long snapshot chains accumulate changed blocks and increase read/write overhead, so retention policies should limit local snapshot counts."
    },
    {
        type: "SINGLE",
        text: "When configuring an NFS Backup Target in Harvester, which endpoint URI format is required?",
        options: [
            { text: "nfs://<server-ip-or-fqdn>:/<exported-path>", correct: true },
            { text: "http://<server-ip-or-fqdn>/nfs/<exported-path>", correct: false },
            { text: "mount://<server-ip-or-fqdn>/<exported-path>", correct: false },
            { text: "smb://<server-ip-or-fqdn>:/<exported-path>", correct: false }
        ],
        rationale: "Harvester and Longhorn require the standard NFS URI syntax nfs://<host>:/<path> (for example, nfs://192.168.10.50:/export/harvester-backups)."
    },
    {
        type: "SINGLE",
        text: "When configuring an S3 Backup Target in Harvester, where are the S3 Access Key ID and Secret Access Key stored?",
        options: [
            { text: "In a Kubernetes Secret (harvester-backup-target-secret) managed by Harvester and synced to the longhorn-system namespace", correct: true },
            { text: "In plaintext inside /etc/harvester/s3.conf on every worker node", correct: false },
            { text: "In an unencrypted ConfigMap inside the default namespace", correct: false },
            { text: "Embedded directly in the Guest VM's Cloud-Init metadata", correct: false }
        ],
        rationale: "Harvester stores S3 credentials in a Kubernetes Secret (harvester-backup-target-secret in longhorn-system) rather than exposing credentials in plaintext inside the backup-target Setting CR."
    },
    {
        type: "SINGLE",
        text: "You attempt to take a VM Backup in Harvester, but the 'Take Backup' button is disabled or fails with a message that no Backup Target is set. What is the cause?",
        options: [
            { text: "The cluster-wide backup-target setting has not been configured with a valid NFS or S3 endpoint", correct: true },
            { text: "The VM has fewer than 4 vCPUs allocated", correct: false },
            { text: "Rancher integration has not been enabled on the Harvester cluster", correct: false },
            { text: "The VM is using a VirtIO disk bus instead of SATA", correct: false }
        ],
        rationale: "Off-cluster VM Backups require a valid NFS or S3 endpoint configured in Advanced > Settings > backup-target. Without it, only local VM Snapshots can be taken."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (36 - 46)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which two parameters are required when configuring an S3-compatible Backup Target (such as MinIO or AWS S3) in Harvester? (Select 2 options)",
        options: [
            { text: "Bucket Name and Bucket Region", correct: true },
            { text: "Access Key ID and Secret Access Key", correct: true },
            { text: "NFSv4 Export Path and Mount Options", correct: false },
            { text: "iSCSI Target IQN and CHAP Password", correct: false },
            { text: "KubeVirt Live Migration Port", correct: false }
        ],
        rationale: "An S3 Backup Target requires the Bucket Name, Bucket Region, Access Key ID, and Secret Access Key (plus an optional custom Endpoint URL for S3-compatible providers like MinIO)."
    },
    {
        type: "MULTI",
        text: "Which three advantages do off-cluster VM Backups provide over local in-cluster VM Snapshots? (Select 3 options)",
        options: [
            { text: "Protection against total Harvester cluster or storage pool failure", correct: true },
            { text: "Ability to restore VMs onto a separate Disaster Recovery Harvester cluster", correct: true },
            { text: "Offloading long-term retention data to external NFS or S3 storage instead of consuming local Longhorn replica space", correct: true },
            { text: "Instantaneous zero-copy rollback without transferring data over the network", correct: false },
            { text: "Automatic synchronous Active-Active replication between two data centers", correct: false }
        ],
        rationale: "Off-cluster VM Backups survive total cluster loss, enable cross-cluster DR restores via a shared Backup Target, and store long-term backups externally rather than consuming local Longhorn disk capacity."
    },
    {
        type: "MULTI",
        text: "Which two options are available in Harvester when restoring a VM from a completed VM Backup? (Select 2 options)",
        options: [
            { text: "Replace Existing (restores in-place over the original stopped VM)", correct: true },
            { text: "Create New (provisions a brand-new VM with a new name and new PVCs)", correct: true },
            { text: "Live Merge (merges backup blocks into a running VM without reboot)", correct: false },
            { text: "Convert to Container (converts the VM backup into a Kubernetes Deployment)", correct: false }
        ],
        rationale: "Harvester's VirtualMachineRestore supports two modes: Replace Existing (newVM: false) to overwrite the original powered-off VM, and Create New (newVM: true) to spin up a new VM from the backup."
    },
    {
        type: "MULTI",
        text: "Which two task types can be configured inside a Harvester ScheduleVMBackup resource? (Select 2 options)",
        options: [
            { text: "backup (recurring off-cluster VM Backups to the Backup Target)", correct: true },
            { text: "snapshot (recurring in-cluster VM Snapshots stored in Longhorn)", correct: true },
            { text: "etcd-snapshot (recurring RKE2 control-plane database snapshots)", correct: false },
            { text: "image-export (recurring export of VMs to QCOW2 files)", correct: false }
        ],
        rationale: "ScheduleVMBackup supports two task types: 'backup' (vm-backup) for off-cluster backups to S3/NFS and 'snapshot' (vm-snapshot) for local in-cluster snapshots."
    },
    {
        type: "MULTI",
        text: "Which three items are automatically captured in a Harvester VM Backup's metadata so the VM can be faithfully restored on another cluster? (Select 3 options)",
        options: [
            { text: "The VirtualMachine specification (CPU, memory, disk bus, network interfaces)", correct: true },
            { text: "Referenced Cloud-Init user-data and network-data Secrets", correct: true },
            { text: "Associated Longhorn volume specifications and VM Image metadata", correct: true },
            { text: "The live RAM contents (hibernation memory dump) of the running guest OS", correct: false },
            { text: "All Prometheus time-series metrics collected for the VM", correct: false }
        ],
        rationale: "Harvester VM Backups capture the VM spec, Cloud-Init secrets, SSH key references, volume definitions, and VM image metadata. Live RAM dumps and Prometheus metrics are not included."
    },
    {
        type: "MULTI",
        text: "Which two conditions can cause a Harvester VM Backup to fail or remain stuck in a non-ready state? (Select 2 options)",
        options: [
            { text: "The external NFS server or S3 endpoint is unreachable or credentials have expired", correct: true },
            { text: "One or more attached Longhorn volumes are degraded or have no healthy replicas available", correct: true },
            { text: "The VM is currently powered off when the backup is initiated", correct: false },
            { text: "The VM has fewer than two network interfaces attached", correct: false }
        ],
        rationale: "VM Backups require reachable external Backup Target storage with valid credentials and healthy Longhorn volume replicas. Powered-off VMs can be backed up normally without issue."
    },
    {
        type: "MULTI",
        text: "Which two commands are valid subcommands of 'rke2 etcd-snapshot' on a Harvester management node? (Select 2 options)",
        options: [
            { text: "rke2 etcd-snapshot save", correct: true },
            { text: "rke2 etcd-snapshot ls", correct: true },
            { text: "rke2 etcd-snapshot restore-vm", correct: false },
            { text: "rke2 etcd-snapshot clone-pvc", correct: false }
        ],
        rationale: "RKE2 provides 'rke2 etcd-snapshot save', 'ls', 'delete', and 'prune' to manage etcd snapshots on management nodes."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe Harvester Volume Snapshot cloning? (Select 2 options)",
        options: [
            { text: "A new writable Harvester Volume (PVC) can be created from an existing Volume Snapshot", correct: true },
            { text: "The cloned volume can be attached to a different VM for testing, data recovery, or staging", correct: true },
            { text: "Cloning a Volume Snapshot requires powering off the source VM", correct: false },
            { text: "Cloning a Volume Snapshot automatically deletes the original snapshot upon completion", correct: false }
        ],
        rationale: "Volume Snapshot cloning creates an independent PVC from an existing VolumeSnapshot without interrupting the source VM or deleting the snapshot, making it ideal for testing and file-level recovery."
    },
    {
        type: "MULTI",
        text: "When designing a cross-cluster Disaster Recovery architecture between a Primary and DR Harvester cluster using a shared S3 Backup Target, which three best practices should be followed? (Select 3 options)",
        options: [
            { text: "Create matching VM Network (VLAN) names and namespaces on both clusters to streamline VM restores", correct: true },
            { text: "Periodically test restoring critical VM backups on the DR cluster (into an isolated network) to validate RTO and backup integrity", correct: true },
            { text: "Use S3 bucket versioning or object-level security/IAM policies to protect backups from accidental deletion or ransomware", correct: true },
            { text: "Point both clusters to the same local Longhorn storage pool over iSCSI", correct: false },
            { text: "Disable the backup-target refresh interval on the DR cluster permanently", correct: false }
        ],
        rationale: "Matching network definitions, regular DR restore drills, and securing the S3 bucket are essential DR best practices. Longhorn pools are strictly per-cluster, and the DR cluster needs backup-target refresh enabled to sync metadata."
    },
    {
        type: "MULTI",
        text: "Which two parameters are configured inside /etc/rancher/rke2/config.yaml (or Harvester RKE2 config) to customize automated local etcd snapshots on Harvester management nodes? (Select 2 options)",
        options: [
            { text: "etcd-snapshot-schedule-cron", correct: true },
            { text: "etcd-snapshot-retention", correct: true },
            { text: "vm-backup-schedule-cron", correct: false },
            { text: "longhorn-replica-retention", correct: false }
        ],
        rationale: "RKE2 controls automated etcd snapshot frequency and retention via the etcd-snapshot-schedule-cron and etcd-snapshot-retention parameters."
    },
    {
        type: "MULTI",
        text: "Which two statements are true regarding the 'Virtual Hosted-Style' option when configuring an S3 Backup Target in Harvester? (Select 2 options)",
        options: [
            { text: "When enabled, requests use the bucket name as a subdomain (https://<bucket>.<endpoint>)", correct: true },
            { text: "When disabled, requests use path-style addressing (https://<endpoint>/<bucket>), which is commonly required by on-premises S3-compatible servers like MinIO", correct: true },
            { text: "Enabling it encrypts all VM backups with AES-512 automatically", correct: false },
            { text: "Enabling it allows NFS shares to be accessed over HTTPS", correct: false }
        ],
        rationale: "S3 Virtual Hosted-Style switches between subdomain-style (bucket.endpoint) and path-style (endpoint/bucket) URLs; many self-hosted S3 services require path-style (virtualHostedStyle: false)."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (47 - 54)
    // =========================================================================
    {
        type: "FILL",
        text: "What is the exact name of the Harvester Setting (under Advanced > Settings) used to configure the cluster-wide NFS or S3 Backup Target?",
        answer: "backup-target",
        validAnswers: ["backup-target"],
        rationale: "The 'backup-target' setting in Harvester stores the NFS or S3 Backup Target configuration and syncs it to Longhorn."
    },
    {
        type: "FILL",
        text: "What is the name of the Kubernetes Custom Resource (CRD) used by Harvester to represent both VM Backups and VM Snapshots?",
        answer: "VirtualMachineBackup",
        validAnswers: ["VirtualMachineBackup", "virtualmachinebackup", "virtualmachinebackups", "vmbackup"],
        rationale: "Harvester represents both off-cluster VM Backups (type: backup) and in-cluster VM Snapshots (type: snapshot) using the VirtualMachineBackup CRD."
    },
    {
        type: "FILL",
        text: "What is the name of the Kubernetes Custom Resource (CRD) used by Harvester to define recurring VM Backup and VM Snapshot schedules?",
        answer: "ScheduleVMBackup",
        validAnswers: ["ScheduleVMBackup", "schedulevmbackup", "schedulevmbackups", "svmbackup"],
        rationale: "The ScheduleVMBackup CRD (harvesterhci.io/v1beta1) manages cron-based recurring VM backup and snapshot schedules."
    },
    {
        type: "FILL",
        text: "What is the exact package/daemon name that must run inside a guest VM so Harvester can freeze filesystems for application-consistent snapshots and backups?",
        answer: "qemu-guest-agent",
        validAnswers: ["qemu-guest-agent"],
        rationale: "The qemu-guest-agent daemon inside the guest OS receives KubeVirt's fsfreeze/fsthaw commands to produce application-consistent backups and snapshots."
    },
    {
        type: "FILL",
        text: "What is the default directory path on a Harvester management node where local RKE2 etcd snapshots are stored?",
        answer: "/var/lib/rancher/rke2/server/db/snapshots",
        validAnswers: ["/var/lib/rancher/rke2/server/db/snapshots", "/var/lib/rancher/rke2/server/db/snapshots/"],
        rationale: "RKE2 stores local etcd snapshots in /var/lib/rancher/rke2/server/db/snapshots/ on control-plane (management) nodes."
    },
    {
        type: "FILL",
        text: "What is the exact name of the Harvester Setting used to trust a self-signed TLS CA certificate for a private S3-compatible Backup Target?",
        answer: "additional-ca",
        validAnswers: ["additional-ca"],
        rationale: "The 'additional-ca' setting distributes custom CA certificates across Harvester and Longhorn so TLS connections to private S3 endpoints succeed."
    },
    {
        type: "FILL",
        text: "Which rke2 command-line flag is used to reinitialize an etcd cluster from a snapshot on the first management node during disaster recovery?",
        answer: "--cluster-reset",
        validAnswers: ["--cluster-reset", "cluster-reset"],
        rationale: "Running 'rke2 server --cluster-reset --cluster-reset-restore-path=<snapshot>' resets the etcd cluster to a single member restored from the specified snapshot."
    },
    {
        type: "FILL",
        text: "What is the name of the Kubernetes Custom Resource (CRD) created by Harvester to track and execute a VM restore operation?",
        answer: "VirtualMachineRestore",
        validAnswers: ["VirtualMachineRestore", "virtualmachinerestore", "virtualmachinerestores", "vmrestore"],
        rationale: "Harvester uses the VirtualMachineRestore CRD (harvesterhci.io/v1beta1) to orchestrate restoring a VM from a backup or snapshot."
    },

    // =========================================================================
    // ORDERING QUESTIONS (55 - 58)
    // =========================================================================
    {
        type: "ORDER",
        text: "Arrange the steps in the correct order to perform a cross-cluster Disaster Recovery restore of a VM onto a secondary Harvester cluster using a shared S3 Backup Target:",
        items: [
            "Configure the backup-target setting on the secondary Harvester cluster with the same S3 bucket, endpoint, and credentials",
            "Wait for the backup-target refresh cycle to synchronize VirtualMachineBackup metadata from S3",
            "Verify that any required VM Networks (VLANs) exist on the secondary cluster",
            "Select the synced VM Backup and click Restore > Create New VM to provision the VM on the secondary cluster"
        ],
        correct: [
            "Configure the backup-target setting on the secondary Harvester cluster with the same S3 bucket, endpoint, and credentials",
            "Wait for the backup-target refresh cycle to synchronize VirtualMachineBackup metadata from S3",
            "Verify that any required VM Networks (VLANs) exist on the secondary cluster",
            "Select the synced VM Backup and click Restore > Create New VM to provision the VM on the secondary cluster"
        ],
        rationale: "First configure the shared Backup Target on the DR cluster, allow metadata sync to discover the backups, ensure target VM Networks exist, and then restore the VM as a new instance."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct order to restore a 3-node Harvester cluster's RKE2 etcd database from a local etcd snapshot:",
        items: [
            "Stop the rke2-server service on all three management nodes",
            "Run 'rke2 server --cluster-reset --cluster-reset-restore-path=<snapshot>' on the first management node",
            "Start the rke2-server service on the first management node and verify the cluster is up",
            "Remove /var/lib/rancher/rke2/server/db on the other two management nodes and start their rke2-server services to rejoin"
        ],
        correct: [
            "Stop the rke2-server service on all three management nodes",
            "Run 'rke2 server --cluster-reset --cluster-reset-restore-path=<snapshot>' on the first management node",
            "Start the rke2-server service on the first management node and verify the cluster is up",
            "Remove /var/lib/rancher/rke2/server/db on the other two management nodes and start their rke2-server services to rejoin"
        ],
        rationale: "All rke2-server instances must be stopped first; then node 1 performs --cluster-reset with the snapshot and starts; finally nodes 2 and 3 clear their old db directory and start rke2-server to rejoin cleanly."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct order to perform an in-place ('Replace Existing') VM restore from a VM Backup in Harvester:",
        items: [
            "Stop (power off) the existing Virtual Machine in the Harvester Dashboard",
            "Navigate to Backup & Snapshot > VM Backups and locate the desired backup point",
            "Click Restore > Replace Existing and choose whether to delete or retain the previous volumes",
            "Monitor the VirtualMachineRestore status until Ready and power on the restored VM"
        ],
        correct: [
            "Stop (power off) the existing Virtual Machine in the Harvester Dashboard",
            "Navigate to Backup & Snapshot > VM Backups and locate the desired backup point",
            "Click Restore > Replace Existing and choose whether to delete or retain the previous volumes",
            "Monitor the VirtualMachineRestore status until Ready and power on the restored VM"
        ],
        rationale: "An in-place restore requires the target VM to be powered off first, followed by selecting the backup, initiating Replace Existing with the desired volume deletion policy, and booting the VM once Ready."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct order to clone a production database disk using a Volume Snapshot and attach it to a staging VM:",
        items: [
            "Navigate to Volumes and take a Volume Snapshot of the production database PVC",
            "Navigate to Backup & Snapshot > Volume Snapshots and verify the snapshot status is Ready",
            "Select Restore on the Volume Snapshot to create a new standalone Harvester Volume (PVC)",
            "Edit the staging VM (or use Hot-plug Volume) to attach the newly cloned Volume"
        ],
        correct: [
            "Navigate to Volumes and take a Volume Snapshot of the production database PVC",
            "Navigate to Backup & Snapshot > Volume Snapshots and verify the snapshot status is Ready",
            "Select Restore on the Volume Snapshot to create a new standalone Harvester Volume (PVC)",
            "Edit the staging VM (or use Hot-plug Volume) to attach the newly cloned Volume"
        ],
        rationale: "You first capture a VolumeSnapshot of the source PVC, confirm it is Ready, restore it into a new independent PVC, and then attach that new volume to the staging VM."
    },

    // =========================================================================
    // MATCHING QUESTIONS (59 - 63)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Harvester backup and recovery concept with its accurate description:",
        pairs: [
            { term: "VM Backup", def: "Off-cluster backup of VM metadata and Longhorn volumes stored on external NFS or S3 storage" },
            { term: "VM Snapshot", def: "In-cluster point-in-time capture of VM metadata and all attached volumes stored on Longhorn replicas" },
            { term: "Volume Snapshot", def: "In-cluster point-in-time capture of a single Longhorn PersistentVolumeClaim" },
            { term: "RKE2 etcd Snapshot", def: "Backup of the Kubernetes and Harvester control-plane state stored by RKE2 management nodes" }
        ],
        rationale: "VM Backups go off-cluster to NFS/S3, VM Snapshots capture a full VM locally, Volume Snapshots capture a single disk locally, and RKE2 etcd snapshots protect cluster control-plane state."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester CRD with its primary role in backup and disaster recovery:",
        pairs: [
            { term: "VirtualMachineBackup", def: "Represents an individual VM Backup or VM Snapshot artifact and its ready state" },
            { term: "VirtualMachineRestore", def: "Orchestrates restoring a VM either in-place or as a new VM from a backup or snapshot" },
            { term: "ScheduleVMBackup", def: "Defines cron-based recurring VM backup or snapshot jobs with retention and failure limits" },
            { term: "VolumeSnapshot", def: "Standard Kubernetes CSI resource representing a point-in-time snapshot of a single PVC" }
        ],
        rationale: "Harvester combines its own CRDs (VirtualMachineBackup, VirtualMachineRestore, ScheduleVMBackup) with the standard Kubernetes VolumeSnapshot CRD for complete workload protection."
    },
    {
        type: "MATCHING",
        text: "Match each ScheduleVMBackup or Backup Target parameter with its function:",
        pairs: [
            { term: "retain", def: "Maximum number of backups or snapshots kept before the oldest ones are automatically pruned" },
            { term: "maxFailure", def: "Maximum consecutive failed runs allowed before Harvester suspends the recurring schedule" },
            { term: "refreshIntervalInSeconds", def: "Polling interval for synchronizing VM backup metadata from an external NFS or S3 target" },
            { term: "additional-ca", def: "Harvester setting used to trust self-signed TLS certificates on private S3 endpoints" }
        ],
        rationale: "retain controls backup count pruning, maxFailure guards against repeated schedule failures, refreshIntervalInSeconds controls cross-cluster metadata polling, and additional-ca configures custom TLS trust."
    },
    {
        type: "MATCHING",
        text: "Match each VM restore option with its resulting behavior in Harvester:",
        pairs: [
            { term: "Replace Existing (newVM: false)", def: "Overwrites the original stopped VM with the configuration and volumes from the backup" },
            { term: "Create New (newVM: true)", def: "Provisions a new VM with a new name, fresh MAC addresses, and newly cloned PVCs" },
            { term: "deletionPolicy: retain", def: "Keeps the original PVCs as detached volumes after an in-place VM restore completes" },
            { term: "deletionPolicy: delete", def: "Automatically removes the original PVCs after an in-place VM restore completes" }
        ],
        rationale: "Replace Existing restores in-place with configurable retention of previous PVCs, whereas Create New provisions a parallel VM with new identities and MAC addresses."
    },
    {
        type: "MATCHING",
        text: "Match each RKE2 etcd backup/restore command or path with its purpose on Harvester management nodes:",
        pairs: [
            { term: "rke2 etcd-snapshot save", def: "Creates an immediate manual snapshot of the Harvester cluster etcd database" },
            { term: "rke2 etcd-snapshot ls", def: "Lists existing local and S3 etcd snapshots available for recovery" },
            { term: "--cluster-reset", def: "Reinitializes a single-node etcd cluster from a snapshot during control-plane recovery" },
            { term: "/var/lib/rancher/rke2/server/db/snapshots/", def: "Default local filesystem directory storing RKE2 etcd snapshots on management nodes" }
        ],
        rationale: "RKE2 management commands (save, ls) and the --cluster-reset flag operate on snapshots stored by default under /var/lib/rancher/rke2/server/db/snapshots/."
    }
]);
