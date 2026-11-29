// =============================================================================
// 🌐 SECTION 5: ADVANCED NETWORKING
// =============================================================================
// [💡 Topic Overview] 
// This section covers software-defined networking, advanced interfaces,
// isolated network namespaces, and enterprise dual-stack IPv6 implementations.
// -----------------------------------------------------------------------------
//
// 🔀 Advanced Network Interface Types
//    ├─ Bridges (Software switching & container networking foundations)
//    ├─ Virtual Ethernet Devices (veth pairs for inter-namespace coupling)
//    └─ VLANs (802.1Q tagging, subinterfaces, and traffic segregation)
//
// 🔒 Network Namespaces
//    ├─ Understand Linux Network Namespaces (Network stack isolation)
//    └─ Work with Linux Network Namespaces (ip netns management & routing)
//
// 🌍 IPv6
//    ├─ Understand IPv6 (Addressing architecture, SLAAC, and Link-Local)
//    └─ Configure IPv6 (Static assignment, routing, and persistence)
//
// =============================================================================
window.loadTopic("Advanced Networking", [
    {
        type: "SINGLE",
        text: "At which OSI layer does a standard Linux software bridge (created with 'ip link add br0 type bridge') primarily operate when forwarding frames between attached interfaces?",
        options: [
            { text: "Layer 2 (Data Link layer) using MAC address tables", correct: true },
            { text: "Layer 3 (Network layer) using IP routing tables only", correct: false },
            { text: "Layer 4 (Transport layer) using TCP/UDP port numbers", correct: false },
            { text: "Layer 1 (Physical layer) by repeating all electrical signals without inspection", correct: false }
        ],
        rationale: "A Linux bridge functions as a virtual Ethernet switch operating at OSI Layer 2, learning source MAC addresses in its Forwarding Database (FDB) and forwarding frames to the appropriate bridge port."
    },
    {
        type: "SINGLE",
        text: "Which iproute2 command attaches an existing network interface named eth1 as a port of the Linux bridge br0?",
        options: [
            { text: "ip link set eth1 master br0", correct: true },
            { text: "ip link add eth1 bridge br0", correct: false },
            { text: "ip addr bind eth1 dev br0", correct: false },
            { text: "ip route attach eth1 via br0", correct: false }
        ],
        rationale: "'ip link set <iface> master <bridge>' enslaves the specified interface to the Linux bridge. To detach it later, use 'ip link set <iface> nomaster'."
    },
    {
        type: "SINGLE",
        text: "Which command displays the MAC address Forwarding Database (FDB) learned by a Linux bridge named br0?",
        options: [
            { text: "bridge fdb show br br0", correct: true },
            { text: "ip route show bridge br0", correct: false },
            { text: "ethtool --fdb br0", correct: false },
            { text: "ss -b br0", correct: false }
        ],
        rationale: "The 'bridge' utility from iproute2 manages Linux bridge tables; 'bridge fdb show br br0' displays all learned and permanent MAC address entries associated with bridge br0."
    },
    {
        type: "SINGLE",
        text: "When configuring a persistent Linux bridge br0 in wicked via /etc/sysconfig/network/ifcfg-br0 on SLES 15, which variable defines the member interfaces enslaved to the bridge?",
        options: [
            { text: "BRIDGE_PORTS", correct: true },
            { text: "BRIDGE_SLAVES", correct: false },
            { text: "BONDING_SLAVE_0", correct: false },
            { text: "ETHERDEVICE", correct: false }
        ],
        rationale: "In SUSE wicked bridge configuration files (ifcfg-br*), BRIDGE='yes' marks the interface as a bridge and BRIDGE_PORTS='eth0 eth1' lists the space-separated member ports."
    },
    {
        type: "SINGLE",
        text: "How does a Virtual Ethernet (veth) device pair behave when a packet is transmitted into one end of the pair?",
        options: [
            { text: "It is immediately received on the peer end of the veth pair, acting like a virtual patch cable", correct: true },
            { text: "It is broadcast out of all physical NICs on the host", correct: false },
            { text: "It is encapsulated in an 802.1Q VLAN frame and sent to the default gateway", correct: false },
            { text: "It is dropped unless STP is enabled on both veth endpoints", correct: false }
        ],
        rationale: "veth devices are always created in interconnected pairs. Anything transmitted on one interface immediately arrives on its peer, making them the standard link between network namespaces or between a namespace and a Linux bridge."
    },
    {
        type: "SINGLE",
        text: "Which command creates a Virtual Ethernet (veth) pair named veth-host and veth-ns1?",
        options: [
            { text: "ip link add veth-host type veth peer name veth-ns1", correct: true },
            { text: "ip netns link veth-host veth-ns1", correct: false },
            { text: "ip addr add veth-host peer veth-ns1", correct: false },
            { text: "bridge veth create veth-host veth-ns1", correct: false }
        ],
        rationale: "'ip link add <name1> type veth peer name <name2>' creates the linked veth pair in the current network namespace."
    },
    {
        type: "SINGLE",
        text: "What happens if you delete one end of an active veth pair using 'ip link delete veth-host'?",
        options: [
            { text: "Both ends of the veth pair are automatically deleted, even if the peer is in another network namespace", correct: true },
            { text: "The peer interface remains up in loopback mode until manually deleted", correct: false },
            { text: "The command fails until the peer interface is moved back to the root namespace", correct: false },
            { text: "The peer interface is converted into a dummy interface", correct: false }
        ],
        rationale: "Because a veth pair is a tightly coupled kernel object, deleting either endpoint automatically destroys its peer across namespace boundaries."
    },
    {
        type: "SINGLE",
        text: "Which IEEE standard defines VLAN frame tagging by inserting a 4-byte tag containing a 12-bit VLAN Identifier (VID) into the Ethernet header?",
        options: [
            { text: "IEEE 802.1Q", correct: true },
            { text: "IEEE 802.3ad", correct: false },
            { text: "IEEE 802.1D", correct: false },
            { text: "IEEE 802.11ax", correct: false }
        ],
        rationale: "IEEE 802.1Q inserts a 4-byte tag (TPID 0x8100 plus Priority, DEI, and a 12-bit VID supporting up to 4094 usable VLANs) into Ethernet frames for Layer 2 traffic segregation."
    },
    {
        type: "SINGLE",
        text: "Which command creates an 802.1Q VLAN subinterface named eth0.100 with VLAN ID 100 on parent interface eth0?",
        options: [
            { text: "ip link add link eth0 name eth0.100 type vlan id 100", correct: true },
            { text: "ip link set eth0 vlan 100 name eth0.100", correct: false },
            { text: "ip vlan add eth0.100 dev eth0 tag 100", correct: false },
            { text: "bridge vlan create eth0.100 id 100", correct: false }
        ],
        rationale: "'ip link add link <parent> name <vlan_if> type vlan id <vid>' creates an 802.1Q VLAN interface on top of the specified physical or bonded parent device."
    },
    {
        type: "SINGLE",
        text: "In SLES 15 wicked configuration (/etc/sysconfig/network/ifcfg-vlan100), which two directives specify the underlying physical NIC and the 802.1Q VLAN tag?",
        options: [
            { text: "ETHERDEVICE and VLAN_ID", correct: true },
            { text: "BRIDGE_PORTS and TAG_ID", correct: false },
            { text: "PARENT_NIC and IEEE_8021Q", correct: false },
            { text: "BONDING_MASTER and VID", correct: false }
        ],
        rationale: "Wicked uses ETHERDEVICE='eth0' to reference the parent link and VLAN_ID='100' to define the 802.1Q VLAN identifier."
    },
    {
        type: "SINGLE",
        text: "Which Linux bonding mode implements IEEE 802.3ad Dynamic Link Aggregation (LACP), requiring matching LACP configuration on the upstream switch?",
        options: [
            { text: "mode=4 (802.3ad)", correct: true },
            { text: "mode=0 (balance-rr)", correct: false },
            { text: "mode=1 (active-backup)", correct: false },
            { text: "mode=6 (balance-alb)", correct: false }
        ],
        rationale: "Bonding mode 4 (802.3ad) negotiates Link Aggregation Control Protocol (LACP) with the switch to aggregate bandwidth and provide automatic link failover."
    },
    {
        type: "SINGLE",
        text: "Which Linux bonding mode provides fault tolerance using a single active slave at a time and requires no special switch configuration?",
        options: [
            { text: "mode=1 (active-backup)", correct: true },
            { text: "mode=4 (802.3ad)", correct: false },
            { text: "mode=2 (balance-xor)", correct: false },
            { text: "mode=3 (broadcast)", correct: false }
        ],
        rationale: "Active-backup (mode=1) keeps one NIC active and fails over to a standby NIC if the active link drops. Because only one MAC/port is active at a time, no switch aggregation setup is needed."
    },
    {
        type: "SINGLE",
        text: "What is the primary architectural purpose of a Linux Network Namespace (netns)?",
        options: [
            { text: "To isolate a complete copy of the network stack—including interfaces, IP addresses, routing tables, and firewall rules—from other namespaces", correct: true },
            { text: "To encrypt all Layer 2 Ethernet frames between two physical hosts using IPsec", correct: false },
            { text: "To aggregate multiple physical NICs into a single high-throughput LACP trunk", correct: false },
            { text: "To automatically translate IPv4 addresses into IPv6 Global Unicast addresses", correct: false }
        ],
        rationale: "Each network namespace has its own independent network devices, IPv4/IPv6 stacks, routing tables, ARP/NDP neighbor caches, sockets, and netfilter/nftables rules."
    },
    {
        type: "SINGLE",
        text: "When you create a new network namespace using 'ip netns add ns-red', what is the initial state of its loopback interface (lo)?",
        options: [
            { text: "The loopback interface exists inside ns-red, but it is administratively DOWN until explicitly brought UP", correct: true },
            { text: "No loopback interface exists until you run 'ip link add lo type loopback'", correct: false },
            { text: "The loopback interface is automatically UP and shared with the default host namespace", correct: false },
            { text: "The loopback interface is assigned the host's primary eth0 IP address", correct: false }
        ],
        rationale: "Every newly created network namespace includes its own isolated loopback (lo) interface, which starts in the DOWN state and must be activated with 'ip netns exec ns-red ip link set lo up'."
    },
    {
        type: "SINGLE",
        text: "Where does 'ip netns add' create bind-mount files to persist named network namespaces while the system is running?",
        options: [
            { text: "/var/run/netns/ (or /run/netns/)", correct: true },
            { text: "/etc/netns/active/", correct: false },
            { text: "/sys/class/netns/", correct: false },
            { text: "/proc/net/namespaces/", correct: false }
        ],
        rationale: "iproute2 creates bind-mounted namespace references under /run/netns/<name> (symlinked from /var/run/netns/), allowing namespaces to persist even when no processes are running inside them."
    },
    {
        type: "SINGLE",
        text: "Which command moves an existing veth interface named veth1 from the default namespace into the network namespace named blue?",
        options: [
            { text: "ip link set veth1 netns blue", correct: true },
            { text: "ip netns attach blue veth1", correct: false },
            { text: "ip netns exec blue ip link add veth1", correct: false },
            { text: "ip addr move veth1 to blue", correct: false }
        ],
        rationale: "'ip link set <interface> netns <namespace>' moves the network device into the target namespace, removing it from the current namespace's interface list."
    },
    {
        type: "SINGLE",
        text: "Which command executes 'ip addr show' inside an isolated network namespace named 'app-ns'?",
        options: [
            { text: "ip netns exec app-ns ip addr show", correct: true },
            { text: "ip addr show --netns app-ns", correct: false },
            { text: "netns run app-ns ip addr show", correct: false },
            { text: "ip link exec app-ns addr show", correct: false }
        ],
        rationale: "'ip netns exec <nsname> <command>' enters the specified network namespace and executes the given command within that isolated network stack."
    },
    {
        type: "SINGLE",
        text: "Two network namespaces (ns1 and ns2) are connected to the same host Linux bridge br0 via veth pairs, and ns1 needs to route packets to an external subnet via a third namespace acting as a router. Which kernel sysctl parameter must be enabled inside the router namespace for IPv4 routing?",
        options: [
            { text: "net.ipv4.ip_forward = 1", correct: true },
            { text: "net.ipv4.conf.all.proxy_arp = 0", correct: false },
            { text: "net.ipv4.tcp_syncookies = 1", correct: false },
            { text: "net.core.netdev_max_backlog = 1", correct: false }
        ],
        rationale: "IP forwarding is controlled per network namespace. Enabling 'net.ipv4.ip_forward=1' (and 'net.ipv6.conf.all.forwarding=1' for IPv6) inside the router namespace allows it to forward packets between interfaces."
    },
    {
        type: "SINGLE",
        text: "What is the total bit length of an IPv6 address, and how is it represented in standard textual notation?",
        options: [
            { text: "128 bits, written as eight colon-separated 16-bit hexadecimal groups (hextets)", correct: true },
            { text: "64 bits, written as four dot-separated hexadecimal octets", correct: false },
            { text: "128 bits, written as sixteen dot-separated decimal octets", correct: false },
            { text: "256 bits, written as eight colon-separated 32-bit hexadecimal groups", correct: false }
        ],
        rationale: "IPv6 addresses are 128 bits long and formatted as 8 groups of 4 hexadecimal digits (16 bits each) separated by colons."
    },
    {
        type: "SINGLE",
        text: "Which of the following is the valid, RFC 5952 canonical compressed representation of the IPv6 address 2001:0db8:0000:0000:0000:0000:0042:0001?",
        options: [
            { text: "2001:db8::42:1", correct: true },
            { text: "2001:db8::0042:0001", correct: false },
            { text: "2001:db8:0:0::42:1", correct: false },
            { text: "2001::db8::42:1", correct: false }
        ],
        rationale: "IPv6 compression removes leading zeros in each hextet (0db8 -> db8, 0042 -> 42, 0001 -> 1) and replaces the longest contiguous run of all-zero hextets with a single '::'. Using '::' more than once is invalid."
    },
    {
        type: "SINGLE",
        text: "Which IPv6 address prefix is reserved for Link-Local unicast addresses, automatically configured on every IPv6-enabled interface and never forwarded by routers?",
        options: [
            { text: "fe80::/10", correct: true },
            { text: "fc00::/7", correct: false },
            { text: "2000::/3", correct: false },
            { text: "ff00::/8", correct: false }
        ],
        rationale: "Link-Local IPv6 addresses always start with fe80::/10 (specifically fe80::/64 in practice). They are mandatory on IPv6 interfaces for Neighbor Discovery, routing protocols, and SLAAC, and are strictly scoped to the local link."
    },
    {
        type: "SINGLE",
        text: "Which IPv6 address range is designated for Unique Local Addresses (ULA), serving a similar private-network role to RFC 1918 IPv4 addresses?",
        options: [
            { text: "fc00::/7 (commonly fd00::/8 for locally assigned prefixes)", correct: true },
            { text: "fe80::/10", correct: false },
            { text: "2000::/3", correct: false },
            { text: "ff02::/16", correct: false }
        ],
        rationale: "Unique Local Addresses (RFC 4193) use fc00::/7 (with fd00::/8 used for locally generated 40-bit random global IDs) for private internal routing that is not globally routable on the public Internet."
    },
    {
        type: "SINGLE",
        text: "Which IPv6 prefix represents globally routable Global Unicast Addresses (GUA) assigned by IANA and Regional Internet Registries?",
        options: [
            { text: "2000::/3", correct: true },
            { text: "fe80::/10", correct: false },
            { text: "ff00::/8", correct: false },
            { text: "::/128", correct: false }
        ],
        rationale: "Currently allocated IPv6 Global Unicast Addresses fall within the 2000::/3 prefix (addresses starting with 2xxx or 3xxx)."
    },
    {
        type: "SINGLE",
        text: "In IPv6, which protocol replaces IPv4's Address Resolution Protocol (ARP) to resolve IPv6 addresses to Layer 2 MAC addresses and discover local routers?",
        options: [
            { text: "Neighbor Discovery Protocol (NDP) using ICMPv6", correct: true },
            { text: "Reverse ARP (RARP)", correct: false },
            { text: "IGMPv3", correct: false },
            { text: "Bootstrap Protocol (BOOTP)", correct: false }
        ],
        rationale: "IPv6 eliminates broadcast and ARP. Instead, Neighbor Discovery Protocol (NDP) operates over ICMPv6 using Neighbor Solicitation (NS), Neighbor Advertisement (NA), Router Solicitation (RS), and Router Advertisement (RA) messages."
    },
    {
        type: "SINGLE",
        text: "How does Stateless Address Autoconfiguration (SLAAC) enable a SLES 15 host to automatically configure a Global Unicast IPv6 address without a stateful DHCPv6 server?",
        options: [
            { text: "The host receives a /64 network prefix via an ICMPv6 Router Advertisement (RA) and combines it with a locally generated 64-bit interface identifier", correct: true },
            { text: "The host broadcasts an ARP request to 255.255.255.255 and receives a lease from the default gateway", correct: false },
            { text: "The host queries DNS over UDP port 53 to obtain an available IPv6 address", correct: false },
            { text: "The host copies its IPv4 address directly into the first 32 bits of fe80::/64", correct: false }
        ],
        rationale: "In SLAAC, local routers advertise the /64 prefix in ICMPv6 RA messages (with the Autonomous flag set). The host appends its 64-bit interface ID (EUI-64 or privacy/stable-privacy hash) and runs Duplicate Address Detection (DAD)."
    },
    {
        type: "SINGLE",
        text: "When pinging an IPv6 Link-Local address (such as fe80::1a2b:3cff:fe4d:5e6f) from a SLES 15 host, why must you specify the outgoing interface (e.g., fe80::1a2b:3cff:fe4d:5e6f%eth0)?",
        options: [
            { text: "Because fe80::/64 is identical on every attached network link, so the kernel requires a zone/interface identifier to know which link to send the packet on", correct: true },
            { text: "Because ICMPv6 packets are blocked by the kernel unless an interface name is appended to all IPv6 addresses", correct: false },
            { text: "Because Link-Local addresses do not have a MAC address in the neighbor table", correct: false },
            { text: "Because wicked disables Link-Local routing unless %eth0 is included", correct: false }
        ],
        rationale: "Link-Local prefixes (fe80::/10) are ambiguous across multiple interfaces. Appending the zone index (%eth0) or using '-I eth0' tells the kernel which specific link the destination resides on."
    },
    {
        type: "SINGLE",
        text: "Which command displays the current IPv6 routing table on a SLES 15 server?",
        options: [
            { text: "ip -6 route show", correct: true },
            { text: "ip route show --ipv4-off", correct: false },
            { text: "bridge -6 route list", correct: false },
            { text: "wicked show-routes --v6-only", correct: false }
        ],
        rationale: "'ip -6 route show' (or 'ip -6 r') displays all active IPv6 routes, including link-local prefixes, directly connected subnets, and the default IPv6 gateway."
    },
    {
        type: "SINGLE",
        text: "Which command temporarily assigns the static IPv6 address 2001:db8:10::5/64 to interface eth0 without modifying wicked configuration files?",
        options: [
            { text: "ip -6 addr add 2001:db8:10::5/64 dev eth0", correct: true },
            { text: "ip -6 link set 2001:db8:10::5/64 dev eth0", correct: false },
            { text: "ip -6 route add 2001:db8:10::5/64 dev eth0", correct: false },
            { text: "ifconfig6 eth0 2001:db8:10::5/64", correct: false }
        ],
        rationale: "'ip -6 addr add <address>/<prefix> dev <iface>' adds an IPv6 address to the specified interface immediately at runtime."
    },
    {
        type: "SINGLE",
        text: "In a dual-stack wicked configuration file (/etc/sysconfig/network/ifcfg-eth0) on SLES 15, how do you assign both a static IPv4 address and a static IPv6 address persistently?",
        options: [
            { text: "Define IPADDR='192.168.10.20/24' and an indexed entry such as IPADDR_0='2001:db8:10::20/64'", correct: true },
            { text: "Place IPv4 addresses in ifcfg-eth0 and IPv6 addresses strictly in /etc/ipv6.conf", correct: false },
            { text: "Use IPV6_ONLY='yes' and remove the IPADDR variable", correct: false },
            { text: "Separate both addresses with a semicolon inside a single BOOTPROTO line", correct: false }
        ],
        rationale: "Wicked supports multiple IPv4 and IPv6 addresses in the same ifcfg file using suffixed IPADDR variables (e.g., IPADDR and IPADDR_0, or IPADDR_1 and IPADDR_2)."
    },
    {
        type: "SINGLE",
        text: "Which command reloads and applies updated wicked configuration files for interface eth0 without rebooting SLES 15?",
        options: [
            { text: "wicked ifreload eth0", correct: true },
            { text: "wicked restart-nic eth0", correct: false },
            { text: "ip link reload eth0", correct: false },
            { text: "systemctl reload eth0.network", correct: false }
        ],
        rationale: "'wicked ifreload <iface>' (or 'wicked ifreload all') detects configuration changes in /etc/sysconfig/network/ and cleanly reconfigures the interface."
    },
    {
        type: "SINGLE",
        text: "Which IPv6 address represents the host loopback address (equivalent to 127.0.0.1 in IPv4)?",
        options: [
            { text: "::1/128", correct: true },
            { text: "::/128", correct: false },
            { text: "fe80::1/64", correct: false },
            { text: "ff02::1/128", correct: false }
        ],
        rationale: "::1/128 is the IPv6 loopback address. ::/128 is the unspecified address (analogous to 0.0.0.0), and ff02::1 is the all-nodes link-local multicast address."
    },
    {
        type: "MULTI",
        text: "Which statements are true regarding Linux software bridges on SLES 15? (Select 2 options)",
        options: [
            { text: "IP addresses should be assigned to the bridge interface (e.g., br0) rather than to its enslaved physical ports", correct: true },
            { text: "Bridges can connect physical NICs, veth interfaces, and VM tap interfaces into a single Layer 2 broadcast domain", correct: true },
            { text: "A bridge automatically assigns DHCP leases to all connected interfaces without a DHCP server", correct: false },
            { text: "Enslaved interfaces must be in Layer 3 routing mode before being added to a bridge", correct: false }
        ],
        rationale: "When interfaces are enslaved to a Linux bridge, they act as switch ports at Layer 2; host IP connectivity belongs on the bridge device itself, and the bridge can join physical, veth, and tap links."
    },
    {
        type: "MULTI",
        text: "Which network stack components are independently isolated inside each Linux network namespace? (Select 3 options)",
        options: [
            { text: "Network interfaces and IPv4/IPv6 addresses", correct: true },
            { text: "Routing tables and ARP/NDP neighbor caches", correct: true },
            { text: "Netfilter/iptables/nftables firewall rules and port bindings", correct: true },
            { text: "Mounted root filesystem and /etc/passwd users", correct: false },
            { text: "Physical PCI bus addresses and BIOS settings", correct: false }
        ],
        rationale: "Network namespaces isolate networking resources (interfaces, IPs, routes, sockets, firewall rules). Mounts and users belong to mount and user namespaces respectively."
    },
    {
        type: "MULTI",
        text: "Which of the following are valid IPv6 address types defined by the IPv6 architecture? (Select 3 options)",
        options: [
            { text: "Unicast", correct: true },
            { text: "Multicast", correct: true },
            { text: "Anycast", correct: true },
            { text: "Broadcast", correct: false },
            { text: "Classful", correct: false }
        ],
        rationale: "IPv6 defines three address types: Unicast (one-to-one), Multicast (one-to-many, ff00::/8), and Anycast (one-to-nearest). Broadcast was completely removed in favor of multicast."
    },
    {
        type: "MULTI",
        text: "Which IPv6 address representations are syntactically VALID? (Select 2 options)",
        options: [
            { text: "2001:db8:0:1::a", correct: true },
            { text: "fe80::1", correct: true },
            { text: "2001::db8::1", correct: false },
            { text: "2001:db8:12345::1", correct: false }
        ],
        rationale: "'2001:db8:0:1::a' and 'fe80::1' follow RFC 4291 rules. '2001::db8::1' is invalid because '::' may appear at most once, and '12345' exceeds 4 hex digits (16 bits)."
    },
    {
        type: "MULTI",
        text: "Which ICMPv6 Neighbor Discovery Protocol (NDP) message types are used during SLAAC and default gateway discovery? (Select 2 options)",
        options: [
            { text: "Router Solicitation (RS)", correct: true },
            { text: "Router Advertisement (RA)", correct: true },
            { text: "ARP Request", correct: false },
            { text: "DHCPDISCOVER Broadcast", correct: false }
        ],
        rationale: "Hosts send ICMPv6 Router Solicitation (RS) messages to ff02::2 (all-routers multicast), and routers reply with Router Advertisement (RA) messages containing the network prefix, MTU, and default gateway info."
    },
    {
        type: "MULTI",
        text: "Which commands can be used to verify IPv6 connectivity and neighbor resolution on SLES 15? (Select 2 options)",
        options: [
            { text: "ping -6 2001:db8::1", correct: true },
            { text: "ip -6 neigh show", correct: true },
            { text: "arp -6 -a", correct: false },
            { text: "bridge -6 ping 2001:db8::1", correct: false }
        ],
        rationale: "'ping -6' (or 'ping6') tests ICMPv6 echo reachability, and 'ip -6 neigh show' inspects the IPv6 Neighbor Discovery cache (replacing ARP)."
    },
    {
        type: "MULTI",
        text: "Which prerequisites must be met for two Linux hosts in VLAN 200 on separate switches to communicate over an 802.1Q trunk? (Select 2 options)",
        options: [
            { text: "Both hosts must have an 802.1Q VLAN interface configured with VLAN ID 200 and compatible Layer 3 subnets", correct: true },
            { text: "The switch trunk ports connecting the hosts and switches must allow tagged traffic for VLAN 200", correct: true },
            { text: "The hosts must disable IPv6 Link-Local addressing on the parent interface", correct: false },
            { text: "The 802.1Q VLAN interfaces must use identical MAC addresses across both hosts", correct: false }
        ],
        rationale: "End-to-end 802.1Q VLAN communication requires matching VLAN IDs (200) on the host subinterfaces, matching trunk allowances on intermediate switches, and compatible IP addressing."
    },
    {
        type: "MULTI",
        text: "Which tasks are performed when connecting two isolated network namespaces (nsA and nsB) through a Linux bridge (br0) in the root namespace? (Select 3 options)",
        options: [
            { text: "Create two veth pairs and move one end of each pair into nsA and nsB respectively", correct: true },
            { text: "Attach the root-namespace ends of both veth pairs to br0 using 'ip link set <veth> master br0'", correct: true },
            { text: "Bring all veth interfaces and br0 administratively UP and assign IP addresses in the same subnet to the namespace ends", correct: true },
            { text: "Move br0 into both nsA and nsB simultaneously", correct: false },
            { text: "Configure an 802.3ad LACP bond on the loopback interfaces", correct: false }
        ],
        rationale: "A single bridge in the root namespace connects multiple namespaces by enslaving the host-side veth endpoints while placing the peer endpoints inside each namespace, bringing all links up, and assigning IPs."
    },
    {
        type: "MULTI",
        text: "Which statements correctly compare Stateful DHCPv6 and Stateless DHCPv6? (Select 2 options)",
        options: [
            { text: "Stateful DHCPv6 assigns both IPv6 addresses and additional options (such as DNS servers) and tracks leases", correct: true },
            { text: "Stateless DHCPv6 works alongside SLAAC, providing DNS/NTP options while SLAAC handles IPv6 address assignment", correct: true },
            { text: "Stateful DHCPv6 eliminates the need for Link-Local fe80::/64 addresses on client interfaces", correct: false },
            { text: "Stateless DHCPv6 uses IPv4 UDP ports 67 and 68", correct: false }
        ],
        rationale: "Stateful DHCPv6 (M flag in RA) assigns addresses and options, while Stateless DHCPv6 (O flag in RA) supplements SLAAC with non-address options like DNS servers. Both use UDP ports 546/547."
    },
    {
        type: "MULTI",
        text: "Which wicked files in /etc/sysconfig/network/ are used to configure persistent static IPv6 default routes on SLES 15? (Select 2 options)",
        options: [
            { text: "/etc/sysconfig/network/routes", correct: true },
            { text: "/etc/sysconfig/network/ifroute-<interface>", correct: true },
            { text: "/etc/sysconfig/network/ipv6-forward.conf", correct: false },
            { text: "/etc/sysconfig/network/netns.routes", correct: false }
        ],
        rationale: "Wicked reads persistent global static routes from /etc/sysconfig/network/routes and interface-specific routes from /etc/sysconfig/network/ifroute-<iface> (e.g., 'default 2001:db8::1 - eth0')."
    },
    {
        type: "FILL",
        text: "Enter the exact iproute2 command to create a new Linux bridge interface named br0.",
        answer: "ip link add br0 type bridge",
        validAnswers: [
            "ip link add br0 type bridge",
            "ip link add name br0 type bridge"
        ],
        rationale: "'ip link add br0 type bridge' (or with 'name br0') creates a Layer 2 software bridge device in the Linux kernel."
    },
    {
        type: "FILL",
        text: "Enter the exact command to create a new network namespace named tenant1.",
        answer: "ip netns add tenant1",
        validAnswers: [
            "ip netns add tenant1"
        ],
        rationale: "'ip netns add <name>' creates a new isolated network namespace and bind-mounts it under /run/netns/<name>."
    },
    {
        type: "FILL",
        text: "Enter the exact command to list all named network namespaces currently configured on the host.",
        answer: "ip netns list",
        validAnswers: [
            "ip netns list",
            "ip netns",
            "ip netns ls"
        ],
        rationale: "'ip netns list' (or 'ip netns') enumerates all named network namespaces present in /run/netns/."
    },
    {
        type: "FILL",
        text: "Enter the exact command to delete a network namespace named tenant1.",
        answer: "ip netns delete tenant1",
        validAnswers: [
            "ip netns delete tenant1",
            "ip netns del tenant1"
        ],
        rationale: "'ip netns delete <name>' (or 'del') unmounts and removes the named network namespace."
    },
    {
        type: "FILL",
        text: "Enter the canonical compressed form of the IPv6 address 2001:0db8:0000:0000:0000:0000:0000:0001.",
        answer: "2001:db8::1",
        validAnswers: [
            "2001:db8::1"
        ],
        rationale: "Stripping leading zeros and collapsing the five consecutive zero hextets into '::' yields 2001:db8::1."
    },
    {
        type: "FILL",
        text: "Enter the exact command to add a default IPv6 route via gateway 2001:db8:1::1 on interface eth0.",
        answer: "ip -6 route add default via 2001:db8:1::1 dev eth0",
        validAnswers: [
            "ip -6 route add default via 2001:db8:1::1 dev eth0",
            "ip -6 route add ::/0 via 2001:db8:1::1 dev eth0",
            "ip -6 r add default via 2001:db8:1::1 dev eth0"
        ],
        rationale: "'ip -6 route add default via <gateway> dev <iface>' installs a default IPv6 route (::/0) in the kernel routing table."
    },
    {
        type: "FILL",
        text: "Enter the exact command to display the IPv6 Neighbor Discovery cache (equivalent to the IPv4 ARP table).",
        answer: "ip -6 neigh show",
        validAnswers: [
            "ip -6 neigh show",
            "ip -6 neigh",
            "ip -6 n"
        ],
        rationale: "'ip -6 neigh show' prints IPv6 neighbor entries, their resolved MAC addresses, and their NDP states (REACHABLE, STALE, DELAY, FAILED)."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to connect two network namespaces (ns1 and ns2) directly using a veth pair and verify connectivity.",
        items: [
            "Assign IP addresses in the same subnet to veth1 inside ns1 and veth2 inside ns2, and bring both interfaces UP",
            "Create the two namespaces using 'ip netns add ns1' and 'ip netns add ns2'",
            "Move veth1 into ns1 and veth2 into ns2 using 'ip link set <dev> netns <ns>'",
            "Create a veth pair using 'ip link add veth1 type veth peer name veth2'",
            "Test connectivity using 'ip netns exec ns1 ping <ns2_ip>'"
        ],
        correct: [
            "Create the two namespaces using 'ip netns add ns1' and 'ip netns add ns2'",
            "Create a veth pair using 'ip link add veth1 type veth peer name veth2'",
            "Move veth1 into ns1 and veth2 into ns2 using 'ip link set <dev> netns <ns>'",
            "Assign IP addresses in the same subnet to veth1 inside ns1 and veth2 inside ns2, and bring both interfaces UP",
            "Test connectivity using 'ip netns exec ns1 ping <ns2_ip>'"
        ],
        rationale: "You first create the namespaces, create the veth pair, move each peer into its target namespace, configure IP addresses and bring the links UP inside each namespace, and finally verify with ping."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to create a runtime Linux bridge br0 and attach eth1 to it using iproute2.",
        items: [
            "Bring br0 and eth1 administratively UP with 'ip link set br0 up' and 'ip link set eth1 up'",
            "Create the bridge interface using 'ip link add br0 type bridge'",
            "Verify bridge port membership using 'bridge link show'",
            "Enslave eth1 to the bridge using 'ip link set eth1 master br0'"
        ],
        correct: [
            "Create the bridge interface using 'ip link add br0 type bridge'",
            "Enslave eth1 to the bridge using 'ip link set eth1 master br0'",
            "Bring br0 and eth1 administratively UP with 'ip link set br0 up' and 'ip link set eth1 up'",
            "Verify bridge port membership using 'bridge link show'"
        ],
        rationale: "First instantiate the bridge device, then enslave the member interface to it, activate both the bridge and member links, and confirm with 'bridge link show'."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct chronological sequence for IPv6 Stateless Address Autoconfiguration (SLAAC) on a newly activated interface.",
        items: [
            "The host performs Duplicate Address Detection (DAD) via Neighbor Solicitation before activating the address",
            "The interface generates a Link-Local address in fe80::/64",
            "The host sends an ICMPv6 Router Solicitation (RS) to the all-routers multicast address ff02::2",
            "A local router replies with a Router Advertisement (RA) containing the /64 network prefix",
            "The host combines the advertised /64 prefix with its 64-bit interface identifier"
        ],
        correct: [
            "The interface generates a Link-Local address in fe80::/64",
            "The host sends an ICMPv6 Router Solicitation (RS) to the all-routers multicast address ff02::2",
            "A local router replies with a Router Advertisement (RA) containing the /64 network prefix",
            "The host combines the advertised /64 prefix with its 64-bit interface identifier",
            "The host performs Duplicate Address Detection (DAD) via Neighbor Solicitation before activating the address"
        ],
        rationale: "SLAAC starts with Link-Local generation, sends an RS to ff02::2, receives a /64 prefix in an RA, constructs the full 128-bit address, and validates uniqueness via DAD."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to configure a persistent 802.1Q VLAN interface (vlan50) on eth0 using wicked in SLES 15.",
        items: [
            "Apply the configuration with 'wicked ifreload vlan50'",
            "Create /etc/sysconfig/network/ifcfg-vlan50 specifying ETHERDEVICE='eth0', VLAN_ID='50', STARTMODE='auto', and IPADDR",
            "Verify the VLAN tag and IP assignment using 'ip -d link show vlan50' and 'ip addr show vlan50'",
            "Ensure the parent interface eth0 is configured with STARTMODE='auto' and BOOTPROTO='none' in ifcfg-eth0"
        ],
        correct: [
            "Ensure the parent interface eth0 is configured with STARTMODE='auto' and BOOTPROTO='none' in ifcfg-eth0",
            "Create /etc/sysconfig/network/ifcfg-vlan50 specifying ETHERDEVICE='eth0', VLAN_ID='50', STARTMODE='auto', and IPADDR",
            "Apply the configuration with 'wicked ifreload vlan50'",
            "Verify the VLAN tag and IP assignment using 'ip -d link show vlan50' and 'ip addr show vlan50'"
        ],
        rationale: "The parent interface must be active (typically without an IP if purely a trunk), followed by defining ifcfg-vlan50 with ETHERDEVICE and VLAN_ID, reloading via wicked, and verifying with ip."
    },
    {
        type: "MATCHING",
        text: "Match each IPv6 address prefix to its official address scope and purpose.",
        pairs: [
            { term: "2000::/3", def: "Globally routable Global Unicast Addresses on the public Internet" },
            { term: "fe80::/10", def: "Link-Local addresses valid only on a single network segment" },
            { term: "fc00::/7", def: "Unique Local Addresses for private internal organizational routing" },
            { term: "ff00::/8", def: "Multicast addresses used for one-to-many delivery including NDP" }
        ],
        rationale: "2000::/3 is Global Unicast, fe80::/10 is Link-Local, fc00::/7 is ULA (private), and ff00::/8 is Multicast."
    },
    {
        type: "MATCHING",
        text: "Match each advanced Linux networking interface type to its primary use case.",
        pairs: [
            { term: "Linux Bridge", def: "Software Layer 2 switch connecting physical, veth, or VM tap interfaces" },
            { term: "veth Pair", def: "Virtual point-to-point Ethernet tunnel linking two network namespaces" },
            { term: "802.1Q VLAN", def: "Logical subinterface segregating Layer 2 traffic using a 12-bit tag" },
            { term: "Bonding (802.3ad)", def: "Aggregates multiple physical NICs for higher bandwidth and link failover" }
        ],
        rationale: "Bridges switch frames at Layer 2, veth pairs interconnect namespaces, 802.1Q VLANs tag and isolate Layer 2 domains, and bonding aggregates physical NICs."
    },
    {
        type: "MATCHING",
        text: "Match each iproute2 or wicked command to the exact operation it performs.",
        pairs: [
            { term: "bridge fdb show", def: "Displays learned MAC addresses in the Linux bridge forwarding database" },
            { term: "ip netns exec", def: "Runs a command inside an isolated Linux network namespace" },
            { term: "ip -6 neigh show", def: "Displays resolved IPv6 neighbor entries and their Layer 2 MAC addresses" },
            { term: "wicked ifreload", def: "Applies updated persistent interface configurations without rebooting" }
        ],
        rationale: "bridge fdb show inspects bridge MAC tables, ip netns exec enters a namespace, ip -6 neigh show displays the NDP cache, and wicked ifreload activates updated ifcfg files."
    },
    {
        type: "MATCHING",
        text: "Match each IPv6 well-known multicast or special address to its exact meaning.",
        pairs: [
            { term: "::1/128", def: "IPv6 loopback address referring to the local host" },
            { term: "::/128", def: "Unspecified address used before a host has obtained an IPv6 address" },
            { term: "ff02::1", def: "All-nodes link-local multicast address reached by every IPv6 host on the link" },
            { term: "ff02::2", def: "All-routers link-local multicast address targeted by Router Solicitations" }
        ],
        rationale: "::1 is loopback, :: is unspecified, ff02::1 targets all IPv6 nodes on the local link, and ff02::2 targets all IPv6 routers on the local link."
    }
]);
