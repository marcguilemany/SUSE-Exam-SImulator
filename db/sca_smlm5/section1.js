// =============================================================================
// SECTION 1: SMLM 5 ARCHITECTURE & CONTAINERIZED DEPLOYMENT
// =============================================================================
// [Topic Overview]
// This section covers SUSE Multi-Linux Manager 5.0 containerized architecture,
// Podman and Kubernetes deployments, Server/Proxy/Hub roles, mgradm/mgrctl/mgrpxy
// CLI tools, persistent storage volumes, network ports, PostgreSQL options,
// hardware sizing, and migration from SUSE Manager 4.3.
// -----------------------------------------------------------------------------
//
// 1. Containerized Architecture (SLE Micro / Podman / Kubernetes & Helm)
// 2. Infrastructure Roles (Server, Proxy, Hub & Inter-Server Sync)
// 3. Container Lifecycle & Administration (mgradm, mgrctl, mgrpxy)
// 4. Persistent Storage Volumes & External Disks (mgr-storage-server)
// 5. Network Ports, Firewall & PostgreSQL (Embedded vs External)
// 6. Hardware Sizing & Migration from SUSE Manager 4.3 to SMLM 5.0
//
// =============================================================================
window.loadTopic("SMLM 5 Architecture & Containerized Deployment", [
    // --- SINGLE CHOICE (35 questions) ---
    {
        type: "SINGLE",
        text: "What is the primary architectural change introduced in SUSE Multi-Linux Manager 5.0 compared to SUSE Manager 4.3?",
        options: [
            { text: "The SMLM Server and Proxy services are deployed as OCI containers on an immutable host OS such as SLE Micro.", correct: true },
            { text: "Salt has been completely replaced by Ansible as the default configuration management engine.", correct: false },
            { text: "PostgreSQL has been replaced by MariaDB as the default backend database.", correct: false },
            { text: "The Web UI is no longer included and all administration must be performed via spacecmd.", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager 5.0 transitions from a traditional RPM-based installation on SLES to a containerized deployment running on Podman (typically on SLE Micro) or Kubernetes."
    },
    {
        type: "SINGLE",
        text: "Which command-line utility is used on the container host to install, upgrade, start, stop, and manage the lifecycle of the SUSE Multi-Linux Manager 5.0 Server container?",
        options: [
            { text: "mgradm", correct: true },
            { text: "mgrctl", correct: false },
            { text: "mgrpxy", correct: false },
            { text: "yast2 susemanager_setup", correct: false }
        ],
        rationale: "mgradm is the host-level administration tool for installing, upgrading, migrating, backing up, and managing the SMLM Server container lifecycle."
    },
    {
        type: "SINGLE",
        text: "An administrator needs to execute a command such as 'spacecmd' or 'salt-key' inside the running SMLM 5.0 Server container from the SLE Micro host. Which tool should they use?",
        options: [
            { text: "mgrctl", correct: true },
            { text: "mgradm", correct: false },
            { text: "mgrpxy", correct: false },
            { text: "transactional-update", correct: false }
        ],
        rationale: "mgrctl is specifically designed to interact with the running SMLM Server container, providing subcommands such as 'mgrctl exec', 'mgrctl term', and 'mgrctl cp'."
    },
    {
        type: "SINGLE",
        text: "Which command opens an interactive Bash shell directly inside the running SUSE Multi-Linux Manager 5.0 Server container?",
        options: [
            { text: "mgrctl term", correct: true },
            { text: "mgradm shell", correct: false },
            { text: "mgrctl login", correct: false },
            { text: "podman attach uyuni-server", correct: false }
        ],
        rationale: "'mgrctl term' opens an interactive terminal session inside the SMLM Server container without needing to manually specify podman exec flags or container names."
    },
    {
        type: "SINGLE",
        text: "You need to copy a custom SSL certificate file named 'corp-ca.crt' from the SLE Micro host's '/root/' directory into '/tmp/' inside the SMLM Server container. Which command accomplishes this?",
        options: [
            { text: "mgrctl cp /root/corp-ca.crt server:/tmp/", correct: true },
            { text: "mgradm copy /root/corp-ca.crt /tmp/", correct: false },
            { text: "mgrctl exec cp /root/corp-ca.crt /tmp/", correct: false },
            { text: "scp /root/corp-ca.crt uyuni-server:/tmp/", correct: false }
        ],
        rationale: "'mgrctl cp' copies files between the container host and the server container using the 'server:' prefix to designate paths inside the container."
    },
    {
        type: "SINGLE",
        text: "Which systemd service unit on a Podman-based SLE Micro host manages the SUSE Multi-Linux Manager 5.0 Server container?",
        options: [
            { text: "uyuni-server.service", correct: true },
            { text: "spacewalk.service", correct: false },
            { text: "smlm-pod.service", correct: false },
            { text: "salt-master.service", correct: false }
        ],
        rationale: "When deployed with 'mgradm install podman', the server container is managed by systemd through the 'uyuni-server.service' unit."
    },
    {
        type: "SINGLE",
        text: "What is the primary purpose of deploying a SUSE Multi-Linux Manager Proxy in a remote branch office?",
        options: [
            { text: "To cache software packages locally via Squid and broker Salt communication, reducing WAN bandwidth usage.", correct: true },
            { text: "To host a full read-write replica of the PostgreSQL database for active-active high availability.", correct: false },
            { text: "To replace the SMLM Server Web UI for local branch administrators.", correct: false },
            { text: "To synchronize software channels directly from the SUSE Customer Center without a parent SMLM Server.", correct: false }
        ],
        rationale: "A SMLM Proxy caches RPM/DEB packages via Squid and forwards Salt and HTTP/HTTPS client traffic to the parent SMLM Server, conserving WAN bandwidth without maintaining its own PostgreSQL database."
    },
    {
        type: "SINGLE",
        text: "Which host utility is used to deploy and manage a containerized SUSE Multi-Linux Manager 5.0 Proxy?",
        options: [
            { text: "mgrpxy", correct: true },
            { text: "mgradm", correct: false },
            { text: "mgrctl", correct: false },
            { text: "configure-proxy.sh", correct: false }
        ],
        rationale: "In SMLM 5.0, 'mgrpxy' replaces the legacy 'configure-proxy.sh' script to deploy, upgrade, and manage containerized Proxy pods on Podman or Kubernetes."
    },
    {
        type: "SINGLE",
        text: "Before running 'mgrpxy install podman config.tar.gz' on a Proxy host, where is the 'config.tar.gz' archive generated?",
        options: [
            { text: "On the parent SMLM Server via the Web UI or container CLI tools.", correct: true },
            { text: "Automatically by SUSE Customer Center during host registration.", correct: false },
            { text: "Locally on the Proxy host by running 'mgr-storage-proxy'.", correct: false },
            { text: "Inside the SLE Micro Combustion script during first boot.", correct: false }
        ],
        rationale: "The Proxy configuration archive (config.tar.gz), containing SSL certificates, parent FQDN, and proxy settings, is generated on the parent SMLM Server and transferred to the Proxy host."
    },
    {
        type: "SINGLE",
        text: "Which persistent container volume stores synchronized software channel repositories, RPM/DEB packages, and AutoYaST/Cobbler distributions in SMLM 5.0?",
        options: [
            { text: "/var/spacewalk (var-spacewalk)", correct: true },
            { text: "/var/lib/pgsql (var-pgsql)", correct: false },
            { text: "/etc/sysconfig (etc-sysconfig)", correct: false },
            { text: "/var/log (var-log)", correct: false }
        ],
        rationale: "The 'var-spacewalk' volume mapped to '/var/spacewalk' inside the container holds all synced software packages, repository metadata, Cobbler distributions, and OS images."
    },
    {
        type: "SINGLE",
        text: "Which dedicated storage volume holds the embedded PostgreSQL database files for SUSE Multi-Linux Manager 5.0?",
        options: [
            { text: "/var/lib/pgsql (var-pgsql)", correct: true },
            { text: "/var/spacewalk (var-spacewalk)", correct: false },
            { text: "/var/cache/rhn (var-cache)", correct: false },
            { text: "/srv/www/htdocs (srv-www)", correct: false }
        ],
        rationale: "PostgreSQL database data files reside in the 'var-pgsql' persistent volume mounted at '/var/lib/pgsql' inside the container."
    },
    {
        type: "SINGLE",
        text: "Which command-line tool prepares and mounts dedicated external block devices for container volumes and PostgreSQL storage on a SLE Micro host prior to installing SMLM 5.0?",
        options: [
            { text: "mgr-storage-server", correct: true },
            { text: "mgradm storage init", correct: false },
            { text: "yast2 partitioner", correct: false },
            { text: "podman volume format", correct: false }
        ],
        rationale: "'mgr-storage-server <storage_disk> [<database_disk>]' formats and configures dedicated XFS storage volumes for '/var/lib/containers/storage/volumes' and optionally for PostgreSQL."
    },
    {
        type: "SINGLE",
        text: "Which TCP ports must be open on the SMLM Server firewall to allow Salt minions to receive commands and return results via ZeroMQ?",
        options: [
            { text: "4505 and 4506", correct: true },
            { text: "80 and 443", correct: false },
            { text: "5432 and 5433", correct: false },
            { text: "22 and 69", correct: false }
        ],
        rationale: "Salt uses TCP port 4505 for the Salt Master publisher interface and TCP port 4506 for the Salt Master request/return server."
    },
    {
        type: "SINGLE",
        text: "Which port is used by default for PostgreSQL database connections when connecting SMLM 5.0 to an external PostgreSQL server?",
        options: [
            { text: "TCP 5432", correct: true },
            { text: "TCP 3306", correct: false },
            { text: "TCP 4505", correct: false },
            { text: "TCP 8080", correct: false }
        ],
        rationale: "PostgreSQL listens on TCP port 5432 by default for client connections from the SMLM Server application."
    },
    {
        type: "SINGLE",
        text: "A SUSE support engineer requests a diagnostic bundle from your containerized SMLM 5.0 Server. Which command collects supportconfig information from both the container host and the running SMLM container?",
        options: [
            { text: "mgradm support config", correct: true },
            { text: "mgrctl exec supportconfig", correct: false },
            { text: "supportconfig -R /var/spacewalk", correct: false },
            { text: "mgradm logs --export", correct: false }
        ],
        rationale: "'mgradm support config' invokes supportconfig on the host and inside the SMLM Server container, combining both outputs into a single tarball for SUSE Support."
    },
    {
        type: "SINGLE",
        text: "What is the minimum recommended RAM requirement for a SUSE Multi-Linux Manager 5.0 Server in a basic or test deployment?",
        options: [
            { text: "16 GB RAM", correct: true },
            { text: "4 GB RAM", correct: false },
            { text: "8 GB RAM", correct: false },
            { text: "64 GB RAM", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager 5.0 requires a minimum of 16 GB RAM (and 4 CPU cores) for a test/small server, with 32 GB RAM or more recommended for production deployments."
    },
    {
        type: "SINGLE",
        text: "Why is an in-place OS upgrade from SUSE Manager 4.3 (on SLES 15 SP4) to SUSE Multi-Linux Manager 5.0 NOT supported?",
        options: [
            { text: "Because SMLM 5.0 runs as a containerized workload on SLE Micro rather than native RPM packages on SLES.", correct: true },
            { text: "Because SMLM 5.0 does not support migrating existing Salt minion keys.", correct: false },
            { text: "Because SMLM 5.0 cannot read PostgreSQL databases created in SUSE Manager 4.3.", correct: false },
            { text: "Because SUSE Manager 4.3 only supports x86_64 while SMLM 5.0 only supports ARM64.", correct: false }
        ],
        rationale: "SMLM 5.0 shifts from a traditional SLES RPM-based server to an immutable SLE Micro container host, requiring a side-by-side migration using 'mgradm migrate podman'."
    },
    {
        type: "SINGLE",
        text: "Which command migrates an existing SUSE Manager 4.3 server to a new containerized SUSE Multi-Linux Manager 5.0 host running Podman?",
        options: [
            { text: "mgradm migrate podman <source-4.3-fqdn>", correct: true },
            { text: "mgradm upgrade podman --from-4.3 <source-4.3-fqdn>", correct: false },
            { text: "mgrctl migrate <source-4.3-fqdn>", correct: false },
            { text: "transactional-update migrate-smlm5 <source-4.3-fqdn>", correct: false }
        ],
        rationale: "'mgradm migrate podman <source-fqdn>' connects via SSH to the SUSE Manager 4.3 server, transfers the database, repositories, Salt keys, and SSL certificates, and upgrades the schema inside the new SMLM 5.0 container."
    },
    {
        type: "SINGLE",
        text: "During a large SUSE Manager 4.3 to SMLM 5.0 migration, how can an administrator minimize production downtime while transferring hundreds of gigabytes of repository data?",
        options: [
            { text: "Run 'mgradm migrate podman --prepare <source-fqdn>' while the 4.3 server is still online, then run the final migration command to sync only deltas.", correct: true },
            { text: "Stop PostgreSQL on the 4.3 server and manually copy /var/spacewalk using FTP.", correct: false },
            { text: "Disable Salt on all clients for 48 hours before running 'mgradm install podman'.", correct: false },
            { text: "Run 'mgradm upgrade podman --live' directly on the 4.3 server.", correct: false }
        ],
        rationale: "Using the '--prepare' flag pre-synchronizes container images and bulk data from '/var/spacewalk' while the 4.3 server remains operational, drastically shortening the final cutover window."
    },
    {
        type: "SINGLE",
        text: "When deploying SUSE Multi-Linux Manager 5.0 on a Kubernetes cluster (such as RKE2 or K3s), which packaging mechanism does 'mgradm install kubernetes' use under the hood?",
        options: [
            { text: "Helm charts", correct: true },
            { text: "Docker Compose YAML files", correct: false },
            { text: "Kustomize overlays exclusively without Helm", correct: false },
            { text: "RPM spec files", correct: false }
        ],
        rationale: "'mgradm install kubernetes' deploys SMLM 5.0 onto a Kubernetes cluster by leveraging official SUSE Helm charts."
    },
    {
        type: "SINGLE",
        text: "In a SUSE Multi-Linux Manager Hub architecture, what is the primary role of the Hub Server?",
        options: [
            { text: "To coordinate and orchestrate multiple peripheral SMLM Servers across large-scale or geographically distributed environments.", correct: true },
            { text: "To act as a Squid caching proxy for a single subnet of 50 Salt minions.", correct: false },
            { text: "To host the Kubernetes control plane for SLE Micro worker nodes.", correct: false },
            { text: "To replace SCC as an offline license server for SLES subscriptions.", correct: false }
        ],
        rationale: "The Hub architecture enables managing tens of thousands of systems by coordinating multiple peripheral SMLM Servers via the Hub XML-RPC API and Inter-Server Sync."
    },
    {
        type: "SINGLE",
        text: "Which tool is used in Inter-Server Sync version 2 (ISSv2) to export software channels, errata, and metadata from a master SMLM Server for import into an air-gapped peripheral SMLM Server?",
        options: [
            { text: "inter-server-sync", correct: true },
            { text: "mgr-sync-iss", correct: false },
            { text: "mgradm export-channels", correct: false },
            { text: "spacewalk-repo-export", correct: false }
        ],
        rationale: "ISSv2 uses the 'inter-server-sync' command (executed inside the container via mgrctl) to export and import channel content and metadata between connected or disconnected SMLM Servers."
    },
    {
        type: "SINGLE",
        text: "What happens if you run 'mgradm status' on a healthy Podman-based SMLM 5.0 host?",
        options: [
            { text: "It displays the status of the uyuni-server systemd service and the internal spacewalk services running inside the container.", correct: true },
            { text: "It only checks whether the SLE Micro host has pending transactional-update patches.", correct: false },
            { text: "It outputs a list of all registered Salt minions and their compliance scores.", correct: false },
            { text: "It runs a PostgreSQL vacuum and prints database table sizes.", correct: false }
        ],
        rationale: "'mgradm status' reports the status of the container systemd unit and runs 'spacewalk-service status' inside the server container to confirm all internal services are active."
    },
    {
        type: "SINGLE",
        text: "Which command updates the SUSE Multi-Linux Manager 5.0 Server container to a newer maintenance release image on Podman?",
        options: [
            { text: "mgradm upgrade podman", correct: true },
            { text: "mgrctl exec zypper up", correct: false },
            { text: "transactional-update pkg up uyuni-server", correct: false },
            { text: "podman update --latest uyuni-server", correct: false }
        ],
        rationale: "Containerized SMLM Server upgrades are performed with 'mgradm upgrade podman', which pulls the updated OCI image, recreates the container, and runs any required database schema upgrades."
    },
    {
        type: "SINGLE",
        text: "Why should administrators NOT run 'zypper update' inside the SMLM 5.0 Server container using 'mgrctl term'?",
        options: [
            { text: "Containers are immutable; changes to the container layer are lost upon container recreation and upgrades must be performed via 'mgradm upgrade'.", correct: true },
            { text: "The zypper binary is not permitted to connect to HTTPS ports inside Podman.", correct: false },
            { text: "Running zypper inside the container automatically deletes the '/var/spacewalk' volume.", correct: false },
            { text: "Zypper inside the container upgrades the underlying SLE Micro host kernel.", correct: false }
        ],
        rationale: "In a containerized architecture, software updates are delivered as new OCI container images via 'mgradm upgrade'. Package modifications made inside a running container are ephemeral and unsupported."
    },
    {
        type: "SINGLE",
        text: "How are operating system updates applied to the underlying SLE Micro host running SMLM 5.0?",
        options: [
            { text: "Using 'transactional-update' followed by a host reboot.", correct: true },
            { text: "Using 'zypper patch' with no reboot required.", correct: false },
            { text: "Using 'mgradm upgrade host' without rebooting.", correct: false },
            { text: "Using 'mgrctl exec transactional-update'.", correct: false }
        ],
        rationale: "SLE Micro uses a read-only root filesystem managed by Btrfs snapshots; OS updates are staged into a new snapshot using 'transactional-update' and activated upon reboot."
    },
    {
        type: "SINGLE",
        text: "Which DNS requirement must be satisfied before running 'mgradm install podman <fqdn>'?",
        options: [
            { text: "The server FQDN must resolve cleanly via DNS (forward and reverse) and must not be 'localhost' or contain uppercase characters.", correct: true },
            { text: "The server must have an IPv6-only AAAA record with IPv4 disabled.", correct: false },
            { text: "The FQDN must end in '.local' for Avahi multicast discovery.", correct: false },
            { text: "DNS is optional because SMLM 5.0 automatically configures a built-in BIND server during installation.", correct: false }
        ],
        rationale: "Accurate forward and reverse DNS resolution of a lowercase FQDN is mandatory for SSL certificate generation, Salt Master identification, and client communication."
    },
    {
        type: "SINGLE",
        text: "When deploying a containerized SMLM 5.0 Proxy with 'mgrpxy install podman', which systemd unit controls the Proxy pod?",
        options: [
            { text: "uyuni-proxy-pod.service", correct: true },
            { text: "uyuni-server.service", correct: false },
            { text: "squid-proxy.service", correct: false },
            { text: "salt-broker.service", correct: false }
        ],
        rationale: "The containerized Proxy runs multiple containers (httpd, squid, salt-broker, ssh, tftpd) grouped inside a Podman pod managed by 'uyuni-proxy-pod.service'."
    },
    {
        type: "SINGLE",
        text: "Which component inside a containerized SMLM 5.0 Proxy handles forwarding Salt ZeroMQ traffic between managed minions and the upstream SMLM Server?",
        options: [
            { text: "The uyuni-proxy-salt-broker container", correct: true },
            { text: "The uyuni-proxy-squid container", correct: false },
            { text: "The uyuni-proxy-httpd container", correct: false },
            { text: "The uyuni-proxy-tftpd container", correct: false }
        ],
        rationale: "The 'salt-broker' container intercepts and forwards Salt TCP ports 4505 and 4506 between downstream minions and the parent SMLM Server."
    },
    {
        type: "SINGLE",
        text: "Which host utility configures a dedicated storage disk for the Squid cache volume on a containerized SMLM 5.0 Proxy host?",
        options: [
            { text: "mgr-storage-proxy", correct: true },
            { text: "mgr-storage-server", correct: false },
            { text: "mgrpxy storage format", correct: false },
            { text: "squid-storage-init", correct: false }
        ],
        rationale: "'mgr-storage-proxy <disk_device>' formats and mounts a dedicated disk for the Proxy's Squid cache container volume."
    },
    {
        type: "SINGLE",
        text: "What is the minimum recommended disk space allocation for the Squid cache volume on a SUSE Multi-Linux Manager 5.0 Proxy?",
        options: [
            { text: "100 GB", correct: true },
            { text: "10 GB", correct: false },
            { text: "20 GB", correct: false },
            { text: "1 TB", correct: false }
        ],
        rationale: "SUSE recommends at least 100 GB for the Squid cache volume on a Proxy to effectively cache packages for downstream clients without frequent cache eviction."
    },
    {
        type: "SINGLE",
        text: "In an SMLM 5.0 deployment using an external PostgreSQL database, which flags are passed to 'mgradm install podman' to specify the remote database connection?",
        options: [
            { text: "--db-host, --db-port, --db-name, --db-user, and --db-password", correct: true },
            { text: "--external-sql-url and --sql-token", correct: false },
            { text: "--pgsql-remote-ip and --pgsql-socket", correct: false },
            { text: "--remote-db-only and --skip-schema", correct: false }
        ],
        rationale: "mgradm supports connecting to an external PostgreSQL instance via standard '--db-host', '--db-port', '--db-name', '--db-user', and '--db-password' flags (or an equivalent YAML config file)."
    },
    {
        type: "SINGLE",
        text: "Which internal SMLM Server component is a Java-based scheduling daemon responsible for automated repository syncs, search indexing, and recurring maintenance tasks?",
        options: [
            { text: "Taskomatic", correct: true },
            { text: "Cobbler", correct: false },
            { text: "Salt-Broker", correct: false },
            { text: "Squid", correct: false }
        ],
        rationale: "Taskomatic is the background scheduler inside the SMLM Server container that runs repository synchronizations, errata cache updates, and scheduled actions."
    },
    {
        type: "SINGLE",
        text: "How can an administrator pass a large set of installation parameters (such as admin email, SSL certificate paths, and external database settings) to 'mgradm install podman' in a repeatable, Infrastructure-as-Code manner?",
        options: [
            { text: "By specifying a YAML configuration file with the '-c' or '--config' flag.", correct: true },
            { text: "By placing an 'answerfile.xml' inside '/etc/sysconfig/susemanager'.", correct: false },
            { text: "By setting YaST AutoYaST variables in '/root/autoinst.xml'.", correct: false },
            { text: "By editing '/usr/bin/mgradm' directly before execution.", correct: false }
        ],
        rationale: "mgradm supports reading installation and upgrade parameters from a YAML configuration file via '-c /path/to/config.yaml', enabling repeatable automated deployments."
    },
    {
        type: "SINGLE",
        text: "Which UDP port must be accessible on a SMLM Server or Proxy if you plan to provision bare-metal systems using PXE boot and Cobbler?",
        options: [
            { text: "UDP 69 (TFTP)", correct: true },
            { text: "UDP 53 (DNS)", correct: false },
            { text: "UDP 123 (NTP)", correct: false },
            { text: "UDP 514 (Syslog)", correct: false }
        ],
        rationale: "PXE booting retrieves bootloaders (such as GRUB2/pxelinux), kernels, and initrds over TFTP on UDP port 69."
    },

    // --- MULTIPLE CHOICE (11 questions) ---
    {
        type: "MULTI",
        text: "Which TWO container runtimes or orchestration platforms are officially supported for deploying SUSE Multi-Linux Manager 5.0? (Select 2 options)",
        options: [
            { text: "Podman on SLE Micro", correct: true },
            { text: "Kubernetes (such as RKE2 or K3s) using Helm charts", correct: true },
            { text: "Docker Swarm on Ubuntu LTS", correct: false },
            { text: "LXC/LXD system containers on openSUSE Leap", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager 5.0 officially supports Podman (typically on SLE Micro) and Kubernetes via Helm charts."
    },
    {
        type: "MULTI",
        text: "Which THREE containers run inside a standard containerized SUSE Multi-Linux Manager 5.0 Proxy pod? (Select 3 options)",
        options: [
            { text: "httpd (Apache web server)", correct: true },
            { text: "squid (caching proxy)", correct: true },
            { text: "salt-broker (Salt ZeroMQ forwarder)", correct: true },
            { text: "postgresql (local database server)", correct: false },
            { text: "taskomatic (job scheduler)", correct: false }
        ],
        rationale: "A SMLM Proxy pod runs httpd, squid, salt-broker, ssh, and tftpd containers. PostgreSQL and Taskomatic run only on the SMLM Server, never on a Proxy."
    },
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe the differences between 'mgradm' and 'mgrctl'? (Select 2 options)",
        options: [
            { text: "mgradm manages the container lifecycle on the host (install, upgrade, migrate, start, stop).", correct: true },
            { text: "mgrctl executes commands, opens shells, and copies files inside the running SMLM Server container.", correct: true },
            { text: "mgrctl is used exclusively on SMLM Proxy hosts, while mgradm is used on Salt minions.", correct: false },
            { text: "mgradm runs inside the container, while mgrctl runs on the Kubernetes API server.", correct: false }
        ],
        rationale: "Both tools run on the container host: 'mgradm' manages container lifecycle operations, whereas 'mgrctl' interacts with processes and files inside the running server container."
    },
    {
        type: "MULTI",
        text: "Which THREE persistent container volumes are critical to back up or place on high-capacity storage in a Podman-based SMLM 5.0 Server deployment? (Select 3 options)",
        options: [
            { text: "/var/spacewalk (packages and repository data)", correct: true },
            { text: "/var/lib/pgsql (PostgreSQL database)", correct: true },
            { text: "/etc/sysconfig (system and service configuration)", correct: true },
            { text: "/proc/sys (kernel runtime parameters)", correct: false },
            { text: "/dev/shm (shared memory filesystem)", correct: false }
        ],
        rationale: "'/var/spacewalk', '/var/lib/pgsql', and '/etc/sysconfig' are persistent volumes containing irreplaceable repository data, database state, and service configurations."
    },
    {
        type: "MULTI",
        text: "Which TWO TCP ports are required for Web UI access, package downloads, and bootstrap repository delivery on a SMLM 5.0 Server? (Select 2 options)",
        options: [
            { text: "TCP 443 (HTTPS)", correct: true },
            { text: "TCP 80 (HTTP)", correct: true },
            { text: "TCP 25 (SMTP)", correct: false },
            { text: "TCP 389 (LDAP)", correct: false }
        ],
        rationale: "TCP 443 serves the Web UI, API, and secure package downloads, while TCP 80 serves HTTP redirects and unencrypted bootstrap/kickstart/AutoYaST repositories."
    },
    {
        type: "MULTI",
        text: "Which TWO prerequisites must be met on the source SUSE Manager 4.3 server before executing 'mgradm migrate podman'? (Select 2 options)",
        options: [
            { text: "The SUSE Manager 4.3 server must be fully patched with the latest 4.3 maintenance updates.", correct: true },
            { text: "Passwordless SSH root access (or valid SSH credentials) must be available from the new SMLM 5.0 host to the 4.3 server.", correct: true },
            { text: "All Salt minions must be manually unregistered and deleted from the 4.3 database first.", correct: false },
            { text: "PostgreSQL must be downgraded to version 12 before starting the migration.", correct: false }
        ],
        rationale: "The 4.3 source server must be updated to the latest 4.3 patches and reachable over SSH from the new SLE Micro host so mgradm can transfer data cleanly."
    },
    {
        type: "MULTI",
        text: "Which THREE tasks are automatically performed by 'mgradm migrate podman' during a migration from SUSE Manager 4.3 to SMLM 5.0? (Select 3 options)",
        options: [
            { text: "Stopping services on the source 4.3 server during the final cutover to ensure database consistency.", correct: true },
            { text: "Copying PostgreSQL data, /var/spacewalk repositories, Salt keys, and SSL certificates to the new container volumes.", correct: true },
            { text: "Upgrading the PostgreSQL version and SMLM database schema to 5.0.", correct: true },
            { text: "Reinstalling the operating system on all registered Salt minions.", correct: false },
            { text: "Deleting the source SUSE Manager 4.3 virtual machine from the hypervisor.", correct: false }
        ],
        rationale: "'mgradm migrate podman' stops source services for consistency, copies all persistent state (DB, repos, Salt keys, certs), and performs the PostgreSQL and schema upgrade automatically."
    },
    {
        type: "MULTI",
        text: "Which TWO benefits are achieved by using an external PostgreSQL database with SUSE Multi-Linux Manager 5.0 instead of the default embedded database? (Select 2 options)",
        options: [
            { text: "Independent database high availability, clustering, and backup management by a dedicated DBA team.", correct: true },
            { text: "Offloading database CPU, memory, and I/O workloads from the SMLM Server container host.", correct: true },
            { text: "Eliminating the need for the /var/spacewalk volume on the SMLM Server.", correct: false },
            { text: "Allowing Salt minions to connect directly to PostgreSQL without using the Salt Master.", correct: false }
        ],
        rationale: "An external PostgreSQL database allows dedicated DB resource scaling and enterprise HA/backup workflows while offloading database I/O from the SMLM container host."
    },
    {
        type: "MULTI",
        text: "Which TWO actions are valid subcommands of 'mgrpxy' on a SMLM 5.0 Proxy host? (Select 2 options)",
        options: [
            { text: "mgrpxy install podman config.tar.gz", correct: true },
            { text: "mgrpxy support config", correct: true },
            { text: "mgrpxy sync-scc", correct: false },
            { text: "mgrpxy migrate-db", correct: false }
        ],
        rationale: "'mgrpxy' provides lifecycle and diagnostic subcommands such as 'install', 'upgrade', 'start', 'stop', 'restart', 'status', 'uninstall', and 'support config'."
    },
    {
        type: "MULTI",
        text: "Which THREE statements about SUSE Multi-Linux Manager 5.0 storage sizing are accurate? (Select 3 options)",
        options: [
            { text: "The root filesystem on the container host requires at least 100 GB for the OS and container images.", correct: true },
            { text: "Allow at least 50 GB of storage in /var/spacewalk per SUSE product and 360 GB per Red Hat Enterprise Linux product.", correct: true },
            { text: "Allocate at least 50 GB of dedicated storage for the PostgreSQL database volume (/var/lib/pgsql).", correct: true },
            { text: "All container volumes must be formatted with FAT32 for Podman compatibility.", correct: false },
            { text: "A 20 GB single partition is sufficient for an enterprise server managing 500 clients.", correct: false }
        ],
        rationale: "SUSE sizing guidelines specify at least 100 GB for root/images, 50 GB minimum for PostgreSQL, and 50 GB per SUSE product (up to 360 GB for RHEL) in /var/spacewalk."
    },
    {
        type: "MULTI",
        text: "Which TWO scenarios strongly justify implementing a SUSE Multi-Linux Manager Hub / Inter-Server Sync architecture? (Select 2 options)",
        options: [
            { text: "Managing more than 10,000 client systems distributed across multiple global data centers.", correct: true },
            { text: "Distributing patched software channels to an air-gapped, security-isolated environment with no direct internet access.", correct: true },
            { text: "Managing 25 local SLES servers inside a single office LAN.", correct: false },
            { text: "Replacing the need for SSL certificates between Salt minions and the Salt Master.", correct: false }
        ],
        rationale: "Hub and Inter-Server Sync architectures are designed for massive scale (>10,000 clients across peripheral servers) and disconnected/air-gapped environments."
    },

    // --- FILL IN THE BLANK (8 questions) ---
    {
        type: "FILL",
        text: "Enter the exact command (without the FQDN argument) used to deploy a new SUSE Multi-Linux Manager 5.0 Server on Podman.",
        answer: "mgradm install podman",
        validAnswers: ["mgradm install podman"],
        rationale: "'mgradm install podman <fqdn>' pulls the SMLM Server container image, creates persistent volumes, generates certificates, and starts the uyuni-server systemd service."
    },
    {
        type: "FILL",
        text: "Enter the exact command to check the running state of the SMLM 5.0 Server container and its internal services from the host.",
        answer: "mgradm status",
        validAnswers: ["mgradm status"],
        rationale: "'mgradm status' inspects the uyuni-server container service and verifies the internal Spacewalk/SMLM services."
    },
    {
        type: "FILL",
        text: "Enter the exact command to open an interactive shell inside the running SMLM 5.0 Server container.",
        answer: "mgrctl term",
        validAnswers: ["mgrctl term"],
        rationale: "'mgrctl term' launches an interactive shell inside the running uyuni-server container."
    },
    {
        type: "FILL",
        text: "Enter the exact command to generate a combined host and container diagnostic archive for SUSE Support on an SMLM 5.0 Server.",
        answer: "mgradm support config",
        validAnswers: ["mgradm support config"],
        rationale: "'mgradm support config' collects supportconfig data from both the SLE Micro host and the SMLM Server container."
    },
    {
        type: "FILL",
        text: "Enter the exact host command used to format and configure external storage disks for the SMLM 5.0 Server container volumes prior to installation.",
        answer: "mgr-storage-server",
        validAnswers: ["mgr-storage-server", "/usr/bin/mgr-storage-server"],
        rationale: "'mgr-storage-server' sets up XFS filesystems and mounts dedicated block devices for container volumes and PostgreSQL storage."
    },
    {
        type: "FILL",
        text: "Enter the full mount path inside the SMLM Server container where synchronized software packages and channel repositories are stored.",
        answer: "/var/spacewalk",
        validAnswers: ["/var/spacewalk", "/var/spacewalk/"],
        rationale: "All synced software packages, repositories, and Cobbler distributions are stored under '/var/spacewalk'."
    },
    {
        type: "FILL",
        text: "Enter the exact command used to upgrade an existing Podman-based SMLM 5.0 Server container to a newer container image release.",
        answer: "mgradm upgrade podman",
        validAnswers: ["mgradm upgrade podman"],
        rationale: "'mgradm upgrade podman' pulls the latest SMLM Server image, recreates the container, and runs schema upgrades."
    },
    {
        type: "FILL",
        text: "Enter the name of the CLI utility used on a SLE Micro host to install and manage a containerized SMLM 5.0 Proxy.",
        answer: "mgrpxy",
        validAnswers: ["mgrpxy", "/usr/bin/mgrpxy"],
        rationale: "'mgrpxy' is the dedicated command-line tool for deploying and managing containerized SMLM Proxies."
    },

    // --- ORDERING (4 questions) ---
    {
        type: "ORDER",
        text: "Place the steps to deploy a new SUSE Multi-Linux Manager 5.0 Server on SLE Micro with dedicated external storage in the correct chronological order.",
        items: [
            "Run 'mgradm install podman <fqdn>' to pull images and initialize the server container",
            "Verify forward and reverse DNS resolution and synchronize NTP time on the SLE Micro host",
            "Run 'mgr-storage-server <storage_disk> <db_disk>' to prepare persistent container volumes",
            "Access the Web UI via HTTPS (port 443) to create the initial organization and administrator account"
        ],
        correct: [
            "Verify forward and reverse DNS resolution and synchronize NTP time on the SLE Micro host",
            "Run 'mgr-storage-server <storage_disk> <db_disk>' to prepare persistent container volumes",
            "Run 'mgradm install podman <fqdn>' to pull images and initialize the server container",
            "Access the Web UI via HTTPS (port 443) to create the initial organization and administrator account"
        ],
        rationale: "DNS and NTP must be verified first, followed by preparing dedicated storage volumes with mgr-storage-server, installing the container with mgradm, and completing initial setup in the Web UI."
    },
    {
        type: "ORDER",
        text: "Place the steps to migrate an existing SUSE Manager 4.3 server to a containerized SMLM 5.0 Server with minimal downtime in the correct order.",
        items: [
            "Run 'mgradm migrate podman <source-4.3-fqdn>' for final cutover, stopping 4.3 services and upgrading the database",
            "Apply all latest maintenance updates to the source SUSE Manager 4.3 server",
            "Run 'mgradm migrate podman --prepare <source-4.3-fqdn>' to pre-sync bulk repository data online",
            "Deploy a new SLE Micro host, configure storage with mgr-storage-server, and configure SSH access to the 4.3 server"
        ],
        correct: [
            "Apply all latest maintenance updates to the source SUSE Manager 4.3 server",
            "Deploy a new SLE Micro host, configure storage with mgr-storage-server, and configure SSH access to the 4.3 server",
            "Run 'mgradm migrate podman --prepare <source-4.3-fqdn>' to pre-sync bulk repository data online",
            "Run 'mgradm migrate podman <source-4.3-fqdn>' for final cutover, stopping 4.3 services and upgrading the database"
        ],
        rationale: "Patching the 4.3 source server comes first, then preparing the new SLE Micro target host, pre-syncing data online with --prepare, and finally executing the cutover migration."
    },
    {
        type: "ORDER",
        text: "Place the steps to deploy a containerized SUSE Multi-Linux Manager 5.0 Proxy on Podman in the correct chronological order.",
        items: [
            "Run 'mgrpxy install podman config.tar.gz' on the Proxy host to start the uyuni-proxy-pod service",
            "Generate the Proxy configuration archive (config.tar.gz) on the parent SMLM Server",
            "Prepare the Squid cache disk on the SLE Micro Proxy host using 'mgr-storage-proxy'",
            "Transfer 'config.tar.gz' from the SMLM Server to the Proxy host via SCP"
        ],
        correct: [
            "Prepare the Squid cache disk on the SLE Micro Proxy host using 'mgr-storage-proxy'",
            "Generate the Proxy configuration archive (config.tar.gz) on the parent SMLM Server",
            "Transfer 'config.tar.gz' from the SMLM Server to the Proxy host via SCP",
            "Run 'mgrpxy install podman config.tar.gz' on the Proxy host to start the uyuni-proxy-pod service"
        ],
        rationale: "Storage is prepared on the Proxy host first, then the configuration tarball is generated on the parent Server, copied to the Proxy host, and deployed with mgrpxy."
    },
    {
        type: "ORDER",
        text: "Place the steps to safely upgrade a Podman-based SMLM 5.0 Server and its underlying SLE Micro host in the recommended order.",
        items: [
            "Reboot the SLE Micro host to activate the new transactional-update snapshot and verify 'mgradm status'",
            "Create a verified backup or snapshot of the SMLM database and persistent volumes",
            "Run 'mgradm upgrade podman' to pull the updated SMLM Server container image and upgrade schemas",
            "Run 'transactional-update' on the SLE Micro host to stage OS patches"
        ],
        correct: [
            "Create a verified backup or snapshot of the SMLM database and persistent volumes",
            "Run 'mgradm upgrade podman' to pull the updated SMLM Server container image and upgrade schemas",
            "Run 'transactional-update' on the SLE Micro host to stage OS patches",
            "Reboot the SLE Micro host to activate the new transactional-update snapshot and verify 'mgradm status'"
        ],
        rationale: "Always back up first, upgrade the SMLM container via mgradm, stage SLE Micro OS updates via transactional-update, and reboot to activate the OS snapshot and confirm service health."
    },

    // --- MATCHING (5 questions) ---
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5.0 host CLI utility with its primary function.",
        pairs: [
            { term: "mgradm", def: "Installs, upgrades, migrates, and manages the SMLM Server container lifecycle" },
            { term: "mgrctl", def: "Executes commands, opens interactive shells, and copies files inside the Server container" },
            { term: "mgrpxy", def: "Deploys, upgrades, and manages containerized SMLM Proxy pods" },
            { term: "mgr-storage-server", def: "Formats and mounts dedicated external block devices for Server container volumes" }
        ],
        rationale: "mgradm manages the Server container lifecycle, mgrctl interacts with the running Server container, mgrpxy manages Proxy pods, and mgr-storage-server prepares dedicated storage."
    },
    {
        type: "MATCHING",
        text: "Match each network port with the SUSE Multi-Linux Manager 5.0 service that uses it.",
        pairs: [
            { term: "TCP 443", def: "HTTPS Web UI, XML-RPC API, and secure package downloads" },
            { term: "TCP 4505 / 4506", def: "Salt Master ZeroMQ publisher and request/return communication" },
            { term: "TCP 5432", def: "PostgreSQL database connections" },
            { term: "UDP 69", def: "TFTP file transfer for PXE bare-metal booting" }
        ],
        rationale: "443 serves HTTPS/API, 4505/4506 handle Salt ZeroMQ traffic, 5432 is PostgreSQL, and UDP 69 provides TFTP for PXE booting."
    },
    {
        type: "MATCHING",
        text: "Match each SMLM 5.0 persistent container volume path with the data it stores.",
        pairs: [
            { term: "/var/spacewalk", def: "Synchronized software channel repositories, RPM/DEB packages, and Cobbler files" },
            { term: "/var/lib/pgsql", def: "Embedded PostgreSQL database cluster files and transaction logs" },
            { term: "/etc/sysconfig", def: "Service environment configuration files persisted across container upgrades" },
            { term: "/var/cache", def: "Repository metadata caches and Salt Master cached data" }
        ],
        rationale: "Understanding persistent volume mappings ensures proper storage allocation, backup planning, and troubleshooting."
    },
    {
        type: "MATCHING",
        text: "Match each SMLM 5.0 infrastructure role with its architectural purpose.",
        pairs: [
            { term: "SMLM Server", def: "Central management server hosting the Web UI, PostgreSQL database, Salt Master, and Taskomatic" },
            { term: "SMLM Proxy", def: "Remote caching and Salt-brokering pod that reduces WAN traffic without a local database" },
            { term: "SMLM Hub", def: "Top-tier orchestration server coordinating multiple peripheral SMLM Servers at massive scale" },
            { term: "Inter-Server Sync (ISSv2)", def: "Mechanism for exporting and importing software channels and metadata to disconnected servers" }
        ],
        rationale: "Each role addresses a distinct scaling or network topology requirement in enterprise SMLM 5.0 deployments."
    },
    {
        type: "MATCHING",
        text: "Match each 'mgradm' or 'mgrctl' subcommand with its exact operational result.",
        pairs: [
            { term: "mgradm migrate podman", def: "Transfers data and upgrades an existing SUSE Manager 4.3 server into a 5.0 container" },
            { term: "mgradm support config", def: "Collects combined host and container diagnostic logs for SUSE Support" },
            { term: "mgrctl term", def: "Opens an interactive shell session inside the running uyuni-server container" },
            { term: "mgrctl cp", def: "Transfers files between the SLE Micro host filesystem and the Server container" }
        ],
        rationale: "These four commands represent the core day-to-day operational, migration, and troubleshooting workflows on a containerized SMLM 5.0 host."
    }
]);
