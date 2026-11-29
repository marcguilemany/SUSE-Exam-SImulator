// =============================================================================
// SECTION 2: INSTALLATION, CLUSTER SIZING & INITIAL SETUP
// =============================================================================
// [Topic Overview]
// This section covers SUSE Virtualization (Harvester) installation workflows,
// automated PXE/iPXE provisioning, cluster sizing and hardware prerequisites,
// management networking and VIP configuration, disk partitioning, post-install
// dashboard and SSH access, and air-gapped deployment considerations.
// -----------------------------------------------------------------------------
//
// + Installation Methods
//   - Interactive ISO installer, PXE/iPXE automated boot, config.yaml
//
// + Cluster Topologies & Hardware Sizing
//   - 3-node HA, 2-node + Witness, single-node PoC, CPU/RAM/Disk minimums
//
// + Create vs Join Cluster Workflows
//   - Management VIP, Cluster Token, Server URL (https://<VIP>:443)
//
// + Management Network & Prerequisites
//   - Management NIC bonding (mgmt-bo/mgmt-br), VLAN ID, NTP, DNS
//
// + Disk Partitioning & Storage Layout
//   - /oem, /var/lib/harvester/defaultdisk, separate OS and data disks
//
// + Post-Installation Access & Air-Gapped Setup
//   - Dashboard first-login admin password, SSH rancher user, offline installs
//
// =============================================================================
window.loadTopic("Installation, Cluster Sizing & Initial Setup", [
    // --- SINGLE (35) ---
    {
        type: "SINGLE",
        text: "During an interactive Harvester ISO installation on the very first bare-metal node of a brand-new environment, which installation mode must you choose?",
        options: [
            { text: "Create a new Harvester cluster", correct: true },
            { text: "Join an existing Harvester cluster", correct: false },
            { text: "Deploy a standalone RKE2 worker agent", correct: false },
            { text: "Restore from an external Longhorn S3 snapshot", correct: false }
        ],
        rationale: "The first node initializes the Kubernetes control plane, etcd, and Management VIP by selecting 'Create a new Harvester cluster'. Subsequent nodes select 'Join an existing Harvester cluster'."
    },
    {
        type: "SINGLE",
        text: "Which parameter must be provided on nodes 2 and 3 during installation so they can authenticate and join an existing Harvester cluster?",
        options: [
            { text: "The Management VIP (or management address) and the Cluster Token configured on the first node", correct: true },
            { text: "The root password of the external Rancher Prime server", correct: false },
            { text: "The MAC address of the first node's IPMI/BMC interface", correct: false },
            { text: "A manually generated kubeconfig file copied to a USB stick", correct: false }
        ],
        rationale: "Joining nodes require the existing cluster's Management address/VIP and the exact Cluster Token defined during the initial node installation."
    },
    {
        type: "SINGLE",
        text: "What is the minimum number of full bare-metal nodes required to run a production High Availability (HA) Harvester cluster with full 3-replica Longhorn storage and 3-node etcd quorum?",
        options: [
            { text: "3 nodes", correct: true },
            { text: "2 nodes without a witness", correct: false },
            { text: "1 node with dual NVMe drives", correct: false },
            { text: "5 nodes minimum", correct: false }
        ],
        rationale: "A standard production HA Harvester cluster requires at least 3 full nodes to maintain both 3-member etcd quorum and 3 synchronous Longhorn storage replicas."
    },
    {
        type: "SINGLE",
        text: "What is the minimum recommended CPU and RAM per node for a production Harvester HCI cluster (excluding guest VM workload overhead)?",
        options: [
            { text: "16 CPU cores and 64 GB RAM (minimum 8 CPU cores and 32 GB RAM for testing/non-production)", correct: true },
            { text: "2 CPU cores and 4 GB RAM", correct: false },
            { text: "4 CPU cores and 8 GB RAM", correct: false },
            { text: "64 CPU cores and 512 GB RAM strictly required even for lab testing", correct: false }
        ],
        rationale: "SUSE recommends at least 16 CPU cores and 64 GB RAM per node for production Harvester workloads (with 8 cores / 32 GB RAM as the absolute minimum for testing/lab setups)."
    },
    {
        type: "SINGLE",
        text: "What is the minimum local disk capacity required for the primary installation disk on a standard Harvester compute/management node?",
        options: [
            { text: "250 GB minimum (500 GB or more recommended for production)", correct: true },
            { text: "20 GB minimum", correct: false },
            { text: "50 GB minimum", correct: false },
            { text: "2 TB strictly enforced by the installer", correct: false }
        ],
        rationale: "The Harvester installer requires a minimum installation disk size of 250 GB (with 500 GB+ recommended for production) to accommodate the OS partitions, persistent container images, and `/var/lib/harvester/defaultdisk`."
    },
    {
        type: "SINGLE",
        text: "During Harvester installation, what is the default mount path created on the primary disk (or separate data disk) to serve as the default Longhorn storage directory?",
        options: [
            { text: "/var/lib/harvester/defaultdisk", correct: true },
            { text: "/var/lib/longhorn/storage0", correct: false },
            { text: "/mnt/harvester/disks/sda", correct: false },
            { text: "/srv/kubevirt/volumes", correct: false }
        ],
        rationale: "Harvester mounts the default Longhorn data partition at `/var/lib/harvester/defaultdisk` and automatically registers it as the node's default Longhorn storage disk."
    },
    {
        type: "SINGLE",
        text: "When installing Harvester on a server that has both a small SSD for the OS and a large NVMe drive for VM data, how does the installer allow you to optimize disk layout?",
        options: [
            { text: "By selecting one disk as the Installation Disk (OS) and a separate disk as the Data Disk for `/var/lib/harvester/defaultdisk`", correct: true },
            { text: "By combining both drives into a software RAID-0 array inside the BIOS before booting the ISO", correct: false },
            { text: "By formatting the NVMe drive as FAT32 during installation", correct: false },
            { text: "Harvester cannot separate the OS disk from the data disk during installation", correct: false }
        ],
        rationale: "The Harvester installer supports choosing a dedicated Installation Disk (minimum 140 GB when separated) and a separate Data Disk (minimum 250 GB) for `/var/lib/harvester/defaultdisk`, isolating OS I/O from VM storage I/O."
    },
    {
        type: "SINGLE",
        text: "Which default SSH username is configured by the Harvester installer for administrative CLI access to a node?",
        options: [
            { text: "rancher", correct: true },
            { text: "harvester", correct: false },
            { text: "suseadmin", correct: false },
            { text: "kubeadmin", correct: false }
        ],
        rationale: "Every Harvester node uses the `rancher` user for SSH access (configured with a password and/or SSH public keys during installation), with passwordless `sudo` privileges."
    },
    {
        type: "SINGLE",
        text: "What is the default username for logging into the Harvester Web UI Dashboard after installation completes?",
        options: [
            { text: "admin", correct: true },
            { text: "rancher", correct: false },
            { text: "root", correct: false },
            { text: "harvester-admin", correct: false }
        ],
        rationale: "The Harvester Web UI uses the `admin` account. On the very first login to `https://<VIP>`, the administrator is prompted to set a custom password for the `admin` user."
    },
    {
        type: "SINGLE",
        text: "How is the Management Virtual IP (VIP) configured during a new Harvester cluster installation?",
        options: [
            { text: "Either statically assigned an unused IP on the management subnet or obtained via DHCP (with a DHCP reservation recommended)", correct: true },
            { text: "It must be identical to the physical IP address of the first node's eth0 interface", correct: false },
            { text: "It is automatically assigned from the 10.42.0.0/16 Kubernetes pod CIDR", correct: false },
            { text: "It is only configured after at least 3 VMs are running", correct: false }
        ],
        rationale: "During cluster creation, you can configure the VIP in static mode (supplying an unused IP on the management network) or DHCP mode (typically backed by a DHCP reservation)."
    },
    {
        type: "SINGLE",
        text: "Which Linux network bond interface name is automatically created by Harvester for the cluster management network?",
        options: [
            { text: "mgmt-bo", correct: true },
            { text: "bond0-harvester", correct: false },
            { text: "eth-mgmt0", correct: false },
            { text: "cni-bond0", correct: false }
        ],
        rationale: "Harvester creates a Linux bond named `mgmt-bo` from the selected management NIC(s) and attaches it to the management bridge `mgmt-br`."
    },
    {
        type: "SINGLE",
        text: "Which Linux bridge interface is automatically created on every Harvester node to carry the host management IP and default management network?",
        options: [
            { text: "mgmt-br", correct: true },
            { text: "br-ex", correct: false },
            { text: "virbr0", correct: false },
            { text: "kube-bridge", correct: false }
        ],
        rationale: "Harvester configures `mgmt-br` as the host Linux bridge on top of `mgmt-bo` to handle management plane traffic."
    },
    {
        type: "SINGLE",
        text: "When configuring the Management NIC during Harvester installation, why is specifying a VLAN ID supported directly in the installer?",
        options: [
            { text: "To allow the Harvester management interface (`mgmt-br`) to communicate on a tagged 802.1Q VLAN when the upstream switch port is configured as a trunk", correct: true },
            { text: "To encrypt all etcd traffic using 802.1X certificates", correct: false },
            { text: "To automatically create 4094 virtual machines upon first boot", correct: false },
            { text: "To disable ARP broadcasts for kube-vip", correct: false }
        ],
        rationale: "In enterprise data centers where management traffic rides on a tagged VLAN over trunk ports, the Harvester installer lets you specify a VLAN ID (1–4094) for the management interface."
    },
    {
        type: "SINGLE",
        text: "Which bond mode is used by default if you select multiple physical NICs for the management network during interactive Harvester installation?",
        options: [
            { text: "active-backup (Mode 1), with support for 802.3ad (LACP) and other modes via installer selection", correct: true },
            { text: "broadcast (Mode 3) exclusively", correct: false },
            { text: "balance-rr (Mode 0) with no option to change", correct: false },
            { text: "NIC bonding is not supported for the management network", correct: false }
        ],
        rationale: "Harvester defaults to `active-backup` for the management bond so it works without requiring switch-side LACP configuration, while allowing administrators to select `802.3ad` (LACP) or other Linux bond modes."
    },
    {
        type: "SINGLE",
        text: "Why is configuring reliable NTP (Network Time Protocol) servers mandatory before deploying a multi-node Harvester cluster?",
        options: [
            { text: "To prevent clock skew between nodes, which can break etcd Raft consensus, TLS certificate validation, and Longhorn replica synchronization", correct: true },
            { text: "Because the Harvester ISO cannot boot without reaching `pool.ntp.org` over the public internet", correct: false },
            { text: "Because QEMU/KVM requires NTP to calculate MAC addresses for virtual NICs", correct: false },
            { text: "Because RKE2 uses NTP packets to elect the kube-vip leader", correct: false }
        ],
        rationale: "Synchronized system clocks across all cluster nodes are essential for etcd quorum stability, Kubernetes TLS certificate validity, and accurate logging/monitoring."
    },
    {
        type: "SINGLE",
        text: "In an automated PXE/iPXE installation of Harvester, which kernel boot parameter points the installer to the automated Harvester YAML configuration file?",
        options: [
            { text: "harvester.install.config_url=http://<server>/config.yaml", correct: true },
            { text: "ks=http://<server>/kickstart.cfg", correct: false },
            { text: "autoyast=http://<server>/autoinst.xml", correct: false },
            { text: "cloud-config-url=http://<server>/user-data", correct: false }
        ],
        rationale: "Harvester's unattended PXE/iPXE installer uses `harvester.install.config_url=<URL>` (along with `harvester.install.automatic=true`) to fetch and apply the YAML configuration file automatically."
    },
    {
        type: "SINGLE",
        text: "In a Harvester automated `config.yaml` file, which top-level field specifies the schema version of the Harvester configuration format?",
        options: [
            { text: "scheme_version: 1", correct: true },
            { text: "apiVersion: harvesterhci.io/v1beta1", correct: false },
            { text: "configFormat: 2", correct: false },
            { text: "installerVersion: latest", correct: false }
        ],
        rationale: "Harvester installation YAML files begin with `scheme_version: 1` followed by `server_url`, `token`, `os`, and `install` sections."
    },
    {
        type: "SINGLE",
        text: "In a Harvester automated `config.yaml` file, what value must `install.mode` be set to when provisioning the very first node of a new cluster?",
        options: [
            { text: "create", correct: true },
            { text: "init", correct: false },
            { text: "bootstrap", correct: false },
            { text: "primary", correct: false }
        ],
        rationale: "The `install.mode` field accepts `create` for initializing a new cluster, or `join` for adding subsequent nodes to an existing cluster."
    },
    {
        type: "SINGLE",
        text: "In a Harvester automated `config.yaml` file for a joining node, which URL format is used for `server_url`?",
        options: [
            { text: "https://<Management-VIP>:443", correct: true },
            { text: "http://<Node1-IP>:8080/join", correct: false },
            { text: "ssh://rancher@<Management-VIP>:22", correct: false },
            { text: "tcp://<Management-VIP>:2379", correct: false }
        ],
        rationale: "Joining nodes connect to the existing cluster using `server_url: https://<Management-VIP>:443` along with the shared `token`."
    },
    {
        type: "SINGLE",
        text: "How can you deploy a node specifically with the Witness role during a Harvester installation?",
        options: [
            { text: "By selecting the Witness role during interactive installation (or setting `install.role: witness` in `config.yaml`) when joining an existing cluster", correct: true },
            { text: "By installing a standard node without a network cable attached", correct: false },
            { text: "By creating the very first node of a cluster as a Witness node", correct: false },
            { text: "By deleting the Longhorn namespace after a 3-node cluster is installed", correct: false }
        ],
        rationale: "A Witness node is configured when joining an existing cluster by choosing the Witness role in the installer or setting `install.role: witness` in the automated configuration YAML."
    },
    {
        type: "SINGLE",
        text: "Why can a 2-node + 1 Witness Harvester cluster NOT provide 3-copy Longhorn storage replication?",
        options: [
            { text: "Because the Witness node does not store Longhorn data replicas, leaving only 2 data-bearing nodes available for volume replicas", correct: true },
            { text: "Because Witness nodes disable Longhorn completely across the entire cluster", correct: false },
            { text: "Because 2-node clusters use NFS instead of Longhorn", correct: false },
            { text: "Because etcd consumes 100% of the storage on the other two nodes", correct: false }
        ],
        rationale: "A Witness node only provides the 3rd etcd vote for quorum; it does not host Longhorn replicas. Therefore, a 2+1 cluster operates with a maximum of 2 Longhorn replicas per volume."
    },
    {
        type: "SINGLE",
        text: "What happens if you deploy a single-node Harvester cluster (1 node only) for lab or edge testing?",
        options: [
            { text: "It is functional for non-HA workloads, but lacks control-plane High Availability, live migration, and multi-node Longhorn replication", correct: true },
            { text: "The Harvester installer refuses to complete installation unless at least 3 nodes are detected on the LAN", correct: false },
            { text: "Single-node clusters automatically replicate Longhorn volumes to SUSE Cloud", correct: false },
            { text: "KubeVirt cannot start any virtual machines on a single-node cluster", correct: false }
        ],
        rationale: "Harvester supports single-node deployments for PoC, lab, or edge use cases, though HA failover, live migration, and multi-node storage redundancy require a multi-node cluster."
    },
    {
        type: "SINGLE",
        text: "Which minimum network bandwidth is recommended by SUSE for Harvester cluster nodes in production to support Longhorn replication and VM live migration?",
        options: [
            { text: "10 Gbps (with 1 Gbps as the absolute minimum for testing/non-production)", correct: true },
            { text: "100 Mbps Fast Ethernet", correct: false },
            { text: "10 Mbps Half-Duplex", correct: false },
            { text: "100 Gbps InfiniBand strictly required for all deployments", correct: false }
        ],
        rationale: "Because Longhorn synchronously replicates VM disk writes across the network and KubeVirt transfers VM memory during live migration, SUSE recommends 10 Gbps or faster networking for production."
    },
    {
        type: "SINGLE",
        text: "After SSHing into a Harvester management node as the `rancher` user, which command allows you to run `kubectl` against the local Harvester Kubernetes cluster?",
        options: [
            { text: "Switch to root (`sudo -i`) and run `kubectl get nodes` (as root's environment is pre-configured with the RKE2 kubeconfig)", correct: true },
            { text: "Run `docker exec -it kube-apiserver kubectl`", correct: false },
            { text: "Install `kubectl` from openSUSE Tumbleweed using `zypper in kubectl`", correct: false },
            { text: "Run `virsh list --all` from the `rancher` home directory", correct: false }
        ],
        rationale: "Harvester pre-configures the `root` shell profile with `/var/lib/rancher/rke2/bin` in PATH and `KUBECONFIG=/etc/rancher/rke2/rke2.yaml`, so running `sudo -i` gives immediate `kubectl` access."
    },
    {
        type: "SINGLE",
        text: "Where is the RKE2 cluster `kubeconfig` file located on a Harvester management node?",
        options: [
            { text: "/etc/rancher/rke2/rke2.yaml", correct: true },
            { text: "/home/rancher/.kube/harvester.conf", correct: false },
            { text: "/oem/kubeconfig.yaml", correct: false },
            { text: "/var/lib/harvester/kubeconfig", correct: false }
        ],
        rationale: "RKE2 writes the administrative cluster kubeconfig file to `/etc/rancher/rke2/rke2.yaml` on every management (server) node."
    },
    {
        type: "SINGLE",
        text: "What must you do in an air-gapped (offline) environment to install Harvester on bare-metal servers without internet access?",
        options: [
            { text: "Use the full Harvester ISO image (which bundles all required OS and container images) and configure internal NTP and DNS servers", correct: true },
            { text: "Temporarily connect every bare-metal node to a public cellular hotspot during RKE2 bootstrap", correct: false },
            { text: "Manually compile KubeVirt and Longhorn from source code on each node", correct: false },
            { text: "Disable containerd and run VMs directly on raw BIOS interrupts", correct: false }
        ],
        rationale: "The standard Harvester ISO is self-contained with all required SLE Micro, RKE2, KubeVirt, Longhorn, and Harvester container images pre-packaged, enabling fully offline air-gapped installations as long as internal NTP/DNS (and local HTTP servers for PXE/VM images) are provided."
    },
    {
        type: "SINGLE",
        text: "During an air-gapped Harvester installation via PXE/iPXE, where must the Harvester rootfs squashfs, kernel, initrd, and `config.yaml` be hosted?",
        options: [
            { text: "On an internal HTTP/HTTPS server reachable by the bare-metal nodes on the provisioning network", correct: true },
            { text: "On GitHub Releases over the public internet", correct: false },
            { text: "Inside an existing VM running on the same unprovisioned bare-metal server", correct: false },
            { text: "On a Bluetooth-connected laptop", correct: false }
        ],
        rationale: "For air-gapped PXE/iPXE boot, an internal HTTP server hosts the extracted ISO artifacts (`vmlinuz`, `initrd`, `rootfs.squashfs`, `harvester.iso`) and the `config.yaml` files."
    },
    {
        type: "SINGLE",
        text: "Which installer option in `config.yaml` allows you to inject SSH public keys for the `rancher` user automatically during unattended installation?",
        options: [
            { text: "os.ssh_authorized_keys", correct: true },
            { text: "install.root_rsa_keys", correct: false },
            { text: "network.ssh_keys", correct: false },
            { text: "cluster.admin_pubkeys", correct: false }
        ],
        rationale: "Under the `os:` section of Harvester's `config.yaml`, `ssh_authorized_keys` accepts a list of SSH public keys (or GitHub key URLs in connected environments) authorized for the `rancher` user."
    },
    {
        type: "SINGLE",
        text: "Which DNS requirement applies to Harvester node hostnames across a cluster?",
        options: [
            { text: "Every node must have a unique, lowercase RFC-1123 compliant hostname, and internal DNS servers should be configured if hostnames or external targets are resolved by name", correct: true },
            { text: "All nodes in a Harvester cluster must share the exact same hostname (`harvester-node`)", correct: false },
            { text: "Hostnames must contain uppercase letters and underscores for RKE2 compatibility", correct: false },
            { text: "DNS cannot be configured during Harvester installation and is only editable in etcd", correct: false }
        ],
        rationale: "Kubernetes node names must be unique and RFC-1123 compliant (lowercase alphanumeric and hyphens). Configuring internal DNS servers ensures proper name resolution for NTP, backup targets, and Rancher integration."
    },
    {
        type: "SINGLE",
        text: "When adding extra local disks (beyond the OS/default disk) to a Harvester node for additional Longhorn VM storage, how are those disks typically formatted and added?",
        options: [
            { text: "They can be added post-installation via the Harvester Web UI under Hosts -> Edit Config -> Storage (formatting as ext4 and mounting automatically)", correct: true },
            { text: "They must be formatted as NTFS on a Windows workstation before inserting into the server", correct: false },
            { text: "They require reinstalling the entire Harvester node from the ISO every time a disk is added", correct: false },
            { text: "They must be manually added to `/etc/fstab` on the read-only root partition", correct: false }
        ],
        rationale: "Harvester's `harvester-node-disk-manager` automatically discovers unmounted block devices on each node, allowing administrators to format and add them to Longhorn directly from the Harvester UI."
    },
    {
        type: "SINGLE",
        text: "Which Harvester system component automatically discovers newly attached physical block devices on bare-metal nodes so they can be added as Longhorn disks?",
        options: [
            { text: "harvester-node-disk-manager (NDM)", correct: true },
            { text: "kube-vip", correct: false },
            { text: "virt-api", correct: false },
            { text: "Canal CNI", correct: false }
        ],
        rationale: "The `harvester-node-disk-manager` DaemonSet monitors host block devices via udev and exposes them as `BlockDevice` CRDs for easy provisioning in the Harvester UI."
    },
    {
        type: "SINGLE",
        text: "During interactive ISO installation, what is displayed on the bare-metal server's physical/IPMI console once Harvester finishes booting and initializing?",
        options: [
            { text: "The Harvester console status screen showing the Node IP, Management URL (`https://<VIP>`), and cluster readiness status", correct: true },
            { text: "A GNOME graphical desktop with Firefox automatically opened", correct: false },
            { text: "A blank screen requiring a serial null-modem cable to see the IP address", correct: false },
            { text: "A Windows PowerShell prompt", correct: false }
        ],
        rationale: "Once installed and booted, the Harvester TTY console displays a status dashboard with the node's IP address, the Harvester Management URL, cluster status, and an F12 option to access the local shell."
    },
    {
        type: "SINGLE",
        text: "Which function key can an administrator press on the Harvester node console status screen to drop into a local shell login prompt?",
        options: [
            { text: "F12", correct: true },
            { text: "F1", correct: false },
            { text: "F5", correct: false },
            { text: "Ctrl+Alt+F9", correct: false }
        ],
        rationale: "On the Harvester status screen, pressing `F12` opens a local shell login prompt where the administrator can log in as `rancher` for local troubleshooting."
    },
    {
        type: "SINGLE",
        text: "What happens if the Harvester Management VIP is configured on a different subnet than the management NIC IP addresses of the control-plane nodes when using default ARP (Layer 2) mode?",
        options: [
            { text: "The VIP will be unreachable because Layer 2 ARP announcements only work within the same broadcast domain/subnet", correct: true },
            { text: "kube-vip automatically converts the switch into a BGP router", correct: false },
            { text: "The installer automatically changes the subnet mask to /0", correct: false },
            { text: "Longhorn creates a VXLAN tunnel to route ARP across subnets", correct: false }
        ],
        rationale: "In default ARP mode, `kube-vip` relies on gratuitous ARP on the local Layer 2 segment, so the Management VIP must belong to the same subnet as the management interfaces of the management nodes."
    },
    {
        type: "SINGLE",
        text: "In an air-gapped Harvester cluster where you want to deploy SLES or Ubuntu virtual machines, how should VM OS images be imported into Harvester?",
        options: [
            { text: "By uploading the qcow2/raw/ISO image directly from an administrator's workstation via the UI or downloading it from an internal air-gapped HTTP server", correct: true },
            { text: "By pointing Harvester directly to `cloud-images.ubuntu.com` without a proxy", correct: false },
            { text: "By copying the `.qcow2` file into `/tmp` on a worker node", correct: false },
            { text: "Air-gapped Harvester clusters can only run empty VMs without an OS", correct: false }
        ],
        rationale: "In air-gapped environments, VM images are imported either by direct file upload through the Harvester Web UI or by specifying an internal HTTP URL hosting the image files."
    },

    // --- MULTI (11) ---
    {
        type: "MULTI",
        text: "Which TWO installation methods are officially supported for deploying SUSE Virtualization (Harvester) onto bare-metal servers? (Select 2 options)",
        options: [
            { text: "Interactive bare-metal installation using the Harvester ISO (via USB or IPMI/BMC virtual media)", correct: true },
            { text: "Automated unattended provisioning using PXE / iPXE boot with a Harvester `config.yaml` file", correct: true },
            { text: "Installing via `zypper install harvester-hci` on an existing SLED desktop", correct: false },
            { text: "Deploying Harvester as a Docker Compose stack on macOS", correct: false }
        ],
        rationale: "Harvester is deployed on bare metal either interactively via the Harvester ISO or automatically via PXE/iPXE using a declarative `config.yaml`."
    },
    {
        type: "MULTI",
        text: "Which THREE pieces of information are required when installing Node 2 to join an existing Harvester cluster? (Select 3 options)",
        options: [
            { text: "Selection of 'Join an existing Harvester cluster' mode", correct: true },
            { text: "The existing cluster's Management Address / VIP", correct: true },
            { text: "The Cluster Token configured on Node 1", correct: true },
            { text: "A brand-new Management VIP unique to Node 2", correct: false },
            { text: "The admin password of the Harvester Web UI", correct: false }
        ],
        rationale: "To join an existing cluster, you select Join mode and provide the cluster's Management Address/VIP and Cluster Token (the VIP is shared cluster-wide, not unique per node)."
    },
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe the hardware and topology options for Harvester clusters? (Select 2 options)",
        options: [
            { text: "A 3-node cluster provides full HA for both the Kubernetes control plane (etcd) and 3-replica Longhorn storage", correct: true },
            { text: "A 2-node + 1 Witness topology provides 3-member etcd quorum while requiring fewer storage/compute resources on the 3rd node", correct: true },
            { text: "A 2-node cluster without a Witness provides automatic split-brain-proof etcd HA", correct: false },
            { text: "A Witness node must be installed before Node 1 creates the cluster", correct: false }
        ],
        rationale: "3 full nodes deliver complete compute, storage, and etcd HA; 2 full nodes + 1 Witness provides etcd quorum with reduced hardware cost on the 3rd node (limited to 2 storage replicas)."
    },
    {
        type: "MULTI",
        text: "Which TWO network prerequisites are essential before deploying a production Harvester cluster? (Select 2 options)",
        options: [
            { text: "Reliable NTP servers accessible by all nodes to keep cluster clocks synchronized", correct: true },
            { text: "An unused IP address on the management subnet reserved for the Management VIP", correct: true },
            { text: "Public internet access from every node's management interface at all times", correct: false },
            { text: "Disabling all VLAN tagging on data center switches", correct: false }
        ],
        rationale: "Synchronized NTP time and a dedicated Management VIP on the management subnet are core prerequisites; public internet access is not required for air-gapped deployments."
    },
    {
        type: "MULTI",
        text: "Which TWO partitions or directories are created by the Harvester installer on the node's local disk(s)? (Select 2 options)",
        options: [
            { text: "`/oem` (`COS_OEM`) for persistent node configuration and cloud-init files", correct: true },
            { text: "`/var/lib/harvester/defaultdisk` for the default Longhorn VM storage partition", correct: true },
            { text: "`/var/lib/vmware/vmfs` for ESXi datastores", correct: false },
            { text: "`/etc/libvirt/qemu/mutable` on a read-write root partition", correct: false }
        ],
        rationale: "Harvester creates Elemental's `/oem` persistent config partition and mounts `/var/lib/harvester/defaultdisk` as the default Longhorn storage directory."
    },
    {
        type: "MULTI",
        text: "Which TWO configuration items are defined inside the `os:` section of a Harvester automated `config.yaml` file? (Select 2 options)",
        options: [
            { text: "`hostname` and `password` (for the `rancher` user)", correct: true },
            { text: "`ntp_servers` and `dns_nameservers`", correct: true },
            { text: "Longhorn S3 backup target credentials", correct: false },
            { text: "KubeVirt VirtualMachine guest OS ISO URLs", correct: false }
        ],
        rationale: "The `os:` block in `config.yaml` configures host-level OS settings such as `hostname`, `password`, `ssh_authorized_keys`, `ntp_servers`, and `dns_nameservers`."
    },
    {
        type: "MULTI",
        text: "Which TWO network interfaces are created by default on every Harvester node to form the management network stack? (Select 2 options)",
        options: [
            { text: "`mgmt-bo` (management network bond)", correct: true },
            { text: "`mgmt-br` (management Linux bridge)", correct: true },
            { text: "`ovs-system` (Open vSwitch kernel bridge)", correct: false },
            { text: "`docker0` (Docker Engine default bridge)", correct: false }
        ],
        rationale: "Harvester bonds the selected management NIC(s) into `mgmt-bo` and attaches that bond to the `mgmt-br` Linux bridge."
    },
    {
        type: "MULTI",
        text: "Which TWO statements are true regarding SSH and CLI administration of a Harvester node after installation? (Select 2 options)",
        options: [
            { text: "Administrators connect via SSH using the `rancher` user account", correct: true },
            { text: "Switching to root with `sudo -i` provides pre-configured `kubectl` access to the cluster", correct: true },
            { text: "Direct SSH login as `root` with a blank password is enabled by default", correct: false },
            { text: "Harvester nodes do not run an SSH daemon", correct: false }
        ],
        rationale: "Harvester provides SSH access via the `rancher` user, and elevating via `sudo -i` loads the RKE2 `kubectl` binary and `/etc/rancher/rke2/rke2.yaml` kubeconfig."
    },
    {
        type: "MULTI",
        text: "Which TWO considerations apply when deploying Harvester in a strictly air-gapped (offline) data center? (Select 2 options)",
        options: [
            { text: "An internal NTP server must be configured instead of public internet NTP pools", correct: true },
            { text: "An internal HTTP server is needed to host PXE boot artifacts and VM cloud/ISO images", correct: true },
            { text: "Harvester cannot be installed without an active SUSE Customer Center (SCC) internet connection during ISO boot", correct: false },
            { text: "The Management VIP must use a public routable IPv4 address", correct: false }
        ],
        rationale: "Air-gapped installations rely on the self-contained Harvester ISO plus internal NTP, internal DNS, and an internal HTTP server for PXE files and VM images."
    },
    {
        type: "MULTI",
        text: "Which TWO actions occur when an administrator accesses the Harvester Web UI (`https://<VIP>`) for the very first time after cluster creation? (Select 2 options)",
        options: [
            { text: "The administrator is prompted to set a new password for the `admin` user", correct: true },
            { text: "The administrator accepts the End User License Agreement (EULA) / terms before entering the dashboard", correct: true },
            { text: "The cluster automatically formats all external SAN LUNs without confirmation", correct: false },
            { text: "The installer prompts to re-enter the bare-metal BIOS password", correct: false }
        ],
        rationale: "On first access to the Harvester dashboard, the setup wizard requires setting the `admin` password and accepting the EULA."
    },
    {
        type: "MULTI",
        text: "Which THREE hardware or storage practices are recommended by SUSE for production Harvester cluster sizing? (Select 3 options)",
        options: [
            { text: "Use SSD or NVMe drives rather than spinning HDDs for Longhorn VM storage and etcd performance", correct: true },
            { text: "Use 10 Gbps or faster NICs (bonded for redundancy) for cluster and storage traffic", correct: true },
            { text: "Avoid hardware RAID-5/6 for Longhorn data disks and prefer JBOD/HBA pass-through mode", correct: true },
            { text: "Use USB 2.0 flash drives as the primary Longhorn VM data disks", correct: false },
            { text: "Mix 100 Mbps NICs with 10 Gbps NICs in the same LACP bond", correct: false }
        ],
        rationale: "Production Harvester sizing emphasizes SSD/NVMe media, 10GbE+ redundant networking, and JBOD/HBA mode so Longhorn manages replication directly without redundant hardware RAID parity overhead."
    },

    // --- FILL (8) ---
    {
        type: "FILL",
        text: "Enter the default SSH username used to log in to a SUSE Virtualization (Harvester) node.",
        answer: "rancher",
        validAnswers: ["rancher"],
        rationale: "The default SSH user on all Harvester nodes is `rancher`."
    },
    {
        type: "FILL",
        text: "Enter the default mount path of the initial Longhorn data storage partition created during Harvester installation.",
        answer: "/var/lib/harvester/defaultdisk",
        validAnswers: ["/var/lib/harvester/defaultdisk"],
        rationale: "Harvester creates and mounts `/var/lib/harvester/defaultdisk` as the default Longhorn storage directory on each node."
    },
    {
        type: "FILL",
        text: "Enter the exact name of the Linux bridge interface automatically created by Harvester for the management network.",
        answer: "mgmt-br",
        validAnswers: ["mgmt-br"],
        rationale: "Harvester attaches the management bond (`mgmt-bo`) to the `mgmt-br` Linux bridge."
    },
    {
        type: "FILL",
        text: "Enter the exact name of the Linux bond interface automatically created by Harvester for the management NICs.",
        answer: "mgmt-bo",
        validAnswers: ["mgmt-bo"],
        rationale: "Harvester creates the management network bond under the interface name `mgmt-bo`."
    },
    {
        type: "FILL",
        text: "Enter the absolute path to the RKE2 kubeconfig file on a Harvester management node.",
        answer: "/etc/rancher/rke2/rke2.yaml",
        validAnswers: ["/etc/rancher/rke2/rke2.yaml"],
        rationale: "RKE2 stores its administrative kubeconfig file at `/etc/rancher/rke2/rke2.yaml`."
    },
    {
        type: "FILL",
        text: "Enter the default username used to log in to the Harvester Web UI Dashboard.",
        answer: "admin",
        validAnswers: ["admin"],
        rationale: "The Harvester Web UI uses the `admin` account, whose password is set during first-time dashboard login."
    },
    {
        type: "FILL",
        text: "Enter the `install.mode` value in a Harvester `config.yaml` file used to add a new bare-metal server to an existing cluster.",
        answer: "join",
        validAnswers: ["join"],
        rationale: "Use `install.mode: join` in `config.yaml` to join an existing Harvester cluster (`create` is used for the first node)."
    },
    {
        type: "FILL",
        text: "Enter the minimum disk size in GB required for the primary installation disk on a standard single-disk Harvester node (number and unit, e.g., 250 GB).",
        answer: "250 GB",
        validAnswers: ["250 GB", "250GB", "250G", "250"],
        rationale: "Harvester requires at least 250 GB for the primary installation disk (500 GB+ recommended for production)."
    },

    // --- ORDER (4) ---
    {
        type: "ORDER",
        text: "Arrange the interactive ISO installation steps for creating the first node of a new Harvester cluster in the correct chronological order.",
        items: [
            "Boot the bare-metal server from the Harvester ISO and select 'Create a new Harvester cluster'",
            "Select the Installation Disk (and optional separate Data Disk) for OS and Longhorn storage",
            "Configure hostname, Management NIC/bond, VLAN ID, IP/DNS, and the Cluster Management VIP",
            "Define the Cluster Token, NTP servers, and `rancher` SSH password/keys, then confirm installation",
            "Reboot into SLE Micro, wait for cluster Ready status, and access `https://<VIP>` to set the `admin` password"
        ],
        correct: [
            "Boot the bare-metal server from the Harvester ISO and select 'Create a new Harvester cluster'",
            "Select the Installation Disk (and optional separate Data Disk) for OS and Longhorn storage",
            "Configure hostname, Management NIC/bond, VLAN ID, IP/DNS, and the Cluster Management VIP",
            "Define the Cluster Token, NTP servers, and `rancher` SSH password/keys, then confirm installation",
            "Reboot into SLE Micro, wait for cluster Ready status, and access `https://<VIP>` to set the `admin` password"
        ],
        rationale: "Interactive installation progresses from mode selection -> disk layout -> networking & VIP -> token/NTP/credentials -> reboot and initial Web UI login."
    },
    {
        type: "ORDER",
        text: "Order the steps required to expand a newly created 1-node Harvester cluster into a 3-node HA production cluster.",
        items: [
            "Verify Node 1 is Ready and the Management VIP is reachable on HTTPS port 443",
            "Boot Node 2 from the Harvester ISO and choose 'Join an existing Harvester cluster'",
            "Enter the Management VIP and Cluster Token on Node 2 and complete installation",
            "Repeat the join process on Node 3 so Harvester promotes Nodes 2 and 3 to management nodes",
            "Confirm all 3 nodes appear as Management/Active in the Harvester Dashboard Hosts view"
        ],
        correct: [
            "Verify Node 1 is Ready and the Management VIP is reachable on HTTPS port 443",
            "Boot Node 2 from the Harvester ISO and choose 'Join an existing Harvester cluster'",
            "Enter the Management VIP and Cluster Token on Node 2 and complete installation",
            "Repeat the join process on Node 3 so Harvester promotes Nodes 2 and 3 to management nodes",
            "Confirm all 3 nodes appear as Management/Active in the Harvester Dashboard Hosts view"
        ],
        rationale: "Once Node 1 is healthy, joining Node 2 and Node 3 sequentially allows Harvester to promote both to management/etcd nodes, establishing 3-node HA quorum."
    },
    {
        type: "ORDER",
        text: "Place the automated PXE/iPXE air-gapped Harvester deployment workflow in the correct sequence.",
        items: [
            "Extract the Harvester ISO artifacts (kernel, initrd, rootfs, ISO) onto an internal HTTP server",
            "Author node-specific `config.yaml` files with internal NTP/DNS, VIP, and token settings",
            "Configure DHCP/TFTP/iPXE boot menus passing `harvester.install.config_url` to the target servers",
            "Power on bare-metal servers to PXE boot and execute unattended Harvester installation",
            "Servers automatically reboot from local disk into the running Harvester cluster"
        ],
        correct: [
            "Extract the Harvester ISO artifacts (kernel, initrd, rootfs, ISO) onto an internal HTTP server",
            "Author node-specific `config.yaml` files with internal NTP/DNS, VIP, and token settings",
            "Configure DHCP/TFTP/iPXE boot menus passing `harvester.install.config_url` to the target servers",
            "Power on bare-metal servers to PXE boot and execute unattended Harvester installation",
            "Servers automatically reboot from local disk into the running Harvester cluster"
        ],
        rationale: "Automated PXE deployment requires staging artifacts on HTTP, creating `config.yaml`, configuring iPXE boot parameters, booting the hosts, and letting them reboot into the installed OS."
    },
    {
        type: "ORDER",
        text: "Order the steps for an administrator to inspect Kubernetes cluster nodes from the CLI via SSH on a newly installed Harvester node.",
        items: [
            "Connect to a management node using `ssh rancher@<node-ip>`",
            "Elevate to the root user environment using `sudo -i`",
            "Verify the `KUBECONFIG` environment variable points to `/etc/rancher/rke2/rke2.yaml`",
            "Execute `kubectl get nodes -o wide` to inspect node roles and statuses"
        ],
        correct: [
            "Connect to a management node using `ssh rancher@<node-ip>`",
            "Elevate to the root user environment using `sudo -i`",
            "Verify the `KUBECONFIG` environment variable points to `/etc/rancher/rke2/rke2.yaml`",
            "Execute `kubectl get nodes -o wide` to inspect node roles and statuses"
        ],
        rationale: "Harvester CLI access starts with SSH as `rancher`, followed by `sudo -i` which sets PATH and `KUBECONFIG` for running `kubectl`."
    },

    // --- MATCHING (5) ---
    {
        type: "MATCHING",
        text: "Match each Harvester installation parameter to its role during cluster setup.",
        pairs: [
            { term: "Cluster Token", def: "Shared secret used to authenticate joining nodes to an existing Harvester cluster" },
            { term: "Management VIP", def: "Floating virtual IP providing a single HA endpoint for the Harvester UI and API" },
            { term: "config.yaml", def: "Declarative YAML file driving unattended PXE or iPXE Harvester installations" },
            { term: "NTP Server", def: "Time synchronization source preventing clock skew across etcd and Longhorn nodes" }
        ],
        rationale: "Cluster Token, Management VIP, config.yaml, and NTP servers are foundational parameters for reliable Harvester deployment."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester cluster topology to its availability and sizing characteristics.",
        pairs: [
            { term: "1-Node Cluster", def: "Non-HA lab or edge deployment with no failover or multi-node storage replication" },
            { term: "2-Node + 1 Witness", def: "Provides 3-member etcd quorum with a lightweight 3rd node and up to 2 Longhorn replicas" },
            { term: "3-Node HA Cluster", def: "Standard production minimum providing 3-member etcd quorum and 3 Longhorn replicas" },
            { term: "4+ Node Cluster", def: "3 management nodes for HA control plane plus additional dedicated compute/worker nodes" }
        ],
        rationale: "Choosing the right topology balances hardware budget against etcd quorum and Longhorn storage redundancy requirements."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester filesystem path to its purpose on an installed node.",
        pairs: [
            { term: "/oem", def: "Persistent Elemental configuration partition storing custom cloud-init YAML files" },
            { term: "/var/lib/harvester/defaultdisk", def: "Default Longhorn storage mount path for VM disk volumes" },
            { term: "/etc/rancher/rke2/rke2.yaml", def: "Administrative Kubernetes kubeconfig file on management nodes" },
            { term: "/var/lib/rancher/rke2/bin", def: "Directory containing RKE2 binaries such as kubectl and crictl" }
        ],
        rationale: "Knowing these four paths is essential for Harvester administration, storage verification, and CLI troubleshooting."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester management network object to its description.",
        pairs: [
            { term: "mgmt-bo", def: "Linux network bond aggregating one or more physical management NICs" },
            { term: "mgmt-br", def: "Host Linux bridge carrying the node management IP and control-plane traffic" },
            { term: "VLAN ID (Management)", def: "Optional 802.1Q tag applied to management traffic on trunked switch ports" },
            { term: "active-backup", def: "Default Linux bonding mode providing NIC failover without requiring switch LACP" }
        ],
        rationale: "Harvester builds its management network cleanly using a bond (`mgmt-bo`), a bridge (`mgmt-br`), optional VLAN tagging, and safe active-backup defaults."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester access method to its default credential or trigger.",
        pairs: [
            { term: "Harvester Web UI", def: "Accessed via HTTPS on the Management VIP using the admin account" },
            { term: "Node SSH Access", def: "Accessed via port 22 using the rancher user and password or SSH key" },
            { term: "Local Console Shell", def: "Triggered from the node TTY status screen by pressing F12" },
            { term: "Cluster kubectl CLI", def: "Accessed on management nodes after running sudo -i as the rancher user" }
        ],
        rationale: "Harvester provides distinct, well-defined access paths for Web UI, SSH, physical/IPMI console, and Kubernetes CLI management."
    }
]);
