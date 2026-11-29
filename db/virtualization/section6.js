// =============================================================================
// SECTION 6: HIGH AVAILABILITY & LIVE MIGRATION
// =============================================================================
// [Topic Overview]
// This section covers SUSE Virtualization (Harvester HCI) High Availability
// architecture, etcd quorum and Witness nodes, kube-vip Management VIP failover,
// Node Maintenance Mode, KubeVirt Live Migration mechanics and prerequisites,
// dedicated Migration Networks, node failure recovery, and VM Affinity rules.
// -----------------------------------------------------------------------------
//
// * Harvester HA Architecture (3+ Management Nodes, etcd Quorum, Witness Node, kube-vip)
// * Node Maintenance Mode (Cordon, Drain, Automatic Live Migration, Upgrades)
// * Live Migration Mechanics (VirtualMachineInstanceMigration, RWX Volumes, CPU/Network)
// * Migration Network Configuration (Dedicated VLAN for Live Migration Traffic)
// * Eviction & Node Failure Handling (evictionStrategy, vm-force-reset-policy, Failover)
// * VM Scheduling, Node Selectors, Affinity & Anti-Affinity Rules
// =============================================================================

window.loadTopic("High Availability & Live Migration", [
    // --- SINGLE CHOICE (35) ---
    {
        type: "SINGLE",
        text: "What is the minimum number of full management (control-plane + etcd) nodes required to achieve High Availability with fault tolerance for a single node failure in SUSE Virtualization (Harvester)?",
        options: [
            { text: "3 management nodes", correct: true },
            { text: "2 management nodes", correct: false },
            { text: "4 management nodes", correct: false },
            { text: "1 management node and 1 worker node", correct: false }
        ],
        rationale: "Harvester relies on etcd (Raft consensus) for cluster state. Quorum requires a strict majority ((N/2) + 1), so 3 management nodes is the minimum to tolerate 1 node failure while maintaining quorum."
    },
    {
        type: "SINGLE",
        text: "When additional nodes join a Harvester cluster beyond the initial three nodes, how does Harvester assign cluster roles by default?",
        options: [
            { text: "The first three nodes automatically become management (control-plane + etcd) nodes, and subsequent nodes join as worker (compute/storage) nodes", correct: true },
            { text: "Every node that joins the cluster automatically becomes an etcd member", correct: false },
            { text: "Only the first node is a management node unless manually promoted via kubectl", correct: false },
            { text: "Even-numbered nodes become management nodes and odd-numbered nodes become witness nodes", correct: false }
        ],
        rationale: "Harvester automatically promotes the first 3 nodes to management nodes (control-plane, etcd, worker) to form an HA quorum; the 4th and subsequent nodes default to worker nodes unless explicitly promoted."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of deploying a Witness node in a 2-node Harvester edge cluster?",
        options: [
            { text: "To serve as a lightweight third etcd voting member for quorum without running VM workloads or storing Longhorn volume data", correct: true },
            { text: "To act as a dedicated backup target for storing VM snapshots", correct: false },
            { text: "To run all Windows VMs while the other two nodes run Linux VMs", correct: false },
            { text: "To replace kube-vip as an external BGP hardware router", correct: false }
        ],
        rationale: "A Harvester Witness node participates in etcd/control-plane quorum so a 2-node compute cluster can survive a single node outage without split-brain, while remaining tainted to avoid scheduling VM workloads or Longhorn replicas."
    },
    {
        type: "SINGLE",
        text: "Why is a 2-node Harvester cluster WITHOUT a Witness node unable to survive the failure of a single management node?",
        options: [
            { text: "Losing 1 of 2 etcd members leaves only 50% of voters, which fails the strict majority required for Raft quorum", correct: true },
            { text: "KubeVirt requires at least 2 active nodes to keep a single VM powered on", correct: false },
            { text: "Longhorn cannot mount volumes unless 3 physical disks exist on every host", correct: false },
            { text: "kube-vip disables itself whenever fewer than 3 nodes are present", correct: false }
        ],
        rationale: "Raft consensus requires (N/2) + 1 voting members. In a 2-member etcd cluster, quorum is 2, so losing either node causes the cluster control plane to become read-only/unavailable."
    },
    {
        type: "SINGLE",
        text: "Which component manages the Harvester Management Virtual IP (VIP) and automatically fails it over to another healthy management node if the active VIP holder goes down?",
        options: [
            { text: "kube-vip", correct: true },
            { text: "CoreDNS", correct: false },
            { text: "Flannel", correct: false },
            { text: "virt-controller", correct: false }
        ],
        rationale: "Harvester uses kube-vip in Layer 2 (ARP) leader-election mode across management nodes to advertise and fail over the cluster Management VIP seamlessly."
    },
    {
        type: "SINGLE",
        text: "How many simultaneous management node failures can a 5-management-node Harvester cluster tolerate while maintaining etcd quorum?",
        options: [
            { text: "2 management node failures", correct: true },
            { text: "1 management node failure", correct: false },
            { text: "3 management node failures", correct: false },
            { text: "4 management node failures", correct: false }
        ],
        rationale: "Using the Raft fault tolerance formula (N - 1) / 2, a 5-node etcd cluster requires 3 nodes for quorum and can therefore tolerate up to 2 simultaneous management node failures."
    },
    {
        type: "SINGLE",
        text: "What happens immediately after an administrator enables Maintenance Mode on a Harvester host from the UI?",
        options: [
            { text: "The node is cordoned (marked unschedulable) and Harvester automatically initiates live migration of eligible running VMs to other healthy nodes", correct: true },
            { text: "All VMs on the node are immediately powered off without graceful shutdown", correct: false },
            { text: "The node is permanently removed from the Kubernetes cluster and etcd", correct: false },
            { text: "All Longhorn replicas stored on the node are permanently deleted immediately", correct: false }
        ],
        rationale: "Enabling Maintenance Mode cordons the node so no new workloads are scheduled on it and triggers automatic live migration of migratable VMs off the host so maintenance or reboots can occur with zero VM downtime."
    },
    {
        type: "SINGLE",
        text: "After a Harvester node completes hardware maintenance and the administrator disables Maintenance Mode, what happens to the VMs that were previously migrated off that node?",
        options: [
            { text: "The node becomes schedulable for new workloads, while previously migrated VMs remain on their current hosts unless manually migrated back", correct: true },
            { text: "Harvester immediately live-migrates every VM back to its original host", correct: false },
            { text: "All VMs in the cluster are rebooted to rebalance CPU utilization", correct: false },
            { text: "The node stays cordoned until a full cluster upgrade runs", correct: false }
        ],
        rationale: "Disabling Maintenance Mode uncordons the host so it can accept new VMs and future migrations, but Harvester does not automatically move running VMs back to avoid unnecessary migration overhead."
    },
    {
        type: "SINGLE",
        text: "What occurs if an administrator attempts to place a node into Maintenance Mode while it hosts a VM that cannot be live-migrated (for example, a VM with a PCI passthrough GPU attached)?",
        options: [
            { text: "Harvester warns about non-migratable VMs and requires stopping/shutting down those VMs (or forcing eviction) before Maintenance Mode completes", correct: true },
            { text: "Harvester automatically detaches the physical GPU and live-migrates the VM anyway", correct: false },
            { text: "Harvester deletes the VM and its PersistentVolumeClaims automatically", correct: false },
            { text: "Harvester shuts down the entire cluster to protect the GPU", correct: false }
        ],
        rationale: "VMs attached to host-local hardware such as PCI/GPU passthrough devices cannot be live-migrated. Harvester notifies the administrator so those VMs can be shut down before draining finishes."
    },
    {
        type: "SINGLE",
        text: "Which KubeVirt Custom Resource is created by Harvester whenever a Live Migration of a running Virtual Machine is triggered?",
        options: [
            { text: "VirtualMachineInstanceMigration", correct: true },
            { text: "VirtualMachineClone", correct: false },
            { text: "VolumeAttachmentMigration", correct: false },
            { text: "NodeDrainRequest", correct: false }
        ],
        rationale: "KubeVirt orchestrates live migrations through the VirtualMachineInstanceMigration (VMIM) custom resource, which tracks migration phase, source/target nodes, and completion status."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes PersistentVolumeClaim (PVC) access mode is required on a VM's Longhorn disk volumes to support Live Migration between Harvester nodes?",
        options: [
            { text: "ReadWriteMany (RWX)", correct: true },
            { text: "ReadWriteOnce (RWO)", correct: false },
            { text: "ReadOnlyMany (ROX)", correct: false },
            { text: "ReadWriteOncePod (RWOP)", correct: false }
        ],
        rationale: "During Live Migration, both the source and target virt-launcher Pods temporarily attach to the underlying block volume simultaneously during switchover, which requires ReadWriteMany (RWX) Block mode in Longhorn/KubeVirt."
    },
    {
        type: "SINGLE",
        text: "How does KubeVirt execute a Live Migration of a running VM between two Harvester nodes?",
        options: [
            { text: "It starts a target virt-launcher Pod on the destination node, pre-copies dirty memory pages over the network, and performs a brief cutover to the target QEMU process", correct: true },
            { text: "It suspends the VM to disk, copies the entire virtual disk image via SCP, and boots the VM cold on the target node", correct: false },
            { text: "It creates a full Longhorn backup to S3 and restores it on the destination node", correct: false },
            { text: "It converts the VM into a container image and pushes it to a local registry", correct: false }
        ],
        rationale: "KubeVirt uses QEMU pre-copy live migration: a target virt-launcher Pod is scheduled on the destination host, RAM pages are iteratively streamed over the network, and once converged, execution cuts over with minimal pause."
    },
    {
        type: "SINGLE",
        text: "Why can a Live Migration fail if a cluster contains a mix of older and newer physical CPUs without a compatible CPU model configured?",
        options: [
            { text: "The destination host CPU may lack instruction set flags exposed to the running guest VM on the source host", correct: true },
            { text: "Harvester refuses to join nodes with different CPU generations into the same cluster", correct: false },
            { text: "Longhorn volumes are encrypted using the physical CPU serial number", correct: false },
            { text: "Multus CNI cannot bridge packets between different CPU vendors", correct: false }
        ],
        rationale: "Live migration requires the target host's CPU to support all CPU instruction flags currently exposed to the running guest OS; incompatible CPU models prevent QEMU from resuming the VM on the target."
    },
    {
        type: "SINGLE",
        text: "A VM is attached to a custom VLAN VM Network ('vlan-100') defined on Cluster Network 'vm-net'. A live migration to Node 3 fails to schedule. What is the most likely networking cause?",
        options: [
            { text: "Node 3 is not included in any Network Configuration (VlanConfig) for the 'vm-net' Cluster Network", correct: true },
            { text: "Node 3 has a different Management IP address than Node 1", correct: false },
            { text: "VLAN 100 is not configured as the Harvester Management VIP", correct: false },
            { text: "Node 3 is running kube-vip in standby mode", correct: false }
        ],
        rationale: "For a VM to live-migrate to a destination host, that host must have the same Cluster Network and VM Network available; Harvester adds node labels per Cluster Network so the scheduler rejects nodes lacking the required Cluster Network."
    },
    {
        type: "SINGLE",
        text: "Which device attachment on a Harvester VM explicitly prevents Live Migration to another host?",
        options: [
            { text: "A host PCI or GPU passthrough device", correct: true },
            { text: "A Longhorn RWX block disk volume", correct: false },
            { text: "A virtio network interface on a shared VLAN VM Network", correct: false },
            { text: "A Cloud-Init configuration volume", correct: false }
        ],
        rationale: "Host-local hardware such as PCI/GPU or USB passthrough devices is physically bound to the source host and cannot be live-migrated across nodes."
    },
    {
        type: "SINGLE",
        text: "Why do production Harvester deployments configure a dedicated Migration Network on a separate VLAN?",
        options: [
            { text: "To isolate high-bandwidth VM memory-copy traffic during live migrations from cluster management and production VM networks", correct: true },
            { text: "Because KubeVirt cannot perform live migration over the default Pod network", correct: false },
            { text: "To allow VMs to migrate directly across the public internet without a VPN", correct: false },
            { text: "To bypass the RWX Longhorn volume requirement for live migration", correct: false }
        ],
        rationale: "Live migration streams gigabytes of active VM RAM between hosts. Dedicating a separate VLAN/network prevents migration bursts from saturating the management network or impacting latency-sensitive production workloads."
    },
    {
        type: "SINGLE",
        text: "What is the default 'evictionStrategy' configured on Virtual Machines created through the Harvester UI?",
        options: [
            { text: "LiveMigrate", correct: true },
            { text: "None", correct: false },
            { text: "External", correct: false },
            { text: "ForceDelete", correct: false }
        ],
        rationale: "Harvester sets 'evictionStrategy: LiveMigrate' by default on VMs so that Kubernetes node drains (such as Maintenance Mode or cluster upgrades) gracefully live-migrate VMs instead of terminating them."
    },
    {
        type: "SINGLE",
        text: "What happens during a node drain to a VM whose 'evictionStrategy' is set to 'LiveMigrateIfPossible' when the VM cannot be live-migrated?",
        options: [
            { text: "KubeVirt falls back to terminating and rescheduling the VM on another node instead of blocking the drain", correct: true },
            { text: "The node drain hangs indefinitely until the administrator manually deletes the VM", correct: false },
            { text: "The VM is permanently deleted along with all its disks", correct: false },
            { text: "The host skips Maintenance Mode and remains schedulable", correct: false }
        ],
        rationale: "With 'LiveMigrateIfPossible', KubeVirt live-migrates the VM if it is migratable; otherwise, it falls back to terminating the VMI so the drain can proceed and the VM can restart elsewhere."
    },
    {
        type: "SINGLE",
        text: "A physical Harvester host suffers a sudden power supply failure and goes completely offline. What happens to the VMs that were running on that host if 'vm-force-reset-policy' is enabled?",
        options: [
            { text: "After the configured period expires and the node remains unreachable, Harvester force-deletes the stuck VM Pods so KubeVirt reschedules and restarts the VMs on healthy nodes", correct: true },
            { text: "The VMs are live-migrated with zero downtime from the powered-off host's RAM", correct: false },
            { text: "The VMs remain permanently stuck in 'Terminating' state until the failed hardware is repaired", correct: false },
            { text: "Harvester automatically wipes the failed host's Longhorn replicas and creates blank VMs", correct: false }
        ],
        rationale: "When a host dies abruptly, Kubernetes leaves stateful Pods in 'Terminating' state to prevent split-brain. Harvester's 'vm-force-reset-policy' waits for the configured timeout and then force-deletes stuck VM Pods so KubeVirt can restart the VMs on surviving hosts."
    },
    {
        type: "SINGLE",
        text: "Why is live migration NOT possible when a physical Harvester host experiences an unexpected power loss or kernel panic?",
        options: [
            { text: "Because live migration requires the source host and QEMU process to be alive to stream active guest memory to the destination node", correct: true },
            { text: "Because kube-vip blocks all network traffic during a power failure", correct: false },
            { text: "Because Longhorn deletes all RWX volumes when a host powers off", correct: false },
            { text: "Because etcd loses quorum whenever any single node powers off", correct: false }
        ],
        rationale: "Live migration transfers active RAM state from a running source hypervisor. An abrupt host crash causes HA failover (cold restart of the VM on a surviving node from its replicated Longhorn disk), not live migration."
    },
    {
        type: "SINGLE",
        text: "Which Harvester global setting controls automatic recovery of VMs stranded on a failed or unreachable node?",
        options: [
            { text: "vm-force-reset-policy", correct: true },
            { text: "storage-network", correct: false },
            { text: "overcommit-config", correct: false },
            { text: "auto-disk-provision-paths", correct: false }
        ],
        rationale: "The 'vm-force-reset-policy' setting enables and configures the timeout period (in seconds) after which Harvester force-resets VMs stuck on an unresponsive/dead node so they can be rescheduled."
    },
    {
        type: "SINGLE",
        text: "What risk must administrators consider when setting an overly aggressive (very short) timeout in 'vm-force-reset-policy'?",
        options: [
            { text: "A brief network partition could cause Harvester to force-restart a VM on another node while the original host is still running it, risking storage/split-brain issues", correct: true },
            { text: "It will disable live migration during Maintenance Mode", correct: false },
            { text: "It will reduce the Longhorn replica count to 1 automatically", correct: false },
            { text: "It will prevent kube-vip from electing a leader", correct: false }
        ],
        rationale: "If a node is only temporarily partitioned rather than truly dead, force-deleting its VM Pods too early can lead to split-brain or conflicting I/O attempts before the original node fences or drops the workload."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to guarantee that two database VMs ('db-primary' and 'db-standby') are NEVER scheduled on the same physical Harvester host. Which Kubernetes scheduling mechanism should be configured on the VMs?",
        options: [
            { text: "Required VM/Pod Anti-Affinity with topologyKey 'kubernetes.io/hostname'", correct: true },
            { text: "Preferred Node Affinity targeting the same hostname", correct: false },
            { text: "Required VM/Pod Affinity with topologyKey 'kubernetes.io/hostname'", correct: false },
            { text: "A Load Balancer Backend Server Selector", correct: false }
        ],
        rationale: "Required Pod/VM Anti-Affinity (requiredDuringSchedulingIgnoredDuringExecution) with topologyKey 'kubernetes.io/hostname' strictly prevents the scheduler from placing matching VMs on the same physical node."
    },
    {
        type: "SINGLE",
        text: "What is the difference between 'Required' (hard) and 'Preferred' (soft) Affinity/Anti-Affinity rules when scheduling VMs in Harvester?",
        options: [
            { text: "Required rules must be strictly satisfied or the VM remains Pending, whereas Preferred rules are best-effort and the VM can still schedule if no ideal host is available", correct: true },
            { text: "Required rules apply only during Live Migration, whereas Preferred rules apply only at initial boot", correct: false },
            { text: "Preferred rules automatically trigger node Maintenance Mode when violated", correct: false },
            { text: "Required rules require a Witness node, whereas Preferred rules do not", correct: false }
        ],
        rationale: "Hard rules (requiredDuringSchedulingIgnoredDuringExecution) block scheduling if unsatisfied; soft rules (preferredDuringSchedulingIgnoredDuringExecution) use weights to guide placement without preventing startup."
    },
    {
        type: "SINGLE",
        text: "An administrator wants an application VM to run on the same physical host as a high-throughput local caching VM to minimize inter-node network latency. Which scheduling rule should be used?",
        options: [
            { text: "VM/Pod Affinity with topologyKey 'kubernetes.io/hostname'", correct: true },
            { text: "VM/Pod Anti-Affinity with topologyKey 'kubernetes.io/hostname'", correct: false },
            { text: "Node Anti-Affinity targeting all worker nodes", correct: false },
            { text: "Setting evictionStrategy to None", correct: false }
        ],
        rationale: "Pod/VM Affinity with topologyKey 'kubernetes.io/hostname' co-locates VMs matching the target label selector onto the same physical Harvester host."
    },
    {
        type: "SINGLE",
        text: "How does a Harvester cluster leverage Maintenance Mode and Live Migration during a zero-downtime Harvester version upgrade?",
        options: [
            { text: "The upgrade controller sequentially places one node at a time into Maintenance Mode, live-migrates its VMs to other nodes, upgrades the node, reboots it, and proceeds to the next node", correct: true },
            { text: "The upgrade controller powers off all VMs simultaneously and upgrades all nodes in parallel", correct: false },
            { text: "The upgrade controller moves all VMs to the Witness node while upgrading all compute nodes together", correct: false },
            { text: "The upgrade controller exports all VMs to an external NFS server before reinstalling the cluster", correct: false }
        ],
        rationale: "Harvester performs rolling upgrades one node at a time: draining via live migration, upgrading the OS and RKE2/Harvester components, rebooting the host, and waiting for readiness before moving to the next node."
    },
    {
        type: "SINGLE",
        text: "What happens if an administrator clicks 'Abort Migration' on a VM whose Live Migration is currently in progress in Harvester?",
        options: [
            { text: "The migration is canceled, the target virt-launcher Pod is terminated, and the VM continues running uninterrupted on the original source node", correct: true },
            { text: "Both source and target Pods are deleted and the VM powers off immediately", correct: false },
            { text: "The VM is forced to switch over immediately with partial memory state", correct: false },
            { text: "The source node automatically enters Maintenance Mode", correct: false }
        ],
        rationale: "Because the source QEMU instance remains authoritative until final cutover, aborting an in-progress live migration safely cleans up the target Pod and leaves the VM running on the source host."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes taint is automatically applied to a Harvester Witness node to prevent regular VMs and Longhorn data Pods from being scheduled on it?",
        options: [
            { text: "node-role.harvesterhci.io/witness=true:NoExecute", correct: true },
            { text: "node-role.kubernetes.io/worker=true:NoSchedule", correct: false },
            { text: "harvesterhci.io/maintenance=true:PreferNoSchedule", correct: false },
            { text: "longhorn.io/storage-only=true:NoExecute", correct: false }
        ],
        rationale: "Harvester taints Witness nodes with 'node-role.harvesterhci.io/witness=true:NoExecute' so that tenant VMs and Longhorn storage replicas are never scheduled onto the lightweight Witness host."
    },
    {
        type: "SINGLE",
        text: "In a 3-node Harvester cluster where every VM disk uses Longhorn's default 3 replicas, what happens to VM storage availability when 1 node fails?",
        options: [
            { text: "The volume enters a Degraded state with 2 healthy replicas remaining and continues serving full read/write I/O without data loss", correct: true },
            { text: "The volume immediately becomes read-only until the failed node returns", correct: false },
            { text: "All VMs using that volume crash immediately due to storage quorum loss", correct: false },
            { text: "Longhorn automatically converts the volume to ReadWriteOnce mode", correct: false }
        ],
        rationale: "With 3 replicas across 3 nodes, losing 1 node leaves 2 healthy replicas online. Longhorn marks the volume Degraded while continuing uninterrupted read/write I/O."
    },
    {
        type: "SINGLE",
        text: "Which command can an administrator run on a Harvester management node to inspect active and historical KubeVirt Live Migration objects across all namespaces?",
        options: [
            { text: "kubectl get vmim -A", correct: true },
            { text: "kubectl get vlanconfig -A", correct: false },
            { text: "kubectl get ippool -A", correct: false },
            { text: "kubectl get nad -A", correct: false }
        ],
        rationale: "'vmim' is the shortname for VirtualMachineInstanceMigration. Running 'kubectl get vmim -A' lists all live migration objects and their phases (Running, Succeeded, Failed)."
    },
    {
        type: "SINGLE",
        text: "Why might a Live Migration of a memory-intensive database VM time out or struggle to converge on a busy network?",
        options: [
            { text: "The guest VM is dirtying memory pages faster than the migration network bandwidth can transfer them to the target node", correct: true },
            { text: "Longhorn does not allow databases to be stored on RWX volumes", correct: false },
            { text: "kube-vip resets TCP connections every 5 seconds during migration", correct: false },
            { text: "KubeVirt only supports live migration for VMs with less than 4 GB of RAM", correct: false }
        ],
        rationale: "In pre-copy live migration, if a workload modifies (dirties) RAM pages faster than the available migration bandwidth, memory convergence slows or fails unless bandwidth is increased or auto-converge/post-copy policies apply."
    },
    {
        type: "SINGLE",
        text: "When a VM is live-migrated to another Harvester node, what happens to its IP address and MAC address on a VLAN VM Network?",
        options: [
            { text: "Both the VM's MAC address and IP address remain unchanged, and gratuitous ARP updates the physical switch forwarding table", correct: true },
            { text: "The VM is assigned a brand new MAC address and must request a new DHCP lease", correct: false },
            { text: "The VM's IP address changes to match the destination Harvester host's management IP", correct: false },
            { text: "All active TCP sessions to the VM are forcibly terminated by Multus", correct: false }
        ],
        rationale: "A live-migrated VM retains its persistent MAC address and guest OS IP configuration. Upon cutover on the destination host, RARP/gratuitous ARP notifies upstream switches of the new port location so active sessions stay alive."
    },
    {
        type: "SINGLE",
        text: "Which Harvester UI action allows an administrator to manually move a running VM to a specific healthy destination host without putting the source host into Maintenance Mode?",
        options: [
            { text: "Select 'Migrate' from the VM's action menu and choose the target node", correct: true },
            { text: "Select 'Clone' from the VM's action menu and delete the original", correct: false },
            { text: "Edit the VM's YAML to change 'spec.runStrategy' to 'Halted'", correct: false },
            { text: "Detach the VM's root disk and reattach it on the target node", correct: false }
        ],
        rationale: "Harvester provides a direct 'Migrate' action on each running VM, allowing administrators to select a specific target node (or let the scheduler choose) for on-demand live migration."
    },
    {
        type: "SINGLE",
        text: "What happens if an administrator pins a VM to a specific physical host using a strict Node Selector (kubernetes.io/hostname=node1) and later enables Maintenance Mode on node1?",
        options: [
            { text: "Live migration fails to find an eligible destination host because the strict Node Selector forbids scheduling the VM on any host other than node1", correct: true },
            { text: "Harvester automatically deletes the Node Selector so the VM can migrate to node2", correct: false },
            { text: "The VM migrates to the Witness node temporarily", correct: false },
            { text: "KubeVirt ignores Node Selectors during Maintenance Mode", correct: false }
        ],
        rationale: "Hard Node Selectors (like pinning to a single hostname) prevent the Kubernetes scheduler from placing the target virt-launcher Pod on any other node, blocking live migration and HA failover."
    },
    {
        type: "SINGLE",
        text: "In Harvester, which component watches for Kubernetes Node readiness changes and orchestrates VMI lifecycle state transitions across the cluster?",
        options: [
            { text: "virt-controller", correct: true },
            { text: "harvester-network-controller", correct: false },
            { text: "kube-vip", correct: false },
            { text: "longhorn-csi-plugin", correct: false }
        ],
        rationale: "KubeVirt's virt-controller runs in the control plane, monitoring VMI objects, Node status, and VirtualMachineInstanceMigrations to reconcile Pod creation and failover."
    },

    // --- MULTI CHOICE (11) ---
    {
        type: "MULTI",
        text: "Which three requirements must be met for a Harvester VM to successfully Live Migrate between two nodes? (Select 3 options)",
        options: [
            { text: "The VM's Longhorn disk volumes must use ReadWriteMany (RWX) access mode", correct: true },
            { text: "The target node must have compatible CPU architecture/features and sufficient free CPU/RAM", correct: true },
            { text: "The target node must have access to the same VM Network(s) / Cluster Network(s) attached to the VM", correct: true },
            { text: "The VM must be powered off prior to starting the migration", correct: false },
            { text: "The VM must have a PCI passthrough GPU attached", correct: false }
        ],
        rationale: "Live migration moves a running VM and requires RWX shared block volumes, CPU compatibility and available compute capacity on the target host, and matching Cluster/VM Networks. PCI passthrough devices block live migration."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe a Harvester Witness node? (Select 2 options)",
        options: [
            { text: "It enables High Availability quorum in a 2-node compute cluster by providing a third etcd voter", correct: true },
            { text: "It has significantly lower CPU, RAM, and disk hardware requirements than full compute/storage nodes because it does not run VMs or store Longhorn replicas", correct: true },
            { text: "It automatically takes over running all VMs if one of the two compute nodes fails", correct: false },
            { text: "It requires at least 10 TB of local NVMe storage for Longhorn replicas", correct: false }
        ],
        rationale: "A Witness node provides the 3rd etcd/control-plane quorum vote in a 2-node cluster with minimal hardware specs, and is tainted so it never runs VMs or hosts Longhorn data."
    },
    {
        type: "MULTI",
        text: "Which two tasks are automatically performed by Harvester when a node is placed into Maintenance Mode? (Select 2 options)",
        options: [
            { text: "The node is cordoned to prevent new VMs and Pods from being scheduled onto it", correct: true },
            { text: "Migratable VMs running on the node are automatically live-migrated to other healthy nodes", correct: true },
            { text: "The node's operating system is immediately factory-reset", correct: false },
            { text: "All Longhorn volumes in the cluster are reduced to 1 replica", correct: false }
        ],
        rationale: "Maintenance Mode cordons the host and triggers automatic live migration of eligible VMs off the host without resetting the OS or changing cluster-wide replica counts."
    },
    {
        type: "MULTI",
        text: "Which two factors can prevent a Harvester VM from being live-migrated to another node? (Select 2 options)",
        options: [
            { text: "A host PCI, GPU, or USB passthrough device is attached to the VM", correct: true },
            { text: "A strict Node Selector pins the VM exclusively to its current physical host", correct: true },
            { text: "The VM uses the virtio network interface model", correct: false },
            { text: "The VM has Cloud-Init user data configured", correct: false }
        ],
        rationale: "Host-local passthrough hardware and single-host Node Selectors prevent live migration. virtio NICs and Cloud-Init configurations fully support live migration."
    },
    {
        type: "MULTI",
        text: "Which two benefits are provided by kube-vip in a 3-node High Availability Harvester cluster? (Select 2 options)",
        options: [
            { text: "Provides a single highly available Management Virtual IP (VIP) for accessing the Harvester UI and Kubernetes API", correct: true },
            { text: "Automatically elects a new leader and fails over the Management VIP if the current active management node fails", correct: true },
            { text: "Replicates Longhorn block storage data between nodes", correct: false },
            { text: "Streams VM memory pages during KubeVirt live migration", correct: false }
        ],
        rationale: "kube-vip ensures uninterrupted access to the Harvester API and Web UI by maintaining a floating Management VIP across management nodes via leader election."
    },
    {
        type: "MULTI",
        text: "Which two statements about Harvester High Availability and etcd quorum are true? (Select 2 options)",
        options: [
            { text: "An odd number of management nodes (3 or 5) is recommended for optimal Raft quorum fault tolerance", correct: true },
            { text: "A 3-management-node cluster can tolerate 1 management node failure without losing control-plane availability", correct: true },
            { text: "A 4-management-node cluster tolerates more failures than a 3-management-node cluster", correct: false },
            { text: "Worker nodes participate as voting members in the etcd cluster", correct: false }
        ],
        rationale: "Odd numbers (3, 5) optimize quorum: 3 nodes tolerate 1 failure, and 4 nodes also only tolerate 1 failure (quorum=3) while increasing write consensus overhead. Worker nodes do not run etcd."
    },
    {
        type: "MULTI",
        text: "Which two scenarios will trigger an automatic HA cold restart (failover) of a VM on a surviving node rather than a zero-downtime Live Migration? (Select 2 options)",
        options: [
            { text: "The physical host running the VM suffers a sudden power outage", correct: true },
            { text: "The physical host experiences a kernel panic and becomes permanently unreachable", correct: true },
            { text: "An administrator enables Maintenance Mode on a healthy host", correct: false },
            { text: "An administrator clicks 'Migrate' on a running VM in the Harvester UI", correct: false }
        ],
        rationale: "Planned actions on healthy hosts (Maintenance Mode, manual Migrate) use zero-downtime Live Migration, whereas unplanned hard host crashes (power loss, kernel panic) rely on HA cold failover."
    },
    {
        type: "MULTI",
        text: "Which two scheduling constraints can be configured in Harvester's VM Scheduling tab to control VM placement across hosts? (Select 2 options)",
        options: [
            { text: "Node Scheduling (Run on any node, specific node, or matching node labels)", correct: true },
            { text: "VM / Pod Affinity and Anti-Affinity rules (Required or Preferred)", correct: true },
            { text: "Physical switch STP root bridge election", correct: false },
            { text: "Longhorn backup S3 retention schedule", correct: false }
        ],
        rationale: "Harvester exposes Kubernetes Node Scheduling (selectors/node affinity) and Pod/VM Affinity and Anti-Affinity rules directly in the VM creation and edit workflows."
    },
    {
        type: "MULTI",
        text: "Which two advantages are gained by configuring a dedicated Migration Network in Harvester? (Select 2 options)",
        options: [
            { text: "Prevents bulk memory transfer traffic during node drains from saturating the Management Network", correct: true },
            { text: "Allows higher throughput (e.g., dedicated 10GbE/25GbE uplinks with Jumbo Frames) to accelerate VM live migrations", correct: true },
            { text: "Allows VMs to live-migrate without requiring RWX Longhorn volumes", correct: false },
            { text: "Eliminates the need for etcd quorum in the cluster", correct: false }
        ],
        rationale: "A dedicated Migration Network isolates migration bandwidth from management/VM networks and allows using high-speed links and Jumbo Frames to speed up memory convergence."
    },
    {
        type: "MULTI",
        text: "When configuring VM Anti-Affinity to spread a 3-node clustered application across separate Harvester hosts, which two fields are essential in the rule definition? (Select 2 options)",
        options: [
            { text: "A Label Selector matching the application VMs (e.g., app=clustered-db)", correct: true },
            { text: "The Topology Key set to 'kubernetes.io/hostname'", correct: true },
            { text: "The VM's root disk size in GiB", correct: false },
            { text: "The physical switch VLAN ID", correct: false }
        ],
        rationale: "Pod/VM Anti-Affinity requires a label selector to identify peer VMs to avoid and a topologyKey ('kubernetes.io/hostname') to define the failure domain boundary (per physical host)."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe 'vm-force-reset-policy' in SUSE Virtualization (Harvester)? (Select 2 options)",
        options: [
            { text: "It can be enabled or disabled and configured with a timeout period in seconds", correct: true },
            { text: "It enables automatic recovery of VMs stranded on a failed/unreachable node by force-deleting their stuck Pods", correct: true },
            { text: "It automatically powers off healthy VMs during Maintenance Mode", correct: false },
            { text: "It replaces the need for Longhorn storage replication", correct: false }
        ],
        rationale: "'vm-force-reset-policy' provides configurable automatic force-deletion of VMI Pods stuck on dead nodes after a timeout period so KubeVirt can reschedule them onto healthy hosts."
    },

    // --- FILL IN THE BLANK (8) ---
    {
        type: "FILL",
        text: "Which component manages the Harvester Management Virtual IP (VIP) failover across management nodes?",
        answer: "kube-vip",
        validAnswers: ["kube-vip"],
        rationale: "kube-vip runs on Harvester management nodes to advertise and fail over the Management VIP."
    },
    {
        type: "FILL",
        text: "What is the name of the lightweight third node role used to provide etcd quorum in a 2-node Harvester cluster?",
        answer: "witness",
        validAnswers: ["witness", "witness node"],
        rationale: "A Witness node acts as a lightweight 3rd etcd/control-plane voting member without running VM workloads or storing Longhorn data."
    },
    {
        type: "FILL",
        text: "What is the exact KubeVirt Custom Resource kind created to execute and track a Live Migration of a running VM?",
        answer: "VirtualMachineInstanceMigration",
        validAnswers: ["VirtualMachineInstanceMigration", "virtualmachineinstancemigration", "vmim"],
        rationale: "KubeVirt uses the VirtualMachineInstanceMigration (shortname: vmim) resource to orchestrate live migrations."
    },
    {
        type: "FILL",
        text: "Which PVC access mode (abbreviation or full name) is required on Longhorn VM volumes to support Live Migration?",
        answer: "ReadWriteMany",
        validAnswers: ["ReadWriteMany", "rwx", "readwritemany"],
        rationale: "ReadWriteMany (RWX) allows both source and target virt-launcher Pods to attach to the block volume simultaneously during live migration cutover."
    },
    {
        type: "FILL",
        text: "What is the default 'evictionStrategy' value set on Harvester VMs to ensure zero-downtime evacuation during node drains?",
        answer: "LiveMigrate",
        validAnswers: ["LiveMigrate", "livemigrate"],
        rationale: "Harvester sets evictionStrategy to 'LiveMigrate' by default so node drains trigger live migration rather than VM termination."
    },
    {
        type: "FILL",
        text: "What is the exact Harvester global setting name that controls automatic forced recovery of VMs stuck on a failed/unreachable node?",
        answer: "vm-force-reset-policy",
        validAnswers: ["vm-force-reset-policy"],
        rationale: "The 'vm-force-reset-policy' setting defines whether and after how many seconds Harvester force-resets VMs stranded on a dead node."
    },
    {
        type: "FILL",
        text: "Which Kubernetes Topology Key is used in VM Anti-Affinity rules to ensure two VMs do not run on the same physical Harvester host?",
        answer: "kubernetes.io/hostname",
        validAnswers: ["kubernetes.io/hostname"],
        rationale: "Using 'kubernetes.io/hostname' as the topologyKey defines each physical Harvester node as a distinct anti-affinity domain."
    },
    {
        type: "FILL",
        text: "What is the minimum number of full management nodes required in a standard (non-witness) Harvester cluster to achieve HA etcd quorum?",
        answer: "3",
        validAnswers: ["3", "three"],
        rationale: "Three management nodes is the minimum required to establish a fault-tolerant Raft quorum capable of surviving a single node failure."
    },

    // --- ORDERING (4) ---
    {
        type: "ORDER",
        text: "Place the stages of a KubeVirt Live Migration in Harvester in the correct chronological order.",
        items: [
            "QEMU pauses the source VM briefly, transfers remaining dirty pages, and switches execution to the target Pod",
            "A VirtualMachineInstanceMigration (VMIM) object is created for the running VM",
            "The source virt-launcher Pod is terminated and the VM continues running on the destination node",
            "KubeVirt schedules a target virt-launcher Pod on the destination node and begins streaming RAM pages"
        ],
        correct: [
            "A VirtualMachineInstanceMigration (VMIM) object is created for the running VM",
            "KubeVirt schedules a target virt-launcher Pod on the destination node and begins streaming RAM pages",
            "QEMU pauses the source VM briefly, transfers remaining dirty pages, and switches execution to the target Pod",
            "The source virt-launcher Pod is terminated and the VM continues running on the destination node"
        ],
        rationale: "Live migration begins with creating a VMIM object, launching a target virt-launcher Pod to pre-copy memory, executing a brief pause/cutover to the target QEMU process, and finally cleaning up the source Pod."
    },
    {
        type: "ORDER",
        text: "Arrange the recommended operational workflow for performing planned hardware maintenance on a Harvester compute node.",
        items: [
            "Disable Maintenance Mode on the node so it becomes schedulable for future workloads",
            "Enable Maintenance Mode on the target node in the Harvester UI",
            "Perform the required hardware maintenance and power the node back online",
            "Wait for Harvester to cordon the node and complete live migration of all running VMs off the host"
        ],
        correct: [
            "Enable Maintenance Mode on the target node in the Harvester UI",
            "Wait for Harvester to cordon the node and complete live migration of all running VMs off the host",
            "Perform the required hardware maintenance and power the node back online",
            "Disable Maintenance Mode on the node so it becomes schedulable for future workloads"
        ],
        rationale: "First enable Maintenance Mode, verify all VMs have live-migrated off the host, perform the hardware work and reboot/power on, and finally disable Maintenance Mode to return the node to active service."
    },
    {
        type: "ORDER",
        text: "Order the sequence of events when a Harvester host abruptly loses power in a 3-node HA cluster with 'vm-force-reset-policy' enabled.",
        items: [
            "KubeVirt schedules new virt-launcher Pods on surviving nodes and boots the VMs from their replicated Longhorn volumes",
            "Kubernetes detects missed kubelet heartbeats and transitions the failed host to NotReady status",
            "After the vm-force-reset-policy timeout elapses, Harvester force-deletes the stuck VM Pods on the failed node",
            "Longhorn marks affected volumes as Degraded while keeping remaining healthy replicas available"
        ],
        correct: [
            "Kubernetes detects missed kubelet heartbeats and transitions the failed host to NotReady status",
            "Longhorn marks affected volumes as Degraded while keeping remaining healthy replicas available",
            "After the vm-force-reset-policy timeout elapses, Harvester force-deletes the stuck VM Pods on the failed node",
            "KubeVirt schedules new virt-launcher Pods on surviving nodes and boots the VMs from their replicated Longhorn volumes"
        ],
        rationale: "When a host dies, Kubernetes marks it NotReady and Longhorn marks volumes Degraded; once the vm-force-reset-policy timeout expires, Harvester force-deletes stuck Pods so KubeVirt can restart the VMs on healthy hosts."
    },
    {
        type: "ORDER",
        text: "Place the steps to configure a 2-node Harvester cluster with a Witness node for High Availability in the correct installation sequence.",
        items: [
            "Join the third lightweight host in 'Witness' mode to complete the 3-member etcd quorum",
            "Install the first Harvester node in 'Create a new cluster' mode with the Management VIP",
            "Verify all three nodes are Ready and the Witness node carries the witness NoExecute taint",
            "Join the second full compute/storage node to the cluster using the Management VIP and cluster token"
        ],
        correct: [
            "Install the first Harvester node in 'Create a new cluster' mode with the Management VIP",
            "Join the second full compute/storage node to the cluster using the Management VIP and cluster token",
            "Join the third lightweight host in 'Witness' mode to complete the 3-member etcd quorum",
            "Verify all three nodes are Ready and the Witness node carries the witness NoExecute taint"
        ],
        rationale: "Create the initial cluster on Node 1, join Node 2 as a standard node, join Node 3 specifically in Witness mode to establish 3-voter etcd quorum, and verify cluster health and witness taints."
    },

    // --- MATCHING (5) ---
    {
        type: "MATCHING",
        text: "Match each Harvester High Availability component to its primary responsibility.",
        pairs: [
            { term: "etcd Quorum", def: "Maintains strongly consistent cluster state across an odd number of management nodes" },
            { term: "Witness Node", def: "Provides a lightweight third voting member in 2-node clusters without running VMs" },
            { term: "kube-vip", def: "Advertises and fails over the Harvester Management VIP across management nodes" },
            { term: "Longhorn Replication", def: "Maintains synchronized copies of VM disk blocks across multiple physical hosts" }
        ],
        rationale: "Harvester HA combines etcd Raft quorum (optionally assisted by a Witness node), kube-vip for Management VIP continuity, and Longhorn multi-replica storage."
    },
    {
        type: "MATCHING",
        text: "Match each KubeVirt evictionStrategy value to its behavior when a Harvester node is drained.",
        pairs: [
            { term: "LiveMigrate", def: "Triggers zero-downtime live migration and blocks drain if the VM cannot migrate" },
            { term: "LiveMigrateIfPossible", def: "Live-migrates eligible VMs and falls back to terminating non-migratable VMs" },
            { term: "None", def: "Does not live-migrate the VM during drain and allows standard Pod termination" },
            { term: "External", def: "Delegates eviction handling to an external controller rather than KubeVirt" }
        ],
        rationale: "evictionStrategy controls how KubeVirt responds to Kubernetes Pod eviction requests during node drains and Maintenance Mode."
    },
    {
        type: "MATCHING",
        text: "Match each VM scheduling rule type in Harvester to its placement effect.",
        pairs: [
            { term: "Required VM Anti-Affinity", def: "Strictly prevents matching VMs from running on the same physical host" },
            { term: "Preferred VM Anti-Affinity", def: "Attempts to spread matching VMs across hosts but allows co-location if necessary" },
            { term: "VM Affinity", def: "Attracts matching VMs to run on the same physical host for low latency" },
            { term: "Node Selector", def: "Restricts a VM to hosts carrying specific Kubernetes node labels" }
        ],
        rationale: "Combining Node Selectors with Required or Preferred Affinity and Anti-Affinity rules enables precise HA placement and fault-domain separation."
    },
    {
        type: "MATCHING",
        text: "Match each Live Migration requirement or component to its technical role.",
        pairs: [
            { term: "VirtualMachineInstanceMigration", def: "KubeVirt CRD that initiates and tracks an active live migration job" },
            { term: "ReadWriteMany (RWX) Volume", def: "Allows source and destination Pods to attach the VM block disk simultaneously" },
            { term: "Migration Network", def: "Dedicated VLAN isolating VM RAM transfer traffic from management networks" },
            { term: "Gratuitous ARP", def: "Updates physical switch MAC tables immediately after VM cutover to the target host" }
        ],
        rationale: "Successful live migration relies on the VMIM CRD, RWX shared volumes, optionally a dedicated Migration Network, and L2 gratuitous ARP updates on cutover."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester operational scenario to the appropriate mechanism or outcome.",
        pairs: [
            { term: "Planned Host Reboot", def: "Enable Maintenance Mode to cordon and live-migrate VMs with zero downtime" },
            { term: "Abrupt Host Power Failure", def: "vm-force-reset-policy force-deletes stuck Pods so VMs cold-restart on surviving hosts" },
            { term: "Rolling Cluster Upgrade", def: "Sequentially drains, upgrades, and reboots one node at a time automatically" },
            { term: "GPU Passthrough VM Drain", def: "Must be powered off before host maintenance because host hardware cannot live-migrate" }
        ],
        rationale: "Understanding which scenarios support zero-downtime live migration versus cold failover or planned shutdown is essential for operating Harvester in production."
    }
]);
