// =============================================================================
// SECTION 4: SYSTEM ONBOARDING & SALT MINION MANAGEMENT
// =============================================================================
// [Topic Overview]
// This section covers client onboarding and Salt minion lifecycle management
// in SUSE Multi-Linux Manager 5, including Activation Keys, Bootstrap
// Repositories, Web UI vs Script Bootstrapping, Salt Minion vs Salt SSH,
// Salt key management, containerized Proxy onboarding, and multi-OS clients.
// -----------------------------------------------------------------------------
//
// * Activation Keys
//   - Base/child channels, config channels, groups, contact methods, defaults
// * Bootstrap Repositories
//   - mgr-create-bootstrap-repo via mgrctl exec, /srv/www/htdocs/pub/repositories
// * Web UI Bootstrapping vs Bootstrap Scripts
//   - Systems -> Bootstrapping, mgr-bootstrap, RHN-ORG-TRUSTED-SSL-CERT
// * Salt Minion vs Salt SSH
//   - venv-salt-minion (ports 4505/4506), ssh-push / ssh-push-tunnel
// * Salt Key Management
//   - salt-key CLI, Web UI Salt -> Keys, fingerprint verification
// * Proxy Onboarding & Migration
//   - mgrpxy container proxy, config.tar.gz, migrating RMT/traditional clients
// * Multi-OS Onboarding & System Entitlements
//   - SLES, SLE Micro (transactional-update), RHEL/Alma/Rocky, Ubuntu/Debian
//   - Salt, Virtualization Host, Container/OS Image Build Host, Monitoring
// =============================================================================

