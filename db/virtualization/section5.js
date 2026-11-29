// =============================================================================
// SECTION 5: NETWORKING, VLANS, VM NETWORKS & LOAD BALANCING
// =============================================================================
// [Topic Overview]
// This section covers SUSE Virtualization (Harvester HCI) networking architecture,
// including Cluster Networks, Network Configurations and NIC bonding, VLAN-based
// VM Networks (Multus NetworkAttachmentDefinitions), VM interface models and
// binding modes, the Harvester Load Balancer, and dedicated Storage Networks.
// -----------------------------------------------------------------------------
//
// * Harvester Cluster Networks (mgmt vs custom Cluster Networks)
// * Network Configurations (NIC bonding modes, MTU/Jumbo Frames, Node Selectors)
// * VM Networks (Untagged vs Tagged 802.1Q VLANs, Multus NADs, Route Modes)
// * VM Network Interfaces (virtio, e1000, bridge vs masquerade, Cloud-Init IP)
// * Harvester Load Balancer (harvester-load-balancer, IP Pools, L4 TCP/UDP, Health Checks)
// * Storage Network Isolation (Dedicated VLAN for Longhorn traffic)
// =============================================================================

window.loadTopic("Networking, VLANs, VM Networks & Load Balancing", [
    // --- SINGLE CHOICE (35) ---
    {
        type: "SINGLE",
        text: "Which built-in Cluster Network is automatically created during a SUSE Virtualization (Harvester) installation and cannot be deleted?",
        options: [
            { text: "mgmt", correct: true },
            { text: "default", correct: false },
            { text: "cluster-net0", correct: false },
            { text: "pod-network", correct: false }
        ],
        rationale: "Harvester automatically creates the built-in 'mgmt' Cluster Network during installation to carry management, Kubernetes control-plane, and default node communication traffic. It cannot be removed."
    },
    {
        type: "SINGLE",
        text: "Why is it considered a best practice in production Harvester clusters to create a dedicated custom Cluster Network for VM traffic instead of using the built-in 'mgmt' Cluster Network?",
        options: [
            { text: "To isolate tenant VM data-plane traffic from cluster management and etcd control-plane traffic on separate physical NICs", correct: true },
            { text: "Because the 'mgmt' Cluster Network does not support 802.1Q VLAN tagging", correct: false },
            { text: "Because KubeVirt prohibits attaching VMs to the 'mgmt' Cluster Network", correct: false },
            { text: "Because the 'mgmt' Cluster Network only supports IPv6 addressing", correct: false }
        ],
        rationale: "Separating VM workloads onto a dedicated Cluster Network backed by distinct physical NICs prevents bandwidth-intensive VM traffic from starving critical Kubernetes control-plane, etcd, and management traffic."
    },
    {
        type: "SINGLE",
        text: "Which Harvester Custom Resource Definition (CRD) maps a Cluster Network to specific physical NICs, bonding options, and MTU settings on selected cluster nodes?",
        options: [
            { text: "VlanConfig (Network Configuration)", correct: true },
            { text: "NetworkAttachmentDefinition", correct: false },
            { text: "ClusterNetworkRoute", correct: false },
            { text: "IPPool", correct: false }
        ],
        rationale: "In Harvester, a Network Configuration is backed by the VlanConfig CRD (network.harvesterhci.io/v1beta1), which defines node selectors, uplink NICs, bond mode, and MTU for a target Cluster Network."
    },
    {
        type: "SINGLE",
        text: "Which Linux NIC bonding mode provides link aggregation with dynamic negotiation and requires LACP (IEEE 802.3ad) support configured on the upstream physical switch?",
        options: [
            { text: "802.3ad", correct: true },
            { text: "active-backup", correct: false },
            { text: "balance-tlb", correct: false },
            { text: "broadcast", correct: false }
        ],
        rationale: "The 802.3ad (LACP) bonding mode aggregates multiple links into a single logical interface for increased throughput and redundancy, and requires matching LACP port-channel configuration on the upstream switch."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to configure NIC redundancy in a Harvester Network Configuration without making any special port-channel or LACP changes on the physical top-of-rack switches. Which bonding mode should be selected?",
        options: [
            { text: "active-backup", correct: true },
            { text: "802.3ad", correct: false },
            { text: "balance-xor", correct: false },
            { text: "static-lacp", correct: false }
        ],
        rationale: "The active-backup bonding mode uses one active NIC while keeping secondary NICs on standby for automatic failover. It requires no special switch-side aggregation configuration."
    },
    {
        type: "SINGLE",
        text: "Which NIC bonding mode balances outgoing traffic according to the current load on each slave interface without requiring special switch support, while incoming traffic is received by the current active slave?",
        options: [
            { text: "balance-tlb", correct: true },
            { text: "802.3ad", correct: false },
            { text: "active-backup", correct: false },
            { text: "balance-rr", correct: false }
        ],
        rationale: "Adaptive Transmit Load Balancing (balance-tlb) distributes outbound traffic across available interfaces based on load without requiring switch-side aggregation, while inbound traffic arrives on the primary slave."
    },
    {
        type: "SINGLE",
        text: "When configuring Jumbo Frames (MTU 9000) on a Harvester custom Cluster Network for high-throughput workloads, what is a strict requirement across the network path?",
        options: [
            { text: "Every physical switch port, router interface, and participating node NIC in the Layer 2 domain must also support MTU 9000 or higher", correct: true },
            { text: "The Kubernetes Pod CIDR must be changed to a /16 subnet", correct: false },
            { text: "Only the Harvester Management VIP needs MTU 9000 configured", correct: false },
            { text: "The NIC bonding mode must be set to active-backup", correct: false }
        ],
        rationale: "Jumbo Frames require consistent end-to-end MTU support across all physical switches, uplink ports, and host NICs; otherwise, oversized frames are silently dropped or fragmented."
    },
    {
        type: "SINGLE",
        text: "What is the default MTU value assigned to a newly created Harvester Network Configuration if no custom MTU is specified?",
        options: [
            { text: "1500", correct: true },
            { text: "1450", correct: false },
            { text: "9000", correct: false },
            { text: "1280", correct: false }
        ],
        rationale: "Standard Ethernet MTU is 1500 bytes, which Harvester uses as the default when creating a Network Configuration unless an administrator explicitly configures another value such as 9000."
    },
    {
        type: "SINGLE",
        text: "What happens if an administrator attempts to assign a physical NIC that is already used by the 'mgmt' Cluster Network to a new custom Cluster Network's Network Configuration?",
        options: [
            { text: "Harvester rejects the configuration because a physical NIC cannot belong to multiple Cluster Networks simultaneously", correct: true },
            { text: "Harvester automatically moves the management IP to a loopback interface", correct: false },
            { text: "Harvester creates a virtual sub-interface and shares the NIC across both Cluster Networks", correct: false },
            { text: "The node immediately enters Maintenance Mode", correct: false }
        ],
        rationale: "Each Cluster Network requires dedicated physical uplink NICs on a node. A NIC already enslaved to mgmt-bo (or another Cluster Network bridge) cannot be reassigned to a second Cluster Network."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes CNI meta-plugin enables Harvester to attach multiple VLAN-backed VM Networks to a single KubeVirt VirtualMachineInstance Pod?",
        options: [
            { text: "Multus CNI", correct: true },
            { text: "Flannel VXLAN", correct: false },
            { text: "Calico BGP", correct: false },
            { text: "CoreDNS", correct: false }
        ],
        rationale: "Multus CNI allows Pods (including KubeVirt virt-launcher Pods) to attach multiple network interfaces defined by NetworkAttachmentDefinition (NAD) resources alongside the default Pod network."
    },
    {
        type: "SINGLE",
        text: "What is the valid IEEE 802.1Q VLAN ID range supported when creating a Tagged VM Network in Harvester?",
        options: [
            { text: "1 to 4094", correct: true },
            { text: "0 to 4095", correct: false },
            { text: "1 to 1024", correct: false },
            { text: "2 to 4096", correct: false }
        ],
        rationale: "IEEE 802.1Q reserves VLAN IDs 0 and 4095, leaving 1 through 4094 as valid configurable VLAN IDs in Harvester VM Networks."
    },
    {
        type: "SINGLE",
        text: "How does an Untagged VM Network differ from a Tagged VLAN VM Network in Harvester?",
        options: [
            { text: "An Untagged VM Network sends frames without an 802.1Q VLAN header so they traverse the switch port's native/access VLAN", correct: true },
            { text: "An Untagged VM Network only allows communication between VMs on the same physical host", correct: false },
            { text: "An Untagged VM Network automatically enables NAT masquerading on the host", correct: false },
            { text: "An Untagged VM Network encrypts all frames with IPsec", correct: false }
        ],
        rationale: "An Untagged VM Network passes Ethernet frames without an 802.1Q VLAN tag, meaning the upstream physical switch places the traffic onto the port's native or access VLAN."
    },
    {
        type: "SINGLE",
        text: "When creating a VM Network in Harvester, which Kubernetes resource is automatically generated under the hood in the target namespace?",
        options: [
            { text: "NetworkAttachmentDefinition", correct: true },
            { text: "IngressClass", correct: false },
            { text: "NetworkPolicy", correct: false },
            { text: "EndpointSlice", correct: false }
        ],
        rationale: "Harvester creates a k8s.cni.cncf.io/v1 NetworkAttachmentDefinition (NAD) resource containing the bridge and VLAN CNI configuration whenever an administrator creates a VM Network."
    },
    {
        type: "SINGLE",
        text: "Which Route Mode option in a Harvester VM Network uses a built-in DHCP probe to automatically discover the subnet CIDR and default gateway of the VLAN?",
        options: [
            { text: "Auto (DHCP)", correct: true },
            { text: "Manual", correct: false },
            { text: "Static-ARP", correct: false },
            { text: "BGP-Auto", correct: false }
        ],
        rationale: "Setting Route Mode to Auto (DHCP) instructs Harvester to query the VLAN's DHCP server to discover and populate the network's CIDR and gateway metadata, which is also required for features like Harvester Load Balancer in DHCP mode."
    },
    {
        type: "SINGLE",
        text: "What is the primary limitation of attaching a VM exclusively to Harvester's built-in Management Network instead of a VLAN VM Network?",
        options: [
            { text: "The VM receives an internal Kubernetes Pod IP via masquerade and cannot be directly reached from external networks without a Service or Load Balancer", correct: true },
            { text: "The VM cannot access the internet even if the cluster nodes have outbound connectivity", correct: false },
            { text: "The VM cannot use the virtio network interface model", correct: false },
            { text: "The VM cannot be migrated between nodes in the cluster", correct: false }
        ],
        rationale: "The built-in Management Network connects VMs to the internal Kubernetes Pod network using masquerade binding. VMs receive internal Pod IPs and are not directly exposed on external Layer 2 networks."
    },
    {
        type: "SINGLE",
        text: "Which virtual NIC model provides the highest network throughput and lowest CPU overhead for modern Linux and Windows (with VirtIO drivers) guests in Harvester?",
        options: [
            { text: "virtio", correct: true },
            { text: "e1000", correct: false },
            { text: "rtl8139", correct: false },
            { text: "ne2k_pci", correct: false }
        ],
        rationale: "virtio is a paravirtualized network driver designed specifically for KVM/QEMU hypervisors, delivering significantly higher throughput and lower CPU overhead than fully emulated NICs like e1000 or rtl8139."
    },
    {
        type: "SINGLE",
        text: "A legacy operating system image being imported into Harvester does not include VirtIO drivers during initial installation. Which emulated NIC model is commonly used to provide immediate out-of-the-box network connectivity?",
        options: [
            { text: "e1000", correct: true },
            { text: "virtio", correct: false },
            { text: "sriov-vf", correct: false },
            { text: "macvtap", correct: false }
        ],
        rationale: "The e1000 model emulates an Intel Gigabit Ethernet adapter whose driver is built into almost all legacy Linux, BSD, and Windows operating systems without requiring additional driver installation."
    },
    {
        type: "SINGLE",
        text: "Which VM network interface binding mode is used when attaching a VM to a Harvester VLAN VM Network so the guest receives an IP directly from the external Layer 2 network?",
        options: [
            { text: "bridge", correct: true },
            { text: "masquerade", correct: false },
            { text: "slirp", correct: false },
            { text: "host-passthrough", correct: false }
        ],
        rationale: "The bridge binding mode connects the VM's virtual NIC directly to the Linux bridge associated with the VLAN VM Network, placing the VM directly on the external Layer 2 broadcast domain."
    },
    {
        type: "SINGLE",
        text: "Which VM network interface binding mode performs NAT between the Kubernetes Pod IP and the guest VM, and is the default for the built-in Management Network?",
        options: [
            { text: "masquerade", correct: true },
            { text: "bridge", correct: false },
            { text: "sriov", correct: false },
            { text: "macvlan", correct: false }
        ],
        rationale: "Masquerade binding uses iptables/nftables NAT inside the virt-launcher Pod to forward traffic between the Pod's IP address and the guest VM's private interface."
    },
    {
        type: "SINGLE",
        text: "If an administrator leaves the MAC address field blank when adding a network interface to a new VM in Harvester, what occurs?",
        options: [
            { text: "Harvester automatically generates a unique MAC address for the VM interface", correct: true },
            { text: "The VM creation fails with a validation error", correct: false },
            { text: "The VM inherits the physical NIC's hardware MAC address", correct: false },
            { text: "The VM boots without a network interface until one is manually assigned", correct: false }
        ],
        rationale: "When no MAC address is explicitly entered, Harvester/KubeVirt automatically generates and persists a unique MAC address for the virtual interface."
    },
    {
        type: "SINGLE",
        text: "How can an administrator assign a static IPv4 address, subnet mask, gateway, and DNS servers to a Linux VM at first boot in Harvester without relying on a DHCP server?",
        options: [
            { text: "By supplying a Cloud-Init Network Data YAML configuration in the VM's Advanced Options", correct: true },
            { text: "By editing the VM's NetworkAttachmentDefinition directly with the VM's IP address", correct: false },
            { text: "By creating a Kubernetes Ingress pointing to the VM's MAC address", correct: false },
            { text: "By setting the IP address inside the Cluster Network VlanConfig", correct: false }
        ],
        rationale: "Harvester supports Cloud-Init Network Data (version 1 or version 2 Netplan/ENI format) to inject static IP addresses, routes, and DNS resolvers into cloud-init enabled VM images at boot."
    },
    {
        type: "SINGLE",
        text: "Which Layer of the OSI model does the built-in Harvester Load Balancer (harvester-load-balancer) operate at when distributing traffic to backend VMs?",
        options: [
            { text: "Layer 4 (TCP and UDP)", correct: true },
            { text: "Layer 7 (HTTP/HTTPS URL path routing)", correct: false },
            { text: "Layer 2 (Ethernet frame switching only)", correct: false },
            { text: "Layer 3 (OSPF dynamic routing)", correct: false }
        ],
        rationale: "The Harvester Load Balancer provides Layer 4 load balancing for TCP and UDP listeners, forwarding connections to selected backend VMs."
    },
    {
        type: "SINGLE",
        text: "What are the two IP Address Management (IPAM) modes supported by the Harvester Load Balancer?",
        options: [
            { text: "DHCP and Pool", correct: true },
            { text: "BGP and Static-NAT", correct: false },
            { text: "DHCP and SLAAC", correct: false },
            { text: "Pool and Multicast", correct: false }
        ],
        rationale: "Harvester Load Balancer supports two IPAM modes: 'DHCP' (requesting a virtual IP from an external DHCP server on a VM Network) and 'Pool' (allocating a virtual IP from a Harvester IP Pool)."
    },
    {
        type: "SINGLE",
        text: "When configuring a Harvester Load Balancer in 'Pool' IPAM mode, which prerequisite resource must already exist in Harvester?",
        options: [
            { text: "An IP Pool with available IP ranges scoped to the target VM Network or namespace", correct: true },
            { text: "An external BGP router peered with kube-vip", correct: false },
            { text: "A dedicated Storage Network VLAN", correct: false },
            { text: "A MetalLB L2Advertisement resource", correct: false }
        ],
        rationale: "In Pool mode, the Harvester Load Balancer allocates its frontend VIP from a pre-configured Harvester IP Pool resource."
    },
    {
        type: "SINGLE",
        text: "How does a Harvester Load Balancer dynamically determine which VMs should receive forwarded traffic?",
        options: [
            { text: "By matching Kubernetes labels defined in the Load Balancer's Backend Server Selector against running VMs", correct: true },
            { text: "By scanning all ARP entries on the physical switch", correct: false },
            { text: "By automatically including every VM in the entire cluster", correct: false },
            { text: "By querying the guest OS hostname via SSH", correct: false }
        ],
        rationale: "Harvester Load Balancer uses label selectors (key-value pairs) to dynamically discover and attach matching backend VMs as targets."
    },
    {
        type: "SINGLE",
        text: "In a Harvester Load Balancer health check configuration, what does the 'Failure Threshold' parameter control?",
        options: [
            { text: "The number of consecutive failed health probes before a backend VM is marked unhealthy and removed from the active pool", correct: true },
            { text: "The maximum number of total concurrent TCP connections allowed per VM", correct: false },
            { text: "The number of seconds to wait before rebooting an unhealthy VM", correct: false },
            { text: "The maximum percentage of packet loss allowed on the physical NIC bond", correct: false }
        ],
        rationale: "Failure Threshold specifies how many consecutive health check probes must fail before the Load Balancer marks a backend VM as down and stops routing traffic to it."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of configuring a Harvester IP Pool with a Selector (Project/Namespace or Guest Cluster)?",
        options: [
            { text: "To restrict which namespaces, projects, or Rancher-managed guest clusters are permitted to allocate VIPs from that IP Pool", correct: true },
            { text: "To limit which physical nodes can run the kube-vip DaemonSet", correct: false },
            { text: "To automatically assign static IPs to physical IPMI interfaces", correct: false },
            { text: "To filter inbound firewall ports on the Harvester UI", correct: false }
        ],
        rationale: "IP Pool selectors control multi-tenant access and scoping, ensuring specific namespaces, projects, or Rancher guest clusters only draw VIPs from their designated IP Pool."
    },
    {
        type: "SINGLE",
        text: "How does Rancher leverage the Harvester Load Balancer when provisioning downstream RKE2/K3s guest clusters on Harvester?",
        options: [
            { text: "The Harvester Cloud Provider (CCM) automatically creates Harvester Load Balancer resources for Kubernetes Services of type LoadBalancer in the guest cluster", correct: true },
            { text: "Rancher deploys an external HAProxy VM for every Pod in the guest cluster", correct: false },
            { text: "Rancher disables ClusterIP services and routes all Pod traffic through the Harvester Management VIP", correct: false },
            { text: "Harvester automatically converts every VM Network into an Ingress controller", correct: false }
        ],
        rationale: "When integrated with Rancher, the Harvester Cloud Controller Manager (CCM) watches Kubernetes LoadBalancer Services inside guest clusters and provisions corresponding Harvester Load Balancers automatically."
    },
    {
        type: "SINGLE",
        text: "What is the primary purpose of configuring a dedicated Storage Network in SUSE Virtualization (Harvester)?",
        options: [
            { text: "To isolate Longhorn storage replication and volume I/O traffic onto a dedicated VLAN and physical network path", correct: true },
            { text: "To expose NFS shares directly to external Windows clients", correct: false },
            { text: "To replace the Kubernetes API server network", correct: false },
            { text: "To allow VMs to boot directly from external iSCSI LUNs without Longhorn", correct: false }
        ],
        rationale: "The Storage Network setting dedicates a separate VLAN/Cluster Network for Longhorn intra-cluster replication and volume I/O, preventing storage traffic from saturating the management or VM networks."
    },
    {
        type: "SINGLE",
        text: "Which Harvester global setting is modified to enable and configure a dedicated Storage Network for Longhorn?",
        options: [
            { text: "storage-network", correct: true },
            { text: "longhorn-vlan", correct: false },
            { text: "cluster-storage-net", correct: false },
            { text: "iscsi-network", correct: false }
        ],
        rationale: "The 'storage-network' setting in Harvester (Settings -> storage-network) specifies the Cluster Network, VLAN ID, and IP range used by Longhorn instance-manager Pods."
    },
    {
        type: "SINGLE",
        text: "Before enabling or modifying the 'storage-network' setting on a running Harvester cluster, what mandatory operational step must be performed?",
        options: [
            { text: "All VMs must be stopped and all Longhorn volumes must be detached so Longhorn instance-manager Pods can safely restart on the new storage network", correct: true },
            { text: "All Harvester nodes must be reinstalled from the ISO", correct: false },
            { text: "The 'mgmt' Cluster Network must be deleted", correct: false },
            { text: "Every VM Network must be converted to Untagged mode", correct: false }
        ],
        rationale: "Changing 'storage-network' requires Longhorn to recreate its instance-manager Pods with the new Multus network attachment. All VMs must be stopped and volumes detached beforehand to prevent I/O disruption and data corruption."
    },
    {
        type: "SINGLE",
        text: "When configuring the 'storage-network' setting in Harvester, what IP addressing requirement applies to the specified Cluster Range CIDR?",
        options: [
            { text: "It must be a valid non-overlapping private CIDR with enough IP addresses for all Longhorn instance-manager Pods across all cluster nodes", correct: true },
            { text: "It must be identical to the Harvester Management Network subnet", correct: false },
            { text: "It must be a publicly routable /24 IPv4 block", correct: false },
            { text: "It must be configured exclusively with DHCP and cannot use a static range", correct: false }
        ],
        rationale: "Harvester uses the Whereabouts IPAM plugin to allocate static IPs from the configured Storage Network Cluster Range to Longhorn Pods; the range must not overlap with existing cluster or Pod CIDRs and must be sized for all nodes and Pods."
    },
    {
        type: "SINGLE",
        text: "Which Harvester controller component runs on every node to reconcile Cluster Networks, Network Configurations (VlanConfigs), and Linux bridges/bonds?",
        options: [
            { text: "harvester-network-controller", correct: true },
            { text: "virt-handler", correct: false },
            { text: "longhorn-manager", correct: false },
            { text: "kube-proxy", correct: false }
        ],
        rationale: "The harvester-network-controller DaemonSet runs on each Harvester node to create and maintain the host-level Linux bonds, bridges, and VLAN sub-interfaces defined by Cluster Networks and VlanConfigs."
    },
    {
        type: "SINGLE",
        text: "A cluster has heterogeneous hardware where Node 1 uses 'enp1s0f0' and Node 2 uses 'eth2' for the same custom Cluster Network. How should this be configured in Harvester?",
        options: [
            { text: "Create separate Network Configurations (VlanConfigs) under the same Cluster Network, each using a Node Selector targeting the respective node and its NIC name", correct: true },
            { text: "Create two separate Cluster Networks and bridge them with a VM router", correct: false },
            { text: "Harvester requires identical NIC names across all nodes and cannot support heterogeneous NIC naming", correct: false },
            { text: "Edit the NetworkAttachmentDefinition to list both NIC names separated by a comma", correct: false }
        ],
        rationale: "A single Cluster Network can have multiple Network Configurations (VlanConfigs), each using Node Selectors to map different physical NIC names on different hosts to the same logical Cluster Network."
    },
    {
        type: "SINGLE",
        text: "In a Harvester NIC bond configuration, what does the 'miimon' parameter specify?",
        options: [
            { text: "The interval in milliseconds at which the bonding driver checks physical link status (MII link monitoring)", correct: true },
            { text: "The maximum number of VLANs allowed on the bond", correct: false },
            { text: "The minimum bandwidth threshold in Mbps before failing over", correct: false },
            { text: "The timeout in seconds for DHCP lease renewal", correct: false }
        ],
        rationale: "The miimon parameter defines the MII link monitoring frequency in milliseconds (commonly 100 ms) so the Linux bonding driver can rapidly detect physical link failures and trigger failover."
    },

    // --- MULTI CHOICE (11) ---
    {
        type: "MULTI",
        text: "Which two statements accurately describe Harvester Cluster Networks? (Select 2 options)",
        options: [
            { text: "The 'mgmt' Cluster Network is built-in and created automatically during installation", correct: true },
            { text: "A single Cluster Network can support multiple VLAN-based VM Networks", correct: true },
            { text: "Each VLAN ID requires its own dedicated Cluster Network and physical NIC", correct: false },
            { text: "Cluster Networks can only be created using the 'active-backup' bonding mode", correct: false }
        ],
        rationale: "Harvester automatically creates 'mgmt' during installation, and any Cluster Network (including custom ones) can carry multiple 802.1Q VLAN VM Networks over the same underlying physical uplink bond."
    },
    {
        type: "MULTI",
        text: "Which three NIC bonding modes are supported when creating a Network Configuration in SUSE Virtualization (Harvester)? (Select 3 options)",
        options: [
            { text: "active-backup", correct: true },
            { text: "802.3ad", correct: true },
            { text: "balance-tlb", correct: true },
            { text: "ospf-ecmp", correct: false },
            { text: "vxlan-mesh", correct: false }
        ],
        rationale: "Harvester leverages standard Linux bonding modes including active-backup, 802.3ad (LACP), balance-tlb, balance-alb, balance-rr, balance-xor, and broadcast. ospf-ecmp and vxlan-mesh are not Linux bonding modes."
    },
    {
        type: "MULTI",
        text: "Which two network properties are configured inside a Harvester Network Configuration (VlanConfig)? (Select 2 options)",
        options: [
            { text: "Uplink physical NICs and bonding mode", correct: true },
            { text: "MTU size (such as 1500 or 9000)", correct: true },
            { text: "Guest VM Cloud-Init SSH keys", correct: false },
            { text: "Load Balancer TCP listener ports", correct: false }
        ],
        rationale: "A Network Configuration (VlanConfig) binds a Cluster Network to selected nodes and defines the physical uplink NICs, NIC bonding options (mode and miimon), and MTU."
    },
    {
        type: "MULTI",
        text: "Which two network types can be attached to a Virtual Machine in Harvester? (Select 2 options)",
        options: [
            { text: "The built-in Management Network", correct: true },
            { text: "Custom VLAN or Untagged VM Networks backed by Multus NetworkAttachmentDefinitions", correct: true },
            { text: "The internal etcd peer transport network directly as a guest NIC", correct: false },
            { text: "The Longhorn Storage Network directly for general tenant traffic", correct: false }
        ],
        rationale: "VMs can attach to the built-in Management Network (Pod network with masquerade) and/or one or more VLAN/Untagged VM Networks backed by Multus NADs."
    },
    {
        type: "MULTI",
        text: "Which three parameters can be specified when defining a VM Network Interface in Harvester? (Select 3 options)",
        options: [
            { text: "Network interface model (e.g., virtio, e1000)", correct: true },
            { text: "Binding type (e.g., bridge or masquerade)", correct: true },
            { text: "Custom MAC address", correct: true },
            { text: "Physical switch spanning-tree priority", correct: false },
            { text: "BGP Autonomous System Number (ASN)", correct: false }
        ],
        rationale: "When configuring a VM network interface in Harvester, administrators can select the target network, interface model (virtio, e1000, etc.), binding type (bridge/masquerade), and optionally a specific MAC address."
    },
    {
        type: "MULTI",
        text: "Which two statements about the Harvester Load Balancer are true? (Select 2 options)",
        options: [
            { text: "It supports both TCP and UDP listeners at Layer 4", correct: true },
            { text: "It can obtain its frontend VIP using either DHCP mode or a Harvester IP Pool", correct: true },
            { text: "It performs TLS termination and HTTP header rewriting natively", correct: false },
            { text: "It requires an external hardware F5 or Citrix appliance to function", correct: false }
        ],
        rationale: "Harvester Load Balancer is a built-in Layer 4 (TCP/UDP) load balancer supporting DHCP and Pool IPAM modes without requiring external hardware appliances or providing Layer 7 TLS/HTTP rewriting."
    },
    {
        type: "MULTI",
        text: "Which two parameters are configurable in a Harvester Load Balancer health check? (Select 2 options)",
        options: [
            { text: "Health Check Port and Period (interval in seconds)", correct: true },
            { text: "Success Threshold and Failure Threshold", correct: true },
            { text: "Guest OS kernel version", correct: false },
            { text: "Longhorn replica count", correct: false }
        ],
        rationale: "Harvester Load Balancer health checks allow configuring the probe port, period (interval), timeout, success threshold, and failure threshold to monitor backend VM availability."
    },
    {
        type: "MULTI",
        text: "Which two prerequisites must be satisfied before enabling a dedicated Storage Network in Harvester? (Select 2 options)",
        options: [
            { text: "All running VMs must be stopped and all Longhorn volumes detached", correct: true },
            { text: "A target Cluster Network with configured node uplinks must already exist", correct: true },
            { text: "Every VM must be deleted permanently from the cluster", correct: false },
            { text: "The Kubernetes API server must be shut down manually on all nodes", correct: false }
        ],
        rationale: "To configure 'storage-network', a Cluster Network with valid uplinks must exist, and all VMs must be stopped with Longhorn volumes detached (VMs do not need to be deleted)."
    },
    {
        type: "MULTI",
        text: "Which two benefits are achieved by isolating Longhorn replication traffic on a dedicated Storage Network VLAN with Jumbo Frames (MTU 9000)? (Select 2 options)",
        options: [
            { text: "Prevents heavy storage I/O and replica rebuilding from degrading cluster management or VM network latency", correct: true },
            { text: "Reduces packet-processing CPU overhead and increases effective storage throughput across nodes", correct: true },
            { text: "Eliminates the need for Longhorn storage replicas", correct: false },
            { text: "Automatically encrypts all VM disk volumes at rest", correct: false }
        ],
        rationale: "Separating Longhorn traffic onto a dedicated network with MTU 9000 isolates storage bandwidth from management/VM networks and improves throughput by reducing packet header and interrupt overhead."
    },
    {
        type: "MULTI",
        text: "When troubleshooting why a VM on a Tagged VLAN VM Network (VLAN 200) cannot reach its default gateway, which two areas should an administrator verify? (Select 2 options)",
        options: [
            { text: "The upstream physical switch ports connected to the Cluster Network uplinks are configured as 802.1Q trunks allowing VLAN 200", correct: true },
            { text: "The VM's network interface uses 'bridge' binding mode and the guest OS has a valid IP/gateway for VLAN 200", correct: true },
            { text: "The Harvester Management VIP is placed inside VLAN 200", correct: false },
            { text: "The VM has at least three virtual CPUs assigned", correct: false }
        ],
        rationale: "For a Tagged VLAN VM Network to pass traffic, the physical switch ports must permit VLAN 200 as a tagged trunk VLAN, and the VM interface must be bridged with valid Layer 3 addressing inside the guest."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe Harvester IP Pools? (Select 2 options)",
        options: [
            { text: "An IP Pool can define specific IP ranges along with excluded IP addresses", correct: true },
            { text: "IP Pools can be scoped to specific namespaces, projects, or Rancher guest clusters using selectors", correct: true },
            { text: "IP Pools are used to assign IP addresses to physical Harvester host management interfaces during ISO installation", correct: false },
            { text: "An IP Pool can only contain a single /32 IP address", correct: false }
        ],
        rationale: "Harvester IP Pools support CIDR or start/end ranges, excluded IPs, and priority/scope selectors for namespaces, projects, or guest clusters. They are used by Harvester Load Balancers, not host ISO installation."
    },

    // --- FILL IN THE BLANK (8) ---
    {
        type: "FILL",
        text: "What is the exact name of the built-in default Cluster Network created automatically during Harvester installation?",
        answer: "mgmt",
        validAnswers: ["mgmt"],
        rationale: "Harvester always creates the built-in 'mgmt' Cluster Network for management and control-plane communications."
    },
    {
        type: "FILL",
        text: "Which IEEE standard bonding mode name is entered in Harvester to configure Link Aggregation Control Protocol (LACP)?",
        answer: "802.3ad",
        validAnswers: ["802.3ad", "lacp"],
        rationale: "In Linux and Harvester Network Configurations, LACP link aggregation is configured using the '802.3ad' bonding mode."
    },
    {
        type: "FILL",
        text: "What is the exact Harvester global setting name used to configure a dedicated VLAN network for Longhorn storage traffic?",
        answer: "storage-network",
        validAnswers: ["storage-network"],
        rationale: "The 'storage-network' setting in Harvester defines the Cluster Network, VLAN ID, and CIDR range dedicated to Longhorn storage I/O."
    },
    {
        type: "FILL",
        text: "Which paravirtualized VM network interface model should be selected in Harvester for optimal network performance on Linux guests?",
        answer: "virtio",
        validAnswers: ["virtio"],
        rationale: "The 'virtio' paravirtualized NIC model delivers the best throughput and lowest CPU utilization under KVM/KubeVirt."
    },
    {
        type: "FILL",
        text: "Which Kubernetes CNI meta-plugin is used by Harvester to attach multiple NetworkAttachmentDefinition interfaces to a VM Pod?",
        answer: "multus",
        validAnswers: ["multus", "multus cni"],
        rationale: "Multus CNI enables attaching secondary VLAN VM Networks (via NetworkAttachmentDefinitions) to KubeVirt virt-launcher Pods."
    },
    {
        type: "FILL",
        text: "What is the exact Kubernetes resource kind created in a namespace whenever an administrator defines a Harvester VM Network?",
        answer: "NetworkAttachmentDefinition",
        validAnswers: ["NetworkAttachmentDefinition", "networkattachmentdefinition", "nad"],
        rationale: "Each Harvester VM Network is represented in Kubernetes as a NetworkAttachmentDefinition (NAD) resource."
    },
    {
        type: "FILL",
        text: "Which VM interface binding mode connects a VM directly to a Harvester VLAN VM Network's Layer 2 broadcast domain?",
        answer: "bridge",
        validAnswers: ["bridge"],
        rationale: "The 'bridge' binding mode attaches the VM's NIC directly to the host Linux bridge for external Layer 2 VLAN connectivity."
    },
    {
        type: "FILL",
        text: "What standard MTU value (in bytes) is configured on a Harvester Network Configuration to enable Ethernet Jumbo Frames?",
        answer: "9000",
        validAnswers: ["9000"],
        rationale: "An MTU of 9000 bytes is the enterprise standard for Ethernet Jumbo Frames on storage and high-throughput VM networks."
    },

    // --- ORDERING (4) ---
    {
        type: "ORDER",
        text: "Place the steps to expose a new Tagged VLAN (VLAN 150) on dedicated physical NICs and attach it to a VM in the correct operational order.",
        items: [
            "Create a VLAN VM Network with VLAN ID 150 referencing the custom Cluster Network",
            "Create a custom Cluster Network in the Harvester UI",
            "Attach the VLAN 150 VM Network to the VM using bridge binding mode",
            "Create a Network Configuration (VlanConfig) selecting nodes, dedicated uplink NICs, and bonding mode"
        ],
        correct: [
            "Create a custom Cluster Network in the Harvester UI",
            "Create a Network Configuration (VlanConfig) selecting nodes, dedicated uplink NICs, and bonding mode",
            "Create a VLAN VM Network with VLAN ID 150 referencing the custom Cluster Network",
            "Attach the VLAN 150 VM Network to the VM using bridge binding mode"
        ],
        rationale: "You must first define the logical Cluster Network, then map physical NICs and bonding via a Network Configuration (VlanConfig), then create the VLAN VM Network on top of that Cluster Network, and finally attach it to VMs."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to safely enable a dedicated Storage Network for Longhorn on an existing Harvester cluster in the correct sequence.",
        items: [
            "Restart the stopped VMs and verify Longhorn volumes attach over the new storage network",
            "Stop all running VMs and confirm all Longhorn volumes are detached",
            "Configure a custom Cluster Network and Network Configuration with dedicated uplinks",
            "Edit the 'storage-network' setting with the Cluster Network, VLAN ID, and non-overlapping CIDR range"
        ],
        correct: [
            "Configure a custom Cluster Network and Network Configuration with dedicated uplinks",
            "Stop all running VMs and confirm all Longhorn volumes are detached",
            "Edit the 'storage-network' setting with the Cluster Network, VLAN ID, and non-overlapping CIDR range",
            "Restart the stopped VMs and verify Longhorn volumes attach over the new storage network"
        ],
        rationale: "First prepare the underlying Cluster Network, then stop all VMs and detach Longhorn volumes, then apply the 'storage-network' setting so Longhorn restarts its instance managers, and finally power VMs back on."
    },
    {
        type: "ORDER",
        text: "Order the steps to deploy a Harvester Load Balancer using Pool IPAM mode to distribute TCP port 443 traffic across labeled web VMs.",
        items: [
            "Verify backend VM health check status and test connectivity to the allocated Load Balancer VIP",
            "Ensure target web VMs carry matching Kubernetes labels (e.g., app=web)",
            "Create a Harvester Load Balancer in Pool mode with a TCP 443 listener and Backend Server Selector",
            "Create a Harvester IP Pool with an available IP range for the target VM Network"
        ],
        correct: [
            "Ensure target web VMs carry matching Kubernetes labels (e.g., app=web)",
            "Create a Harvester IP Pool with an available IP range for the target VM Network",
            "Create a Harvester Load Balancer in Pool mode with a TCP 443 listener and Backend Server Selector",
            "Verify backend VM health check status and test connectivity to the allocated Load Balancer VIP"
        ],
        rationale: "Label the backend VMs, create the IP Pool first so VIP allocation is ready, create the Load Balancer referencing Pool mode and the label selector, and finally verify health checks and VIP reachability."
    },
    {
        type: "ORDER",
        text: "Place the packet flow stages in order when a guest VM on a Tagged VLAN VM Network transmits an Ethernet frame to an external physical server.",
        items: [
            "The physical switch receives the 802.1Q tagged frame on the trunk port and forwards it to the destination",
            "The guest OS transmits an untagged Ethernet frame through its virtio NIC",
            "The host Linux bond/uplink interface tags the frame with the 802.1Q VLAN ID and sends it on the wire",
            "The frame passes through the virt-launcher Pod bridge binding to the host Cluster Network Linux bridge"
        ],
        correct: [
            "The guest OS transmits an untagged Ethernet frame through its virtio NIC",
            "The frame passes through the virt-launcher Pod bridge binding to the host Cluster Network Linux bridge",
            "The host Linux bond/uplink interface tags the frame with the 802.1Q VLAN ID and sends it on the wire",
            "The physical switch receives the 802.1Q tagged frame on the trunk port and forwards it to the destination"
        ],
        rationale: "The guest sends a standard Ethernet frame via virtio, which traverses the bridge binding to the host Cluster Network bridge, receives its 802.1Q VLAN tag on egress over the bonded uplink, and is switched by the physical trunk port."
    },

    // --- MATCHING (5) ---
    {
        type: "MATCHING",
        text: "Match each Harvester networking object to its primary role.",
        pairs: [
            { term: "Cluster Network", def: "Logical L2 domain grouping host uplinks across nodes for traffic isolation" },
            { term: "Network Configuration (VlanConfig)", def: "Maps a Cluster Network to specific node physical NICs, bond mode, and MTU" },
            { term: "VM Network", def: "Namespace-scoped Multus NetworkAttachmentDefinition defining an Untagged or VLAN network for VMs" },
            { term: "IP Pool", def: "Defines a range of allocatable virtual IP addresses for Harvester Load Balancers" }
        ],
        rationale: "Cluster Networks represent logical physical L2 domains, VlanConfigs bind host NICs/bonds to them, VM Networks expose VLANs to VMs via Multus NADs, and IP Pools supply VIPs to Load Balancers."
    },
    {
        type: "MATCHING",
        text: "Match each Linux NIC bonding mode supported by Harvester to its operational behavior.",
        pairs: [
            { term: "active-backup", def: "Uses one active NIC with standby failover and requires no switch aggregation setup" },
            { term: "802.3ad", def: "Dynamic LACP link aggregation requiring matching port-channel setup on the physical switch" },
            { term: "balance-tlb", def: "Distributes outbound traffic based on load without special switch configuration" },
            { term: "balance-rr", def: "Transmits packets sequentially across all slave interfaces in round-robin order" }
        ],
        rationale: "Each Linux bonding mode offers different redundancy, throughput, and switch configuration trade-offs: active-backup for simple failover, 802.3ad for LACP aggregation, balance-tlb for adaptive transmit load balancing, and balance-rr for sequential packet distribution."
    },
    {
        type: "MATCHING",
        text: "Match each VM network interface concept to its accurate description in Harvester.",
        pairs: [
            { term: "virtio", def: "Paravirtualized NIC model offering highest performance and lowest CPU overhead" },
            { term: "e1000", def: "Emulated Intel Gigabit NIC model useful for legacy operating systems without VirtIO drivers" },
            { term: "bridge binding", def: "Connects a VM NIC directly to the external VLAN Layer 2 broadcast domain" },
            { term: "masquerade binding", def: "Uses NAT inside the virt-launcher Pod to share the internal Kubernetes Pod network" }
        ],
        rationale: "virtio and e1000 are virtual NIC hardware models, whereas bridge and masquerade define how the VM interface binds to the underlying host or Pod network."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester Load Balancer feature to its function.",
        pairs: [
            { term: "DHCP IPAM Mode", def: "Acquires the Load Balancer frontend VIP dynamically from an external DHCP server" },
            { term: "Pool IPAM Mode", def: "Allocates the Load Balancer frontend VIP from a configured Harvester IP Pool" },
            { term: "Backend Server Selector", def: "Matches Kubernetes labels on VMs to dynamically populate load-balanced targets" },
            { term: "Health Check", def: "Periodically probes backend VMs to remove unresponsive targets from rotation" }
        ],
        rationale: "Harvester Load Balancer combines IPAM (DHCP or Pool), label-based Backend Server Selectors, and active Health Checks to deliver resilient Layer 4 load balancing."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester network isolation use case to the corresponding network or setting.",
        pairs: [
            { term: "mgmt Cluster Network", def: "Carries default node management, Kubernetes API, and etcd control-plane traffic" },
            { term: "storage-network setting", def: "Isolates Longhorn volume I/O and inter-node replica traffic onto a dedicated VLAN" },
            { term: "Tagged VLAN VM Network", def: "Separates multi-tenant VM workloads using IEEE 802.1Q VLAN IDs 1 through 4094" },
            { term: "Cloud-Init Network Data", def: "Injects static IP addresses, gateways, and DNS servers into a VM at first boot" }
        ],
        rationale: "Harvester separates management (mgmt), storage (storage-network), and tenant VM traffic (VLAN VM Networks), while Cloud-Init Network Data handles static guest IP provisioning."
    }
]);
