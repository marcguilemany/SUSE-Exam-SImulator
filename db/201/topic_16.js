window.loadTopic("16 Network Management Fundamentals", [


   // -------------------------------------------------------------------------
    // 16 Network Management Fundamentals
    // -------------------------------------------------------------------------
    { 
        type: "FILL", 
        text: "Which file contains the main configuration for the default NTP service (chrony) in SLES 15?", 
        validAnswers: ["/etc/chrony.conf"], 
        rationale: "SLES 15 uses Chrony by default, so the file is /etc/chrony.conf. (Legacy NTP used /etc/ntp.conf).<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-time.html' target='_blank'>📚 SUSE Docs: Time Sync</a>" 
    },
    { 
        type: "SINGLE", 
        text: "Which command shows the current routing table?", 
        options: [
            {text: "ipconfig -rd", correct: false},
            {text: "ip route show", correct: true},
            {text: "cat /etc/sysconfig/routes", correct: false},
            {text: "netstat -i", correct: false}
        ], 
        rationale: "'ip route show' (or 'ip r') is the standard command. 'ipconfig' is Windows. /etc/sysconfig/routes shows static routes, not the live table.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-network.html' target='_blank'>📚 SUSE Docs: Routing</a>" 
    },
    { 
        type: "SINGLE", 
        text: "What protocol is used by tools like 'ping' for network troubleshooting?", 
        options: [
            {text: "TCP", correct: false},
            {text: "ICMP", correct: true},
            {text: "UDP", correct: false}
        ], 
        rationale: "ICMP (Internet Control Message Protocol) is used for diagnostics." 
    },
    { 
        type: "FILL", 
        text: "Which file contains the configuration for DNS nameservers?", 
        validAnswers: ["/etc/resolv.conf"], 
        rationale: "/etc/resolv.conf is where you define the 'nameserver' IP addresses." 
    },
    { 
        type: "SINGLE", 
        text: "What is the default network management service for SUSE Linux Enterprise Server 15 (Server installation)?", 
        options: [
            {text: "NetworkManager", correct: false},
            {text: "wicked", correct: true},
            {text: "systemd-networkd", correct: false},
            {text: "ifup", correct: false}
        ], 
        rationale: "Wicked is the default for servers. NetworkManager is default for desktops/laptops.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-network.html' target='_blank'>📚 SUSE Docs: Network Managers</a>" 
    },
    { 
        type: "SINGLE", 
        text: "Which command is used to apply changes made to the wicked configuration files without rebooting?", 
        options: [
            {text: "systemctl restart network", correct: false},
            {text: "wicked ifreload all", correct: true},
            {text: "wicked apply", correct: false},
            {text: "ifup -a", correct: false}
        ], 
        rationale: "'wicked ifreload all' reapplies configuration from files." 
    },
    { 
        type: "SINGLE", 
        text: "Where are the network interface configuration files stored in SLES 15?", 
        options: [
            {text: "/etc/network/interfaces", correct: false},
            {text: "/etc/sysconfig/network", correct: true},
            {text: "/var/lib/wicked", correct: false},
            {text: "/usr/lib/network", correct: false}
        ], 
        rationale: "The standard path is /etc/sysconfig/network/ifcfg-*." 
    },

    // --- CONFIGURATION FILES ---
    { 
        type: "FILL", 
        text: "What is the file name to configure the interface 'eth0'?", 
        validAnswers: ["ifcfg-eth0", "/etc/sysconfig/network/ifcfg-eth0"], 
        rationale: "Configuration files are named 'ifcfg-' followed by the interface name." 
    },
    { 
        type: "MULTI", 
        text: "Which variables are mandatory in an 'ifcfg' file for a static IP configuration? (Select 2)", 
        options: [
            {text: "BOOTPROTO='static'", correct: true},
            {text: "DHCP='no'", correct: false},
            {text: "IPADDR='192.168.1.10'", correct: true},
            {text: "GATEWAY='192.168.1.1'", correct: false}
        ], 
        rationale: "BOOTPROTO defined the method, and IPADDR defines the address. Gateway is often global or in routes." 
    },
    { 
        type: "SINGLE", 
        text: "Which file defines the order in which the system looks up hostnames (e.g., files vs dns)?", 
        options: [
            {text: "/etc/resolv.conf", correct: false},
            {text: "/etc/hosts", correct: false},
            {text: "/etc/nsswitch.conf", correct: true},
            {text: "/etc/host.conf", correct: false}
        ], 
        rationale: "/etc/nsswitch.conf controls the order (hosts: files dns)." 
    },
    { 
        type: "SINGLE", 
        text: "Which command has replaced 'ifconfig' and 'route' in modern Linux distributions?", 
        options: [
            {text: "netstat", correct: false},
            {text: "ip (iproute2)", correct: true},
            {text: "nmcli", correct: false},
            {text: "iw", correct: false}
        ], 
        rationale: "The 'ip' command suite replaces the deprecated net-tools." 
    },
    { 
        type: "FILL", 
        text: "Enter the command to show all IP addresses assigned to interfaces.", 
        validAnswers: ["ip addr", "ip addr show", "ip a"], 
        rationale: "'ip addr' (or 'ip a') displays addresses." 
    },
    { 
        type: "ORDER", 
        text: "Construct the command to add the IP 10.0.0.5/24 to interface eth0 temporarily.", 
        items: ["ip", "addr", "add", "10.0.0.5/24", "dev", "eth0"], 
        correct: ["ip", "addr", "add", "10.0.0.5/24", "dev", "eth0"], 
        rationale: "Syntax: ip addr add [IP] dev [IFACE]." 
    },
    { 
        type: "SINGLE", 
        text: "How do you view the kernel routing table using the 'ip' command?", 
        options: [
            {text: "ip route show", correct: true},
            {text: "ip table list", correct: false},
            {text: "route -n", correct: false},
            {text: "netstat -r", correct: false}
        ], 
        rationale: "'ip route show' is the modern command. 'route' and 'netstat' are legacy." 
    },
    { 
        type: "FILL", 
        text: "Which command allows you to permanently set the system hostname (modifying /etc/hostname)?", 
        validAnswers: ["hostnamectl set-hostname", "hostnamectl"], 
        rationale: "hostnamectl set-hostname <name> updates the static hostname." 
    },
    { 
        type: "SINGLE", 
        text: "You modify /etc/resolv.conf manually, but after a reboot, your changes are lost. Why?", 
        options: [
            {text: "You didn't run 'mkinitrd'.", correct: false},
            {text: "The file is managed by 'netconfig' and overwritten by Wicked/NetworkManager.", correct: true},
            {text: "The file system is read-only.", correct: false},
            {text: "You need to edit /etc/hosts instead.", correct: false}
        ], 
        rationale: "netconfig merges DNS settings from DHCP and static config. To make manual changes persistent, disable netconfig updates or edit /etc/sysconfig/network/config." 
    },
    { 
        type: "MULTI", 
        text: "Which tools can be used to query DNS servers for debugging? (Select 2)", 
        options: [
            {text: "dig", correct: true},
            {text: "ping", correct: false},
            {text: "host", correct: true},
            {text: "dns-check", correct: false}
        ], 
        rationale: "'dig' and 'host' are standard DNS query tools. 'nslookup' is also valid but older." 
    },
    { 
        type: "SINGLE", 
        text: "Which command replaces 'netstat' to display listening sockets and ports?", 
        options: [
            {text: "ss", correct: true},
            {text: "ip sock", correct: false},
            {text: "sockstat", correct: false},
            {text: "ps -net", correct: false}
        ], 
        rationale: "'ss' (socket statistics) is the modern replacement for netstat." 
    },
    { 
        type: "FILL", 
        text: "Enter the command options for 'ss' to show TCP (t), UDP (u), Listening (l) sockets with Numeric (n) ports.", 
        validAnswers: ["-tuln", "-tulpn", "-nult"], 
        rationale: "ss -tuln is the standard combo to check open ports." 
    },
    { 
        type: "MATCHING", 
        text: "Match the well-known ports to their services.", 
        pairs: [
            {term: "22", def: "SSH"},
            {term: "80", def: "HTTP"},
            {term: "443", def: "HTTPS"},
            {term: "53", def: "DNS"}
        ], 
        rationale: "Standard IANA ports." 
    },
    { 
        type: "SINGLE", 
        text: "What is the default Firewall management tool in SLES 15?", 
        options: [
            {text: "SuSEfirewall2", correct: false},
            {text: "firewalld", correct: true},
            {text: "iptables-services", correct: false},
            {text: "nftables-cli", correct: false}
        ], 
        rationale: "SLES 15 replaced SuSEfirewall2 with firewalld." 
    },
    { 
        type: "SINGLE", 
        text: "Which directory contains the 'local' hosts file mapping IPs to names?", 
        options: [
            {text: "/etc/sysconfig/hosts", correct: false},
            {text: "/etc/hosts", correct: true},
            {text: "/var/lib/hosts", correct: false}
        ], 
        rationale: "/etc/hosts is the local lookup table." 
    },
    { 
        type: "SINGLE", 
        text: "You want to check the full path to a remote host to see where packets are dropping. Which command do you use?", 
        options: [
            {text: "ping", correct: false},
            {text: "traceroute", correct: true},
            {text: "route", correct: false},
            {text: "netcat", correct: false}
        ], 
        rationale: "traceroute (or tracepath) shows the hops packets take." 
    },
    { 
        type: "SINGLE", 
        text: "What allows the kernel to assign predictable network interface names (e.g., eth0 vs ens33)?", 
        options: [
            {text: "udev", correct: true},
            {text: "wicked", correct: false},
            {text: "biosdevname", correct: false},
            {text: "ipv6", correct: false}
        ], 
        rationale: "udev rules are responsible for consistent device naming based on firmware/topology." 
    },

    {
        type: "SINGLE",
        text: "Which naming convention is used by default for network interfaces in SLES 15?",
        options: [
            {text: "eth0, eth1", correct: false},
            {text: "net0, net1", correct: false},
            {text: "Predictable Network Interface Names", correct: true},
            {text: "biosdevname only", correct: false}
        ],
        rationale: "SLES uses Predictable Network Interface Names such as enp0s3 or ens160."
    },

    {
        type: "SINGLE",
        text: "Which tool is the default network configuration framework in SLES?",
        options: [
            {text: "NetworkManager", correct: false},
            {text: "wicked", correct: true},
            {text: "ifup", correct: false},
            {text: "netctl", correct: false}
        ],
        rationale: "SLES uses wicked as the default network configuration service."
    },

    {
        type: "MULTI",
        text: "Which methods can be used to configure networking in SLES? (Select 2)",
        options: [
            {text: "YaST", correct: true},
            {text: "wicked configuration files", correct: true},
            {text: "netplan", correct: false},
            {text: "nmcli", correct: false}
        ],
        rationale: "Networking can be configured using YaST or directly via wicked configuration files."
    },

    {
        type: "SINGLE",
        text: "Where are wicked network configuration files stored?",
        options: [
            {text: "/etc/sysconfig/network", correct: true},
            {text: "/etc/network", correct: false},
            {text: "/etc/wicked", correct: false},
            {text: "/usr/lib/network", correct: false}
        ],
        rationale: "wicked configuration files are located in /etc/sysconfig/network."
    },

    {
        type: "SINGLE",
        text: "Which command is commonly used to test basic network connectivity?",
        options: [
            {text: "ss", correct: false},
            {text: "ping", correct: true},
            {text: "ip route", correct: false},
            {text: "wicked show", correct: false}
        ],
        rationale: "ping tests basic IP connectivity between hosts."
    },

    {
        type: "SINGLE",
        text: "Which file is used for local hostname to IP address resolution?",
        options: [
            {text: "/etc/nsswitch.conf", correct: false},
            {text: "/etc/resolv.conf", correct: false},
            {text: "/etc/hosts", correct: true},
            {text: "/etc/hostname", correct: false}
        ],
        rationale: "/etc/hosts provides static hostname to IP mappings."
    },
    {
        type: "SINGLE",
        text: "What does the file /etc/hosts provide?",
        options: [
            { text: "Local name resolution", correct: true },
            { text: "The hostname of this system", correct: false },
            { text: "A list of DNS servers to use", correct: false },
            { text: "List of domains to search", correct: false },
            { text: "List of routes to take to remote hosts", correct: false }
        ],
        rationale: "The <b>/etc/hosts</b> file is a static table used to map IP addresses to hostnames. It provides <b>local name resolution</b> without needing a DNS server. <br><br>Note: DNS servers are defined in <code>/etc/resolv.conf</code>, and the system hostname is in <code>/etc/hostname</code>."
    },

    {
        type: "MULTI",
        text: "Which information is typically defined in /etc/resolv.conf? (Select 2)",
        options: [
            {text: "DNS servers", correct: true},
            {text: "Search domains", correct: true},
            {text: "Default gateway", correct: false},
            {text: "Network interface name", correct: false}
        ],
        rationale: "/etc/resolv.conf defines DNS servers and search domains."
    },

    {
        type: "SINGLE",
        text: "Which YaST module is used to configure network settings?",
        options: [
            {text: "YaST System Services", correct: false},
            {text: "YaST Network Settings", correct: true},
            {text: "YaST Firewall", correct: false},
            {text: "YaST Hardware Info", correct: false}
        ],
        rationale: "YaST Network Settings manages interfaces, routing and DNS."
    },

    {
        type: "MATCHING",
        text: "Match the network command with its purpose.",
        pairs: [
            {term: "ip addr", def: "Display IP address information"},
            {term: "ip route", def: "Show routing table"},
            {term: "ping", def: "Test network connectivity"}
        ],
        rationale: "These are core commands for basic network diagnostics."
    },

    {
        type: "SINGLE",
        text: "Which service must be running for wicked-managed networking to function?",
        options: [
            {text: "NetworkManager", correct: false},
            {text: "wickedd", correct: true},
            {text: "systemd-networkd", correct: false},
            {text: "firewalld", correct: false}
        ],
        rationale: "The wickedd service manages network interfaces in SLES."
    },
    {
        type: "SINGLE",
        text: "To test the network connectivity specifically to a remote host and ensure that the expected response time is within acceptable limits, which command would you most appropriately use?",
        options: [
            { text: "ping -c 10", correct: true },
            { text: "traceroute", correct: false },
            { text: "nslookup", correct: false },
            { text: "netstat -r", correct: false }
        ],
        rationale: "<b>Why A is correct:</b> The <b>ping</b> command is the standard tool to verify reachability and measure <b>Round-Trip Time (RTT)</b>. Adding <code>-c 10</code> sends a fixed sample of 10 packets, which provides a meaningful average response time to verify if it's within limits.<br><br><b>Why others are incorrect:</b><br>- <b>traceroute:</b> Shows the path (hops), not the consistent response time of the final target.<br>- <b>nslookup:</b> Only checks DNS resolution, not connectivity or speed.<br>- <b>netstat -r:</b> Just shows your local routing table."
    },
    {
        type: "SINGLE",
        text: "In a multi-homed system, how does the kernel determine which route to use for outgoing packets when multiple default gateways are configured?",
        options: [
            { text: "It selects the gateway with the lowest metric.", correct: true },
            { text: "It uses the first defined gateway.", correct: false },
            { text: "It randomly selects a gateway.", correct: false },
            { text: "It prioritizes the gateway based on interface speed.", correct: false }
        ],
        rationale: "<b>Why A is correct:</b> When multiple routes exist for the exact same destination (like the default route <code>0.0.0.0/0</code>), the Linux kernel uses the <b>Metric</b> value as the tie-breaker. The route with the <b>lowest metric</b> is considered the highest priority (lowest 'cost') and is chosen for the traffic.<br><br><b>Note:</b> Interface speed is not automatically factored into the metric in standard Linux networking (unlike OSPF in routers) unless configured by the administrator."
    },
    {
        type: "SINGLE",
        text: "Which Network Interface type supported by SLES is used for link aggregation?",
        options: [
            { text: "Basic", correct: false },
            { text: "Bridge", correct: false },
            { text: "VPN", correct: false },
            { text: "Bond", correct: true },
            { text: "Custom", correct: false }
        ],
        rationale: "<b>Why D is correct:</b> A <b>Bond</b> interface is specifically designed for Link Aggregation. It combines multiple physical network interfaces (slaves) into a single logical interface (bond0) to provide redundancy (fault tolerance) and/or increased throughput (load balancing).<br><br><b>Why others are incorrect:</b><br>- <b>Bridge:</b> Used to connect two different network segments (often used in virtualization), not primarily for aggregation.<br>- <b>Basic:</b> Refers to a standard single physical interface (eth0).<br>- <b>VPN:</b> Is a virtual tunnel for secure remote connections, not link aggregation."
    },
    {
        type: "MULTI",
        text: "Firewalld maintains two separate configurations. What are they named? (Choose two)",
        options: [
            { text: "Runtime", correct: true },
            { text: "Temporary", correct: false },
            { text: "Production", correct: false },
            { text: "Permanent", correct: true },
            { text: "Static", correct: false },
            { text: "Testing", correct: false },
            { text: "Fixed", correct: false }
        ],
        rationale: "<b>Why A and D are correct:</b> Firewalld uses a dual-configuration model:<br>1. <b>Runtime Configuration (A):</b> This is the configuration currently active in the kernel. Changes made here take effect immediately but are lost upon reboot or service reload.<br>2. <b>Permanent Configuration (D):</b> This is the configuration stored in XML files on the disk (e.g., in <code>/etc/firewalld/</code>). Changes made here do not affect the running system immediately (unless you reload) but are persistent across reboots.<br><br><b>Key Command:</b> To make a rule persistent, you must use the <code>--permanent</code> flag (e.g., <code>firewall-cmd --permanent --add-port=80/tcp</code>)."
    },
    { 
        type: "SINGLE", 
        text: "SUSE Linux Enterprise Server 15 uses the Wicked framework by default for network management. In which configuration file are the persistent network interface variables (IPADDR, NETMASK) stored?", 
        options: [
            {text: "/etc/sysconfig/network/ifcfg-<interface_name>", correct: true},
            {text: "/etc/wicked/interfaces.conf", correct: false},
            {text: "/etc/network/interfaces", correct: false},
            {text: "/etc/sysconfig/network/routes", correct: false}
        ], 
        rationale: "Wicked reads standard legacy configuration scripts located inside `/etc/sysconfig/network/`, evaluating files prefixed with `ifcfg-` coupled with the device name.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-network.html' target='_blank'>📚 SUSE Docs: Wicked Network Files</a>" 
    },
    {
        type: "SINGLE",
        text: "Which Network Interface type supported by SLES is used for link aggregation?",
        options: [
            {text: "Basic", correct: false},
            {text: "Bridge", correct: false},
            {text: "VPN", correct: false},
            {text: "Bond", correct: true},
            {text: "Custom", correct: false}
        ],
        rationale: "The correct answer is <b>Bond</b>. In SUSE Linux Enterprise Server, a Network Bond (Link Aggregation) allows administrators to bind multiple physical network interfaces into a single logical channel. This configuration provides hardware redundancy (failover) and network load balancing capabilities. Other interface types like Bridge are used to connect distinct network segments, and Basic represents standard individual interfaces.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-network.html#sec-network-yast-change-bond' target='_blank'>📚 SUSE Docs: Configuring Network Bonding</a>"
    },
   {
        type: "MULTI",
        text: "firewalld maintains two separate configurations. What are they named? (Choose two)",
        options: [
            {text: "Runtime", correct: true},
            {text: "Temporary", correct: false},
            {text: "Production", correct: false},
            {text: "Permanent", correct: true},
            {text: "Static", correct: false},
            {text: "Testing", correct: false},
            {text: "Fixed", correct: false}
        ],
        rationale: "The correct answers are <b>Runtime</b> and <b>Permanent</b>. The `firewalld` daemon manages firewall rules dynamically by separating them into two independent states:<br>• <b>Runtime Configuration:</b> Active directly in system RAM, applies changes instantaneously but is completely lost upon system reboot or service reload.<br>• <b>Permanent Configuration:</b> Stored persistently in XML files within the disk storage. Changes made here do not take effect immediately until the firewall daemon is reloaded using `firewall-cmd --reload`.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-security-firewall.html' target='_blank'>📚 SUSE Docs: Introduction to firewalld Configurations</a>"
    },
    {
        type: "SINGLE",
        text: "In a multi-homed system, how does the kernel determine which routing table to use for outgoing packets when multiple default gateways are configured?",
        options: [
            {text: "It selects the gateway with the lowest metric.", correct: true},
            {text: "It uses the first defined gateway.", correct: false},
            {text: "It randomly selects a gateway.", correct: false},
            {text: "It prioritizes the gateway based on interface speed", correct: false}
        ],
        rationale: "The correct answer is <b>It selects the gateway with the lowest metric.</b>. When multiple default gateways (0.0.0.0/0 routes) co-exist in the Linux routing table, the kernel evaluates their priority based on the metric value assigned to each interface path. A lower metric indicates a higher priority or lower logical cost, making it the preferred route for outbound traffic. Interface speed or random ordering do not dictate standard default route election unless explicit advanced bonding or multipath routing (ECMP) is configured.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-network.html' target='_blank'>📚 SUSE Docs: Advanced Network Configuration and Routing</a>"
    },
    {
        type: "SINGLE",
        text: "Which firewall-cmd sequence permanently allows inbound HTTPS traffic in the default zone and immediately activates the rule in the running firewall?",
        options: [
            {text: "firewall-cmd --permanent --add-service=https && firewall-cmd --reload", correct: true},
            {text: "firewall-cmd --add-service=https && firewall-cmd --save", correct: false},
            {text: "firewall-cmd --permanent --allow=443 && systemctl restart wicked", correct: false},
            {text: "firewall-cmd --enable-service=https --now", correct: false}
        ],
        rationale: "In <b>firewalld</b>, modifying the permanent configuration with <b>--permanent</b> does not affect the active runtime rules until <b>firewall-cmd --reload</b> is executed."
    },
    {
        type: "SINGLE",
        text: "On SLES 15 using Wicked, in which file do you define a persistent default gateway route (for example, 'default 192.168.1.1 - -') for the system?",
        options: [
            {text: "/etc/sysconfig/network/routes", correct: true},
            {text: "/etc/sysconfig/network/gateways", correct: false},
            {text: "/etc/wicked/routes.conf", correct: false},
            {text: "/etc/network/default-route", correct: false}
        ],
        rationale: "Wicked reads global persistent static routes and the default gateway from <b>/etc/sysconfig/network/routes</b> (or per-interface routes from <b>ifroute-&lt;interface&gt;</b>)."
    },
    {
        type: "MULTI",
        text: "Which two chronyc commands verify NTP synchronization status and inspect configured time sources on SLES 15? (Select 2 options)",
        options: [
            {text: "chronyc sources -v", correct: true},
            {text: "chronyc tracking", correct: true},
            {text: "chronyc status --ntp", correct: false},
            {text: "chronyc list-peers", correct: false}
        ],
        rationale: "<b>chronyc sources -v</b> lists all configured NTP servers with verbose column explanations and sync state, while <b>chronyc tracking</b> shows the system clock's current stratum, reference ID, and offset."
    },
    {
        type: "MATCHING",
        text: "Match each SLES 15 networking command to its exact function.",
        pairs: [
            {term: "wicked show all", def: "Displays the current operational state and IP addresses of all wicked-managed interfaces"},
            {term: "firewall-cmd --list-all", def: "Lists active services, ports, and interfaces configured in the default firewalld zone"},
            {term: "ip link set eth0 up", def: "Brings the eth0 network interface administratively online"},
            {term: "hostnamectl status", def: "Displays static, transient, and pretty hostname details along with OS metadata"}
        ],
        rationale: "These four commands form the core CLI toolkit for verifying interface state (<b>wicked</b> / <b>ip</b>), host identity (<b>hostnamectl</b>), and firewall rules (<b>firewall-cmd</b>) on SLES 15."
    }
]);
