// =============================================================================
// SECTION 1: HARVESTER HCI ARCHITECTURE & CORE COMPONENTS
// =============================================================================
// [Topic Overview]
// This section covers the Hyperconverged Infrastructure (HCI) architecture of
// SUSE Virtualization (Harvester), including its immutable OS layer, RKE2
// Kubernetes foundation, KubeVirt virtualization engine, Longhorn storage,
// CNI networking stack, kube-vip, Harvester controllers, node roles, and
// hardware virtualization prerequisites.
// -----------------------------------------------------------------------------
//
// + Hyperconverged Infrastructure (HCI) Architecture
//   - Unified compute, storage, and networking on bare-metal nodes
//
// + Immutable Operating System Layer
//   - SLE Micro & Elemental toolkit (active/passive partitions, /oem)
//
// + RKE2 Kubernetes Foundation
//   - Hardened Kubernetes distribution, containerd, static pods, etcd
//
// + KubeVirt Virtualization Stack
//   - virt-api, virt-controller, virt-handler, virt-launcher, libvirt/QEMU/KVM
//
// + Longhorn Distributed Block Storage
//   - Longhorn Manager, Instance Manager, Engine, Replicas, CSI driver
//
// + Networking & High Availability
//   - Canal (Flannel + Calico), Multus CNI, Bridge CNI, kube-vip
//
// + Harvester Control Plane & Node Roles
//   - Harvester Controller, Webhook, Management, Witness, and Compute nodes
//
// + Hardware Virtualization Requirements
//   - Intel VT-x / AMD-V, IOMMU (VT-d / AMD-Vi), SR-IOV, PCI passthrough
//
// =============================================================================
window.loadTopic("Harvester HCI Architecture & Core Components", [
    // --- SINGLE (35) ---
    {
        type: "SINGLE",
        text: "What is the primary architectural paradigm implemented by SUSE Virtualization (Harvester)?",
        options: [
            { text: "Cloud-native Hyperconverged Infrastructure (HCI) combining compute, storage, and networking on bare-metal nodes", correct: true },
            { text: "A traditional Type-2 hypervisor deployed on top of a general-purpose desktop Linux distribution", correct: false },
            { text: "A storage-only SAN appliance that requires external VMware ESXi hosts for compute", correct: false },
            { text: "A container-only PaaS platform that cannot run legacy x86_64 virtual machine operating systems", correct: false }
        ],
        rationale: "SUSE Virtualization (Harvester) is an open-source, cloud-native Hyperconverged Infrastructure (HCI) solution built on Kubernetes, KubeVirt, and Longhorn to unify compute virtualization, distributed block storage, and networking on bare-metal servers."
    },
    {
        type: "SINGLE",
        text: "Which immutable operating system serves as the underlying host OS for SUSE Virtualization (Harvester) nodes?",
        options: [
            { text: "SUSE Linux Enterprise Micro (SLE Micro) managed via the Elemental toolkit", correct: true },
            { text: "SUSE Linux Enterprise Desktop (SLED) with GNOME enabled by default", correct: false },
            { text: "openSUSE Tumbleweed rolling release with standard mutable root partitions", correct: false },
            { text: "SUSE Linux Enterprise High Performance Computing (SLE HPC)", correct: false }
        ],
        rationale: "Harvester is built on an immutable SLE Micro host OS orchestrated by the Elemental toolkit, ensuring minimal footprint, consistent node states, and atomic OS upgrades."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes distribution provides the container orchestration foundation beneath Harvester?",
        options: [
            { text: "RKE2 (Rancher Kubernetes Engine 2)", correct: true },
            { text: "K3s with SQLite as the mandatory production datastore", correct: false },
            { text: "Upstream kubeadm with Docker Engine (dockershim)", correct: false },
            { text: "OpenShift Container Platform (OCP)", correct: false }
        ],
        rationale: "Harvester embeds RKE2, SUSE's security-focused Kubernetes distribution, which uses containerd, static control-plane pods, and etcd for cluster state."
    },
    {
        type: "SINGLE",
        text: "Which open-source project enables Harvester to run and manage virtual machines natively inside Kubernetes pods?",
        options: [
            { text: "KubeVirt", correct: true },
            { text: "OpenStack Nova", correct: false },
            { text: "oVirt Engine", correct: false },
            { text: "Xen Project Hypervisor", correct: false }
        ],
        rationale: "KubeVirt extends Kubernetes with Custom Resource Definitions (CRDs) such as VirtualMachine and VirtualMachineInstance, running each VM inside a dedicated pod using QEMU/KVM."
    },
    {
        type: "SINGLE",
        text: "Which component provides the default distributed block storage layer in SUSE Virtualization (Harvester)?",
        options: [
            { text: "Longhorn", correct: true },
            { text: "GlusterFS", correct: false },
            { text: "DRBD9 with LINSTOR", correct: false },
            { text: "OpenEBS Jiva", correct: false }
        ],
        rationale: "Longhorn is tightly integrated into Harvester as its distributed block storage engine, providing synchronous replication across nodes, snapshots, backups, and CSI integration for VM disks."
    },
    {
        type: "SINGLE",
        text: "In the KubeVirt architecture, which component runs as a DaemonSet on every schedulable node to monitor VirtualMachineInstance objects and coordinate with the local hypervisor?",
        options: [
            { text: "virt-handler", correct: true },
            { text: "virt-api", correct: false },
            { text: "virt-controller", correct: false },
            { text: "virt-operator", correct: false }
        ],
        rationale: "virt-handler runs as a privileged DaemonSet on each compute node. It watches VMI objects scheduled to its node and communicates with virt-launcher pods to manage VM lifecycle operations."
    },
    {
        type: "SINGLE",
        text: "Which KubeVirt pod is created on a one-to-one basis for every running VirtualMachineInstance (VMI) and hosts the libvirtd and QEMU/KVM processes?",
        options: [
            { text: "virt-launcher", correct: true },
            { text: "virt-handler", correct: false },
            { text: "virt-controller", correct: false },
            { text: "virt-api", correct: false }
        ],
        rationale: "Each running VMI is encapsulated inside its own virt-launcher pod, which contains the cgroups, namespaces, libvirt daemon, and QEMU/KVM process executing the guest OS."
    },
    {
        type: "SINGLE",
        text: "What is the primary responsibility of the KubeVirt `virt-api` component?",
        options: [
            { text: "Acting as the HTTP API entry point for virtualization subresources (such as console, VNC, and start/stop) and validating/mutating KubeVirt CRDs", correct: true },
            { text: "Directly launching QEMU/KVM processes on worker nodes", correct: false },
            { text: "Replicating Longhorn block volumes across bare-metal disks", correct: false },
            { text: "Assigning Layer 2 ARP addresses for the cluster Management VIP", correct: false }
        ],
        rationale: "virt-api serves as an aggregated Kubernetes API server for KubeVirt, handling admission webhooks (validation and mutation) and subresource requests like serial console and VNC connections."
    },
    {
        type: "SINGLE",
        text: "Which KubeVirt cluster-level component monitors `VirtualMachineInstance` CRDs and creates the corresponding `virt-launcher` pods?",
        options: [
            { text: "virt-controller", correct: true },
            { text: "virt-handler", correct: false },
            { text: "virt-operator", correct: false },
            { text: "virt-chroot", correct: false }
        ],
        rationale: "virt-controller is a cluster-wide controller responsible for reconciling VirtualMachine and VirtualMachineInstance resources and creating or terminating the associated virt-launcher pods."
    },
    {
        type: "SINGLE",
        text: "In Harvester, which component provides the highly available Virtual IP (VIP) for accessing the Harvester UI and Kubernetes API server?",
        options: [
            { text: "kube-vip", correct: true },
            { text: "HAProxy with Pacemaker", correct: false },
            { text: "CoreDNS", correct: false },
            { text: "Envoy Gateway", correct: false }
        ],
        rationale: "kube-vip runs on the Harvester management/control-plane nodes and advertises the cluster Management VIP using ARP (Layer 2) or BGP (Layer 3) so that the UI and API remain reachable if a control-plane node fails."
    },
    {
        type: "SINGLE",
        text: "Which default CNI plugin is deployed by RKE2 in Harvester to handle pod-to-pod overlay networking and Kubernetes NetworkPolicies?",
        options: [
            { text: "Canal (Flannel + Calico)", correct: true },
            { text: "Cilium eBPF only", correct: false },
            { text: "Weave Net", correct: false },
            { text: "Open vSwitch (OVS-CNI)", correct: false }
        ],
        rationale: "RKE2 in Harvester uses Canal as the primary CNI, combining Flannel for VXLAN overlay networking with Calico for Kubernetes NetworkPolicy enforcement."
    },
    {
        type: "SINGLE",
        text: "Why does Harvester include Multus CNI in its networking stack?",
        options: [
            { text: "To attach multiple network interfaces to a single VM pod, enabling external VLAN networks alongside the default pod network", correct: true },
            { text: "To replace etcd with a distributed network database", correct: false },
            { text: "To encrypt Longhorn volume replicas using IPsec tunnels", correct: false },
            { text: "To provide DHCP leases to bare-metal nodes during PXE boot", correct: false }
        ],
        rationale: "Multus is a meta-CNI plugin that allows Kubernetes pods (and therefore KubeVirt VMs) to have multiple network interfaces, enabling VMs to connect directly to external VLANs via Bridge CNI in addition to the management pod network."
    },
    {
        type: "SINGLE",
        text: "Which CNI plugin works with Multus in Harvester to connect virtual machine network interfaces directly to Linux bridges configured on host VLANs?",
        options: [
            { text: "Bridge CNI", correct: true },
            { text: "Loopback CNI", correct: false },
            { text: "AWS VPC CNI", correct: false },
            { text: "IPoIB CNI", correct: false }
        ],
        rationale: "Harvester uses Multus together with the Bridge CNI plugin to attach VM NICs to host-level Linux bridges (such as `mgmt-br` or custom cluster network bridges) carrying tagged or untagged VLAN traffic."
    },
    {
        type: "SINGLE",
        text: "What is the role of the Harvester admission webhook (`harvester-webhook`)?",
        options: [
            { text: "Intercepting Kubernetes API requests to validate and mutate Harvester, KubeVirt, and Longhorn resources before they are persisted to etcd", correct: true },
            { text: "Serving static HTML assets for the Harvester web console", correct: false },
            { text: "Executing live migration memory page transfers between QEMU processes", correct: false },
            { text: "Formatting newly added NVMe disks on bare-metal worker nodes", correct: false }
        ],
        rationale: "The Harvester webhook acts as a Kubernetes Validating and Mutating Admission Webhook, enforcing constraints (such as preventing deletion of in-use VM images or networks) and injecting default configurations."
    },
    {
        type: "SINGLE",
        text: "What is the primary purpose of a Witness node in a 3-node SUSE Virtualization (Harvester) cluster?",
        options: [
            { text: "Providing an etcd voting member to maintain quorum without hosting virtual machine compute workloads or Longhorn data replicas", correct: true },
            { text: "Serving exclusively as a high-capacity Longhorn backup target over NFS", correct: false },
            { text: "Running GPU-accelerated AI virtual machines with PCI passthrough", correct: false },
            { text: "Acting as an external Rancher Prime management server outside the cluster", correct: false }
        ],
        rationale: "A Witness node runs the etcd role to break split-brain ties and maintain quorum in a 2+1 (two full nodes plus one witness) topology, while being tainted so it does not schedule VMs or store Longhorn volume replicas."
    },
    {
        type: "SINGLE",
        text: "How many management (control-plane + etcd) nodes are automatically promoted by Harvester as bare-metal nodes join a standard HA cluster?",
        options: [
            { text: "The first 3 nodes are promoted to management nodes, and subsequent nodes join as compute (worker) nodes by default", correct: true },
            { text: "Every node that joins the cluster automatically runs etcd regardless of cluster size", correct: false },
            { text: "Only the first node runs control-plane services; nodes 2 and 3 are always worker-only", correct: false },
            { text: "The first 5 nodes are always promoted to management nodes before any worker node can join", correct: false }
        ],
        rationale: "In a standard Harvester cluster, the first node initializes the cluster as a management node. The second and third nodes that join are automatically promoted to management nodes to form a 3-node HA control plane/etcd quorum; the fourth and subsequent nodes default to worker/compute nodes."
    },
    {
        type: "SINGLE",
        text: "Which CPU hardware virtualization extension is mandatory on Intel bare-metal hosts to run KVM-accelerated virtual machines in Harvester?",
        options: [
            { text: "Intel VT-x (vmx)", correct: true },
            { text: "Intel SGX", correct: false },
            { text: "Intel Quick Sync Video", correct: false },
            { text: "Intel Turbo Boost Max 3.0", correct: false }
        ],
        rationale: "KVM requires hardware-assisted CPU virtualization extensions: Intel VT-x (exposed as the `vmx` flag in `/proc/cpuinfo`) or AMD-V (exposed as `svm`)."
    },
    {
        type: "SINGLE",
        text: "Which CPU flag in `/proc/cpuinfo` confirms that AMD hardware virtualization (AMD-V) is enabled in the server BIOS/UEFI?",
        options: [
            { text: "svm", correct: true },
            { text: "vmx", correct: false },
            { text: "avx512f", correct: false },
            { text: "sev_es", correct: false }
        ],
        rationale: "On AMD processors, AMD-V (Secure Virtual Machine) is reported as the `svm` flag in `/proc/cpuinfo`, whereas Intel VT-x is reported as `vmx`."
    },
    {
        type: "SINGLE",
        text: "Which hardware feature must be enabled in BIOS/UEFI and the Linux kernel to assign physical PCIe devices (such as GPUs or SR-IOV VFs) directly to a Harvester VM?",
        options: [
            { text: "IOMMU (Intel VT-d or AMD-Vi)", correct: true },
            { text: "Hyper-Threading (SMT)", correct: false },
            { text: "PXE Option ROM", correct: false },
            { text: "NUMA Node Interleaving", correct: false }
        ],
        rationale: "IOMMU (Intel VT-d on Intel platforms, AMD-Vi on AMD platforms) translates DMA addresses and isolates PCIe devices into IOMMU groups so VFIO can safely pass them through to guest VMs."
    },
    {
        type: "SINGLE",
        text: "In the Elemental-based immutable OS architecture used by Harvester, which partition stores persistent node configuration such as cloud-init files across OS upgrades and reboots?",
        options: [
            { text: "/oem (COS_OEM)", correct: true },
            { text: "/tmp (tmpfs)", correct: false },
            { text: "/usr (read-only squashfs)", correct: false },
            { text: "/boot/efi/recovery", correct: false }
        ],
        rationale: "The `/oem` partition (labeled `COS_OEM`) holds persistent node-specific configuration files such as `90_custom.yaml` and `99_custom.yaml`, which survive reboots and immutable OS upgrades."
    },
    {
        type: "SINGLE",
        text: "How does the immutable SLE Micro / Elemental architecture handle root filesystem upgrades on a Harvester node?",
        options: [
            { text: "By writing the new OS image to an inactive passive partition (A/B scheme) and rebooting into it, allowing clean rollback if needed", correct: true },
            { text: "By running `zypper dup` live against a mutable ext4 root partition without rebooting", correct: false },
            { text: "By reinstalling the entire node from an external PXE server and wiping all Longhorn disks", correct: false },
            { text: "By overlaying RPM packages directly into `/var/lib/rancher/rke2` at runtime", correct: false }
        ],
        rationale: "Elemental uses an active/passive (A/B) immutable image architecture (`COS_ACTIVE` and `COS_PASSIVE`), ensuring atomic OS upgrades and reliable fallback to the previous image if boot fails."
    },
    {
        type: "SINGLE",
        text: "In Longhorn's architecture within Harvester, what is the role of the Longhorn Engine process?",
        options: [
            { text: "Serving as the storage controller for a specific volume, exposing the block device and synchronously replicating writes to all volume replicas", correct: true },
            { text: "Scheduling KubeVirt virtual machines onto nodes with free CPU cores", correct: false },
            { text: "Managing BGP peering sessions for the Harvester Management VIP", correct: false },
            { text: "Providing an HTTP proxy for downloading VM cloud images", correct: false }
        ],
        rationale: "Each attached Longhorn volume has a dedicated Longhorn Engine (controller) running on the node where the volume is attached; it exposes the block device and synchronously writes I/O to all active replicas."
    },
    {
        type: "SINGLE",
        text: "Where do Longhorn Engine and Replica processes actually execute on a Harvester node?",
        options: [
            { text: "Inside `instance-manager` pods running on each storage node", correct: true },
            { text: "Inside the `virt-api` pod on the control plane", correct: false },
            { text: "Directly inside the guest VM operating system kernel", correct: false },
            { text: "Inside the `kube-vip` DaemonSet container", correct: false }
        ],
        rationale: "Longhorn consolidates engine and replica processes into `instance-manager` pods per node to minimize pod count overhead while maintaining per-volume microservice isolation."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes storage interface does Longhorn implement to dynamically provision and attach PersistentVolumes for Harvester VMs?",
        options: [
            { text: "CSI (Container Storage Interface)", correct: true },
            { text: "FlexVolume", correct: false },
            { text: "In-tree iSCSI volume plugin", correct: false },
            { text: "FUSE-only hostPath driver", correct: false }
        ],
        rationale: "Longhorn implements the Kubernetes Container Storage Interface (`driver.longhorn.io`), enabling dynamic volume provisioning, snapshots, resizing, and attachment for KubeVirt VM disks."
    },
    {
        type: "SINGLE",
        text: "Which component in Harvester translates Kubernetes StorageClasses, PersistentVolumeClaims, and VM Images into managed Longhorn volumes and KubeVirt DataVolumes?",
        options: [
            { text: "Harvester Controller (`harvester` deployment) working with CDI (Containerized Data Importer) / backing images", correct: true },
            { text: "kube-proxy in IPVS mode", correct: false },
            { text: "CoreDNS autoscaler", correct: false },
            { text: "systemd-networkd", correct: false }
        ],
        rationale: "The Harvester controller reconciles Harvester CRDs (such as VirtualMachineImage, Setting, and VirtualMachineBackup) and coordinates with Longhorn backing images and KubeVirt resources to provision VM disks."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of a Longhorn Backing Image in SUSE Virtualization (Harvester)?",
        options: [
            { text: "Storing a shared read-only base VM OS image (such as a qcow2 or raw cloud image) that can be cloned efficiently as the base layer for multiple VM root volumes", correct: true },
            { text: "Storing etcd snapshots for disaster recovery of the RKE2 control plane", correct: false },
            { text: "Holding the SLE Micro kernel and initrd for PXE booting bare-metal nodes", correct: false },
            { text: "Caching container registry layers for RKE2 system pods", correct: false }
        ],
        rationale: "When you upload or download a VM image in Harvester, it is stored as a Longhorn Backing Image. New VM root volumes created from that image reference the backing image without duplicating the entire base OS for every VM."
    },
    {
        type: "SINGLE",
        text: "In RKE2, how are core Kubernetes control-plane components (`kube-apiserver`, `kube-controller-manager`, `kube-scheduler`, and `etcd`) launched on Harvester management nodes?",
        options: [
            { text: "As static pods managed by the local `kubelet` from manifest files in `/var/lib/rancher/rke2/agent/pod-manifests/`", correct: true },
            { text: "As native systemd binaries compiled directly into `/usr/sbin/`", correct: false },
            { text: "As KubeVirt virtual machines running inside Longhorn volumes", correct: false },
            { text: "As Helm charts deployed manually after the first VM starts", correct: false }
        ],
        rationale: "RKE2 runs the Kubernetes control-plane components and etcd as containerd-managed static pods supervised by the kubelet, providing strong process isolation and simplified upgrades."
    },
    {
        type: "SINGLE",
        text: "Which container runtime is used by RKE2 on every Harvester node to run system pods and `virt-launcher` VM pods?",
        options: [
            { text: "containerd", correct: true },
            { text: "Docker Engine (dockerd)", correct: false },
            { text: "Podman with systemd-nspawn", correct: false },
            { text: "LXC", correct: false }
        ],
        rationale: "RKE2 embeds containerd as its CRI-compliant container runtime. Both Kubernetes system containers and KubeVirt virt-launcher pods run via containerd."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes namespace hosts the core Harvester server, controller, and webhook deployments?",
        options: [
            { text: "harvester-system", correct: true },
            { text: "default", correct: false },
            { text: "kube-public", correct: false },
            { text: "cattle-monitoring-system", correct: false }
        ],
        rationale: "Core Harvester components—including the Harvester deployment, webhook, and network controller—are deployed in the `harvester-system` namespace."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes namespace contains the Longhorn Manager, CSI plugins, and Instance Manager pods in Harvester?",
        options: [
            { text: "longhorn-system", correct: true },
            { text: "storage-system", correct: false },
            { text: "kube-storage", correct: false },
            { text: "harvester-storage", correct: false }
        ],
        rationale: "All Longhorn storage engine components run in the `longhorn-system` namespace."
    },
    {
        type: "SINGLE",
        text: "Which Harvester component is responsible for configuring host-level Linux bridges, bonds, and VLAN interfaces on nodes based on ClusterNetwork and VlanConfig CRDs?",
        options: [
            { text: "harvester-network-controller (DaemonSet)", correct: true },
            { text: "kube-vip", correct: false },
            { text: "virt-api", correct: false },
            { text: "longhorn-csi-plugin", correct: false }
        ],
        rationale: "The `harvester-network-controller` runs as a DaemonSet on every node, watching `ClusterNetwork` and `VlanConfig` resources and reconciling the underlying host Linux bridges, bonds, and VLAN links."
    },
    {
        type: "SINGLE",
        text: "In a Harvester cluster, what happens if a compute (worker-only) node loses network connectivity while all 3 management nodes remain healthy?",
        options: [
            { text: "The Kubernetes control plane and etcd quorum remain fully operational, while VMs on the disconnected worker node are impacted until rescheduled or recovered", correct: true },
            { text: "The entire Harvester cluster loses etcd quorum and enters read-only mode", correct: false },
            { text: "The Management VIP immediately shuts down and cannot be accessed", correct: false },
            { text: "All Longhorn volumes across the healthy management nodes are permanently deleted", correct: false }
        ],
        rationale: "Compute/worker nodes do not participate in etcd quorum or control-plane elections. Losing a worker node does not affect cluster control-plane availability."
    },
    {
        type: "SINGLE",
        text: "Why does Harvester require an odd number of etcd voting members (typically 3) for High Availability?",
        options: [
            { text: "Because etcd uses the Raft consensus algorithm, which requires a strict majority (N/2 + 1) of voting nodes to commit writes and tolerate failures", correct: true },
            { text: "Because Linux bridges can only forward ARP packets to an odd number of MAC addresses", correct: false },
            { text: "Because KubeVirt cannot live-migrate VMs when an even number of nodes exist", correct: false },
            { text: "Because Longhorn only supports an odd number of total cluster nodes", correct: false }
        ],
        rationale: "etcd relies on the Raft consensus protocol. A 3-node etcd cluster tolerates 1 node failure (quorum = 2). Adding a 4th voting member still only tolerates 1 failure (quorum = 3) while increasing consensus latency."
    },
    {
        type: "SINGLE",
        text: "Which component inside a `virt-launcher` pod directly interfaces with `/dev/kvm` to execute guest virtual machine CPU instructions at near-native speed?",
        options: [
            { text: "QEMU/KVM", correct: true },
            { text: "virt-operator", correct: false },
            { text: "containerd-shim", correct: false },
            { text: "Flanneld", correct: false }
        ],
        rationale: "QEMU works with the Linux KVM kernel module via `/dev/kvm` to execute guest CPU instructions using hardware virtualization extensions (Intel VT-x / AMD-V), while libvirtd manages the QEMU process lifecycle."
    },
    {
        type: "SINGLE",
        text: "How does Harvester expose the embedded Rancher-based web management dashboard?",
        options: [
            { text: "Via the `harvester` service behind the cluster Management VIP on HTTPS port 443", correct: true },
            { text: "Via an unencrypted HTTP server on port 8080 on worker nodes only", correct: false },
            { text: "Exclusively through a local X11 GUI console on the first node", correct: false },
            { text: "Only after deploying an external NGINX Ingress Controller manually", correct: false }
        ],
        rationale: "Harvester serves its web UI and API over HTTPS (port 443) via the Management VIP managed by kube-vip, allowing administrators to manage the cluster from a single stable endpoint."
    },

    // --- MULTI (11) ---
    {
        type: "MULTI",
        text: "Which THREE core open-source cloud-native technologies form the primary architectural pillars of SUSE Virtualization (Harvester)? (Select 3 options)",
        options: [
            { text: "Kubernetes (via RKE2)", correct: true },
            { text: "KubeVirt", correct: true },
            { text: "Longhorn", correct: true },
            { text: "OpenStack Neutron", correct: false },
            { text: "CephFS as the default built-in storage engine", correct: false }
        ],
        rationale: "Harvester integrates RKE2 (Kubernetes), KubeVirt (VM virtualization), and Longhorn (distributed block storage) on top of SLE Micro to deliver a unified HCI platform."
    },
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe the KubeVirt components running in a Harvester cluster? (Select 2 options)",
        options: [
            { text: "`virt-handler` runs as a DaemonSet on every compute node to manage local VMIs", correct: true },
            { text: "Each running VirtualMachineInstance executes inside its own dedicated `virt-launcher` pod", correct: true },
            { text: "`virt-api` runs inside every guest VM operating system", correct: false },
            { text: "`virt-controller` replaces the Kubernetes scheduler for all pods in the cluster", correct: false }
        ],
        rationale: "virt-handler is a per-node DaemonSet that coordinates with individual virt-launcher pods, each of which encapsulates a single running VMI."
    },
    {
        type: "MULTI",
        text: "Which TWO CNI plugins work together in Harvester to attach external VLAN networks to virtual machines? (Select 2 options)",
        options: [
            { text: "Multus CNI", correct: true },
            { text: "Bridge CNI", correct: true },
            { text: "Canal VXLAN overlay alone", correct: false },
            { text: "Kube-router BGP-only CNI", correct: false }
        ],
        rationale: "Multus CNI enables multiple network interfaces per pod, while Bridge CNI attaches those secondary interfaces to host Linux bridges mapped to external VLANs."
    },
    {
        type: "MULTI",
        text: "Which TWO node roles are assigned to the first three nodes of a standard 3-node HA Harvester cluster? (Select 2 options)",
        options: [
            { text: "Control-plane / Management (running Kubernetes API, controller-manager, scheduler, and etcd)", correct: true },
            { text: "Compute and Storage (capable of running KubeVirt VMs and Longhorn storage replicas)", correct: true },
            { text: "Witness-only (tainted to block all VMs and Longhorn replicas)", correct: false },
            { text: "External Backup Target (running NFS server only)", correct: false }
        ],
        rationale: "In a standard 3-node HCI cluster, all three management nodes are hyperconverged: they run control-plane/etcd services as well as VM compute and Longhorn storage workloads."
    },
    {
        type: "MULTI",
        text: "Which TWO characteristics define the Witness node role in Harvester? (Select 2 options)",
        options: [
            { text: "It participates in etcd quorum as a voting member", correct: true },
            { text: "It does not schedule virtual machines or store Longhorn volume data replicas", correct: true },
            { text: "It requires identical NVMe storage capacity to full compute nodes", correct: false },
            { text: "It is mandatory in every 5-node or larger Harvester cluster", correct: false }
        ],
        rationale: "A Witness node provides a lightweight 3rd etcd voting member for 2+1 topologies while excluding VM compute and Longhorn storage scheduling via node taints/configuration."
    },
    {
        type: "MULTI",
        text: "Which TWO hardware requirements must be satisfied on a bare-metal x86_64 server to support GPU or PCIe passthrough to Harvester VMs? (Select 2 options)",
        options: [
            { text: "CPU hardware virtualization enabled (Intel VT-x or AMD-V)", correct: true },
            { text: "IOMMU enabled in BIOS/UEFI (Intel VT-d or AMD-Vi)", correct: true },
            { text: "A hardware RAID controller configured in RAID-0 for the OS disk", correct: false },
            { text: "Disabling UEFI Secure Boot and ACPI completely", correct: false }
        ],
        rationale: "Both CPU virtualization extensions (VT-x/AMD-V) for KVM and IOMMU (VT-d/AMD-Vi) for VFIO device isolation are required for PCIe/GPU passthrough."
    },
    {
        type: "MULTI",
        text: "Which TWO features are provided by the immutable SLE Micro / Elemental OS layer in Harvester? (Select 2 options)",
        options: [
            { text: "Read-only root filesystem that prevents unauthorized or accidental drift of core OS binaries", correct: true },
            { text: "Atomic image-based OS upgrades with active/passive rollback capability", correct: true },
            { text: "Automatic installation of third-party desktop RPM repositories on boot", correct: false },
            { text: "Replacing Kubernetes with systemd-nspawn for VM orchestration", correct: false }
        ],
        rationale: "SLE Micro with Elemental provides an immutable read-only root filesystem and atomic A/B image upgrades with built-in rollback protection."
    },
    {
        type: "MULTI",
        text: "Which TWO storage capabilities are natively provided by Longhorn in SUSE Virtualization (Harvester)? (Select 2 options)",
        options: [
            { text: "Synchronous block-level volume replication across multiple Harvester nodes", correct: true },
            { text: "Thin-provisioned snapshots and incremental backups to external NFS or S3 targets", correct: true },
            { text: "Native Fibre Channel SAN zoning management", correct: false },
            { text: "Hardware RAID-6 parity calculation inside BIOS firmware", correct: false }
        ],
        rationale: "Longhorn delivers distributed synchronous block replication across nodes as well as snapshots and incremental backups to NFS or S3-compatible object storage."
    },
    {
        type: "MULTI",
        text: "Which TWO Kubernetes namespaces are critical to inspecting virtualization and storage control planes in Harvester? (Select 2 options)",
        options: [
            { text: "harvester-system", correct: true },
            { text: "longhorn-system", correct: true },
            { text: "vmware-system", correct: false },
            { text: "openstack-compute", correct: false }
        ],
        rationale: "Harvester runs its own control plane in `harvester-system` and its distributed storage stack in `longhorn-system` (while KubeVirt runs in `harvester-system` as well)."
    },
    {
        type: "MULTI",
        text: "Which TWO modes can `kube-vip` use in Harvester to advertise the cluster Management VIP? (Select 2 options)",
        options: [
            { text: "ARP (Layer 2) mode", correct: true },
            { text: "BGP (Layer 3) mode", correct: true },
            { text: "OSPF Area 0 mode", correct: false },
            { text: "RIPv2 broadcast mode", correct: false }
        ],
        rationale: "kube-vip supports ARP for Layer 2 failover on the management subnet as well as BGP for Layer 3 routed environments."
    },
    {
        type: "MULTI",
        text: "Which THREE components are part of the RKE2 control plane running on a Harvester management node? (Select 3 options)",
        options: [
            { text: "kube-apiserver", correct: true },
            { text: "etcd", correct: true },
            { text: "kube-scheduler", correct: true },
            { text: "virt-launcher", correct: false },
            { text: "harvester-installer-iso", correct: false }
        ],
        rationale: "Each RKE2 server (management) node runs `kube-apiserver`, `kube-controller-manager`, `kube-scheduler`, and `etcd` as static pods."
    },

    // --- FILL (8) ---
    {
        type: "FILL",
        text: "Enter the name of the Kubernetes virtualization extension used by Harvester to run QEMU/KVM virtual machines inside pods.",
        answer: "KubeVirt",
        validAnswers: ["KubeVirt", "kubevirt"],
        rationale: "KubeVirt is the CNCF virtualization add-on that enables Harvester to run and manage virtual machines natively on Kubernetes."
    },
    {
        type: "FILL",
        text: "Enter the name of the distributed block storage engine built into SUSE Virtualization (Harvester).",
        answer: "Longhorn",
        validAnswers: ["Longhorn", "longhorn"],
        rationale: "Longhorn provides Harvester's native distributed block storage, replication, snapshots, and CSI volume management."
    },
    {
        type: "FILL",
        text: "Enter the name of the KubeVirt pod that encapsulates a single running VirtualMachineInstance along with libvirtd and QEMU/KVM.",
        answer: "virt-launcher",
        validAnswers: ["virt-launcher"],
        rationale: "Each running VMI is hosted inside its own dedicated `virt-launcher` pod."
    },
    {
        type: "FILL",
        text: "Enter the name of the KubeVirt DaemonSet component that runs on every compute node to monitor VMI objects and coordinate with local `virt-launcher` pods.",
        answer: "virt-handler",
        validAnswers: ["virt-handler"],
        rationale: "The `virt-handler` DaemonSet runs on each node and translates VMI state changes into local libvirt/QEMU operations."
    },
    {
        type: "FILL",
        text: "Enter the name of the component responsible for providing the highly available Management Virtual IP (VIP) in a Harvester cluster.",
        answer: "kube-vip",
        validAnswers: ["kube-vip", "kubevip"],
        rationale: "kube-vip manages leader election and advertises the cluster Management VIP across the management nodes."
    },
    {
        type: "FILL",
        text: "Enter the name of the meta-CNI plugin used in Harvester to attach multiple network interfaces (such as external VLANs) to a single VM pod.",
        answer: "Multus",
        validAnswers: ["Multus", "multus", "Multus CNI", "multus-cni"],
        rationale: "Multus CNI allows pods and KubeVirt VMs to connect to multiple networks simultaneously."
    },
    {
        type: "FILL",
        text: "Enter the Linux mount point of the persistent configuration partition in Harvester's Elemental immutable OS where custom cloud-init YAML files are stored.",
        answer: "/oem",
        validAnswers: ["/oem"],
        rationale: "The `/oem` partition (`COS_OEM`) stores persistent configuration files across reboots and immutable OS upgrades."
    },
    {
        type: "FILL",
        text: "Enter the exact Kubernetes namespace where the core Harvester controller and webhook pods run.",
        answer: "harvester-system",
        validAnswers: ["harvester-system"],
        rationale: "Core Harvester control-plane pods, including the Harvester server/controller and webhook, run in the `harvester-system` namespace."
    },

    // --- ORDER (4) ---
    {
        type: "ORDER",
        text: "Arrange the architectural layers of a SUSE Virtualization (Harvester) node from the lowest hardware/OS layer (top) to the guest virtual machine workload layer (bottom).",
        items: [
            "Bare-metal server with Intel VT-x / AMD-V and IOMMU",
            "Immutable SLE Micro OS (Elemental)",
            "RKE2 Kubernetes & containerd runtime",
            "KubeVirt (virt-handler / virt-launcher) & Longhorn CSI",
            "Guest Virtual Machine OS running on QEMU/KVM"
        ],
        correct: [
            "Bare-metal server with Intel VT-x / AMD-V and IOMMU",
            "Immutable SLE Micro OS (Elemental)",
            "RKE2 Kubernetes & containerd runtime",
            "KubeVirt (virt-handler / virt-launcher) & Longhorn CSI",
            "Guest Virtual Machine OS running on QEMU/KVM"
        ],
        rationale: "Harvester stacks from bare-metal hardware -> immutable SLE Micro OS -> RKE2 Kubernetes -> KubeVirt/Longhorn -> guest VM workloads."
    },
    {
        type: "ORDER",
        text: "Place the sequence of events in the correct order when a user creates and starts a new VirtualMachine in Harvester.",
        items: [
            "Harvester API & Webhook validate the VirtualMachine manifest and persist it to etcd",
            "virt-controller detects the new VirtualMachineInstance (VMI) and creates a virt-launcher pod",
            "kube-scheduler assigns the virt-launcher pod to a compute node with sufficient resources",
            "Longhorn CSI attaches the VM root block volume to the target node",
            "virt-handler signals virt-launcher to start the QEMU/KVM guest process"
        ],
        correct: [
            "Harvester API & Webhook validate the VirtualMachine manifest and persist it to etcd",
            "virt-controller detects the new VirtualMachineInstance (VMI) and creates a virt-launcher pod",
            "kube-scheduler assigns the virt-launcher pod to a compute node with sufficient resources",
            "Longhorn CSI attaches the VM root block volume to the target node",
            "virt-handler signals virt-launcher to start the QEMU/KVM guest process"
        ],
        rationale: "VM startup follows the Kubernetes declarative reconciliation loop: API/webhook admission -> virt-controller pod creation -> kube-scheduler placement -> Longhorn CSI volume attachment -> virt-handler/virt-launcher QEMU boot."
    },
    {
        type: "ORDER",
        text: "Order the steps of how a Longhorn write I/O request from a Harvester VM is committed to distributed storage.",
        items: [
            "Guest OS inside QEMU/KVM issues a block write to its virtual disk",
            "I/O passes through the host block device exposed by the Longhorn CSI driver",
            "The local Longhorn Engine receives the write inside an instance-manager pod",
            "Longhorn Engine synchronously replicates the write to all healthy Replica processes across nodes",
            "Replicas acknowledge persistence to local disks and the Engine acknowledges completion to the VM"
        ],
        correct: [
            "Guest OS inside QEMU/KVM issues a block write to its virtual disk",
            "I/O passes through the host block device exposed by the Longhorn CSI driver",
            "The local Longhorn Engine receives the write inside an instance-manager pod",
            "Longhorn Engine synchronously replicates the write to all healthy Replica processes across nodes",
            "Replicas acknowledge persistence to local disks and the Engine acknowledges completion to the VM"
        ],
        rationale: "Longhorn ensures strong consistency by routing VM disk writes through the local Engine, which synchronously replicates them to all active Replicas before acknowledging the write."
    },
    {
        type: "ORDER",
        text: "Order the automatic node role progression as bare-metal hosts join a standard 4-node Harvester HCI cluster.",
        items: [
            "Node 1 initializes the cluster as the first management (control-plane + etcd) node",
            "Node 2 joins the cluster and is promoted to a management node",
            "Node 3 joins the cluster and is promoted to a management node, establishing 3-node HA etcd quorum",
            "Node 4 joins the cluster and remains a compute (worker) node without etcd or control-plane roles"
        ],
        correct: [
            "Node 1 initializes the cluster as the first management (control-plane + etcd) node",
            "Node 2 joins the cluster and is promoted to a management node",
            "Node 3 joins the cluster and is promoted to a management node, establishing 3-node HA etcd quorum",
            "Node 4 joins the cluster and remains a compute (worker) node without etcd or control-plane roles"
        ],
        rationale: "Harvester automatically promotes the first 3 nodes to management/control-plane nodes for HA quorum and assigns the 4th and subsequent nodes as compute/worker nodes."
    },

    // --- MATCHING (5) ---
    {
        type: "MATCHING",
        text: "Match each KubeVirt component to its primary responsibility in SUSE Virtualization (Harvester).",
        pairs: [
            { term: "virt-api", def: "Aggregated API server handling KubeVirt admission webhooks and console/VNC subresources" },
            { term: "virt-controller", def: "Cluster-wide controller that reconciles VMI objects and creates virt-launcher pods" },
            { term: "virt-handler", def: "Per-node DaemonSet that monitors local VMIs and coordinates with host virtualization" },
            { term: "virt-launcher", def: "Per-VM pod hosting libvirtd and the QEMU/KVM process for a single guest" }
        ],
        rationale: "KubeVirt separates cluster-level API/control logic (virt-api, virt-controller) from node-level execution (virt-handler, virt-launcher)."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester networking component to its function.",
        pairs: [
            { term: "Canal", def: "Default RKE2 CNI providing VXLAN pod overlay networking and NetworkPolicy enforcement" },
            { term: "Multus CNI", def: "Meta-CNI plugin enabling multiple network interfaces to be attached to a single VM pod" },
            { term: "Bridge CNI", def: "CNI plugin connecting secondary VM interfaces to host Linux bridges for VLAN traffic" },
            { term: "kube-vip", def: "High-availability component advertising the cluster Management VIP via ARP or BGP" }
        ],
        rationale: "Harvester combines Canal for internal pod networking, Multus + Bridge CNI for external VM VLANs, and kube-vip for Management VIP failover."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester node role to its architectural behavior.",
        pairs: [
            { term: "Management Node", def: "Runs RKE2 control-plane components, etcd quorum, and hyperconverged VM/storage workloads" },
            { term: "Compute (Worker) Node", def: "Runs KubeVirt VM compute and Longhorn storage without etcd or Kubernetes API server" },
            { term: "Witness Node", def: "Participates in etcd quorum voting in a 2+1 topology without running VMs or Longhorn replicas" },
            { term: "kube-vip Leader", def: "Active management node currently advertising the cluster Management Virtual IP" }
        ],
        rationale: "Understanding the distinction between Management, Compute, Witness, and VIP leader roles is essential for designing resilient Harvester clusters."
    },
    {
        type: "MATCHING",
        text: "Match each Longhorn architectural component to its role in Harvester.",
        pairs: [
            { term: "Longhorn Manager", def: "DaemonSet coordinating volume lifecycle, scheduling replicas, and interacting with Kubernetes API" },
            { term: "Longhorn Engine", def: "Per-volume storage controller synchronously replicating block writes to replicas" },
            { term: "Instance Manager", def: "Node-level pod hosting multiple Longhorn Engine and Replica processes" },
            { term: "Backing Image", def: "Read-only base VM image layer shared across multiple cloned Longhorn VM volumes" }
        ],
        rationale: "Longhorn separates control-plane orchestration (Manager) from data-plane execution (Engine and Replicas inside Instance Managers) and base OS storage (Backing Images)."
    },
    {
        type: "MATCHING",
        text: "Match each hardware virtualization feature to its purpose on a Harvester bare-metal host.",
        pairs: [
            { term: "Intel VT-x (vmx)", def: "Hardware-assisted CPU virtualization extension required by KVM on Intel processors" },
            { term: "AMD-V (svm)", def: "Hardware-assisted CPU virtualization extension required by KVM on AMD processors" },
            { term: "IOMMU (VT-d / AMD-Vi)", def: "Hardware DMA remapping and device isolation required for PCIe and GPU passthrough" },
            { term: "SR-IOV", def: "PCIe specification allowing a single physical NIC to present multiple Virtual Functions to VMs" }
        ],
        rationale: "KVM requires VT-x or AMD-V for basic virtualization, while advanced device assignment relies on IOMMU and SR-IOV."
    }
]);
