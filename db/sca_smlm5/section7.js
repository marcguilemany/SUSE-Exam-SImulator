// =============================================================================
// 📚 SECTION 7: VIRTUALIZATION, CONTAINERS & IMAGE MANAGEMENT
// =============================================================================
// [💡 Topic Overview]
// This section covers managing KVM virtualization hosts and guests from SUSE
// Multi-Linux Manager 5, configuring Image Stores and Image Profiles, operating
// Container and OS Image Build Hosts, building and inspecting images, and
// performing CVE auditing across container and OS images.
// -----------------------------------------------------------------------------
//
// 🖥️ Virtualization Host Management
//    ├─ KVM/libvirt Entitlement & Virtual Host Managers (VHM)
//    ├─ VM Lifecycle Operations, Live Migration & Graphical Consoles
//    └─ Storage Pools & Virtual Networks
//
// 📦 Image Management Architecture
//    ├─ Image Stores (Container Registries & OS Image Stores)
//    └─ Image Profiles (Dockerfile & Kiwi)
//
// 🏗️ Build Hosts & Image Creation
//    ├─ Container Build Host & OS Image Build Host Entitlements
//    ├─ Building Container Images from Git/Dockerfiles
//    └─ Building OS Images with Kiwi
//
// 🔍 Image Inspection & Security
//    ├─ Inspecting Built & Imported Images
//    └─ CVE Auditing & Remediation for Container and OS Images
//
// =============================================================================
window.loadTopic("Virtualization, Containers & Image Management", [
    // --- VIRTUALIZATION HOST MANAGEMENT ---
    {
        type: "SINGLE",
        text: "Which add-on system type entitlement must be assigned to a Salt-managed SLES host in SUSE Multi-Linux Manager 5 to manage its KVM virtual machines, storage pools, and virtual networks directly from the Web UI?",
        options: [
            { text: "Virtualization Host", correct: true },
            { text: "Container Build Host", correct: false },
            { text: "Foreign", correct: false },
            { text: "Virtual Host Manager", correct: false }
        ],
        rationale: "The 'Virtualization Host' add-on system type enables libvirt-based KVM management on a Salt client, exposing the Virtualization tab (Guests, Storage, Networks) in the system's details page."
    },
    {
        type: "SINGLE",
        text: "After enabling the 'Virtualization Host' add-on system type on a registered SLES 15 Salt client in SUSE Multi-Linux Manager 5, what must be executed so that the required virtualization packages and libvirt configuration are automatically deployed to the host?",
        options: [
            { text: "Apply the Salt Highstate to the system", correct: true },
            { text: "Run spacewalk-repo-sync on the SMLM 5 server", correct: false },
            { text: "Restart the uyuni-server container with mgradm restart", correct: false },
            { text: "Register the host a second time with a new activation key", correct: false }
        ],
        rationale: "Enabling the Virtualization Host entitlement attaches the corresponding internal Salt states to the minion. Applying the Highstate installs and configures the required libvirt/KVM virtualization packages and services."
    },
    {
        type: "SINGLE",
        text: "What is the primary architectural difference between assigning the 'Virtualization Host' entitlement to a KVM host and configuring a 'Virtual Host Manager' (VHM) in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "Virtualization Host allows full lifecycle management of KVM guests via Salt/libvirt, whereas a VHM gathers host-to-guest inventory data from external hypervisors or cloud platforms for subscription matching", correct: true },
            { text: "A VHM is required to start and stop KVM guests, whereas Virtualization Host only collects read-only hardware inventory", correct: false },
            { text: "Virtualization Host only supports VMware vSphere, whereas VHM only supports local KVM hosts", correct: false },
            { text: "A VHM installs a Salt minion directly inside ESXi hypervisors, whereas Virtualization Host uses SSH without Salt", correct: false }
        ],
        rationale: "The Virtualization Host entitlement provides active management of KVM/Xen hosts via Salt and libvirt. A Virtual Host Manager (VHM) queries external hypervisor APIs (such as VMware vCenter, Kubernetes, or file-based inventories) to map virtual hosts and guests for Subscription Matching."
    },
    {
        type: "MULTI",
        text: "Which virtualization management capabilities are available under the 'Virtualization' tab of a KVM Virtualization Host in the SUSE Multi-Linux Manager 5 Web UI? (Select 3 options)",
        options: [
            { text: "Creating, starting, pausing, shutting down, and deleting virtual machines", correct: true },
            { text: "Managing libvirt storage pools and storage volumes", correct: true },
            { text: "Creating, starting, stopping, and modifying libvirt virtual networks", correct: true },
            { text: "Compiling custom Linux kernels directly inside the hypervisor BIOS", correct: false },
            { text: "Managing VMware vCenter ESXi cluster DRS rules", correct: false }
        ],
        rationale: "The Virtualization tab for a KVM Virtualization Host provides three core sub-tabs: Guests (VM lifecycle and console), Storage (libvirt storage pools and volumes), and Networks (libvirt virtual networks)."
    },
    {
        type: "SINGLE",
        text: "When creating a new KVM virtual machine from the SUSE Multi-Linux Manager 5 Web UI, how can an administrator automate the guest OS installation?",
        options: [
            { text: "By selecting an Auto-Installation Profile (AutoYaST or Kickstart) managed by Cobbler", correct: true },
            { text: "By uploading a Dockerfile to the Virtualization -> Guests tab", correct: false },
            { text: "By attaching a Prometheus Exporter Formula to the storage pool", correct: false },
            { text: "By configuring a Virtual Host Manager gatherer job", correct: false }
        ],
        rationale: "SMLM 5 integrates with Cobbler so that when creating a VM in the Web UI, you can choose an Auto-Installation Profile (AutoYaST for SUSE or Kickstart for RHEL/derivatives) to perform unattended OS installation."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to perform a live migration of a running KVM guest from Host A to Host B using the SUSE Multi-Linux Manager 5 Web UI. Which prerequisite is essential for live migration to succeed?",
        options: [
            { text: "Shared storage accessible at the same path on both hosts (or compatible storage setup) and network connectivity between the libvirt daemons", correct: true },
            { text: "Both KVM hosts must be powered off prior to initiating the live migration", correct: false },
            { text: "The guest operating system must have the Container Build Host entitlement", correct: false },
            { text: "Host A and Host B must belong to different SUSE Multi-Linux Manager organizations", correct: false }
        ],
        rationale: "Live migration moves a running VM's memory state over the network between libvirt hosts while keeping disk access consistent, requiring shared storage (such as NFS, iSCSI, or Ceph/RBD) mounted at matching paths and proper libvirt network/SSH/TLS connectivity."
    },
    {
        type: "SINGLE",
        text: "Which protocol(s) does the SUSE Multi-Linux Manager 5 Web UI support for opening an interactive graphical console to a KVM virtual machine directly in the browser?",
        options: [
            { text: "VNC and SPICE via WebSockets", correct: true },
            { text: "RDP over IPsec only", correct: false },
            { text: "Telnet over port 23", correct: false },
            { text: "X11 forwarding over SNMP", correct: false }
        ],
        rationale: "SMLM 5 uses a WebSocket proxy (such as websockify/noVNC and spice-html5) to render VNC and SPICE graphical consoles of KVM guests directly inside the browser."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, which tab within a Virtualization Host's details page allows you to inspect, start, stop, refresh, or create libvirt storage pools (such as directory, NFS, LVM, or iSCSI pools)?",
        options: [
            { text: "Virtualization -> Storage", correct: true },
            { text: "Virtualization -> Guests", correct: false },
            { text: "Hardware -> Block Devices", correct: false },
            { text: "Images -> Stores", correct: false }
        ],
        rationale: "The 'Virtualization -> Storage' sub-tab on a Virtualization Host displays all configured libvirt storage pools and their individual volumes, allowing administrators to create, refresh, start, stop, or delete pools and volumes."
    },
    {
        type: "SINGLE",
        text: "You need to attach a newly created KVM virtual machine directly to the physical LAN so it obtains an IP address from the corporate DHCP server. Which libvirt virtual network forwarding mode should be configured on the Virtualization Host?",
        options: [
            { text: "Bridge (connecting the VM to an existing host network bridge)", correct: true },
            { text: "Isolated (no external forwarding)", correct: false },
            { text: "NAT (Network Address Translation behind the host IP)", correct: false },
            { text: "Loopback-only", correct: false }
        ],
        rationale: "A bridged network attaches the VM's virtual NIC directly to a host bridge linked to the physical network interface, placing the VM on the same Layer 2 broadcast domain as the corporate DHCP server."
    },
    {
        type: "MULTI",
        text: "Which libvirt storage pool types can be configured when creating a new storage pool from the SUSE Multi-Linux Manager 5 Web UI? (Select 2 options)",
        options: [
            { text: "Directory (dir) backed by a local filesystem path", correct: true },
            { text: "Network Exported Directory (netfs / NFS)", correct: true },
            { text: "Docker Hub Container Registry", correct: false },
            { text: "AutoYaST XML Repository", correct: false }
        ],
        rationale: "Libvirt storage pools supported in SMLM 5 include Directory (dir), Network Exported Directory (netfs), Logical Volume (logical), iSCSI, Ceph RBD, and others—not container registries or AutoYaST repositories."
    },
    {
        type: "SINGLE",
        text: "What happens when you edit the vCPU count or memory allocation of a running KVM virtual machine in the SUSE Multi-Linux Manager 5 Web UI?",
        options: [
            { text: "Changes are saved to the persistent libvirt XML definition and may require a guest reboot/power cycle if hot-plug is not supported or exceeds maximum limits", correct: true },
            { text: "SMLM 5 automatically deletes the virtual machine and reinstalls the OS from scratch", correct: false },
            { text: "The changes are applied only to the Salt Master container, not the VM", correct: false },
            { text: "SMLM 5 immediately migrates the VM to an external public cloud", correct: false }
        ],
        rationale: "Modifying VM hardware parameters updates the libvirt domain configuration. Depending on whether the new values fit within current maximum vCPU/memory limits and guest hot-plug support, a full power cycle (shutdown and start) is often needed for the changes to take effect."
    },
    {
        type: "FILL",
        text: "Which Linux daemon runs on a KVM Virtualization Host and is queried by Salt modules in SUSE Multi-Linux Manager 5 to manage virtual machines, storage pools, and virtual networks?",
        answer: "libvirtd",
        validAnswers: ["libvirtd", "libvirt", "virtqemud"],
        rationale: "The libvirt daemon (libvirtd, or modular virtqemud in newer libvirt architectures) provides the virtualization management API that Salt's virt execution and state modules communicate with."
    },
    {
        type: "SINGLE",
        text: "You have a KVM Virtualization Host with an existing virtual network that is currently inactive and does not start when the host reboots. Which setting in the Virtualization -> Networks tab ensures the virtual network starts automatically on host boot?",
        options: [
            { text: "Autostart", correct: true },
            { text: "Persistent Live Migration", correct: false },
            { text: "PXE Boot Chain", correct: false },
            { text: "DHCP Relay Force", correct: false }
        ],
        rationale: "Enabling the 'Autostart' option on a libvirt virtual network (or storage pool) configures libvirt to automatically activate that network whenever the hypervisor host boots."
    },
    {
        type: "SINGLE",
        text: "When provisioning a KVM virtual machine in SUSE Multi-Linux Manager 5 using a pre-built disk image (such as a QCOW2 cloud or Kiwi OS image), which storage option is used for the VM's root disk?",
        options: [
            { text: "Selecting an existing volume or providing a source image URL/template to clone into the target storage pool", correct: true },
            { text: "Attaching a Dockerfile directly as /dev/vda", correct: false },
            { text: "Mounting the SMLM 5 PostgreSQL database volume inside the guest", correct: false },
            { text: "Creating a Virtual Host Manager of type 'File'", correct: false }
        ],
        rationale: "When creating a KVM VM from an existing image, SMLM 5 allows you to specify a source disk image (such as a QCOW2 image or OS image URL) to be cloned into a volume in the selected libvirt storage pool."
    },
    {
        type: "MULTI",
        text: "Which Virtual Host Manager (VHM) types are supported in SUSE Multi-Linux Manager 5 for gathering host-to-guest virtualization topologies? (Select 3 options)",
        options: [
            { text: "VMware (vCenter / ESXi)", correct: true },
            { text: "Kubernetes", correct: true },
            { text: "File (JSON inventory generated by virtual-host-gatherer)", correct: true },
            { text: "Docker Compose Local", correct: false },
            { text: "AutoYaST Cobbler Gatherer", correct: false }
        ],
        rationale: "SMLM 5 Virtual Host Managers support VMware, Kubernetes, Nutanix AHV, Amazon EC2, Azure, Google Compute Engine, and File-based inventories for tracking virtual hosts and guests."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct logical order to enable and use KVM Virtualization Host management on a newly registered SLES 15 Salt client in SUSE Multi-Linux Manager 5.",
        items: [
            "Open the Salt client's System Details -> Properties page in the SMLM 5 Web UI",
            "Select the 'Virtualization Host' add-on system type and save changes",
            "Apply the Salt Highstate to install and configure libvirt and KVM packages",
            "Navigate to the Virtualization tab to create storage pools, networks, and VMs"
        ],
        correct: [
            "Open the Salt client's System Details -> Properties page in the SMLM 5 Web UI",
            "Select the 'Virtualization Host' add-on system type and save changes",
            "Apply the Salt Highstate to install and configure libvirt and KVM packages",
            "Navigate to the Virtualization tab to create storage pools, networks, and VMs"
        ],
        rationale: "You first enable the Virtualization Host add-on entitlement on the Salt client's Properties page, then apply Highstate so Salt installs and configures the virtualization stack, and finally manage pools, networks, and guests via the Virtualization tab."
    },
    {
        type: "MATCHING",
        text: "Match each KVM Virtualization Host action in SUSE Multi-Linux Manager 5 with its exact behavior.",
        pairs: [
            { term: "Pause / Suspend", def: "Freezes VM execution in host RAM without powering off the guest OS" },
            { term: "Shutdown", def: "Sends a graceful ACPI or guest-agent signal to cleanly stop the guest OS" },
            { term: "Force Off", def: "Immediately terminates the VM process without waiting for guest OS shutdown" },
            { term: "Migrate", def: "Transfers a running or stopped guest to another managed KVM Virtualization Host" }
        ],
        rationale: "Each VM lifecycle action maps to a distinct libvirt operation: Pause freezes CPU execution in RAM, Shutdown requests clean OS halt, Force Off cuts power immediately, and Migrate moves the VM to a target host."
    },

    // --- IMAGE MANAGEMENT ARCHITECTURE (STORES & PROFILES) ---
    {
        type: "SINGLE",
        text: "Which two Image Store types are supported in the SUSE Multi-Linux Manager 5 Web UI under 'Images -> Stores'?",
        options: [
            { text: "Registry (Container Registry) and OS Image", correct: true },
            { text: "Docker Hub and AutoYaST", correct: false },
            { text: "Kubernetes and Libvirt", correct: false },
            { text: "Git and S3 Bucket", correct: false }
        ],
        rationale: "SMLM 5 supports two Image Store types: 'Registry' (for storing OCI/Docker container images in a container registry) and 'OS Image' (for storing Kiwi-built operating system images)."
    },
    {
        type: "FILL",
        text: "Specify the default directory path prefix on the SUSE Multi-Linux Manager 5 server where organization-specific OS Image Store directories are located.",
        answer: "/srv/www/os-images",
        validAnswers: ["/srv/www/os-images", "/srv/www/os-images/"],
        rationale: "SMLM 5 stores built OS images under /srv/www/os-images/<org_id>/ so they can be downloaded by Saltboot, PXE, or KVM provisioning workflows."
    },
    {
        type: "SINGLE",
        text: "When creating a Container Registry Image Store in SUSE Multi-Linux Manager 5 that requires authentication, what information must be provided in the Image Store configuration?",
        options: [
            { text: "Label, Registry URI (e.g., registry.example.com:5000/myorg), and optional username/password credentials", correct: true },
            { text: "Only the IP address of the Container Build Host", correct: false },
            { text: "The Salt Master private RSA key", correct: false },
            { text: "An OpenSCAP XCCDF profile path", correct: false }
        ],
        rationale: "A Registry Image Store requires a unique Label, the Registry URI (hostname, optional port, and repository namespace), and optional authentication credentials if the registry requires login."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, what is an 'Image Profile'?",
        options: [
            { text: "A reusable build definition that links an image type (Dockerfile or Kiwi), a Git source URL, an Activation Key, and a target Image Store", correct: true },
            { text: "A hardware sizing template specifying vCPU and RAM limits for KVM guests", correct: false },
            { text: "A firewalld zone profile applied to Container Build Hosts", correct: false },
            { text: "An OpenSCAP security benchmark for auditing running containers", correct: false }
        ],
        rationale: "An Image Profile defines how to build an image: its type (Dockerfile or Kiwi), the source Git repository/branch/directory, the Activation Key providing software channels, custom info values, and the target Image Store."
    },
    {
        type: "SINGLE",
        text: "Why do you associate an Activation Key with an Image Profile in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "To determine which SMLM 5 software channels and repositories are injected into the image build environment", correct: true },
            { text: "To automatically register every running container instance as a full Salt minion", correct: false },
            { text: "To encrypt the container registry password with AES-256", correct: false },
            { text: "To assign a static IPv4 address to the Container Build Host", correct: false }
        ],
        rationale: "The Activation Key linked to an Image Profile tells SMLM 5 which base and child software channels to expose to zypper/dnf/apt during the container or Kiwi OS image build, ensuring packages come from your managed channels."
    },
    {
        type: "MULTI",
        text: "Which two Image Types are available when creating a new Image Profile under 'Images -> Profiles' in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Dockerfile", correct: true },
            { text: "Kiwi", correct: true },
            { text: "AutoYaST", correct: false },
            { text: "Helm Chart", correct: false },
            { text: "Ansible Playbook", correct: false }
        ],
        rationale: "SMLM 5 Image Profiles support two image build technologies: 'Dockerfile' for building OCI/Docker container images and 'Kiwi' for building operating system images."
    },
    {
        type: "SINGLE",
        text: "When specifying a Git repository URL in an Image Profile in SUSE Multi-Linux Manager 5, how do you reference a specific branch and subdirectory containing the Dockerfile or Kiwi configuration?",
        options: [
            { text: "Using the syntax https://git.example.com/repo.git#<branch>:<subdirectory>", correct: true },
            { text: "Using the syntax https://git.example.com/repo.git?branch=<branch>&dir=<subdirectory>", correct: false },
            { text: "Uploading a ZIP file manually to /tmp on the Salt Master", correct: false },
            { text: "Putting the branch name inside the Image Store label", correct: false }
        ],
        rationale: "SMLM 5 follows the standard Git URL fragment notation (<repo_url>#<branch_or_tag>:<subdir>) to check out a specific branch or tag and locate the build description in a subdirectory."
    },
    {
        type: "SINGLE",
        text: "In a Dockerfile Image Profile, what is the purpose of 'Custom Info Values'?",
        options: [
            { text: "To attach custom key-value metadata to the Image Profile and resulting built images for organization, filtering, or labeling", correct: true },
            { text: "To override the Linux kernel command line of the Container Build Host", correct: false },
            { text: "To specify the PostgreSQL database password for SMLM 5", correct: false },
            { text: "To define the libvirt MAC address of a virtual machine", correct: false }
        ],
        rationale: "Custom Info Values allow administrators to tag Image Profiles and their resulting images with arbitrary organizational metadata (such as Owner, Environment, or Application Tier)."
    },
    {
        type: "SINGLE",
        text: "Can an Activation Key used in an Image Profile be configured with a Content Lifecycle Management (CLM) environment channel (e.g., Dev, Test, or Prod)?",
        options: [
            { text: "Yes, assigning a CLM environment channel to the Activation Key ensures images are built strictly against that frozen, promoted software version", correct: true },
            { text: "No, Image Profiles can only pull packages directly from the public internet", correct: false },
            { text: "No, CLM channels are incompatible with both Dockerfile and Kiwi builds", correct: false },
            { text: "Yes, but only for Red Hat Enterprise Linux hosts, not SLES", correct: false }
        ],
        rationale: "Pairing an Image Profile's Activation Key with a CLM environment channel guarantees reproducible, controlled image builds using the exact patched package set promoted to that lifecycle stage."
    },
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5 Image Management component with its primary role.",
        pairs: [
            { term: "Image Store", def: "Destination container registry or OS image HTTP directory storing built artifacts" },
            { term: "Image Profile", def: "Template linking source Git URL, build type, activation key, and target store" },
            { term: "Activation Key (in Profile)", def: "Supplies the managed software channels injected during the build process" },
            { term: "Build Host", def: "Dedicated Salt client that executes Dockerfile or Kiwi image builds" }
        ],
        rationale: "Image Management separates concerns across Image Stores (artifact storage), Image Profiles (build definitions), Activation Keys (software channel sources), and Build Hosts (execution engines)."
    },

    // --- BUILD HOST ENTITLEMENTS ---
    {
        type: "SINGLE",
        text: "Can a single SLES 15 Salt client simultaneously hold both the 'Container Build Host' and 'OS Image Build Host' add-on system types in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "Yes, provided the host has sufficient disk space, memory, and the required module channels assigned", correct: true },
            { text: "No, enabling one automatically revokes the other", correct: false },
            { text: "No, Container Build Hosts must run Windows Server", correct: false },
            { text: "Only if the host is also the SMLM 5 Server itself", correct: false }
        ],
        rationale: "Both add-on system types can be assigned to the same SLES Salt client if it has the necessary SUSE modules/channels (such as Containers Module and SUSE Manager Tools) and adequate CPU/RAM/storage resources, though dedicating separate hosts is often recommended in production."
    },
    {
        type: "SINGLE",
        text: "Why is it strongly recommended NOT to run image builds directly on the SUSE Multi-Linux Manager 5 server itself, and instead use dedicated Build Hosts?",
        options: [
            { text: "Image builds consume significant CPU, memory, and disk I/O and execute untrusted/custom build scripts, which should be isolated from the management server", correct: true },
            { text: "The SMLM 5 server does not have network access to software channels", correct: false },
            { text: "SMLM 5 requires Build Hosts to run exclusively on ARM64 architecture", correct: false },
            { text: "Salt states cannot execute on any Linux host running Podman", correct: false }
        ],
        rationale: "Dedicated Build Hosts isolate resource-intensive and potentially privileged build operations (Kiwi chroots, container builds) from the SMLM 5 server, preserving management server stability and security."
    },
    {
        type: "MULTI",
        text: "What prerequisites must be met before a SLES 15 system can successfully act as a Container Build Host in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "The system must be onboarded as a Salt client", correct: true },
            { text: "The Containers Module child channel (and SUSE Manager Client Tools) must be assigned", correct: true },
            { text: "The Container Build Host add-on system type must be enabled and Highstate applied", correct: true },
            { text: "The system must have an active VMware vCenter license", correct: false },
            { text: "The system must be registered as a Traditional (non-Salt) client", correct: false }
        ],
        rationale: "Container Build Hosts must be Salt clients with the Containers Module (for container runtime/build tools) and Client Tools channels assigned, followed by enabling the entitlement and applying Highstate."
    },
    {
        type: "SINGLE",
        text: "When you enable the 'OS Image Build Host' add-on system type on a SLES 15 Salt client and apply Highstate, what does SUSE Multi-Linux Manager 5 automatically install and configure on that host?",
        options: [
            { text: "Kiwi (python3-kiwi / kiwi-ng) and the required build dependencies, along with SSH/certificate trust for uploading built images", correct: true },
            { text: "A complete Kubernetes control plane with etcd", correct: false },
            { text: "The PostgreSQL reporting database for SMLM 5", correct: false },
            { text: "The Prometheus Alertmanager daemon", correct: false }
        ],
        rationale: "Applying Highstate to an OS Image Build Host installs Kiwi and its dependencies, and configures the host to pull build sources and upload finished OS images to the SMLM 5 OS Image Store."
    },
    {
        type: "SINGLE",
        text: "What is a common cause if an OS Image Build Host fails immediately during a Kiwi build with an error indicating it cannot find the 'kiwi' package during Highstate?",
        options: [
            { text: "The required SLES child channel containing Kiwi (such as the Development Tools or SUSE Manager Client Tools / Kiwi channel) is not assigned to the Build Host", correct: true },
            { text: "The Container Registry password has expired", correct: false },
            { text: "The SMLM 5 server is missing the Prometheus Formula", correct: false },
            { text: "The Build Host is missing a VNC graphical console", correct: false }
        ],
        rationale: "If the Build Host is not subscribed to the channels providing Kiwi and its dependencies, the Salt Highstate for the OS Image Build Host entitlement will fail to install the required packages."
    },
    {
        type: "SINGLE",
        text: "If your Container Registry uses a self-signed or private internal CA certificate (such as the SUSE Multi-Linux Manager CA), what must be configured on the Container Build Host so it can push built images securely?",
        options: [
            { text: "The registry's CA certificate must be trusted by the Build Host's system trust store and container daemon", correct: true },
            { text: "HTTPS must be disabled globally on the SMLM 5 server", correct: false },
            { text: "The Build Host must be rebooted into single-user mode", correct: false },
            { text: "The Salt Master key must be replaced with the registry's public key", correct: false }
        ],
        rationale: "Container build engines verify TLS certificates when pushing to HTTPS registries. Installing and updating the CA trust certificate (e.g., via /etc/pki/trust/anchors/ and update-ca-certificates or the registry certs.d directory) ensures trusted pushes."
    },
    {
        type: "FILL",
        text: "Which command-line tool is executed on an OS Image Build Host by SUSE Multi-Linux Manager 5 to build SUSE operating system images from an XML description?",
        answer: "kiwi-ng",
        validAnswers: ["kiwi-ng", "kiwi"],
        rationale: "SUSE uses KIWI Next Generation (kiwi-ng) on OS Image Build Hosts to build appliance, PXE, disk, and live OS images from Kiwi XML descriptions."
    },

    // --- BUILDING CONTAINER IMAGES FROM GIT / DOCKERFILES ---
    {
        type: "SINGLE",
        text: "During a Dockerfile container image build orchestrated by SUSE Multi-Linux Manager 5, how does the build process ensure that `zypper install` inside the Dockerfile pulls packages from your SMLM 5 channels rather than the public internet?",
        options: [
            { text: "SMLM 5 dynamically generates a temporary repository configuration using the Image Profile's Activation Key and injects it into the build context via Salt", correct: true },
            { text: "The administrator must hardcode SMLM 5 admin credentials inside the Dockerfile ENV lines", correct: false },
            { text: "SMLM 5 rewrites the Linux kernel routing table on the Container Build Host to redirect all port 80 traffic", correct: false },
            { text: "Dockerfiles automatically connect to PostgreSQL on port 5432 to download RPMs", correct: false }
        ],
        rationale: "Before invoking the container build, SMLM 5 generates a repository definition (e.g., susemanager:dockerbuild.repo) mapped to the Activation Key's channels and injects it into the build context, then cleans up the temporary repository configuration afterward."
    },
    {
        type: "SINGLE",
        text: "When building a container image in SUSE Multi-Linux Manager 5, what does the 'Version' field in the 'Images -> Build' screen control?",
        options: [
            { text: "The image tag (such as 'latest' or '1.2.0') applied when pushing the built container image to the Image Store registry", correct: true },
            { text: "The version of Salt installed on the Container Build Host", correct: false },
            { text: "The PostgreSQL schema version on the SMLM 5 server", correct: false },
            { text: "The libvirt XML specification version", correct: false }
        ],
        rationale: "In container image builds, the Version field specifies the tag (defaulting to 'latest' if unchanged) under which the image is tagged and pushed to the target Container Registry."
    },
    {
        type: "MULTI",
        text: "What happens automatically after a Container Build Host finishes building a container image in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "The built container image is pushed to the configured target Container Registry Image Store", correct: true },
            { text: "SMLM 5 automatically schedules an image inspection to inventory installed packages and patches inside the image", correct: true },
            { text: "SMLM 5 deploys the container to every registered SLES server in the organization", correct: false },
            { text: "The Container Build Host is automatically deleted from SMLM 5", correct: false }
        ],
        rationale: "After building the container image, the Build Host pushes it to the configured Registry Image Store, and SMLM 5 runs an inspection step to record the image's packages, OS release, and patch/CVE metadata."
    },
    {
        type: "ORDER",
        text: "Arrange the workflow for building and publishing a container image in SUSE Multi-Linux Manager 5 in the correct sequence.",
        items: [
            "Prepare a Salt client with the Container Build Host entitlement and apply Highstate",
            "Create a Container Registry Image Store under Images -> Stores",
            "Create a Dockerfile Image Profile linking the Git repository, Activation Key, and Image Store",
            "Trigger the build under Images -> Build by selecting the profile, version tag, and Build Host"
        ],
        correct: [
            "Prepare a Salt client with the Container Build Host entitlement and apply Highstate",
            "Create a Container Registry Image Store under Images -> Stores",
            "Create a Dockerfile Image Profile linking the Git repository, Activation Key, and Image Store",
            "Trigger the build under Images -> Build by selecting the profile, version tag, and Build Host"
        ],
        rationale: "First you prepare the Container Build Host, then define the destination Registry Image Store, next create the Dockerfile Image Profile referencing the store and channels, and finally execute the build."
    },

    // --- BUILDING OS IMAGES WITH KIWI ---
    {
        type: "SINGLE",
        text: "When building a Kiwi OS image in SUSE Multi-Linux Manager 5, how does the Kiwi build obtain its RPM packages from the SMLM 5 server?",
        options: [
            { text: "SMLM 5 passes the software channel URLs associated with the Image Profile's Activation Key directly to kiwi-ng via Salt", correct: true },
            { text: "The Build Host copies RPMs directly from /var/cache/zypp on the SMLM 5 host via USB", correct: false },
            { text: "Kiwi downloads packages exclusively from openSUSE Tumbleweed mirrors", correct: false },
            { text: "The administrator must manually copy every RPM into the Git repository", correct: false }
        ],
        rationale: "Salt's kiwi_os_image build module passes the repository URLs from the profile's Activation Key (including temporary auth tokens) to kiwi-ng, overriding or supplementing the repositories in config.xml."
    },
    {
        type: "MULTI",
        text: "Which common use cases are supported by Kiwi OS images built in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Deploying immutable or diskless POS/edge terminals via Saltboot (SUSE Manager for Retail)", correct: true },
            { text: "Provisioning pre-configured QCOW2 or raw virtual machine disk images for KVM", correct: true },
            { text: "Creating standardized PXE-bootable OS images for bare-metal deployment", correct: true },
            { text: "Running as sidecar containers inside a Kubernetes Pod without a kernel", correct: false },
            { text: "Replacing the SMLM 5 PostgreSQL database engine", correct: false }
        ],
        rationale: "Kiwi builds complete operating system images including PXE/Saltboot images for terminals/bare metal, QCOW2/raw disk images for KVM/cloud VMs, and ISO/OEM appliances."
    },
    {
        type: "SINGLE",
        text: "What happens to the version number of a Kiwi OS image built in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "It is read from the <version> element in the Kiwi XML description (and incremented/tracked as build revisions in SMLM 5)", correct: true },
            { text: "It is always hardcoded to 0.0.1 and cannot be changed", correct: false },
            { text: "It is automatically set to the Build Host's Linux kernel version", correct: false },
            { text: "It is generated randomly as a UUID string", correct: false }
        ],
        rationale: "For Kiwi OS images, the image version is defined inside the Kiwi XML description (<preferences><version>X.Y.Z</version></preferences>), while SMLM 5 also tracks sequential build revision numbers."
    },
    {
        type: "SINGLE",
        text: "After a Kiwi OS image build succeeds on an OS Image Build Host, how does the finished image become available in the SUSE Multi-Linux Manager 5 OS Image Store?",
        options: [
            { text: "The Build Host automatically collects and transfers the built image bundle and metadata to /srv/www/os-images/<org_id>/ on the SMLM 5 server", correct: true },
            { text: "The administrator must manually SCP the tarball from the Build Host into the PostgreSQL container", correct: false },
            { text: "The image stays permanently only in /tmp on the Build Host", correct: false },
            { text: "It is pushed to Docker Hub as a public layer", correct: false }
        ],
        rationale: "SMLM 5 orchestrates the transfer of the completed Kiwi OS image (plus its checksum and package manifest) from the OS Image Build Host to the SMLM 5 server's /srv/www/os-images/<org_id>/ directory."
    },
    {
        type: "FILL",
        text: "What is the standard name of the primary XML configuration file used in a Kiwi OS image source repository?",
        answer: "config.xml",
        validAnswers: ["config.xml", "*.kiwi"],
        rationale: "Kiwi image descriptions conventionally use config.xml (or <imagename>.kiwi) at the root of the image description directory."
    },
    {
        type: "ORDER",
        text: "Order the phases executed by SUSE Multi-Linux Manager 5 during a Kiwi OS image build.",
        items: [
            "Salt clones the Kiwi description from the Git repository onto the OS Image Build Host",
            "kiwi-ng prepares the chroot and installs RPMs from the Activation Key's SMLM 5 channels",
            "kiwi-ng packages the resulting OS image and generates package/metadata manifests",
            "The built OS image is uploaded to the SMLM 5 OS Image Store and registered in Images -> Image List"
        ],
        correct: [
            "Salt clones the Kiwi description from the Git repository onto the OS Image Build Host",
            "kiwi-ng prepares the chroot and installs RPMs from the Activation Key's SMLM 5 channels",
            "kiwi-ng packages the resulting OS image and generates package/metadata manifests",
            "The built OS image is uploaded to the SMLM 5 OS Image Store and registered in Images -> Image List"
        ],
        rationale: "A Kiwi build progresses from fetching the Git sources, preparing/installing packages via kiwi-ng, creating the final image and metadata, and uploading it to the SMLM 5 OS Image Store."
    },

    // --- INSPECTING BUILT & IMPORTED IMAGES ---
    {
        type: "SINGLE",
        text: "Can SUSE Multi-Linux Manager 5 inspect and audit a container image that was NOT built by SMLM 5 (for example, an image built by an external CI/CD pipeline and pushed to your registry)?",
        options: [
            { text: "Yes, by using 'Images -> Image List -> Import' to specify the Image Store, image name, tag, and Build Host to inspect it", correct: true },
            { text: "No, SMLM 5 can only inspect images built via its own Images -> Build page", correct: false },
            { text: "Only if the external CI/CD server is converted into a KVM Virtualization Host", correct: false },
            { text: "Only by manually importing the container's /var/lib/rpm database via SQL", correct: false }
        ],
        rationale: "The 'Import' feature in 'Images -> Image List' allows SMLM 5 to pull an externally built image from a registered Image Store onto a Build Host, inspect its packages, and track its patch and CVE status."
    },
    {
        type: "MULTI",
        text: "What detailed information is displayed when you click on an inspected container or OS image in 'Images -> Image List' in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Installed packages and their exact versions", correct: true },
            { text: "Applicable security, bugfix, and enhancement patches", correct: true },
            { text: "Build status, build host, profile details, and Salt build/inspection logs", correct: true },
            { text: "Real-time CPU temperature of the container's host motherboard", correct: false },
            { text: "Live SSH terminal access directly into the stopped image tarball", correct: false }
        ],
        rationale: "The image details page displays Overview (profile, store, revision, checksum, build/inspect logs), Patches (applicable errata), Packages (full package manifest), and Runtime Instances (for containers detected in clusters)."
    },
    {
        type: "SINGLE",
        text: "A container image build in SUSE Multi-Linux Manager 5 fails with a red 'Build Failed' status in 'Images -> Image List'. Where should you look first in the Web UI to diagnose the exact Dockerfile or zypper error?",
        options: [
            { text: "Click the image's status/details page and review the Build Log / Salt action execution output", correct: true },
            { text: "Open Audit -> Subscription Matching -> Messages", correct: false },
            { text: "Inspect Virtualization -> Networks on the Salt Master", correct: false },
            { text: "Check Admin -> Manager Configuration -> Cobbler", correct: false }
        ],
        rationale: "Clicking on the failed image entry or its associated Salt action in the Event History displays the full build output and Salt state trace, including exact zypper or Dockerfile command errors."
    },
    {
        type: "SINGLE",
        text: "When a Kubernetes Virtual Host Manager (VHM) is configured in SUSE Multi-Linux Manager 5, what additional visibility does SMLM 5 provide on an inspected container image's details page?",
        options: [
            { text: "It shows running container instances (Pods/clusters) using that image digest and whether they are consistent with the latest audited build", correct: true },
            { text: "It automatically scales Kubernetes Deployments based on CPU load", correct: false },
            { text: "It replaces the Kubernetes API server with Salt-API", correct: false },
            { text: "It converts Kubernetes Pods into KVM virtual machines", correct: false }
        ],
        rationale: "By correlating image digests gathered by the Kubernetes VHM with inspected images in Image List, SMLM 5 tracks where images are running in production clusters and flags outdated or inconsistent instances."
    },
    {
        type: "FILL",
        text: "In the SUSE Multi-Linux Manager 5 Web UI, which button on the 'Images -> Image List' page is used to register and inspect an externally built container image from an existing Image Store?",
        answer: "Import",
        validAnswers: ["Import", "Import Image"],
        rationale: "Clicking 'Import' on the 'Images -> Image List' page lets you specify an Image Store, image path, version/tag, and Build Host to inspect an externally built container image."
    },
    {
        type: "MATCHING",
        text: "Match each Image Details tab in SUSE Multi-Linux Manager 5 with the information it provides.",
        pairs: [
            { term: "Overview", def: "Displays image type, checksum, store URI, build status, and custom info" },
            { term: "Patches", def: "Lists security, bugfix, and enhancement errata applicable to the image" },
            { term: "Packages", def: "Shows the complete inventory of RPM or DEB packages installed inside the image" },
            { term: "Runtime", def: "Tracks active container instances matching the image across monitored clusters" }
        ],
        rationale: "The Image Details view organizes inspected metadata into Overview, Patches, Packages, and Runtime tabs for comprehensive lifecycle and security tracking."
    },

    // --- CVE AUDITING ON CONTAINER & OS IMAGES ---
    {
        type: "SINGLE",
        text: "Where in the SUSE Multi-Linux Manager 5 Web UI can you check whether your built or imported container images and OS images are affected by a specific CVE identifier?",
        options: [
            { text: "Audit -> CVE Audit", correct: true },
            { text: "Images -> Stores", correct: false },
            { text: "Admin -> Setup Wizard", correct: false },
            { text: "Home -> User Account", correct: false }
        ],
        rationale: "The 'Audit -> CVE Audit' tool evaluates both registered systems and inspected container/OS images against a given CVE identifier, showing whether each image is affected or patched."
    },
    {
        type: "SINGLE",
        text: "When 'Audit -> CVE Audit' reports that a container image is 'Affected, patches available in assigned channels', what is the recommended remediation workflow in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "Rebuild the Image Profile (which pulls the updated patched packages from the assigned channels) and redeploy containers from the new image", correct: true },
            { text: "Apply patches live inside the read-only container registry layer using zypper patch", correct: false },
            { text: "Run spacewalk-report --fix-cve on the SMLM 5 server", correct: false },
            { text: "Delete the Image Store and disable CVE auditing", correct: false }
        ],
        rationale: "Container and OS images are immutable artifacts; you cannot patch them in place like a traditional server. Remediation requires rebuilding the Image Profile against updated channels (producing a new patched revision) and redeploying."
    },
    {
        type: "MULTI",
        text: "Why is it important to enable 'Rebuild' on an Image Profile after promoting a new Content Lifecycle Management (CLM) filter version that includes critical security patches? (Select 2 options)",
        options: [
            { text: "Existing images in the Image Store remain frozen at their previous package versions until a new build is executed", correct: true },
            { text: "Rebuilding generates a new inspected image revision that updates its CVE Audit status to Patched", correct: true },
            { text: "Rebuilding automatically reboots all KVM Virtualization Hosts in the datacenter", correct: false },
            { text: "Rebuilding deletes all previous CLM environment channels", correct: false }
        ],
        rationale: "Promoting a CLM environment updates the software channels, but immutable images must be rebuilt to incorporate the newly promoted packages and pass CVE audits."
    },
    {
        type: "SINGLE",
        text: "If an externally built container image imported into SUSE Multi-Linux Manager 5 is based on a base OS whose software channels are NOT synced to SMLM 5, how will CVE auditing behave for that image?",
        options: [
            { text: "SMLM 5 cannot accurately determine patch availability for packages whose channels and errata metadata are not present on the SMLM 5 server", correct: true },
            { text: "SMLM 5 automatically downloads the missing OS ISO from the internet and compiles patches", correct: false },
            { text: "SMLM 5 marks the image as 'Patched' for all CVEs by default", correct: false },
            { text: "SMLM 5 deletes the image from the external Container Registry", correct: false }
        ],
        rationale: "CVE auditing in SMLM 5 compares an image's inspected package inventory against the errata/patch metadata synced into SMLM 5 channels. Without the corresponding channels synced, patch status cannot be resolved."
    },
    {
        type: "FILL",
        text: "In SUSE Multi-Linux Manager 5, which Taskomatic schedule name is responsible for updating the CVE audit data used to evaluate both systems and images?",
        answer: "cve-server-channels-default",
        validAnswers: ["cve-server-channels-default"],
        rationale: "The 'cve-server-channels-default' Taskomatic schedule runs nightly (and can be triggered manually under Admin -> Task Schedules) to refresh CVE audit data."
    },
    {
        type: "MULTI",
        text: "Which parameters must be configured when creating a Dockerfile Image Profile under 'Images -> Profiles' in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Profile Label and Image Type (Dockerfile)", correct: true },
            { text: "Target Container Registry Image Store", correct: true },
            { text: "Git Repository URL (and optional branch/subdirectory) containing the Dockerfile", correct: true },
            { text: "Libvirt Storage Pool UUID", correct: false },
            { text: "OpenSCAP OVAL Benchmark Path", correct: false }
        ],
        rationale: "A Dockerfile Image Profile requires a unique Label, Image Type set to Dockerfile, a Target Image Store (Container Registry), and the Git URL pointing to the Dockerfile source (plus an optional Activation Key)."
    },
    {
        type: "SINGLE",
        text: "You rebuild a container image from an Image Profile in SUSE Multi-Linux Manager 5 using the same 'latest' tag to remediate a critical OpenSSL CVE. How does SMLM 5 track the previous and new builds in 'Images -> Image List'?",
        options: [
            { text: "It increments the build Revision number so administrators can track the latest build alongside its updated inspection and patch status", correct: true },
            { text: "It refuses to build any image with the same tag twice", correct: false },
            { text: "It deletes the Image Profile after the first build completes", correct: false },
            { text: "It converts the container image into a Kiwi OS image", correct: false }
        ],
        rationale: "SMLM 5 increments the Revision number for each build of an Image Profile, allowing you to trace rebuilds even when overwriting a mutable tag like 'latest'."
    },
    {
        type: "MULTI",
        text: "Which statements are true regarding CVE auditing of Kiwi OS images in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Kiwi OS images built by SMLM 5 are automatically inspected so their installed packages can be evaluated in Audit -> CVE Audit", correct: true },
            { text: "CVE Audit results can be filtered to display affected images and exported to CSV", correct: true },
            { text: "Kiwi OS images cannot be audited for CVEs until they are deployed to at least 10 physical hosts", correct: false },
            { text: "CVE Audit automatically re-flashes all POS terminals immediately upon detecting a vulnerability", correct: false }
        ],
        rationale: "Built Kiwi OS images have their package manifests inspected and stored in SMLM 5, making them directly auditable in Audit -> CVE Audit with full filtering and CSV export support."
    },
    {
        type: "MATCHING",
        text: "Match each Image Management troubleshooting scenario in SUSE Multi-Linux Manager 5 with its most likely root cause.",
        pairs: [
            { term: "Container push fails with x509 unknown authority", def: "Container Build Host does not trust the registry CA certificate" },
            { term: "Kiwi build fails with missing repository packages", def: "Image Profile Activation Key lacks required child channels" },
            { term: "Build Host missing from Images -> Build dropdown", def: "Required Build Host entitlement is not enabled or Highstate not applied" },
            { term: "CVE Audit shows outdated status for new image", def: "The cve-server-channels-default Taskomatic job has not run since channel sync" }
        ],
        rationale: "Troubleshooting image workflows typically centers on registry TLS trust, Activation Key channel assignments, Build Host entitlements/Highstate, and CVE audit Taskomatic refresh schedules."
    },
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5 Virtualization and Image concept with the underlying technology it uses.",
        pairs: [
            { term: "KVM Virtualization Host", def: "Manages guests, pools, and networks via libvirt and Salt virt modules" },
            { term: "Container Build Host", def: "Builds OCI/Docker images from Git Dockerfiles using container build tools" },
            { term: "OS Image Build Host", def: "Creates PXE, QCOW2, and appliance OS images using kiwi-ng" },
            { term: "VM Graphical Console", def: "Provides browser-based VNC or SPICE access via WebSockets" }
        ],
        rationale: "SMLM 5 integrates libvirt for KVM hosts, OCI/Docker tooling for container builds, kiwi-ng for OS image builds, and WebSocket-proxied VNC/SPICE for browser consoles."
    },
    {
        type: "ORDER",
        text: "Put the steps in the correct sequence to remediate a critical CVE discovered in a production container image managed by SUSE Multi-Linux Manager 5.",
        items: [
            "Identify the affected container image using Audit -> CVE Audit",
            "Sync updated security patches and promote the CLM environment linked to the Image Profile's Activation Key",
            "Trigger a rebuild of the Image Profile under Images -> Build to create a patched image revision",
            "Verify the new image revision shows Patched in Audit -> CVE Audit and redeploy workloads"
        ],
        correct: [
            "Identify the affected container image using Audit -> CVE Audit",
            "Sync updated security patches and promote the CLM environment linked to the Image Profile's Activation Key",
            "Trigger a rebuild of the Image Profile under Images -> Build to create a patched image revision",
            "Verify the new image revision shows Patched in Audit -> CVE Audit and redeploy workloads"
        ],
        rationale: "Container CVE remediation follows an immutable lifecycle: detect via CVE Audit, update/promote channels, rebuild the image profile, verify the new revision's audit status, and redeploy."
    },
    {
        type: "FILL",
        text: "Which add-on system type entitlement name is assigned to a Salt client dedicated to building Docker/OCI container images in SUSE Multi-Linux Manager 5?",
        answer: "Container Build Host",
        validAnswers: ["Container Build Host"],
        rationale: "Assigning the 'Container Build Host' add-on system type (followed by applying Highstate) prepares a Salt client to build and inspect container images."
    },
    {
        type: "FILL",
        text: "Which add-on system type entitlement name is assigned to a Salt client dedicated to building Kiwi operating system images in SUSE Multi-Linux Manager 5?",
        answer: "OS Image Build Host",
        validAnswers: ["OS Image Build Host"],
        rationale: "Assigning the 'OS Image Build Host' add-on system type (followed by applying Highstate) installs kiwi-ng and configures the client to build OS images."
    }
]);