window.loadTopic("System Onboarding & Salt Minion Management", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (1-35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "When an administrator creates an Activation Key named 'sles15-prod' in the default organization (Organization ID 1) of SUSE Multi-Linux Manager 5, what is the full key string that must be used during client onboarding?",
        options: [
            { text: "1-sles15-prod", correct: true },
            { text: "org1-sles15-prod", correct: false },
            { text: "sles15-prod-1", correct: false },
            { text: "sles15-prod (the organization ID is never prepended)", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager automatically prepends the Organization ID and a hyphen (for example, '1-') to every Activation Key name to ensure global uniqueness across organizations."
    },
    {
        type: "SINGLE",
        text: "Which Salt minion package is installed by default when bootstrapping clients to SUSE Multi-Linux Manager 5?",
        options: [
            { text: "venv-salt-minion", correct: true },
            { text: "rhnsd-salt-agent", correct: false },
            { text: "salt-minion-classic", correct: false },
            { text: "uyuni-legacy-client", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager 5 defaults to the Salt Bundle ('venv-salt-minion'), which ships its own isolated Python virtual environment so client OS Python upgrades do not break Salt."
    },
    {
        type: "SINGLE",
        text: "Which command is executed inside the SUSE Multi-Linux Manager 5 server container (via mgrctl exec) to generate a Bootstrap Repository for a specific operating system and architecture?",
        options: [
            { text: "mgr-create-bootstrap-repo", correct: true },
            { text: "mgr-build-client-repo", correct: false },
            { text: "spacewalk-bootstrap-sync", correct: false },
            { text: "salt-bootstrap-create", correct: false }
        ],
        rationale: "The 'mgr-create-bootstrap-repo' command creates a lightweight repository containing venv-salt-minion and its dependencies so clients can be onboarded before subscribing to full software channels."
    },
    {
        type: "SINGLE",
        text: "Where are generated Bootstrap Repositories stored inside the SUSE Multi-Linux Manager 5 server container so that clients can download them over HTTPS?",
        options: [
            { text: "/srv/www/htdocs/pub/repositories/", correct: true },
            { text: "/var/spacewalk/bootstrap/", correct: false },
            { text: "/etc/salt/bootstrap/repos/", correct: false },
            { text: "/usr/share/susemanager/pub/repos/", correct: false }
        ],
        rationale: "mgr-create-bootstrap-repo creates OS-specific bootstrap repositories under /srv/www/htdocs/pub/repositories/, which are exposed over HTTP/HTTPS at https://<server>/pub/repositories/."
    },
    {
        type: "SINGLE",
        text: "Which TCP ports must be open from a standard Salt Minion client (Default contact method) to the SUSE Multi-Linux Manager 5 Server or Proxy?",
        options: [
            { text: "TCP 4505 and 4506 (plus TCP 443 for HTTPS package downloads)", correct: true },
            { text: "TCP 22 only (inbound from the client to the server)", correct: false },
            { text: "TCP 5222 and 5269 (Jabber/OSAD)", correct: false },
            { text: "UDP 4505 and 4506 only", correct: false }
        ],
        rationale: "Standard Salt Minions initiate outbound ZeroMQ connections to the Salt Master (or Proxy) on TCP ports 4505 (publish) and 4506 (return/request), in addition to TCP 443 (HTTPS) for downloading packages and metadata."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, what happens to traditional (non-Salt) client onboarding using rhnsd, yum-rhn-plugin, or osad?",
        options: [
            { text: "The traditional management stack has been removed; all clients must be managed via Salt (Salt Minion or Salt SSH)", correct: true },
            { text: "Traditional clients are still the default for SLES 15 SP6 and RHEL 9", correct: false },
            { text: "Traditional clients are supported only when connected directly without a Proxy", correct: false },
            { text: "Traditional clients are automatically converted to Ansible-only hosts", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager 5 removed the legacy traditional client stack (rhnsd/osad/rhn_check). All systems must be onboarded and managed using Salt (either venv-salt-minion or Salt SSH)."
    },
    {
        type: "SINGLE",
        text: "When bootstrapping a system from the Web UI under 'Systems -> Bootstrapping', what does enabling the 'Manage System Completely via SSH (will not install an agent)' checkbox configure?",
        options: [
            { text: "It registers the system using the Salt SSH (ssh-push) contact method without installing venv-salt-minion", correct: true },
            { text: "It installs venv-salt-minion and disables the local sshd daemon on the client", correct: false },
            { text: "It registers the system as an Ansible Control Node", correct: false },
            { text: "It disables TLS certificate verification for all zypper transactions", correct: false }
        ],
        rationale: "Checking 'Manage System Completely via SSH' onboards the client using Salt SSH (agentless push over SSH) instead of installing and running the venv-salt-minion daemon."
    },
    {
        type: "SINGLE",
        text: "What is the primary architectural difference between the 'ssh-push' and 'ssh-push-tunnel' contact methods in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "ssh-push-tunnel forwards HTTPS package repository traffic through an SSH tunnel, whereas ssh-push downloads packages directly over HTTPS from the server or proxy", correct: true },
            { text: "ssh-push-tunnel installs venv-salt-minion while ssh-push does not", correct: false },
            { text: "ssh-push uses UDP port 22 while ssh-push-tunnel uses TCP port 4505", correct: false },
            { text: "ssh-push-tunnel is only supported on Ubuntu clients", correct: false }
        ],
        rationale: "Both ssh-push and ssh-push-tunnel use agentless Salt SSH initiated from the server/proxy, but ssh-push-tunnel also tunnels the client's HTTPS repository access back over the SSH connection for restricted DMZ networks."
    },
    {
        type: "SINGLE",
        text: "Which limitation applies to systems onboarded with Salt SSH (ssh-push) compared to systems running a standard Salt Minion (ZeroMQ)?",
        options: [
            { text: "Salt SSH clients cannot use Salt Beacons, Reactors, or real-time event-driven triggers because no persistent agent daemon runs on the client", correct: true },
            { text: "Salt SSH clients cannot subscribe to Content Lifecycle Management (CLM) channels", correct: false },
            { text: "Salt SSH clients cannot be assigned to System Groups or Activation Keys", correct: false },
            { text: "Salt SSH clients cannot receive security patches from SUSE Multi-Linux Manager 5", correct: false }
        ],
        rationale: "Because Salt SSH is agentless and only connects on demand from the server, real-time agent features such as Salt Beacons and event-driven Reactors are unavailable, and large-scale execution is slower than ZeroMQ minions."
    },
    {
        type: "SINGLE",
        text: "Where does the 'mgr-bootstrap' command generate bootstrap scripts inside the SUSE Multi-Linux Manager 5 server container?",
        options: [
            { text: "/srv/www/htdocs/pub/bootstrap/", correct: true },
            { text: "/etc/salt/bootstrap/scripts/", correct: false },
            { text: "/var/lib/salt/pub/", correct: false },
            { text: "/opt/susemanager/bootstrap/", correct: false }
        ],
        rationale: "Running 'mgr-bootstrap' generates the bootstrap script (by default bootstrap.sh) in /srv/www/htdocs/pub/bootstrap/, making it downloadable from https://<server>/pub/bootstrap/bootstrap.sh."
    },
    {
        type: "SINGLE",
        text: "When a Salt Minion starts for the first time and contacts the SUSE Multi-Linux Manager 5 server using a bootstrap script (without Web UI auto-acceptance), in which state does its Salt key appear under 'Salt -> Keys'?",
        options: [
            { text: "Unaccepted", correct: true },
            { text: "Denied", correct: false },
            { text: "Rejected", correct: false },
            { text: "Accepted", correct: false }
        ],
        rationale: "By default, when a minion contacts the Salt Master via a bootstrap script or manual configuration, its public key is placed in the 'Unaccepted' state until an administrator verifies and accepts it (unlike Web UI bootstrapping, which accepts the key automatically)."
    },
    {
        type: "SINGLE",
        text: "Before accepting an Unaccepted Salt Minion key on the SUSE Multi-Linux Manager 5 server, which command should be run directly on the client to verify its local Salt key fingerprint?",
        options: [
            { text: "venv-salt-call --local key.finger", correct: true },
            { text: "salt-key --print-local", correct: false },
            { text: "mgrctl key.finger", correct: false },
            { text: "zypper salt-fingerprint", correct: false }
        ],
        rationale: "Running 'venv-salt-call --local key.finger' on the minion displays the local minion public key fingerprint, which can be compared against 'salt-key -f <minion-id>' or the Web UI 'Salt -> Keys' page."
    },
    {
        type: "SINGLE",
        text: "What happens if an administrator marks an Activation Key as 'Universal Default' in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "It is automatically applied to any system that registers without explicitly specifying an Activation Key", correct: true },
            { text: "It overrides all other Activation Keys even when a specific key is passed during onboarding", correct: false },
            { text: "It automatically accepts all pending Salt keys without administrator approval", correct: false },
            { text: "It grants Organization Administrator privileges to all onboarded systems", correct: false }
        ],
        rationale: "A Universal Default Activation Key acts as a fallback and is applied only when a client registers without specifying any Activation Key. Only one key per organization can be set as Universal Default."
    },
    {
        type: "SINGLE",
        text: "An administrator creates an Activation Key with a 'Usage Limit' set to 10. What occurs when an 11th system attempts to onboard using this Activation Key?",
        options: [
            { text: "Registration with that Activation Key is rejected because the usage limit has been reached", correct: true },
            { text: "The 1st registered system is automatically deleted to make room for the 11th", correct: false },
            { text: "The Usage Limit automatically doubles to 20 and logs a warning", correct: false },
            { text: "The 11th system registers successfully but is placed in the Rejected Salt key state", correct: false }
        ],
        rationale: "The Usage Limit restricts the maximum number of systems that can simultaneously use that Activation Key (leaving it blank allows unlimited systems). Once reached, additional registrations with that key fail."
    },
    {
        type: "SINGLE",
        text: "When onboarding a SUSE Linux Enterprise Micro (SLE Micro) transactional system to SUSE Multi-Linux Manager 5, what additional step is required because of its read-only root filesystem?",
        options: [
            { text: "The bootstrap process installs packages via transactional-update into a new snapshot, and the SLE Micro system must be rebooted for the minion to become active", correct: true },
            { text: "The root filesystem must be permanently remounted read-write before onboarding", correct: false },
            { text: "SLE Micro can only be managed via Salt SSH and does not support venv-salt-minion", correct: false },
            { text: "SLE Micro requires disabling Btrfs snapshots before running mgr-bootstrap", correct: false }
        ],
        rationale: "SLE Micro uses an immutable read-only root filesystem managed by transactional-update. Installing venv-salt-minion during bootstrapping writes to a new Btrfs snapshot, requiring a reboot before the minion daemon starts and completes registration."
    },
    {
        type: "SINGLE",
        text: "On a bootstrapped client using the default Salt Bundle, which configuration file tells the minion the FQDN of the SUSE Multi-Linux Manager 5 Server or Proxy and the Activation Key grain?",
        options: [
            { text: "/etc/venv-salt-minion/minion.d/susemanager.conf", correct: true },
            { text: "/etc/zypp/susemanager.conf", correct: false },
            { text: "/etc/rhn/up2date", correct: false },
            { text: "/var/lib/salt/master.conf", correct: false }
        ],
        rationale: "The Salt Bundle (venv-salt-minion) reads its drop-in configuration from /etc/venv-salt-minion/minion.d/susemanager.conf, which sets the 'master:' address and 'grains: susemanager: activation_key'."
    },
    {
        type: "SINGLE",
        text: "How is a SUSE Multi-Linux Manager 5 Proxy deployed and configured on its dedicated host?",
        options: [
            { text: "As containerized services managed by the 'mgrpxy' CLI tool using a 'config.tar.gz' archive generated on the SMLM 5 Server", correct: true },
            { text: "By running 'configure-proxy.sh' on a traditional SLES 12 host with Apache RPMs", correct: false },
            { text: "By installing PostgreSQL and Taskomatic on a second SMLM Server and enabling Mirror Mode", correct: false },
            { text: "By simply forwarding TCP port 443 with iptables on any Linux router", correct: false }
        ],
        rationale: "In SUSE Multi-Linux Manager 5, the Proxy runs as a set of containers (httpd, squid, salt-broker, ssh, tftpd) deployed and managed with 'mgrpxy' using the 'config.tar.gz' configuration archive generated by the SMLM 5 Server."
    },
    {
        type: "SINGLE",
        text: "Where in the SUSE Multi-Linux Manager 5 Web UI does an administrator generate the 'config.tar.gz' configuration archive required to deploy a containerized Proxy?",
        options: [
            { text: "Systems -> Proxy Configuration", correct: true },
            { text: "Admin -> Setup Wizard -> Proxy Builder", correct: false },
            { text: "Salt -> Proxy Keys -> Export", correct: false },
            { text: "Software -> Manage -> Proxy Channels", correct: false }
        ],
        rationale: "Under 'Systems -> Proxy Configuration' in the Web UI (or via spacecmd proxy_container_config_generate_cert), administrators enter the Proxy FQDN, Server FQDN, Squid cache size, and certificates to download config.tar.gz."
    },
    {
        type: "SINGLE",
        text: "When migrating a SLES 15 client that was previously registered directly to SUSE Customer Center (SCC) or an RMT server to SUSE Multi-Linux Manager 5, what should be done prior to or during onboarding?",
        options: [
            { text: "De-register and clean up the old SCC/RMT registration (e.g., SUSEConnect --de-register and SUSEConnect --cleanup) so conflicting upstream repositories do not remain active", correct: true },
            { text: "Keep all RMT repositories enabled alongside SMLM 5 channels so zypper can load-balance downloads", correct: false },
            { text: "Reinstall the entire operating system from scratch because RMT clients cannot be migrated", correct: false },
            { text: "Copy /etc/SUSEConnect from the client onto the SMLM 5 Server", correct: false }
        ],
        rationale: "A SLES client should only be managed by one registration server. Cleaning up prior SCC/RMT registrations (SUSEConnect --de-register / --cleanup) prevents duplicate repositories and conflicting package updates once SMLM 5 manages /etc/zypp/repos.d/susemanager:channels.repo."
    },
    {
        type: "SINGLE",
        text: "Which command inside the SUSE Multi-Linux Manager 5 container lists all available operating system labels for which a Bootstrap Repository can currently be created?",
        options: [
            { text: "mgr-create-bootstrap-repo -l", correct: true },
            { text: "mgr-create-bootstrap-repo --show-clients", correct: false },
            { text: "mgr-bootstrap --list-os", correct: false },
            { text: "salt-key --list-bootstrap", correct: false }
        ],
        rationale: "Running 'mgr-create-bootstrap-repo -l' (or '--list') inside the server container lists all synced products/distributions eligible for bootstrap repository creation."
    },
    {
        type: "SINGLE",
        text: "What is the effect of running 'salt-key -d <minion-id>' inside the SUSE Multi-Linux Manager 5 container?",
        options: [
            { text: "It deletes the specified minion's public key from the Salt Master", correct: true },
            { text: "It denies the minion permanently without removing its key file", correct: false },
            { text: "It disables the minion's SSH daemon remotely", correct: false },
            { text: "It downloads a new TLS certificate to the minion", correct: false }
        ],
        rationale: "In Salt, 'salt-key -d <minion-id>' deletes the minion's key from the Salt Master (useful when rebuilding a client with the same hostname or cleaning up decommissioned keys)."
    },
    {
        type: "SINGLE",
        text: "When does a Salt Minion's key automatically appear in the 'Denied' state in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "When a minion attempts to connect with a Minion ID that already exists in Accepted keys, but presents a different public key (key mismatch)", correct: true },
            { text: "When an administrator clicks the Reject button in Salt -> Keys", correct: false },
            { text: "When the minion fails to download a package from a custom channel", correct: false },
            { text: "When the minion uses an Activation Key with a Usage Limit", correct: false }
        ],
        rationale: "Salt places a key into the 'Denied' state automatically if a minion presents a duplicate Minion ID with a mismatched public key (for example, after an OS reinstall without deleting the old key on the Master)."
    },
    {
        type: "SINGLE",
        text: "Which System Entitlement (Add-on System Type) must be enabled on a registered client in SUSE Multi-Linux Manager 5 to manage KVM virtual machines on that host from the Web UI?",
        options: [
            { text: "Virtualization Host", correct: true },
            { text: "Container Build Host", correct: false },
            { text: "OS Image Build Host", correct: false },
            { text: "Monitoring", correct: false }
        ],
        rationale: "Enabling the 'Virtualization Host' add-on system type installs the required virtualization management packages and exposes the Virtualization tab in the Web UI to manage KVM guests and storage pools."
    },
    {
        type: "SINGLE",
        text: "Which System Entitlement (Add-on System Type) enables a SUSE Multi-Linux Manager 5 client to build Docker/OCI container images from Dockerfiles via the Web UI?",
        options: [
            { text: "Container Build Host", correct: true },
            { text: "OS Image Build Host", correct: false },
            { text: "Virtualization Host", correct: false },
            { text: "Ansible Control Node", correct: false }
        ],
        rationale: "The 'Container Build Host' entitlement designates a client system to execute container image builds (using Docker/Buildah) orchestrated by SUSE Multi-Linux Manager."
    },
    {
        type: "SINGLE",
        text: "Which System Entitlement (Add-on System Type) enables a SUSE Multi-Linux Manager 5 client to build Kiwi OS images (such as PXE, JeOS, or VM disk images)?",
        options: [
            { text: "OS Image Build Host", correct: true },
            { text: "Container Build Host", correct: false },
            { text: "Virtualization Host", correct: false },
            { text: "Monitoring", correct: false }
        ],
        rationale: "The 'OS Image Build Host' add-on system type prepares a Salt minion with Kiwi so it can build custom OS images defined under Images -> Profiles."
    },
    {
        type: "SINGLE",
        text: "Which System Entitlement (Add-on System Type) automatically configures Prometheus node_exporter (and related exporters) on a Salt minion so metrics can be scraped by a Prometheus server?",
        options: [
            { text: "Monitoring", correct: true },
            { text: "Salt", correct: false },
            { text: "Ansible Control Node", correct: false },
            { text: "Container Build Host", correct: false }
        ],
        rationale: "Assigning the 'Monitoring' add-on system type (either via an Activation Key or System Details -> Properties) enables the Prometheus exporters formula on the client."
    },
    {
        type: "SINGLE",
        text: "When generating a bootstrap script with 'mgr-bootstrap' to onboard clients through a SUSE Multi-Linux Manager 5 Proxy instead of directly to the Server, which option must be specified?",
        options: [
            { text: "--hostname=<proxy-fqdn>", correct: true },
            { text: "--proxy-only", correct: false },
            { text: "--use-squid", correct: false },
            { text: "--salt-broker=<proxy-fqdn>", correct: false }
        ],
        rationale: "Passing '--hostname=<proxy-fqdn>' to mgr-bootstrap configures the generated script so clients download packages and connect their Salt minion to the Proxy FQDN rather than the Server FQDN."
    },
    {
        type: "SINGLE",
        text: "Which CA certificate file is downloaded by clients from https://<server>/pub/ during bootstrapping so they trust the SUSE Multi-Linux Manager 5 Server's TLS certificate?",
        options: [
            { text: "RHN-ORG-TRUSTED-SSL-CERT", correct: true },
            { text: "SUSE-SALT-ROOT-CA.pem", correct: false },
            { text: "uyuni-master-key.pub", correct: false },
            { text: "zypper-trust.crt", correct: false }
        ],
        rationale: "The SUSE Multi-Linux Manager CA public certificate is published at https://<server>/pub/RHN-ORG-TRUSTED-SSL-CERT and installed into the client's system trust store during bootstrapping."
    },
    {
        type: "SINGLE",
        text: "What happens if an Activation Key specifies 'SUSE Manager Default' as its Base Channel during client onboarding?",
        options: [
            { text: "SUSE Multi-Linux Manager automatically detects the client's installed OS product and architecture and subscribes it to the matching vendor Base Channel", correct: true },
            { text: "The client is left unsubscribed from all channels until an administrator assigns one manually", correct: false },
            { text: "The client is subscribed to every Base Channel available on the server", correct: false },
            { text: "Onboarding fails with an error because a concrete Base Channel must always be selected", correct: false }
        ],
        rationale: "Selecting 'SUSE Manager Default' as the Base Channel in an Activation Key allows SMLM 5 to auto-detect the client's OS and architecture during registration and assign the corresponding synced vendor Base Channel."
    },
    {
        type: "SINGLE",
        text: "Why might an administrator prefer NOT to use 'SUSE Manager Default' as the Base Channel in an Activation Key when using Content Lifecycle Management (CLM)?",
        options: [
            { text: "Because 'SUSE Manager Default' subscribes clients to raw vendor channels rather than a specific CLM environment Base Channel (such as Dev or Prod)", correct: true },
            { text: "Because 'SUSE Manager Default' only works with Salt SSH clients", correct: false },
            { text: "Because 'SUSE Manager Default' disables GPG checking on all packages", correct: false },
            { text: "Because 'SUSE Manager Default' cannot be combined with System Groups", correct: false }
        ],
        rationale: "To ensure newly onboarded systems immediately subscribe to a frozen CLM lifecycle environment (e.g., sles15-dev-...), the Activation Key must explicitly select that CLM environment's Base Channel and Child Channels."
    },
    {
        type: "SINGLE",
        text: "When onboarding an Ubuntu 22.04 LTS client via a Bootstrap Repository, why must the Ubuntu client channels (including the Manager Tools channel) be synchronized before running mgr-create-bootstrap-repo?",
        options: [
            { text: "mgr-create-bootstrap-repo pulls the venv-salt-minion DEB package and its dependencies from the synchronized Ubuntu and Client Tools channels", correct: true },
            { text: "mgr-create-bootstrap-repo compiles venv-salt-minion from source code using gcc", correct: false },
            { text: "Ubuntu clients download the entire Base Channel during the initial curl command", correct: false },
            { text: "Bootstrap repositories for Ubuntu are downloaded directly from Canonical Launchpad at onboarding time", correct: false }
        ],
        rationale: "mgr-create-bootstrap-repo populates the bootstrap repository by copying the required Salt client packages (venv-salt-minion and dependencies) from the already-synchronized OS and SUSE Multi-Linux Manager Client Tools channels."
    },
    {
        type: "SINGLE",
        text: "Which command can an administrator run inside the SUSE Multi-Linux Manager 5 container to test basic Salt connectivity to a newly onboarded minion named 'web01.example.com'?",
        options: [
            { text: "salt 'web01.example.com' test.ping", correct: true },
            { text: "salt-key --ping web01.example.com", correct: false },
            { text: "mgrctl ping web01.example.com", correct: false },
            { text: "salt-call web01.example.com network.ping", correct: false }
        ],
        rationale: "Running 'salt <minion-id> test.ping' inside the server container (via mgrctl exec) verifies that the Salt Master can communicate with the minion and receive a 'True' response."
    },
    {
        type: "SINGLE",
        text: "What does the '-f' (--flush) option do when running 'mgr-create-bootstrap-repo -c <DISTRO> -f'?",
        options: [
            { text: "It clears existing packages from the target bootstrap repository directory before recreating it cleanly", correct: true },
            { text: "It forces all connected minions to immediately reboot", correct: false },
            { text: "It deletes all Salt keys associated with that distribution", correct: false },
            { text: "It flushes the PostgreSQL database cache", correct: false }
        ],
        rationale: "Using '-f' (--flush) with mgr-create-bootstrap-repo removes stale packages from the bootstrap repository before populating it with the latest synced packages."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to onboard 50 RHEL 9 servers automatically using Kickstart/cloud-init without manually clicking through the Web UI for each server. Which onboarding method is best suited for this automation?",
        options: [
            { text: "Generating a bootstrap script with mgr-bootstrap and executing it unattended via curl in the provisioning script", correct: true },
            { text: "Manually entering each server's IP and root password one by one in Systems -> Bootstrapping", correct: false },
            { text: "Deploying a separate SMLM 5 Proxy on every RHEL 9 server", correct: false },
            { text: "Installing rhnsd and running rhnreg_ks", correct: false }
        ],
        rationale: "Bootstrap scripts generated by mgr-bootstrap are ideal for automated, unattended onboarding at scale (via cloud-init, Kickstart, AutoYaST, or Ansible), whereas Web UI Bootstrapping is interactive."
    },
    {
        type: "SINGLE",
        text: "After onboarding a new client via 'Systems -> Bootstrapping' in the Web UI, what happens automatically once the minion key is accepted?",
        options: [
            { text: "SUSE Multi-Linux Manager applies the initial onboarding states (channels, certificates, hardware/package profile refresh, and any Activation Key configuration channels/groups)", correct: true },
            { text: "The client is immediately upgraded to the next major operating system release", correct: false },
            { text: "All existing user accounts on the client are locked", correct: false },
            { text: "Nothing happens until the administrator manually runs spacewalk-repo-sync on the client", correct: false }
        ],
        rationale: "Upon key acceptance, SUSE Multi-Linux Manager automatically triggers onboarding Salt states to configure subscribed channels, trust certificates, refresh hardware/package lists, and apply Activation Key settings."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (36-46)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which of the following settings can be configured inside an Activation Key in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Base Channel and Child Channels", correct: true },
            { text: "System Group memberships and Configuration Channels", correct: true },
            { text: "Contact Method (Default, ssh-push, ssh-push-tunnel) and Add-on System Types", correct: true },
            { text: "Root password of the SUSE Multi-Linux Manager 5 PostgreSQL database", correct: false },
            { text: "SCC organization mirror credentials", correct: false }
        ],
        rationale: "Activation Keys define Base/Child Channels, Packages, Configuration Channels, System Groups, Contact Method, Add-on System Types (entitlements), Usage Limit, and Universal Default status."
    },
    {
        type: "MULTI",
        text: "Which of the following are valid Add-on System Types (entitlements) that can be assigned to a Salt-managed system in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Virtualization Host", correct: true },
            { text: "Container Build Host", correct: true },
            { text: "Monitoring", correct: true },
            { text: "Traditional Management (rhnsd)", correct: false },
            { text: "SCC Upstream Mirror", correct: false }
        ],
        rationale: "Valid add-on system types in SMLM 5 include Virtualization Host, Container Build Host, OS Image Build Host, Monitoring, and Ansible Control Node. Traditional Management was removed in SMLM 5."
    },
    {
        type: "MULTI",
        text: "Which authentication methods are supported when onboarding a client via the Web UI under 'Systems -> Bootstrapping'? (Select 2 options)",
        options: [
            { text: "SSH username and password", correct: true },
            { text: "SSH username and private key (with optional passphrase)", correct: true },
            { text: "Kerberos keytab upload only", correct: false },
            { text: "ZeroMQ pre-shared token without SSH", correct: false }
        ],
        rationale: "Web UI Bootstrapping connects to the target host over SSH using either password authentication or an SSH private key (with optional passphrase)."
    },
    {
        type: "MULTI",
        text: "Which of the following are valid Salt key states displayed in the SUSE Multi-Linux Manager 5 Web UI under 'Salt -> Keys' and by 'salt-key -L'? (Select 3 options)",
        options: [
            { text: "Accepted", correct: true },
            { text: "Unaccepted", correct: true },
            { text: "Rejected and Denied", correct: true },
            { text: "Quarantined", correct: false },
            { text: "Promoted", correct: false }
        ],
        rationale: "Salt categorizes minion keys into four states: Accepted, Unaccepted (Pending), Rejected, and Denied."
    },
    {
        type: "MULTI",
        text: "What are the advantages of using the Salt Bundle ('venv-salt-minion') over a traditional system-Python 'salt-minion' package? (Select 2 options)",
        options: [
            { text: "It bundles its own isolated Python runtime and dependencies, preventing OS Python updates from breaking Salt", correct: true },
            { text: "It provides consistent Salt behavior across diverse Linux distributions (SLES, RHEL, AlmaLinux, Rocky, Ubuntu, Debian)", correct: true },
            { text: "It eliminates the need for TCP ports 4505 and 4506", correct: false },
            { text: "It allows managing Windows Server nodes without WinRM", correct: false }
        ],
        rationale: "The Salt Bundle (venv-salt-minion) ships a self-contained Python virtual environment, decoupling Salt from host OS Python versions and ensuring uniform behavior across multi-Linux fleets."
    },
    {
        type: "MULTI",
        text: "Which prerequisites must be met before bootstrapping a Red Hat Enterprise Linux 9 or Rocky Linux 9 client to SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "The BaseOS, AppStream, and SUSE Multi-Linux Manager Client Tools channels for EL 9 must be synchronized", correct: true },
            { text: "A Bootstrap Repository for the EL 9 distribution must be created using mgr-create-bootstrap-repo", correct: true },
            { text: "An Activation Key configured with the appropriate EL 9 Base and Child Channels (or CLM channels) should exist", correct: true },
            { text: "YaST2 must be manually compiled and installed on the RHEL 9 client", correct: false },
            { text: "The client's SELinux must be permanently deleted from the kernel", correct: false }
        ],
        rationale: "Onboarding EL 9 clients requires syncing the OS and Client Tools channels, creating the corresponding bootstrap repository with mgr-create-bootstrap-repo, and preparing an Activation Key."
    },
    {
        type: "MULTI",
        text: "Which containers are part of a deployed SUSE Multi-Linux Manager 5 Proxy pod managed by 'mgrpxy'? (Select 3 options)",
        options: [
            { text: "proxy-httpd (HTTPS reverse proxy and static content)", correct: true },
            { text: "proxy-squid (caching proxy for RPM/DEB packages)", correct: true },
            { text: "proxy-salt-broker (forwards Salt ZeroMQ ports 4505/4506)", correct: true },
            { text: "proxy-postgresql (full database replica)", correct: false },
            { text: "proxy-taskomatic (independent repodata generator)", correct: false }
        ],
        rationale: "A SMLM 5 Proxy runs lightweight containers including proxy-httpd, proxy-squid, proxy-salt-broker, proxy-ssh, and proxy-tftpd. It does not run PostgreSQL or Taskomatic."
    },
    {
        type: "MULTI",
        text: "Which statements are true when multiple Activation Keys are specified simultaneously during client onboarding (for example, '1-base-sles15,1-monitoring,1-web-group')? (Select 2 options)",
        options: [
            { text: "System Groups, Configuration Channels, Packages, and Child Channels from all specified keys are combined", correct: true },
            { text: "Only one Base Channel can be assigned to the client; if multiple keys define conflicting Base Channels, explicit key precedence rules apply", correct: true },
            { text: "The client is registered multiple times as separate duplicate system profiles", correct: false },
            { text: "SUSE Multi-Linux Manager ignores all keys after the first comma", correct: false }
        ],
        rationale: "Multiple Activation Keys can be comma-separated to compose modular configurations (combining groups, child channels, packages, and config channels), while a system can only ever have one Base Channel."
    },
    {
        type: "MULTI",
        text: "Which steps are performed by a bootstrap script generated by 'mgr-bootstrap' when executed on a client? (Select 3 options)",
        options: [
            { text: "Downloads and installs the SMLM 5 CA certificate (RHN-ORG-TRUSTED-SSL-CERT)", correct: true },
            { text: "Configures the client's Bootstrap Repository and installs venv-salt-minion", correct: true },
            { text: "Writes the master FQDN and activation key to /etc/venv-salt-minion/minion.d/susemanager.conf and starts the minion service", correct: true },
            { text: "Automatically accepts the minion's Salt key on the SMLM 5 Server via root SSH", correct: false },
            { text: "Formats all secondary data disks on the client", correct: false }
        ],
        rationale: "A bootstrap script installs the CA cert, points the client to the bootstrap repo, installs venv-salt-minion, configures susemanager.conf with the master and activation key, and starts the minion. Accepting the key happens on the server."
    },
    {
        type: "MULTI",
        text: "What happens on a SUSE Multi-Linux Manager 5 server if you reject a minion's key ('salt-key -r <minion-id>') versus deleting it ('salt-key -d <minion-id>')? (Select 2 options)",
        options: [
            { text: "Rejecting moves the key to the Rejected state so the Salt Master refuses future connections from that key until manually changed", correct: true },
            { text: "Deleting removes the key completely, so if the minion restarts and reconnects it will appear again as Unaccepted", correct: true },
            { text: "Rejecting uninstalls venv-salt-minion from the client automatically", correct: false },
            { text: "Deleting permanently bans the client's IP address in firewalld", correct: false }
        ],
        rationale: "Rejecting a key explicitly blocks that minion key from authenticating, whereas deleting removes the key record so a reconnecting minion will re-submit its key as Unaccepted."
    },
    {
        type: "MULTI",
        text: "Which options are available on the 'Systems -> Bootstrapping' Web UI form in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Host (FQDN or IP) and SSH Port", correct: true },
            { text: "Activation Key selection", correct: true },
            { text: "Proxy selection (to onboard the client through a registered Proxy)", correct: true },
            { text: "CLM Filter creation editor", correct: false },
            { text: "PostgreSQL vacuum schedule", correct: false }
        ],
        rationale: "The Web UI Bootstrapping form lets administrators specify the target Host, SSH port, authentication credentials, Activation Key, optional Proxy, and whether to use Salt SSH."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (47-54)
    // =========================================================================
    {
        type: "FILL",
        text: "What is the exact CLI command executed inside the SUSE Multi-Linux Manager 5 server container to create a Bootstrap Repository for client onboarding?",
        answer: "mgr-create-bootstrap-repo",
        validAnswers: ["mgr-create-bootstrap-repo", "/usr/sbin/mgr-create-bootstrap-repo"],
        rationale: "mgr-create-bootstrap-repo builds OS-specific bootstrap repositories under /srv/www/htdocs/pub/repositories/."
    },
    {
        type: "FILL",
        text: "What is the exact CLI command executed inside the SUSE Multi-Linux Manager 5 server container to generate a client bootstrap script under /srv/www/htdocs/pub/bootstrap/?",
        answer: "mgr-bootstrap",
        validAnswers: ["mgr-bootstrap", "/usr/bin/mgr-bootstrap"],
        rationale: "mgr-bootstrap generates customizable bootstrap scripts (such as bootstrap.sh) for unattended or CLI-based client onboarding."
    },
    {
        type: "FILL",
        text: "What is the exact package name of the default Salt Bundle minion installed on clients by SUSE Multi-Linux Manager 5?",
        answer: "venv-salt-minion",
        validAnswers: ["venv-salt-minion"],
        rationale: "SUSE Multi-Linux Manager 5 installs 'venv-salt-minion' (the Salt Bundle with its own isolated Python virtual environment) by default."
    },
    {
        type: "FILL",
        text: "What is the exact Salt command and flag used inside the SUSE Multi-Linux Manager 5 container to list all Accepted, Unaccepted, Rejected, and Denied minion keys?",
        answer: "salt-key -L",
        validAnswers: ["salt-key -L", "salt-key --list-all"],
        rationale: "'salt-key -L' (or '--list-all') displays all Salt minion keys grouped by their current state."
    },
    {
        type: "FILL",
        text: "Which CLI tool is installed on a SUSE Multi-Linux Manager 5 Proxy host to install, configure, and manage the containerized Proxy services?",
        answer: "mgrpxy",
        validAnswers: ["mgrpxy"],
        rationale: "'mgrpxy' (from the uyuni-tools package) is the lifecycle management CLI for deploying and upgrading the containerized SUSE Multi-Linux Manager 5 Proxy."
    },
    {
        type: "FILL",
        text: "What is the exact filename of the SUSE Multi-Linux Manager 5 CA public certificate published under /srv/www/htdocs/pub/ for clients to trust the server?",
        answer: "RHN-ORG-TRUSTED-SSL-CERT",
        validAnswers: ["RHN-ORG-TRUSTED-SSL-CERT"],
        rationale: "Clients download RHN-ORG-TRUSTED-SSL-CERT from https://<server>/pub/ during bootstrapping to establish TLS trust with the server."
    },
    {
        type: "FILL",
        text: "Which Salt command and flag is used inside the SUSE Multi-Linux Manager 5 container to accept a single pending minion key by its Minion ID?",
        answer: "salt-key -a",
        validAnswers: ["salt-key -a", "salt-key --accept"],
        rationale: "'salt-key -a <minion-id>' accepts a specific unaccepted minion key on the Salt Master."
    },
    {
        type: "FILL",
        text: "What is the full path of the Salt Bundle drop-in configuration file on a client that stores the SUSE Multi-Linux Manager master hostname and activation key grain?",
        answer: "/etc/venv-salt-minion/minion.d/susemanager.conf",
        validAnswers: ["/etc/venv-salt-minion/minion.d/susemanager.conf"],
        rationale: "The Salt Bundle minion reads SUSE Multi-Linux Manager connection parameters from /etc/venv-salt-minion/minion.d/susemanager.conf."
    },

    // =========================================================================
    // ORDERING QUESTIONS (55-58)
    // =========================================================================
    {
        type: "ORDER",
        text: "Arrange the steps to prepare and onboard a new SLES 15 SP6 client using a Bootstrap Script in SUSE Multi-Linux Manager 5 in the correct order.",
        items: [
            "Synchronize the SLES 15 SP6 Base, Updates, and SUSE Multi-Linux Manager Client Tools channels",
            "Create the SLES 15 SP6 Bootstrap Repository with mgrctl exec -- mgr-create-bootstrap-repo",
            "Create an Activation Key assigning the desired Base Channel, Child Channels, and System Groups",
            "Generate a bootstrap script referencing the Activation Key with mgrctl exec -- mgr-bootstrap",
            "Execute the bootstrap script on the client via curl and accept the minion key in Salt -> Keys"
        ],
        correct: [
            "Synchronize the SLES 15 SP6 Base, Updates, and SUSE Multi-Linux Manager Client Tools channels",
            "Create the SLES 15 SP6 Bootstrap Repository with mgrctl exec -- mgr-create-bootstrap-repo",
            "Create an Activation Key assigning the desired Base Channel, Child Channels, and System Groups",
            "Generate a bootstrap script referencing the Activation Key with mgrctl exec -- mgr-bootstrap",
            "Execute the bootstrap script on the client via curl and accept the minion key in Salt -> Keys"
        ],
        rationale: "Client onboarding with a bootstrap script requires synced channels first, then creating the bootstrap repo, defining the Activation Key, generating the script, executing it on the client, and accepting the Salt key."
    },
    {
        type: "ORDER",
        text: "Order the steps required to deploy a containerized SUSE Multi-Linux Manager 5 Proxy and onboard a client through it.",
        items: [
            "Generate the Proxy configuration archive (config.tar.gz) in the SMLM 5 Server Web UI under Systems -> Proxy Configuration",
            "Transfer config.tar.gz to the dedicated Proxy container host",
            "Run mgrpxy install podman config.tar.gz on the Proxy host to start the Proxy containers",
            "Verify the Proxy appears registered and healthy in the SMLM 5 Server Web UI",
            "Bootstrap the downstream client selecting the Proxy in Systems -> Bootstrapping (or using mgr-bootstrap --hostname <proxy>)"
        ],
        correct: [
            "Generate the Proxy configuration archive (config.tar.gz) in the SMLM 5 Server Web UI under Systems -> Proxy Configuration",
            "Transfer config.tar.gz to the dedicated Proxy container host",
            "Run mgrpxy install podman config.tar.gz on the Proxy host to start the Proxy containers",
            "Verify the Proxy appears registered and healthy in the SMLM 5 Server Web UI",
            "Bootstrap the downstream client selecting the Proxy in Systems -> Bootstrapping (or using mgr-bootstrap --hostname <proxy>)"
        ],
        rationale: "A containerized SMLM 5 Proxy is deployed by generating config.tar.gz on the Server, transferring it to the Proxy host, installing it via mgrpxy, verifying Proxy status, and then pointing clients to the Proxy."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to safely verify and accept a pending Salt Minion key from the command line in SUSE Multi-Linux Manager 5.",
        items: [
            "Run mgrctl exec -- salt-key -L on the SMLM 5 host to confirm the minion appears under Unaccepted Keys",
            "Run venv-salt-call --local key.finger directly on the client to obtain its local key fingerprint",
            "Run mgrctl exec -- salt-key -f <minion-id> on the SMLM 5 host and compare both fingerprints",
            "Run mgrctl exec -- salt-key -a <minion-id> to accept the verified key",
            "Run mgrctl exec -- salt <minion-id> test.ping to confirm active Salt communication"
        ],
        correct: [
            "Run mgrctl exec -- salt-key -L on the SMLM 5 host to confirm the minion appears under Unaccepted Keys",
            "Run venv-salt-call --local key.finger directly on the client to obtain its local key fingerprint",
            "Run mgrctl exec -- salt-key -f <minion-id> on the SMLM 5 host and compare both fingerprints",
            "Run mgrctl exec -- salt-key -a <minion-id> to accept the verified key",
            "Run mgrctl exec -- salt <minion-id> test.ping to confirm active Salt communication"
        ],
        rationale: "Secure Salt key acceptance requires listing pending keys, comparing the client's local fingerprint with the server's view of the key, accepting the key, and verifying communication with test.ping."
    },
    {
        type: "ORDER",
        text: "Order the steps to migrate an existing SLES 15 server currently registered to an RMT server over to SUSE Multi-Linux Manager 5.",
        items: [
            "Run SUSEConnect --de-register and SUSEConnect --cleanup on the SLES 15 client to remove RMT registration and old repo files",
            "Ensure the matching SLES 15 channels, Bootstrap Repository, and Activation Key exist on SUSE Multi-Linux Manager 5",
            "Onboard the client via Web UI Systems -> Bootstrapping or a generated bootstrap script",
            "Verify the minion key is accepted and /etc/zypp/repos.d/susemanager:channels.repo is populated",
            "Run zypper ref on the client to confirm packages are now served exclusively by SUSE Multi-Linux Manager 5"
        ],
        correct: [
            "Run SUSEConnect --de-register and SUSEConnect --cleanup on the SLES 15 client to remove RMT registration and old repo files",
            "Ensure the matching SLES 15 channels, Bootstrap Repository, and Activation Key exist on SUSE Multi-Linux Manager 5",
            "Onboard the client via Web UI Systems -> Bootstrapping or a generated bootstrap script",
            "Verify the minion key is accepted and /etc/zypp/repos.d/susemanager:channels.repo is populated",
            "Run zypper ref on the client to confirm packages are now served exclusively by SUSE Multi-Linux Manager 5"
        ],
        rationale: "Migrating from RMT to SMLM 5 starts by cleanly removing the legacy RMT/SCC registration, preparing SMLM 5 onboarding resources, bootstrapping the client with Salt, and verifying zypper uses the SMLM channels."
    },

    // =========================================================================
    // MATCHING QUESTIONS (59-63)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5 contact method to its correct architectural behavior.",
        pairs: [
            { term: "Default (Salt Minion)", def: "Persistent venv-salt-minion agent connecting outbound over ZeroMQ TCP ports 4505 and 4506" },
            { term: "ssh-push", def: "Agentless Salt SSH initiated from the server with direct HTTPS package downloads from the client" },
            { term: "ssh-push-tunnel", def: "Agentless Salt SSH that tunnels both Salt commands and HTTPS package traffic over SSH" },
            { term: "Proxy-routed Minion", def: "Salt Minion connecting to proxy-salt-broker and downloading cached packages via proxy-squid" }
        ],
        rationale: "Selecting the right contact method depends on firewall topology, scalability needs, and whether persistent agent features like Beacons are required."
    },
    {
        type: "MATCHING",
        text: "Match each salt-key command-line option to its exact action on the Salt Master.",
        pairs: [
            { term: "salt-key -L", def: "Lists all Accepted, Unaccepted, Rejected, and Denied minion keys" },
            { term: "salt-key -a <id>", def: "Accepts a single pending minion key by Minion ID" },
            { term: "salt-key -f <id>", def: "Displays the cryptographic fingerprint of a minion key for verification" },
            { term: "salt-key -d <id>", def: "Deletes a minion key from the Salt Master" }
        ],
        rationale: "The salt-key utility provides full CLI control over Salt minion key inspection, fingerprint verification, acceptance, rejection, and deletion."
    },
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5 Add-on System Type (entitlement) to its primary capability.",
        pairs: [
            { term: "Virtualization Host", def: "Allows managing KVM guests, virtual networks, and storage pools from the Web UI" },
            { term: "Container Build Host", def: "Enables building OCI and Docker container images from Dockerfiles" },
            { term: "OS Image Build Host", def: "Enables building Kiwi OS images such as JeOS and PXE boot images" },
            { term: "Monitoring", def: "Deploys and configures Prometheus exporters on the client for metrics collection" }
        ],
        rationale: "Add-on System Types extend a base Salt-managed client with specialized capabilities such as virtualization, image building, or Prometheus monitoring."
    },
    {
        type: "MATCHING",
        text: "Match each onboarding tool or path in SUSE Multi-Linux Manager 5 to its role.",
        pairs: [
            { term: "mgr-create-bootstrap-repo", def: "Creates OS-specific repositories containing venv-salt-minion for client onboarding" },
            { term: "mgr-bootstrap", def: "Generates unattended shell scripts under /srv/www/htdocs/pub/bootstrap/" },
            { term: "mgrpxy", def: "Deploys and manages containerized SUSE Multi-Linux Manager 5 Proxy services" },
            { term: "Systems -> Bootstrapping", def: "Web UI wizard that connects via SSH to onboard a client and auto-accept its Salt key" }
        ],
        rationale: "Each onboarding tool serves a distinct part of the SMLM 5 deployment workflow, from repository preparation and Proxy deployment to interactive or automated client registration."
    },
    {
        type: "MATCHING",
        text: "Match each client OS onboarding characteristic to the corresponding Linux distribution in SUSE Multi-Linux Manager 5.",
        pairs: [
            { term: "SLE Micro", def: "Uses transactional-update during bootstrap and requires a reboot to activate venv-salt-minion" },
            { term: "SLES 15", def: "Configured with /etc/zypp/repos.d/susemanager:channels.repo and managed via zypper" },
            { term: "RHEL / AlmaLinux / Rocky", def: "Requires BaseOS, AppStream, and Client Tools channels and is managed via dnf" },
            { term: "Ubuntu / Debian", def: "Uses APT deb bootstrap repositories and client channels managed via apt" }
        ],
        rationale: "SUSE Multi-Linux Manager 5 adapts its onboarding and repository management workflow to match the native packaging and filesystem architecture of each supported Linux OS."
    }
]);
