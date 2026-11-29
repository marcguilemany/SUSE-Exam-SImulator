// =============================================================================
// SECTION 5: PACKAGE, PATCH & CONFIGURATION MANAGEMENT
// =============================================================================
// [Topic Overview]
// This section covers lifecycle operations for software packages, security and
// bug fix patches (errata), Service Pack migrations, transactional updates on
// SLE Micro, Salt State Catalog and Configuration Channels, Salt Formulas with
// Forms, Highstate orchestration, and custom Salt states in /srv/salt.
// -----------------------------------------------------------------------------
//
// - Package Management (Install, Upgrade, Remove, Verify, Profiles, Locking)
// - Patch (Errata) Management (Security, Bug Fix, Enhancement, Live Patching)
// - SP Migration (Service Pack Migration Workflow & Dry Run)
// - Transactional Updates on SLE Micro (transactional-update & Btrfs snapshots)
// - Salt State Catalog & Configuration Channels (Central, State, Jinja)
// - Salt Formulas with Forms (RPMs, Metadata, Pillar Data, Group/System scope)
// - Highstate Application (System, Group, Org level, Test Mode / Dry Run)
// - Custom Salt States in /srv/salt & top.sls Integration
//
// =============================================================================
window.loadTopic("Package, Patch & Configuration Management", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "An administrator wants to verify whether the files belonging to the 'openssh' package on a managed SLES 15 minion have been modified since installation. Which SUSE Multi-Linux Manager 5 Web UI action performs this check?",
        options: [
            { text: "Navigate to System Details -> Software -> Packages -> Verify, select openssh, and click Verify Selected Packages", correct: true },
            { text: "Navigate to System Details -> Software -> Packages -> Profiles and run Compare with Base Channel", correct: false },
            { text: "Navigate to System Details -> Audit -> OpenSCAP and select RPM Integrity Scan", correct: false },
            { text: "Navigate to System Details -> States -> Highstate and run Test Mode", correct: false }
        ],
        rationale: "The Packages -> Verify tab in SUSE Multi-Linux Manager 5 schedules an RPM verification (equivalent to 'rpm -V') on the selected packages and reports checksum, size, permission, ownership, and timestamp discrepancies."
    },
    {
        type: "SINGLE",
        text: "You need to ensure that a newly deployed SLES 15 web server has the exact same set of installed RPM packages as an approved golden reference server managed by SUSE Multi-Linux Manager 5. Which feature is designed for this workflow?",
        options: [
            { text: "Create a Package Profile from the reference server and use Compare/Sync on the new server", correct: true },
            { text: "Export the reference server's Highstate YAML and import it into the new server's Software Channels", correct: false },
            { text: "Clone the reference server's Maintenance Schedule and assign it to the new server", correct: false },
            { text: "Create a Retracted Patch baseline and apply it via SP Migration", correct: false }
        ],
        rationale: "Package Profiles (System Details -> Software -> Packages -> Profiles) capture a snapshot of all installed packages on a reference system, allowing you to compare other systems against the profile and synchronize (install/remove) packages to match."
    },
    {
        type: "SINGLE",
        text: "When viewing the Packages -> Verify results for a managed system in SUSE Multi-Linux Manager 5, the '5' and 'S' flags appear next to /etc/ssh/sshd_config. What do these RPM verification flags indicate?",
        options: [
            { text: "The file's MD5/digest checksum and file size have changed from the RPM database metadata", correct: true },
            { text: "The file's SELinux context and symlink target have changed", correct: false },
            { text: "The file is locked by Zypper and skipped during patch updates", correct: false },
            { text: "The file belongs to a Level 5 security advisory and requires a system reboot", correct: false }
        ],
        rationale: "In RPM verification output (rpm -V), '5' indicates that the file digest (checksum) differs and 'S' indicates that the file size differs from the original package metadata."
    },
    {
        type: "SINGLE",
        text: "A database administrator requests that the 'postgresql15-server' package remain at its currently installed version on a specific SLES 15 minion even when bulk patch updates are applied. How should you enforce this in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "Lock the package under System Details -> Software -> Packages -> Lock", correct: true },
            { text: "Unsubscribe the system from the SLES 15 Updates child channel", correct: false },
            { text: "Mark all PostgreSQL patches as Retracted in the Patch List", correct: false },
            { text: "Disable the Salt minion service during patch windows", correct: false }
        ],
        rationale: "The Packages -> Lock feature places a Zypper package lock on the managed system, preventing upgrades or removal of the locked package during subsequent package or patch operations."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, which three primary categories are used to classify Patches (Errata)?",
        options: [
            { text: "Security Advisories, Bug Fix Advisories, and Product Enhancement Advisories", correct: true },
            { text: "Critical Patches, Kernel Live Patches, and Service Pack Migrations", correct: false },
            { text: "Base Channel Errata, Child Channel Errata, and Custom Repository Errata", correct: false },
            { text: "Mandatory Updates, Recommended Updates, and Optional Features", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager classifies patches (errata) into three standard advisory types: Security (with severity ratings and CVEs), Bug Fix, and Product Enhancement."
    },
    {
        type: "SINGLE",
        text: "While reviewing available patches in SUSE Multi-Linux Manager 5, you notice a patch marked with a 'Retracted' status. What does this status signify?",
        options: [
            { text: "The vendor withdrew the patch due to a defect or regression, and SMLM prevents it from being newly installed", correct: true },
            { text: "The patch has already been superseded by a Service Pack migration and was deleted from the database", correct: false },
            { text: "The patch requires a manual reboot before its RPM packages can be downloaded", correct: false },
            { text: "The patch is restricted to Organization Administrators and hidden from regular users", correct: false }
        ],
        rationale: "A retracted patch has been recalled by the vendor (for example, due to a regression). SMLM flags it as retracted and blocks installation of the retracted patch while warning if affected packages are already installed."
    },
    {
        type: "SINGLE",
        text: "A production SLES 15 server running a mission-critical SAP workload must receive an urgent kernel CVE fix without incurring downtime from a reboot. Which SUSE technology integrated with SUSE Multi-Linux Manager 5 addresses this requirement?",
        options: [
            { text: "SUSE Linux Enterprise Live Patching (applying kernel live patches via SMLM)", correct: true },
            { text: "Service Pack Migration with Dry Run enabled", correct: false },
            { text: "Transactional Updates using snapper rollback", correct: false },
            { text: "Salt Highstate executed with test=True", correct: false }
        ],
        rationale: "SUSE Linux Enterprise Live Patching (klp) delivers kernel security patches as live-patch RPMs that SUSE Multi-Linux Manager 5 can deploy to running kernels without requiring an immediate reboot."
    },
    {
        type: "SINGLE",
        text: "Where in the SUSE Multi-Linux Manager 5 Web UI can you search for all managed systems affected by a specific CVE identifier (such as CVE-2024-3094)?",
        options: [
            { text: "Audit -> CVE Audit", correct: true },
            { text: "Patches -> Advanced Search -> System Inventory", correct: false },
            { text: "Systems -> System Details -> Software -> Verify", correct: false },
            { text: "Configuration -> Channels -> Security Audit", correct: false }
        ],
        rationale: "The Audit -> CVE Audit page lets administrators query a specific CVE number and immediately see which systems are patched, affected (patch available in assigned or unassigned channels), or unaffected."
    },
    {
        type: "SINGLE",
        text: "You are preparing to upgrade a managed SLES 15 SP5 system to SLES 15 SP6 using SUSE Multi-Linux Manager 5. Which Web UI workflow should you use?",
        options: [
            { text: "System Details -> Software -> SP Migration", correct: true },
            { text: "System Details -> Software -> Software Channels -> Reinstall Base", correct: false },
            { text: "System Details -> Provisioning -> Autoinstallation", correct: false },
            { text: "Patches -> Patch List -> Upgrade Distribution", correct: false }
        ],
        rationale: "The SP Migration tab under System Details -> Software guides administrators through selecting a valid target Service Pack, choosing base and child channels, running a dry run, and executing the Service Pack migration."
    },
    {
        type: "SINGLE",
        text: "Before committing a Service Pack migration on a production SLES 15 minion in SUSE Multi-Linux Manager 5, what is the recommended way to detect dependency conflicts without modifying the system?",
        options: [
            { text: "Click the 'Dry Run' button on the SP Migration confirmation page", correct: true },
            { text: "Enable 'Allow Vendor Change' and click 'Migrate'", correct: false },
            { text: "Run a Package Verify action on all installed packages", correct: false },
            { text: "Apply Highstate with the locale-formula enabled", correct: false }
        ],
        rationale: "The SP Migration workflow includes a 'Dry Run' option that executes the migration simulation on the minion to identify package conflicts or missing dependencies before any packages are actually altered."
    },
    {
        type: "SINGLE",
        text: "You open the SP Migration tab for a SLES 15 SP5 minion, but no target migration path to SLES 15 SP6 is displayed. What is the most likely cause?",
        options: [
            { text: "The SLES 15 SP6 base and required child channels have not been synchronized to SUSE Multi-Linux Manager 5", correct: true },
            { text: "The minion is currently subscribed to a Salt State Channel", correct: false },
            { text: "The minion has not had Highstate applied within the last 24 hours", correct: false },
            { text: "The SMLM 5 server does not have the pxe-formula RPM installed", correct: false }
        ],
        rationale: "SP Migration only offers target Service Packs whose base and mandatory child channels are already synchronized and available to the organization (or within the system's Content Lifecycle Management environment)."
    },
    {
        type: "SINGLE",
        text: "During an SP Migration in SUSE Multi-Linux Manager 5, when should an administrator enable the 'Allow Vendor Change' option?",
        options: [
            { text: "When packages need to switch between different vendors or repositories (such as third-party or custom channels) to resolve migration dependencies", correct: true },
            { text: "When migrating a system from SLES 15 to Red Hat Enterprise Linux 9", correct: false },
            { text: "When switching a system from a Traditional client stack to a Salt minion", correct: false },
            { text: "When changing the Organization ownership of a system inside SMLM 5", correct: false }
        ],
        rationale: "Enabling 'Allow Vendor Change' passes the vendor-change flag to Zypper during SP migration, allowing packages from one vendor/repository to be replaced by newer versions from another vendor if required by dependencies."
    },
    {
        type: "SINGLE",
        text: "How does SUSE Multi-Linux Manager 5 apply package installations and updates to a managed SUSE Linux Enterprise Micro (SLE Micro) system?",
        options: [
            { text: "It uses transactional-update to apply changes into a new Btrfs snapshot, which becomes active only after a reboot", correct: true },
            { text: "It temporarily remounts the root filesystem read-write, runs zypper in, and remounts read-only without rebooting", correct: false },
            { text: "It deploys a full Autoinstallation image over PXE for every package update", correct: false },
            { text: "It bypasses RPM and deploys all packages as Flatpak containers", correct: false }
        ],
        rationale: "SLE Micro uses an immutable read-only Btrfs root filesystem. SMLM 5 invokes Salt's transactional_update module to execute package and state changes in a new snapshot; a reboot is required to boot into that snapshot."
    },
    {
        type: "SINGLE",
        text: "After scheduling a package installation on a SLE Micro minion from SUSE Multi-Linux Manager 5, the action completes successfully, yet the newly installed binary is not visible on the running system. Why?",
        options: [
            { text: "The transactional update created a new Btrfs snapshot that has not been activated by rebooting the SLE Micro host", correct: true },
            { text: "The Salt minion failed to refresh its Grains cache after zypper exited", correct: false },
            { text: "SLE Micro requires running 'rpm --rebuilddb' manually after every SMLM action", correct: false },
            { text: "The package was installed in Dry Run mode because Test Mode is always enabled on SLE Micro", correct: false }
        ],
        rationale: "Changes made by transactional-update are isolated inside a new Btrfs snapshot and do not alter the currently running root filesystem until the system is rebooted into the new snapshot."
    },
    {
        type: "SINGLE",
        text: "On a SLE Micro system managed by SUSE Multi-Linux Manager 5, what happens if a newly applied transactional update causes critical services to fail during the next boot?",
        options: [
            { text: "The health-checker service or manual GRUB snapshot selection allows automatic or clean rollback to the previous working Btrfs snapshot", correct: true },
            { text: "SMLM 5 automatically triggers a PXE reinstallation of the host", correct: false },
            { text: "The system permanently locks the root filesystem and requires manual RPM removal in single-user mode", correct: false },
            { text: "Salt automatically downgrades all packages via zypper dup --oldpackage before the kernel panics", correct: false }
        ],
        rationale: "Because transactional-update writes changes to a new Btrfs snapshot without modifying the previous working snapshot, SLE Micro can roll back cleanly via health-checker or by booting the previous snapshot."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, what is the primary difference between a Centrally Managed (Normal) Configuration Channel and a State Channel?",
        options: [
            { text: "A Centrally Managed Channel manages individual files, directories, and symlinks through Web UI forms, whereas a State Channel contains a raw Salt init.sls state file", correct: true },
            { text: "A Centrally Managed Channel only works with Ansible, whereas a State Channel only works with Salt", correct: false },
            { text: "A Centrally Managed Channel is stored in /srv/salt, whereas a State Channel is stored in /etc/salt/master.d", correct: false },
            { text: "A Centrally Managed Channel cannot use Jinja templating, whereas a State Channel cannot deploy binary files", correct: false }
        ],
        rationale: "Centrally Managed Configuration Channels let you upload/edit files, directories, and symlinks with ownership and permissions via the UI (which SMLM renders into Salt states), while State Channels let you write custom Salt SLS code directly in init.sls."
    },
    {
        type: "SINGLE",
        text: "When a minion is subscribed to multiple Configuration Channels in SUSE Multi-Linux Manager 5 that both define the file /etc/motd, how does SMLM determine which version of the file is deployed?",
        options: [
            { text: "The channel with the highest priority (lowest rank number) in the system's Configuration Channel ranking order takes precedence", correct: true },
            { text: "The channel created most recently always overwrites older channels regardless of rank", correct: false },
            { text: "Both files are concatenated alphabetically by channel label", correct: false },
            { text: "Highstate fails with a duplicate state ID error until one channel is unsubscribed", correct: false }
        ],
        rationale: "SMLM evaluates Configuration Channels according to their configured ranking order; the highest-ranked channel wins when multiple channels manage the same file path."
    },
    {
        type: "SINGLE",
        text: "You create a Centrally Managed Configuration Channel in SUSE Multi-Linux Manager 5 to distribute /etc/ntp.conf and want to insert each minion's FQDN dynamically. Which template syntax is supported natively when SMLM deploys configuration files via Salt?",
        options: [
            { text: "Jinja templating referencing Salt Grains or Pillar, such as {{ grains['fqdn'] }}", correct: true },
            { text: "Bash command substitution evaluated on the SMLM database server, such as $(hostname -f)", correct: false },
            { text: "XML XPath expressions referencing /etc/hosts", correct: false },
            { text: "Perl regular expression variables such as $ENV{FQDN}", correct: false }
        ],
        rationale: "Configuration files managed by SMLM 5 for Salt minions support Jinja templating, allowing dynamic substitution of Salt Grains (e.g., {{ grains['fqdn'] }}) and Pillar data."
    },
    {
        type: "SINGLE",
        text: "In a SUSE Multi-Linux Manager 5 State Channel, what is the mandatory filename of the main Salt state entry point?",
        options: [
            { text: "init.sls", correct: true },
            { text: "top.sls", correct: false },
            { text: "highstate.sls", correct: false },
            { text: "channel.yml", correct: false }
        ],
        rationale: "Every State Channel in SUSE Multi-Linux Manager 5 has an init.sls file as its primary Salt state entry point, which is automatically included in the minion's Highstate when the channel is assigned."
    },
    {
        type: "SINGLE",
        text: "What is the primary purpose of Salt Formulas with Forms in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "To provide pre-built Salt states paired with a Web UI form that generates Pillar data so administrators can configure services without manually writing SLS files", correct: true },
            { text: "To convert legacy Kickstart and AutoYaST XML profiles into Btrfs snapshots", correct: false },
            { text: "To replace Zypper repositories with Salt-hosted RPM caches", correct: false },
            { text: "To schedule automated database backups of the PostgreSQL container", correct: false }
        ],
        rationale: "Salt Formulas with Forms combine reusable Salt states with a declarative form.yml definition, rendering a Web UI form that writes structured Pillar data used when Highstate runs."
    },
    {
        type: "SINGLE",
        text: "An administrator enables the 'locale-formula' on a SLES 15 minion, sets the timezone to 'Europe/Madrid' in the Formula Web UI form, and clicks 'Save'. However, the minion's timezone does not change. What step was missed?",
        options: [
            { text: "Applying Highstate to the minion so Salt enforces the newly saved Pillar data", correct: true },
            { text: "Restarting the salt-master service inside the SMLM 5 container", correct: false },
            { text: "Running 'zypper refresh' on the minion", correct: false },
            { text: "Rebooting the minion into a new transactional snapshot", correct: false }
        ],
        rationale: "Saving a Salt Formula form in SUSE Multi-Linux Manager 5 only updates the Pillar data stored for the system or group. You must apply Highstate for Salt to execute the formula states on the minion."
    },
    {
        type: "SINGLE",
        text: "Where are the state files and form metadata files for RPM-packaged Salt Formulas installed by default inside the SUSE Multi-Linux Manager 5 server environment?",
        options: [
            { text: "/usr/share/salt-formulas/states/ and /usr/share/salt-formulas/metadata/", correct: true },
            { text: "/etc/salt/formulas/states/ and /etc/salt/formulas/forms/", correct: false },
            { text: "/var/lib/salt/formulas/ and /var/cache/salt/metadata/", correct: false },
            { text: "/opt/susemanager/formulas/ and /opt/susemanager/pillar/", correct: false }
        ],
        rationale: "RPM-installed Salt Formulas place their Salt state files under /usr/share/salt-formulas/states/ and their form.yml and metadata.yml files under /usr/share/salt-formulas/metadata/."
    },
    {
        type: "SINGLE",
        text: "If you author a custom Salt Formula with Forms for SUSE Multi-Linux Manager 5 rather than installing an official RPM, in which directories should you place the custom metadata (form.yml, metadata.yml) and state files?",
        options: [
            { text: "/srv/formula_metadata/<formula_name>/ for metadata and /srv/salt/<formula_name>/ for states", correct: true },
            { text: "/etc/susemanager/formulas/ for metadata and /usr/lib/salt/ for states", correct: false },
            { text: "/var/spacewalk/formulas/ for metadata and /var/spacewalk/states/ for states", correct: false },
            { text: "/root/formulas/ for metadata and /tmp/salt/ for states", correct: false }
        ],
        rationale: "Custom Salt Formulas should be placed in /srv/formula_metadata/<formula_name>/ (for form.yml and metadata.yml) and /srv/salt/<formula_name>/ (for init.sls and supporting state files) so they are preserved across upgrades."
    },
    {
        type: "SINGLE",
        text: "Inside a Salt Formula's metadata directory, which two YAML files define the formula's description/group and its Web UI form fields?",
        options: [
            { text: "metadata.yml and form.yml", correct: true },
            { text: "pillar.yml and state.yml", correct: false },
            { text: "info.sls and ui.sls", correct: false },
            { text: "manifest.yml and schema.json", correct: false }
        ],
        rationale: "A Salt Formula with Forms requires metadata.yml (describing the formula name, description, and group) and form.yml (defining the UI fields, types, and default Pillar values)."
    },
    {
        type: "SINGLE",
        text: "You enable the 'prometheus-exporters-formula' on a System Group and configure the node exporter to run on port 9100. On one specific member system, you override the port to 9105 in that system's own Formula tab. What happens when Highstate is applied to that member system?",
        options: [
            { text: "System-level formula Pillar settings take precedence over group-level settings for that system, so port 9105 is configured", correct: true },
            { text: "Group-level formula settings always override system-level settings, so port 9100 is configured", correct: false },
            { text: "Highstate fails with a Pillar merge conflict error", correct: false },
            { text: "Both ports 9100 and 9105 are opened simultaneously by two exporter daemons", correct: false }
        ],
        rationale: "When a formula is configured at both the System Group level and the individual System level, SMLM merges the Pillar data with system-specific values overriding group-level defaults."
    },
    {
        type: "SINGLE",
        text: "What happens when you click 'Apply Highstate' with the 'Test mode' checkbox enabled in the SUSE Multi-Linux Manager 5 Web UI?",
        options: [
            { text: "Salt executes state.apply with test=True, reporting all changes that would be made without modifying the minion", correct: true },
            { text: "Salt applies the Highstate to a temporary clone of the minion inside Podman", correct: false },
            { text: "Salt applies only Package states and skips Configuration Channels", correct: false },
            { text: "Salt verifies YAML syntax on the SMLM server without contacting the minion", correct: false }
        ],
        rationale: "Enabling 'Test mode' triggers Salt's dry-run execution (state.apply test=True) on the target minion, returning a detailed report of pending changes without altering the live system."
    },
    {
        type: "SINGLE",
        text: "Where in the SUSE Multi-Linux Manager 5 Web UI can an Organization Administrator assign a Configuration Channel or State Channel so that it is automatically applied to ALL systems within the organization during Highstate?",
        options: [
            { text: "Admin -> Organizations -> [Organization Name] -> States -> Configuration Channels", correct: true },
            { text: "Systems -> All -> Global Highstate", correct: false },
            { text: "Home -> User Account -> Default States", correct: false },
            { text: "Configuration -> Overview -> Organization Broadcast", correct: false }
        ],
        rationale: "Organization-wide Configuration and State Channels are assigned under Admin -> Organizations -> [Org] -> States -> Configuration Channels, ensuring every minion in the organization inherits those states."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, which internal Salt state is automatically included during Highstate to configure Zypper/DNF repository files matching the system's assigned Software Channels?",
        options: [
            { text: "channels", correct: true },
            { text: "repos.sync", correct: false },
            { text: "zypper.base", correct: false },
            { text: "software.subscribe", correct: false }
        ],
        rationale: "SMLM's built-in 'channels' Salt state writes the managed repository definition file (e.g., /etc/zypp/repos.d/susemanager:channels.repo) on minions to match their assigned Software Channels."
    },
    {
        type: "SINGLE",
        text: "Before applying Highstate to a minion in the Web UI, you want to inspect the exact combined SLS definition (including channels, formulas, and configuration channels) that SUSE Multi-Linux Manager 5 will send to the minion. Which feature shows this?",
        options: [
            { text: "The 'Highstate' tab under System Details -> States displays the rendered Highstate preview", correct: true },
            { text: "The 'Salt -> Keys' page displays the rendered SLS for every accepted key", correct: false },
            { text: "The 'Events -> History' page previews future Highstates before they are scheduled", correct: false },
            { text: "The 'Software -> Packages -> Profiles' page exports the Highstate YAML", correct: false }
        ],
        rationale: "System Details -> States -> Highstate renders and displays the complete Highstate SLS that applies to the minion before you click 'Apply Highstate'."
    },
    {
        type: "SINGLE",
        text: "Where should an administrator store custom Salt state (.sls) files on a SUSE Multi-Linux Manager 5 server so they are cleanly separated from vendor-shipped SMLM states and persist across container updates?",
        options: [
            { text: "/srv/salt/ (backed by the persistent srv-salt container volume)", correct: true },
            { text: "/usr/share/susemanager/salt/", correct: false },
            { text: "/etc/salt/minion.d/", correct: false },
            { text: "/var/cache/salt/master/", correct: false }
        ],
        rationale: "/srv/salt/ is the designated directory for custom Salt states in SMLM 5 and is persisted via a dedicated container volume, whereas /usr/share/susemanager/salt/ contains vendor-managed internal states that should not be modified."
    },
    {
        type: "SINGLE",
        text: "You have written a custom Salt state at /srv/salt/hardening/ssh.sls on the SUSE Multi-Linux Manager 5 server. How do you ensure it is automatically included whenever Highstate runs on minions whose ID starts with 'web-'?",
        options: [
            { text: "Reference 'hardening.ssh' under a 'web-*' target in /srv/salt/top.sls", correct: true },
            { text: "Rename the file to /srv/salt/web-ssh.highstate", correct: false },
            { text: "Copy the file to /usr/share/susemanager/salt/channels/", correct: false },
            { text: "Add 'include: web-*' to /etc/salt/master", correct: false }
        ],
        rationale: "Salt merges /srv/salt/top.sls with SMLM's external master_tops (mgr_master_tops). Mapping 'web-*' to 'hardening.ssh' in /srv/salt/top.sls automatically includes that state during Highstate for matching minions."
    },
    {
        type: "SINGLE",
        text: "In a custom Salt state file (/srv/salt/webserver/init.sls), you want the 'apache2' service state to restart automatically whenever the '/etc/apache2/httpd.conf' file state changes. Which Salt requisite should you use in the service.running state?",
        options: [
            { text: "watch", correct: true },
            { text: "prereq", correct: false },
            { text: "onfail", correct: false },
            { text: "order", correct: false }
        ],
        rationale: "The 'watch' requisite both ensures the referenced state runs first (like 'require') and triggers a mod_watch action—such as reloading or restarting the service—whenever the watched state reports changes."
    },
    {
        type: "SINGLE",
        text: "On a SUSE Multi-Linux Manager 5 containerized server, you need to run a Salt CLI command to test a custom state named 'baseline.ntp' in dry-run mode on minion 'sles15-node1.example.com'. Which command is correct from the container host?",
        options: [
            { text: "mgrctl exec -- salt 'sles15-node1.example.com' state.apply baseline.ntp test=True", correct: true },
            { text: "mgradm salt 'sles15-node1.example.com' apply baseline.ntp --dry-run", correct: false },
            { text: "salt-call --minion sles15-node1.example.com state.sls baseline.ntp", correct: false },
            { text: "podman exec uyuni-db salt 'sles15-node1.example.com' state.highstate", correct: false }
        ],
        rationale: "Because SMLM 5 runs in a container, 'mgrctl exec -- <cmd>' executes commands inside the server container. 'salt <target> state.apply <state> test=True' runs the specified state in dry-run mode."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, what does the Salt state execution module 'pkg.installed' guarantee when included in a State Channel?",
        options: [
            { text: "It ensures the specified package is installed, installing it if missing, without forcing upgrades if any version is already present", correct: true },
            { text: "It always upgrades the specified package to the newest version available in all repositories", correct: false },
            { text: "It verifies the package checksums using rpm -V and reinstalls corrupted files", correct: false },
            { text: "It locks the package in Zypper so no future patches can modify it", correct: false }
        ],
        rationale: "pkg.installed ensures a package is present on the minion (idempotently doing nothing if already installed), whereas pkg.latest ensures the newest available version is installed."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to apply custom Pillar variables to specific minions without using Salt Formulas. In which directory inside the SUSE Multi-Linux Manager 5 server container are custom file-based Salt Pillar SLS files stored?",
        options: [
            { text: "/srv/pillar/", correct: true },
            { text: "/srv/salt/pillar_data/", correct: false },
            { text: "/etc/salt/pillar.d/", correct: false },
            { text: "/usr/share/salt-formulas/pillar/", correct: false }
        ],
        rationale: "Custom Salt Pillar files and top.sls are placed in /srv/pillar/ (backed by a persistent volume in SMLM 5) and are merged with SMLM's external Pillar data."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which two operations can be performed directly from the System Details -> Software -> Packages section in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Installing, upgrading, removing, or verifying RPM packages on the system", correct: true },
            { text: "Creating a Package Profile and synchronizing another system to match it", correct: true },
            { text: "Editing the system's Salt /srv/salt/top.sls file directly", correct: false },
            { text: "Building a custom Content Lifecycle Management filter", correct: false }
        ],
        rationale: "Under System Details -> Software -> Packages, administrators can list/remove, install, upgrade, verify, lock packages, and create or compare Package Profiles."
    },
    {
        type: "MULTI",
        text: "Which three severity levels are used for Security Advisories (Patches) in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Critical", correct: true },
            { text: "Important", correct: true },
            { text: "Moderate", correct: true },
            { text: "Informational", correct: false },
            { text: "Retracted", correct: false }
        ],
        rationale: "Security patches in SUSE Multi-Linux Manager 5 are rated with severity levels: Critical, Important, Moderate, and Low. Retracted is a patch status, not a severity level."
    },
    {
        type: "MULTI",
        text: "Which two prerequisites must be satisfied before executing a Service Pack (SP) Migration on a SLES 15 minion in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "The target Service Pack base channel and required child channels must be synchronized in SMLM 5", correct: true },
            { text: "The minion should be fully patched to the latest maintenance updates of its current Service Pack (including Zypper and libzypp)", correct: true },
            { text: "The minion must be unsubscribed from all Salt Configuration Channels", correct: false },
            { text: "The minion must be switched to a SLE Micro transactional root filesystem", correct: false }
        ],
        rationale: "For a smooth SP Migration, the target SP channels must be synced on the SMLM server and the source system should have the latest updates (especially the package management stack) applied."
    },
    {
        type: "MULTI",
        text: "Which three statements accurately describe Transactional Updates on SLE Micro systems managed by SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "The root filesystem is mounted read-only and updates are written into a new Btrfs snapshot", correct: true },
            { text: "A reboot is required for newly installed packages or applied states to take effect", correct: true },
            { text: "If an update breaks boot or critical services, the system can roll back to the previous working snapshot", correct: true },
            { text: "Changes take effect immediately in memory without rebooting the host", correct: false },
            { text: "SLE Micro cannot be managed with Salt Highstate or Configuration Channels", correct: false }
        ],
        rationale: "SLE Micro uses transactional-update on a read-only Btrfs root filesystem: updates occur in a new snapshot, require a reboot to activate, and support atomic rollback if issues arise."
    },
    {
        type: "MULTI",
        text: "Which two types of Configuration Channels can be created under Configuration -> Channels in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Centrally Managed (Normal) Configuration Channels", correct: true },
            { text: "State Channels (containing an init.sls Salt state file)", correct: true },
            { text: "Transactional Snapshot Channels", correct: false },
            { text: "Pillar Override Channels", correct: false }
        ],
        rationale: "SMLM 5 supports Centrally Managed Configuration Channels (for files, directories, and symlinks) and State Channels (for custom Salt init.sls states)."
    },
    {
        type: "MULTI",
        text: "At which three organizational scopes can Configuration Channels or State Channels be assigned in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Organization level (applied to all systems in the organization)", correct: true },
            { text: "System Group level (applied to all members of the group)", correct: true },
            { text: "Individual System level (applied to a specific minion)", correct: true },
            { text: "Software Channel level (applied whenever a repo is synced)", correct: false },
            { text: "Maintenance Calendar level (applied only during iCal events)", correct: false }
        ],
        rationale: "Configuration and State Channels can be assigned at the Organization level, System Group level, and individual System level, and are evaluated together during Highstate."
    },
    {
        type: "MULTI",
        text: "Which two statements are true regarding Salt Formulas with Forms in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Formula parameters saved in the Web UI are stored as Salt Pillar data for the target system or group", correct: true },
            { text: "Changes configured in a Formula form do not take effect on minions until Highstate is applied", correct: true },
            { text: "Saving a Formula form immediately executes salt-call on the minion without needing Highstate", correct: false },
            { text: "Formulas can only be enabled on individual systems and are not supported on System Groups", correct: false }
        ],
        rationale: "Salt Formulas with Forms write structured Pillar data when saved in the UI, can be enabled on both systems and groups, and require applying Highstate to enforce the configuration on minions."
    },
    {
        type: "MULTI",
        text: "Which two items are automatically evaluated and enforced when Highstate runs on a managed Salt minion in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Assigned Software Channel repository definitions (via the internal 'channels' state)", correct: true },
            { text: "Enabled Salt Formulas, Configuration Channels, State Channels, and matching /srv/salt/top.sls states", correct: true },
            { text: "All pending Critical Security Patches are automatically installed and the host is rebooted", correct: false },
            { text: "Service Pack Migrations are automatically executed whenever a newer SP channel exists", correct: false }
        ],
        rationale: "Highstate enforces repository definitions ('channels'), assigned Configuration/State Channels, enabled Salt Formulas, and custom states mapped via /srv/salt/top.sls. It does not automatically perform SP migrations or install arbitrary errata unless explicitly coded in a state."
    },
    {
        type: "MULTI",
        text: "Which two features can be managed inside a Centrally Managed Configuration Channel in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Text or binary files with explicit owner, group, permissions, and optional Jinja expressions", correct: true },
            { text: "Directories and symbolic links with defined target paths", correct: true },
            { text: "Automated kernel live patch installation schedules", correct: false },
            { text: "PostgreSQL database schema migrations on the SMLM server", correct: false }
        ],
        rationale: "Centrally Managed Configuration Channels support deploying files (text/binary with Jinja support), directories, and symbolic links with full ownership and permission control."
    },
    {
        type: "MULTI",
        text: "Which two directories are used on the SUSE Multi-Linux Manager 5 server to store custom user-created Salt states and custom Salt Pillar files? (Select 2 options)",
        options: [
            { text: "/srv/salt/", correct: true },
            { text: "/srv/pillar/", correct: true },
            { text: "/usr/share/susemanager/salt/", correct: false },
            { text: "/var/log/salt/", correct: false }
        ],
        rationale: "/srv/salt/ holds custom Salt states (and custom top.sls), while /srv/pillar/ holds custom file-based Pillar data. /usr/share/susemanager/salt/ is reserved for vendor-managed internal states."
    },
    {
        type: "MULTI",
        text: "Which two Salt state modules are commonly used in custom SLS files to manage software packages and systemd services on SLES 15 minions? (Select 2 options)",
        options: [
            { text: "pkg (e.g., pkg.installed, pkg.latest, pkg.removed)", correct: true },
            { text: "service (e.g., service.running, service.dead)", correct: true },
            { text: "zypper_patch (e.g., zypper_patch.errata)", correct: false },
            { text: "systemctl_unit (e.g., systemctl_unit.start)", correct: false }
        ],
        rationale: "Salt's standard OS-agnostic state modules 'pkg' and 'service' abstract Zypper/DNF and systemd, providing states such as pkg.installed, pkg.latest, service.running, and service.dead."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "What is the exact filename required for the primary Salt state file inside a SUSE Multi-Linux Manager 5 State Channel?",
        answer: "init.sls",
        validAnswers: ["init.sls"],
        rationale: "Every State Channel in SUSE Multi-Linux Manager 5 uses init.sls as its main Salt state entry point."
    },
    {
        type: "FILL",
        text: "Which command-line tool on SLE Micro executes package installations and Salt state changes inside a new Btrfs snapshot?",
        answer: "transactional-update",
        validAnswers: ["transactional-update", "/usr/sbin/transactional-update"],
        rationale: "SLE Micro uses transactional-update to atomically apply updates and package changes to a new Btrfs snapshot without modifying the active read-only root filesystem."
    },
    {
        type: "FILL",
        text: "Specify the exact directory path inside the SUSE Multi-Linux Manager 5 server container where custom Salt state (.sls) files should be placed.",
        answer: "/srv/salt",
        validAnswers: ["/srv/salt", "/srv/salt/"],
        rationale: "Custom Salt state files and custom top.sls are placed in /srv/salt (persisted in a container volume in SMLM 5)."
    },
    {
        type: "FILL",
        text: "Which Salt parameter is passed to 'state.apply' to run Highstate in dry-run (Test mode) without making changes to the target minion?",
        answer: "test=True",
        validAnswers: ["test=True", "test=true"],
        rationale: "Passing test=True to state.apply (or state.highstate) instructs Salt to simulate state execution and report potential changes without modifying the minion."
    },
    {
        type: "FILL",
        text: "What is the exact filename inside a Salt Formula's metadata directory that defines the Web UI form fields and Pillar structure?",
        answer: "form.yml",
        validAnswers: ["form.yml"],
        rationale: "form.yml defines the input fields, data types, defaults, and layout rendered by the SUSE Multi-Linux Manager 5 Web UI for a Salt Formula."
    },
    {
        type: "FILL",
        text: "Which directory inside the SUSE Multi-Linux Manager 5 server container holds the metadata (form.yml and metadata.yml) for custom user-created Salt Formulas?",
        answer: "/srv/formula_metadata",
        validAnswers: ["/srv/formula_metadata", "/srv/formula_metadata/"],
        rationale: "Custom Salt Formula metadata directories are stored under /srv/formula_metadata/<formula_name>/ so they are not overwritten by RPM upgrades."
    },
    {
        type: "FILL",
        text: "What is the name of the Salt file in /srv/salt/ that maps target minion patterns to custom Salt states during Highstate?",
        answer: "top.sls",
        validAnswers: ["top.sls", "/srv/salt/top.sls"],
        rationale: "top.sls defines which Salt states apply to which minions during a Highstate run and is automatically merged with SMLM's external master_tops."
    },
    {
        type: "FILL",
        text: "Which Salt state function ensures a systemd daemon is active and configured to start automatically at boot (specify module.function)?",
        answer: "service.running",
        validAnswers: ["service.running"],
        rationale: "The service.running state function (often paired with 'enable: True') ensures a service is started and enabled across reboots."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Arrange the steps to configure and enforce a Salt Formula with Forms on a managed SLES 15 system in SUSE Multi-Linux Manager 5 in the correct order.",
        items: [
            "Ensure the required Salt Formula RPM is installed on the SMLM 5 server",
            "Enable the formula on the target system under System Details -> Formulas and click Save",
            "Open the newly generated formula tab, configure the form parameters, and save the Pillar data",
            "Apply Highstate to the minion so Salt enforces the formula states"
        ],
        correct: [
            "Ensure the required Salt Formula RPM is installed on the SMLM 5 server",
            "Enable the formula on the target system under System Details -> Formulas and click Save",
            "Open the newly generated formula tab, configure the form parameters, and save the Pillar data",
            "Apply Highstate to the minion so Salt enforces the formula states"
        ],
        rationale: "Formulas must first be present on the server, then enabled on the system (or group), configured via their UI form to populate Pillar data, and finally enforced by applying Highstate."
    },
    {
        type: "ORDER",
        text: "Arrange the recommended SUSE Multi-Linux Manager 5 Service Pack (SP) Migration workflow steps in the correct sequence.",
        items: [
            "Synchronize the target Service Pack base and child channels on the SMLM 5 server",
            "Apply all pending maintenance updates to the source system on its current Service Pack",
            "Select the target Service Pack and channels under Software -> SP Migration and run a Dry Run",
            "Execute the SP Migration and reboot the minion once the migration completes"
        ],
        correct: [
            "Synchronize the target Service Pack base and child channels on the SMLM 5 server",
            "Apply all pending maintenance updates to the source system on its current Service Pack",
            "Select the target Service Pack and channels under Software -> SP Migration and run a Dry Run",
            "Execute the SP Migration and reboot the minion once the migration completes"
        ],
        rationale: "Target channels must be synced first, the source system updated, the migration validated with Dry Run, and finally executed followed by a reboot into the new Service Pack."
    },
    {
        type: "ORDER",
        text: "Arrange the lifecycle steps of a package update applied via SUSE Multi-Linux Manager 5 on a SLE Micro minion.",
        items: [
            "Administrator schedules a package installation or patch update in the SMLM 5 Web UI",
            "Salt invokes transactional-update on the SLE Micro minion to create a new Btrfs snapshot and install RPMs",
            "The new snapshot is marked as the default boot target while the running root filesystem remains untouched",
            "The SLE Micro system reboots to activate the new Btrfs snapshot with the updated packages"
        ],
        correct: [
            "Administrator schedules a package installation or patch update in the SMLM 5 Web UI",
            "Salt invokes transactional-update on the SLE Micro minion to create a new Btrfs snapshot and install RPMs",
            "The new snapshot is marked as the default boot target while the running root filesystem remains untouched",
            "The SLE Micro system reboots to activate the new Btrfs snapshot with the updated packages"
        ],
        rationale: "On SLE Micro, SMLM triggers transactional-update to modify a new Btrfs snapshot without altering the active root filesystem; the update only becomes active after rebooting."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to create and deploy a custom Salt State Channel to a minion in SUSE Multi-Linux Manager 5.",
        items: [
            "Navigate to Configuration -> Channels and create a new State Channel",
            "Define the desired YAML/Jinja Salt states inside the channel's init.sls file and save",
            "Subscribe the target minion (or System Group) to the State Channel under States -> Configuration Channels",
            "Run Highstate in Test mode to verify changes, then apply Highstate to the minion"
        ],
        correct: [
            "Navigate to Configuration -> Channels and create a new State Channel",
            "Define the desired YAML/Jinja Salt states inside the channel's init.sls file and save",
            "Subscribe the target minion (or System Group) to the State Channel under States -> Configuration Channels",
            "Run Highstate in Test mode to verify changes, then apply Highstate to the minion"
        ],
        rationale: "A State Channel is created first, populated with init.sls, subscribed to target systems or groups, and then validated and enforced via Highstate."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5 configuration management concept with its accurate description.",
        pairs: [
            { term: "Centrally Managed Channel", def: "Deploys individual files, directories, and symlinks configured through Web UI forms" },
            { term: "State Channel", def: "Contains a custom Salt init.sls state file managed directly in the Web UI" },
            { term: "Salt Formula with Forms", def: "Pre-built Salt state paired with form.yml to generate Pillar data via the Web UI" },
            { term: "Custom /srv/salt State", def: "File-system based SLS states stored on the SMLM server and mapped via top.sls" }
        ],
        rationale: "SMLM 5 offers four complementary configuration layers: Centrally Managed Channels for files, State Channels for UI-hosted init.sls, Salt Formulas for form-driven Pillar states, and /srv/salt for file-based custom states."
    },
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5 Patch (Errata) concept with its purpose.",
        pairs: [
            { term: "Security Advisory", def: "Addresses vulnerabilities with CVE references and severity ratings from Low to Critical" },
            { term: "Bug Fix Advisory", def: "Resolves software defects and stability issues without security vulnerability impact" },
            { term: "Enhancement Advisory", def: "Introduces new features, hardware enablement, or performance improvements" },
            { term: "Kernel Live Patch", def: "Applies critical kernel security fixes to a running system without requiring a reboot" }
        ],
        rationale: "Understanding advisory types and Kernel Live Patching allows administrators to prioritize security remediation while minimizing production downtime."
    },
    {
        type: "MATCHING",
        text: "Match each Salt directory path on the SUSE Multi-Linux Manager 5 server with its designated content.",
        pairs: [
            { term: "/srv/salt/", def: "Custom user-defined Salt state SLS files and custom top.sls" },
            { term: "/srv/pillar/", def: "Custom file-based Salt Pillar data files and Pillar top.sls" },
            { term: "/usr/share/salt-formulas/states/", def: "State files installed by official RPM-packaged Salt Formulas" },
            { term: "/srv/formula_metadata/", def: "Custom form.yml and metadata.yml files for user-authored Salt Formulas" }
        ],
        rationale: "Keeping custom states, pillars, and formula metadata in /srv/ directories ensures separation from RPM-managed vendor files in /usr/share/."
    },
    {
        type: "MATCHING",
        text: "Match each Package Management feature in SUSE Multi-Linux Manager 5 with its primary use case.",
        pairs: [
            { term: "Package Verify", def: "Runs RPM integrity checks to detect modified checksums, permissions, or file sizes" },
            { term: "Package Lock", def: "Prevents a specific package from being upgraded or removed during future updates" },
            { term: "Package Profile", def: "Captures a golden package list from one system to compare and sync other systems" },
            { term: "SP Migration", def: "Upgrades a managed SLES system from one Service Pack to a newer Service Pack" }
        ],
        rationale: "SMLM 5 provides distinct lifecycle tools for auditing (Verify), pinning (Lock), standardizing (Profiles), and upgrading (SP Migration) software."
    },
    {
        type: "MATCHING",
        text: "Match each Salt state concept with its behavior during Highstate execution.",
        pairs: [
            { term: "test=True", def: "Simulates state execution and reports pending changes without modifying the minion" },
            { term: "watch requisite", def: "Triggers a service reload or restart whenever a referenced configuration state changes" },
            { term: "channels state", def: "Internal SMLM state that configures Zypper or DNF repositories on the minion" },
            { term: "pkg.installed", def: "Ensures a package is present on the minion without forcing upgrades if already installed" }
        ],
        rationale: "These Salt primitives form the foundation of predictable, idempotent Highstate management in SUSE Multi-Linux Manager 5."
    }
]);
