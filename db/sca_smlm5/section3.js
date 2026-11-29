// =============================================================================
// SECTION 3: SOFTWARE CHANNELS & CONTENT LIFECYCLE MANAGEMENT
// =============================================================================
// [Topic Overview]
// This section covers SUSE Multi-Linux Manager 5 software channel architecture,
// custom repositories, repository synchronization via mgrctl, GPG key handling,
// multi-distribution channel management, and Content Lifecycle Management (CLM).
// -----------------------------------------------------------------------------
//
// * Vendor Base & Child Channels
//   - SCC product sync, channel hierarchy, architecture matching
// * Custom Channels & Repositories
//   - Custom channel creation, repository URLs, Taskomatic metadata generation
// * Repository Synchronization
//   - spacewalk-repo-sync via mgrctl exec, sync schedules, logging
// * Channel Cloning & Lifecycle
//   - Original vs current state cloning, CLM advantages
// * Content Lifecycle Management (CLM)
//   - Projects, Sources, Filters (Allow/Deny, Package, Patch, AppStream)
//   - Environments (Dev -> Test -> Prod), Build & Promote workflows
// * GPG Keys & Multi-Distribution Support
//   - Custom repo GPG verification, SLES, RHEL/Alma/Rocky, Ubuntu/Debian
// =============================================================================

window.loadTopic("Software Channels & Content Lifecycle Management", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (1-35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, how many Base Channels can a single registered client system be subscribed to at any given time?",
        options: [
            { text: "Exactly one Base Channel", correct: true },
            { text: "Up to two Base Channels if one is a custom channel", correct: false },
            { text: "One Base Channel per CPU architecture detected on the client", correct: false },
            { text: "Unlimited Base Channels, provided they belong to the same OS family", correct: false }
        ],
        rationale: "A registered system in SUSE Multi-Linux Manager 5 can only be subscribed to a single Base Channel at a time, which defines the core operating system version and architecture. Additional software is provided through multiple Child Channels attached to that Base Channel."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, because the server runs inside a container, how must an administrator execute the spacewalk-repo-sync command from the container host?",
        options: [
            { text: "Using mgrctl exec -- spacewalk-repo-sync -c <channel-label>", correct: true },
            { text: "Using mgradm sync --channel <channel-label>", correct: false },
            { text: "Directly on the host OS as /usr/bin/spacewalk-repo-sync -c <channel-label>", correct: false },
            { text: "Using salt-run reposync.execute <channel-label> on the host", correct: false }
        ],
        rationale: "In SUSE Multi-Linux Manager 5, server-side CLI utilities such as spacewalk-repo-sync reside inside the uyuni-server container and are executed from the host using 'mgrctl exec' (or inside a shell opened with 'mgrctl term')."
    },
    {
        type: "SINGLE",
        text: "Which component of SUSE Multi-Linux Manager 5 is responsible for asynchronously generating repository metadata (repodata) after packages are added to or removed from a software channel?",
        options: [
            { text: "Taskomatic", correct: true },
            { text: "Salt Master", correct: false },
            { text: "Cobbler", correct: false },
            { text: "PostgreSQL autovacuum", correct: false }
        ],
        rationale: "Taskomatic is the Java-based background job scheduler in SUSE Multi-Linux Manager 5 that handles asynchronous tasks including generating and refreshing repository metadata (repodata) for channels."
    },
    {
        type: "SINGLE",
        text: "Where are the repository synchronization log files for individual channels stored inside the SUSE Multi-Linux Manager 5 server container?",
        options: [
            { text: "/var/log/rhn/reposync/<channel-label>.log", correct: true },
            { text: "/var/log/salt/reposync/<channel-label>.log", correct: false },
            { text: "/var/log/zypp/channels/<channel-label>.log", correct: false },
            { text: "/srv/www/htdocs/pub/logs/<channel-label>.log", correct: false }
        ],
        rationale: "Each channel synchronized by spacewalk-repo-sync writes its synchronization details and errors to /var/log/rhn/reposync/<channel-label>.log inside the server container."
    },
    {
        type: "SINGLE",
        text: "When creating a Content Lifecycle Management (CLM) Project in SUSE Multi-Linux Manager 5, what happens when you click the 'Build' button?",
        options: [
            { text: "Sources are combined, filters are applied, and the resulting channels are populated into the first lifecycle environment", correct: true },
            { text: "All environments in the project are simultaneously updated with the latest vendor packages", correct: false },
            { text: "A new activation key is automatically generated for every environment in the project", correct: false },
            { text: "All subscribed clients in the first environment immediately install the newly built packages", correct: false }
        ],
        rationale: "Clicking 'Build' in a CLM Project takes the defined Source channels, applies all attached Filters, and builds a new version of the software channels in the first lifecycle environment (for example, Dev). Subsequent environments are only updated when promoted."
    },
    {
        type: "SINGLE",
        text: "In Content Lifecycle Management (CLM), if you have environments ordered as Dev -> Test -> Prod, how do you move a validated channel snapshot from Dev to Test?",
        options: [
            { text: "Click 'Promote' on the Dev environment", correct: true },
            { text: "Click 'Build' on the Test environment", correct: false },
            { text: "Run spacewalk-repo-sync targeting the Test channel", correct: false },
            { text: "Reassign the CLM Project Sources to point directly to Test", correct: false }
        ],
        rationale: "In CLM, 'Build' always targets the first environment. Moving a tested snapshot to the next environment in the pipeline is performed using the 'Promote' action on the preceding environment."
    },
    {
        type: "SINGLE",
        text: "A SUSE Multi-Linux Manager 5 administrator creates a CLM Project with label 'sles15' and an environment with label 'prod'. If a source channel has the label 'sle-product-sles15-sp6-pool-x86_64', what is the label of the generated environment channel?",
        options: [
            { text: "sles15-prod-sle-product-sles15-sp6-pool-x86_64", correct: true },
            { text: "prod-sles15-sle-product-sles15-sp6-pool-x86_64", correct: false },
            { text: "sle-product-sles15-sp6-pool-x86_64-sles15-prod", correct: false },
            { text: "clm-sles15-prod-x86_64", correct: false }
        ],
        rationale: "CLM automatically constructs generated channel labels using the naming convention <project-label>-<environment-label>-<source-channel-label>."
    },
    {
        type: "SINGLE",
        text: "In Content Lifecycle Management (CLM), how are 'Allow' and 'Deny' filters evaluated when both types are attached to the same Project?",
        options: [
            { text: "Deny filters are applied first to exclude matching content, and Allow filters override Deny filters to re-include specific matching content", correct: true },
            { text: "Allow filters are applied first, and Deny filters always take final precedence over Allow filters", correct: false },
            { text: "Filters are evaluated strictly in alphabetical order by filter name", correct: false },
            { text: "Only one filter type (either Allow or Deny) can be attached to a single CLM Project", correct: false }
        ],
        rationale: "In SUSE Multi-Linux Manager CLM, all content from sources is included by default; Deny filters remove matching packages or patches, and Allow filters act as exceptions that re-include content even if matched by a Deny filter."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to freeze a CLM environment so that it only contains patches released on or before March 1, 2026, while excluding all newer patches. Which CLM filter configuration achieves this?",
        options: [
            { text: "A Deny filter of type Patch (Issue Date) matching patches issued on or after March 2, 2026", correct: true },
            { text: "An Allow filter of type Package (NEVRA) with the date string 2026-03-01", correct: false },
            { text: "A Deny filter of type AppStream Module matching all modules newer than March 1, 2026", correct: false },
            { text: "An Allow filter of type Patch (Advisory Name) using a wildcard for 2025", correct: false }
        ],
        rationale: "Because CLM includes all source content by default, freezing content to a specific cutoff date is achieved by creating a Deny filter based on Patch Issue Date for patches issued on or after the day following the cutoff date."
    },
    {
        type: "SINGLE",
        text: "After modifying a filter attached to an existing CLM Project, what must the administrator do for the change to take effect in the Production (Prod) environment of a Dev -> Test -> Prod pipeline?",
        options: [
            { text: "Run a new Build to update Dev, then Promote Dev to Test, and finally Promote Test to Prod", correct: true },
            { text: "Save the filter; Taskomatic automatically updates Dev, Test, and Prod in place", correct: false },
            { text: "Click Promote directly on the Prod environment to pull the updated filter", correct: false },
            { text: "Delete and recreate the Prod environment before saving the filter", correct: false }
        ],
        rationale: "Filter changes only take effect when a new Build is executed on the first environment (Dev). The resulting snapshot must then be promoted sequentially through Test and into Prod."
    },
    {
        type: "SINGLE",
        text: "When synchronizing an Ubuntu or Debian repository into a custom channel using spacewalk-repo-sync, which repository type option (-t) must be specified?",
        options: [
            { text: "-t deb", correct: true },
            { text: "-t apt", correct: false },
            { text: "-t dpkg", correct: false },
            { text: "-t ubuntu", correct: false }
        ],
        rationale: "spacewalk-repo-sync uses '-t deb' to synchronize Debian/Ubuntu APT repositories, whereas '-t yum' is used for RPM-based repositories."
    },
    {
        type: "SINGLE",
        text: "Which Web UI navigation path in SUSE Multi-Linux Manager 5 is used to add SUSE Customer Center (SCC) organization credentials and synchronize vendor products?",
        options: [
            { text: "Admin -> Setup Wizard -> Organization Credentials and SUSE Products", correct: true },
            { text: "Software -> Manage -> Channels -> Import SCC Key", correct: false },
            { text: "Systems -> Activation Keys -> Vendor Sync", correct: false },
            { text: "Content Lifecycle -> Sources -> SUSE Customer Center", correct: false }
        ],
        rationale: "SCC organization credentials and vendor product selection/synchronization are configured under Admin -> Setup Wizard (Organization Credentials and SUSE Products tabs)."
    },
    {
        type: "SINGLE",
        text: "What happens if a repository attached to a custom channel has 'Has Signed Metadata' enabled, but the corresponding GPG public key is not trusted by the SUSE Multi-Linux Manager server?",
        options: [
            { text: "Repository synchronization fails with a metadata signature verification error", correct: true },
            { text: "The server automatically downloads and trusts any GPG key found at the repository URL", correct: false },
            { text: "Packages are synchronized without metadata and marked as untrusted in the Web UI", correct: false },
            { text: "Taskomatic disables GPG checking permanently for that channel", correct: false }
        ],
        rationale: "When 'Has Signed Metadata' is enabled on a repository, spacewalk-repo-sync verifies the upstream repository metadata signature against the server's trusted GPG keyring and aborts synchronization if the key is missing or invalid."
    },
    {
        type: "SINGLE",
        text: "Why is it considered a best practice to create a CLM filter that handles AppStream modules when managing RHEL 8/9, AlmaLinux, or Rocky Linux channels?",
        options: [
            { text: "Modular repositories require AppStream module metadata to remain consistent so dnf can resolve modular streams without dependency errors", correct: true },
            { text: "AppStream modules are automatically converted into SUSE PTF packages during CLM builds", correct: false },
            { text: "Without an AppStream filter, spacewalk-repo-sync cannot download any RPMs from RHEL BaseOS channels", correct: false },
            { text: "AppStream filters are required to convert Debian packages into RPM format", correct: false }
        ],
        rationale: "Enterprise Linux 8/9 distributions (RHEL, AlmaLinux, Rocky Linux) use DNF modularity in AppStream channels. CLM provides dedicated AppStream Module filters to select specific module streams and preserve valid modular metadata (modules.yaml)."
    },
    {
        type: "SINGLE",
        text: "When creating a Custom Child Channel in SUSE Multi-Linux Manager 5, what requirement must be met regarding its Parent Channel?",
        options: [
            { text: "The Child Channel must have a compatible architecture with the selected Parent (Base) Channel", correct: true },
            { text: "The Parent Channel must also be a custom channel; vendor Base Channels cannot have custom Child Channels", correct: false },
            { text: "The Parent Channel must be empty before a custom Child Channel can be attached", correct: false },
            { text: "The Child Channel must use the exact same GPG key as the Parent Channel", correct: false }
        ],
        rationale: "A custom Child Channel can be attached to either a vendor Base Channel or a custom Base Channel, provided its architecture is compatible (e.g., x86_64 or noarch for an x86_64 Base Channel)."
    },
    {
        type: "SINGLE",
        text: "Which option of spacewalk-repo-sync downloads only the latest version of each package from an upstream repository instead of all historical package versions?",
        options: [
            { text: "--latest", correct: true },
            { text: "--newest-only", correct: false },
            { text: "--prune-old", correct: false },
            { text: "--current-state", correct: false }
        ],
        rationale: "Passing '--latest' to spacewalk-repo-sync instructs it to synchronize only the newest version of each package from the upstream repository, saving disk space and synchronization time."
    },
    {
        type: "SINGLE",
        text: "What is the primary limitation of using the legacy Channel Cloning feature ('Software -> Manage -> Channels -> Clone Channel') compared to Content Lifecycle Management (CLM)?",
        options: [
            { text: "Channel Cloning operates on one channel at a time without built-in multi-stage environment pipelines, reusable filter sets, or versioned build history", correct: true },
            { text: "Channel Cloning cannot copy vendor channels synchronized from SUSE Customer Center", correct: false },
            { text: "Cloned channels cannot be assigned to Activation Keys", correct: false },
            { text: "Channel Cloning only works for Debian and Ubuntu channels", correct: false }
        ],
        rationale: "While Channel Cloning can copy a single channel's original or current state, CLM provides a structured multi-channel workflow with reusable Allow/Deny filters, multi-stage environments (Dev/Test/Prod), atomic Build/Promote operations, and version history."
    },
    {
        type: "SINGLE",
        text: "When cloning a channel using the 'Original state of the channel (no patches)' option, which packages are included in the cloned channel?",
        options: [
            { text: "Only the initial GA/Pool packages that are not associated with any errata/patches", correct: true },
            { text: "All packages currently in the channel including every released security patch", correct: false },
            { text: "Zero packages; an empty channel structure is created", correct: false },
            { text: "Only packages signed with the organization's custom GPG key", correct: false }
        ],
        rationale: "Cloning the 'Original state of the channel (no patches)' copies only the baseline packages without any subsequent patch updates, allowing administrators to selectively merge patches later."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, which CLI utility can be run inside the server container to synchronize SUSE Customer Center (SCC) product metadata and channels without using the Web UI?",
        options: [
            { text: "mgr-sync", correct: true },
            { text: "zypper-scc-sync", correct: false },
            { text: "rmt-cli", correct: false },
            { text: "suseconnect-sync", correct: false }
        ],
        rationale: "The 'mgr-sync' command (executed via 'mgrctl exec -- mgr-sync ...') allows administrators to list, add, and refresh SUSE Customer Center products and channels from the command line."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to synchronize a custom RPM repository hosted on a local filesystem directory mounted inside the SUSE Multi-Linux Manager 5 container at /srv/custom-repo. Which Repository URL format should be configured?",
        options: [
            { text: "file:///srv/custom-repo", correct: true },
            { text: "local://srv/custom-repo", correct: false },
            { text: "dir:/srv/custom-repo", correct: false },
            { text: "nfs:///srv/custom-repo", correct: false }
        ],
        rationale: "Local directory repositories in SUSE Multi-Linux Manager use the standard RFC URI scheme 'file:///path/to/repo'."
    },
    {
        type: "SINGLE",
        text: "Which CLM filter type allows an administrator to deny a specific package version based on its exact Name, Epoch, Version, Release, and Architecture?",
        options: [
            { text: "Package (NEVRA)", correct: true },
            { text: "Package (Provides)", correct: false },
            { text: "Patch (Synopsis)", correct: false },
            { text: "Patch (Advisory Name)", correct: false }
        ],
        rationale: "The 'Package (NEVRA)' filter matches packages by their full Name-Epoch:Version-Release.Architecture identifier (or components thereof), giving precise version-level control."
    },
    {
        type: "SINGLE",
        text: "Where are the actual RPM and DEB package binary files stored inside the SUSE Multi-Linux Manager 5 server container?",
        options: [
            { text: "/var/spacewalk/packages", correct: true },
            { text: "/srv/www/htdocs/packages", correct: false },
            { text: "/var/cache/zypp/packages", correct: false },
            { text: "/etc/rhn/packages", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager stores synchronized package files on disk under /var/spacewalk/packages (mounted via persistent container storage volume var-spacewalk)."
    },
    {
        type: "SINGLE",
        text: "When a Salt minion's channel subscriptions are changed in the SUSE Multi-Linux Manager 5 Web UI, which Salt state is executed to update the client's repository configuration files (such as /etc/zypp/repos.d/susemanager:channels.repo)?",
        options: [
            { text: "channels", correct: true },
            { text: "reposync", correct: false },
            { text: "zypp.refresh", correct: false },
            { text: "clm.apply", correct: false }
        ],
        rationale: "Applying the 'channels' Salt state (or running a highstate) updates the client's repository configuration file (e.g., /etc/zypp/repos.d/susemanager:channels.repo on SLES) to reflect its current channel subscriptions."
    },
    {
        type: "SINGLE",
        text: "In a CLM Project, an administrator notices that after removing a security patch with a Deny filter, a newer version of the affected package still appears in the built environment. What is the most likely cause?",
        options: [
            { text: "Another newer patch (not matched by the Deny filter) also includes a newer version of that same package", correct: true },
            { text: "CLM Deny filters cannot remove security patches from vendor channels", correct: false },
            { text: "The client's zypper cache overrode the CLM Build", correct: false },
            { text: "Patch filters only hide patch metadata and never remove associated packages", correct: false }
        ],
        rationale: "When a Deny patch filter excludes a specific patch, its packages are excluded unless another included patch or newer update in the source channel also provides an updated version of that package."
    },
    {
        type: "SINGLE",
        text: "Which command can be used inside the SUSE Multi-Linux Manager 5 container to list all channels that currently have repositories assigned to them for synchronization?",
        options: [
            { text: "spacewalk-repo-sync -l", correct: true },
            { text: "spacewalk-repo-sync --show-all-channels", correct: false },
            { text: "mgr-sync list repos", correct: false },
            { text: "taskomatic --list-repos", correct: false }
        ],
        rationale: "Running 'spacewalk-repo-sync -l' (or '--list') outputs a list of all channels that have associated repositories configured for synchronization."
    },
    {
        type: "SINGLE",
        text: "When configuring a Custom Channel for a third-party RPM repository, what is the purpose of specifying the 'GPG key URL', 'GPG key ID', and 'GPG key Fingerprint' fields on the channel configuration page?",
        options: [
            { text: "To inform clients where to obtain and how to verify the GPG public key used to validate package signatures from that channel", correct: true },
            { text: "To encrypt network traffic between the SMLM 5 server and the upstream repository", correct: false },
            { text: "To sign the SMLM 5 Web UI TLS certificate automatically", correct: false },
            { text: "To authenticate the administrator's login to SUSE Customer Center", correct: false }
        ],
        rationale: "The GPG key URL, ID, and Fingerprint fields on a channel provide metadata and key verification details so clients can verify the authenticity of RPM packages delivered through that channel."
    },
    {
        type: "SINGLE",
        text: "What happens to existing subscribed clients when a CLM environment they are subscribed to is updated via a Build or Promote operation?",
        options: [
            { text: "The clients remain subscribed to the same environment channels and automatically see the updated packages and patches once repodata regeneration completes", correct: true },
            { text: "The clients are automatically unsubscribed and must be re-registered with a new activation key", correct: false },
            { text: "The clients automatically reboot to switch to the new channel version", correct: false },
            { text: "The clients continue seeing the old channel snapshot until their Salt keys are rotated", correct: false }
        ],
        rationale: "Because CLM environments maintain stable channel labels (e.g., <project>-<env>-<source>), updating an environment via Build or Promote updates the channel contents in place; subscribed clients automatically receive the new metadata without changing subscriptions."
    },
    {
        type: "SINGLE",
        text: "Which type of CLM filter should an administrator use to exclude a specific CVE (for example, CVE-2025-12345) or include only patches addressing a specific CVE?",
        options: [
            { text: "Patch (CVE)", correct: true },
            { text: "Package (Provides)", correct: false },
            { text: "Patch (Keyword)", correct: false },
            { text: "Package (Name)", correct: false }
        ],
        rationale: "CLM provides a dedicated 'Patch (CVE)' filter matcher that matches errata/patches associated with a specific CVE identifier."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, which tool is recommended for synchronizing channels in an air-gapped (disconnected) environment where the server has no direct internet access?",
        options: [
            { text: "Inter-Server Sync (ISS v2) using the inter-server-sync CLI tool", correct: true },
            { text: "Direct zypper mirror over SSH", correct: false },
            { text: "Manual copying of /etc/zypp/repos.d files", correct: false },
            { text: "Salt Mine file transfer", correct: false }
        ],
        rationale: "Inter-Server Sync v2 (inter-server-sync) is the supported mechanism in SUSE Multi-Linux Manager 5 for exporting channels, packages, and metadata from a connected hub/master server and importing them into an air-gapped server."
    },
    {
        type: "SINGLE",
        text: "When managing Ubuntu 22.04 LTS clients in SUSE Multi-Linux Manager 5, which repository metadata format is generated by Taskomatic for Ubuntu channels?",
        options: [
            { text: "APT repository metadata (Packages.gz, Release, and Release.gpg / InRelease)", correct: true },
            { text: "RPM-MD repomd.xml and primary.xml.gz", correct: false },
            { text: "SUSE YaST2 content files", correct: false },
            { text: "Flatpak ostree metadata", correct: false }
        ],
        rationale: "For Debian and Ubuntu channels (Arch: AMD64 Debian), Taskomatic generates APT-compatible metadata including Packages.gz and Release files so that apt on clients can consume the channels natively."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to test a spacewalk-repo-sync run against a newly configured custom repository without actually importing any packages into the database. Which flag should be used?",
        options: [
            { text: "--dry-run", correct: true },
            { text: "--simulate-only", correct: false },
            { text: "--no-commit", correct: false },
            { text: "--test-url", correct: false }
        ],
        rationale: "The '--dry-run' option tells spacewalk-repo-sync to inspect the upstream repository and report what would be synchronized without downloading or importing packages."
    },
    {
        type: "SINGLE",
        text: "Which patch keyword filter value in CLM can be used to identify patches that require a system reboot after installation?",
        options: [
            { text: "reboot_suggested", correct: true },
            { text: "force_restart", correct: false },
            { text: "kernel_reboot_only", correct: false },
            { text: "livepatch_blocked", correct: false }
        ],
        rationale: "SUSE errata/patch metadata uses the keyword 'reboot_suggested' (as well as 'restart_suggested') to flag patches that require a reboot; CLM Patch (Keyword) filters can match this keyword."
    },
    {
        type: "SINGLE",
        text: "If an administrator deletes a Custom Channel that still has systems subscribed to it, what is the behavior in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "The Web UI prevents deletion unless the administrator explicitly checks the option to unsubscribe affected systems (or unsubscribes them first)", correct: true },
            { text: "The subscribed systems are permanently deleted from SUSE Multi-Linux Manager", correct: false },
            { text: "The channel is automatically converted into a CLM archive", correct: false },
            { text: "The subscribed systems are automatically migrated to the SLES default Base Channel", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager protects against accidental removal of channels in use by warning the administrator and requiring confirmation to unsubscribe systems (or unsubscribing them beforehand) before deleting the channel."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of the 'Child Channels' tab inside a Base Channel's detail page in the SUSE Multi-Linux Manager 5 Web UI?",
        options: [
            { text: "It lists all Child Channels that are parented to that specific Base Channel", correct: true },
            { text: "It displays all CLM environments derived from that Base Channel", correct: false },
            { text: "It shows all downstream Proxy servers caching that channel", correct: false },
            { text: "It lists all Activation Keys that exclude that Base Channel", correct: false }
        ],
        rationale: "The 'Child Channels' tab on a Base Channel's details page shows every Child Channel associated with that Base Channel, along with package counts and provider details."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, how can an administrator verify whether a channel's repository metadata (repodata) has finished regenerating after a large sync or CLM build?",
        options: [
            { text: "Check the 'Last Repo Build' timestamp on the channel's Details page or inspect /var/log/rhn/rhn_taskomatic_daemon.log", correct: true },
            { text: "Run zypper lr on the container host OS", correct: false },
            { text: "Check the 'Salt -> Keys' page for a green checkmark", correct: false },
            { text: "Run mgradm status --repodata on the host", correct: false }
        ],
        rationale: "The 'Last Repo Build' field on the channel's Details page (and the Taskomatic daemon log at /var/log/rhn/rhn_taskomatic_daemon.log inside the container) indicates when repodata generation completed."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (36-46)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which of the following are valid core components of a Content Lifecycle Management (CLM) Project in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Sources (Base and Child software channels)", correct: true },
            { text: "Filters (Allow and Deny rules)", correct: true },
            { text: "Environments (Lifecycle stages such as Dev, Test, Prod)", correct: true },
            { text: "Salt Beacons", correct: false },
            { text: "Virtualization Storage Pools", correct: false }
        ],
        rationale: "A CLM Project consists of Sources (the input base and child channels), Filters (rules to allow or deny packages, patches, or modules), and Environments (sequential lifecycle stages where built channels are published and promoted)."
    },
    {
        type: "MULTI",
        text: "Which of the following filter match criteria are supported when creating a Patch filter in Content Lifecycle Management (CLM)? (Select 3 options)",
        options: [
            { text: "Advisory Name", correct: true },
            { text: "Issue Date", correct: true },
            { text: "Synopsis", correct: true },
            { text: "CPU Core Count", correct: false },
            { text: "Minion Grain OS Family", correct: false }
        ],
        rationale: "CLM Patch filters support matching by Advisory Name, Issue Date, Synopsis, Keyword, CVE, and Contains Package (NEVRA/Name), among others. Hardware or Salt grain attributes are not CLM filter criteria."
    },
    {
        type: "MULTI",
        text: "Which Linux distributions are supported for software channel management in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "SUSE Linux Enterprise Server (SLES) and SLE Micro", correct: true },
            { text: "Red Hat Enterprise Linux, AlmaLinux, and Rocky Linux", correct: true },
            { text: "Ubuntu LTS and Debian", correct: true },
            { text: "Microsoft Windows Server 2022", correct: false },
            { text: "macOS Sequoia", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager 5 is designed for heterogeneous Linux environments, supporting SUSE (SLES, SLE Micro, openSUSE), Red Hat family (RHEL, AlmaLinux, Rocky Linux, Oracle Linux, Amazon Linux), and Debian family (Ubuntu, Debian)."
    },
    {
        type: "MULTI",
        text: "When configuring a custom software repository under 'Software -> Manage -> Repositories -> Create Repository', which repository types are available? (Select 2 options)",
        options: [
            { text: "yum (for RPM-based repositories)", correct: true },
            { text: "deb (for Debian/Ubuntu APT repositories)", correct: true },
            { text: "msi (for Windows installers)", correct: false },
            { text: "oci (for Helm charts only)", correct: false }
        ],
        rationale: "SUSE Multi-Linux Manager supports 'yum' (RPM-MD) and 'deb' (APT) as standard software repository types, alongside 'uln' for Oracle Linux Network."
    },
    {
        type: "MULTI",
        text: "Which statements accurately describe Vendor Channels versus Custom Channels in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Vendor Channels are synchronized from SUSE Customer Center (SCC) and cannot have their metadata or packages arbitrarily edited", correct: true },
            { text: "Custom Channels can be created by administrators to host internal, third-party, or non-SUSE upstream repositories", correct: true },
            { text: "Vendor Channels can only be used in Dev environments and never in Production", correct: false },
            { text: "Custom Channels cannot be used as Sources in a CLM Project", correct: false }
        ],
        rationale: "Vendor Channels are read-only channels synced from SCC (or vendor feeds), while Custom Channels allow administrators to host third-party or in-house repositories. Both Vendor and Custom Channels can be used as CLM Sources."
    },
    {
        type: "MULTI",
        text: "When creating a Custom Channel in the Web UI, which fields are mandatory? (Select 3 options)",
        options: [
            { text: "Channel Name", correct: true },
            { text: "Channel Label", correct: true },
            { text: "Architecture", correct: true },
            { text: "GPG key URL", correct: false },
            { text: "CLM Project assignment", correct: false }
        ],
        rationale: "Channel Name, Channel Label, Architecture, and Channel Summary are mandatory when creating a Custom Channel. GPG key fields are optional (though recommended), and CLM assignment is done separately."
    },
    {
        type: "MULTI",
        text: "Which methods can be used to schedule or trigger automatic synchronization of a Custom Channel's attached repositories in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Configuring a recurring sync schedule in the Web UI under Software -> Manage -> Channels -> <Channel> -> Repositories -> Sync", correct: true },
            { text: "Scheduling a cron job or systemd timer on the host that runs 'mgrctl exec -- spacewalk-repo-sync -c <channel-label>'", correct: true },
            { text: "Editing /etc/zypp/zypper.conf on each registered Salt minion", correct: false },
            { text: "Restarting the PostgreSQL container every night", correct: false }
        ],
        rationale: "Repository syncs can be scheduled natively via Taskomatic in the Web UI (channel Repositories -> Sync tab) or triggered externally via mgrctl exec running spacewalk-repo-sync."
    },
    {
        type: "MULTI",
        text: "Which of the following actions can be performed using the 'mgr-sync' CLI tool inside the SUSE Multi-Linux Manager 5 container? (Select 3 options)",
        options: [
            { text: "Refresh the product and channel catalog from SUSE Customer Center (mgr-sync refresh)", correct: true },
            { text: "List available SUSE products and channels (mgr-sync list products / channels)", correct: true },
            { text: "Add and start synchronizing a SUSE product or channel (mgr-sync add product / channel)", correct: true },
            { text: "Promote a CLM environment from Test to Prod", correct: false },
            { text: "Accept pending Salt minion keys", correct: false }
        ],
        rationale: "mgr-sync manages SUSE Customer Center (SCC) synchronization from the CLI: refreshing catalogs, listing products/channels, and adding products/channels for sync."
    },
    {
        type: "MULTI",
        text: "What are valid use cases for Content Lifecycle Management (CLM) in an enterprise SUSE Multi-Linux Manager 5 deployment? (Select 3 options)",
        options: [
            { text: "Freezing patch levels for staging and testing before promoting identical content to production servers", correct: true },
            { text: "Filtering out specific buggy kernel versions or packages using Deny filters while allowing critical security patches", correct: true },
            { text: "Maintaining repeatable, versioned channel snapshots with an audit trail of Build and Promote history", correct: true },
            { text: "Replacing PostgreSQL with an embedded SQLite database", correct: false },
            { text: "Deploying bare-metal PXE boot images without Cobbler", correct: false }
        ],
        rationale: "CLM excels at staged patching (Dev -> Test -> Prod), granular package/patch filtering, and maintaining versioned, auditable snapshots of software channels."
    },
    {
        type: "MULTI",
        text: "Which statements are true regarding GPG keys for custom repositories in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Custom GPG public keys can be hosted in /srv/www/htdocs/pub/ inside the server container so clients can fetch them via HTTPS", correct: true },
            { text: "When using 'Has Signed Metadata' on a repository, the upstream GPG key must be imported into the server's GPG keyring", correct: true },
            { text: "SUSE Multi-Linux Manager automatically strips all GPG signatures from RPMs during spacewalk-repo-sync", correct: false },
            { text: "GPG verification is only supported on SLES clients and ignored on RHEL and Ubuntu", correct: false }
        ],
        rationale: "Administrators commonly place custom GPG public keys under /srv/www/htdocs/pub/ (accessible via https://<server>/pub/) for client distribution, and must import upstream repo signing keys into the server keyring if signed metadata verification is enabled."
    },
    {
        type: "MULTI",
        text: "Which package-level criteria can be used in a CLM Package filter? (Select 2 options)",
        options: [
            { text: "Package Name (equals, contains, matches regex)", correct: true },
            { text: "Package NEVRA (Name, Epoch, Version, Release, Architecture)", correct: true },
            { text: "Package Installation Timestamp on the minion", correct: false },
            { text: "Package Disk I/O Usage", correct: false }
        ],
        rationale: "CLM Package filters support matching by Name, NEVRA, and Provides (capabilities), allowing administrators to include or exclude packages based on metadata rather than runtime minion metrics."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (47-54)
    // =========================================================================
    {
        type: "FILL",
        text: "What is the exact command-line tool executed inside the SUSE Multi-Linux Manager 5 container to synchronize packages from an external repository into a software channel?",
        answer: "spacewalk-repo-sync",
        validAnswers: ["spacewalk-repo-sync", "/usr/bin/spacewalk-repo-sync"],
        rationale: "spacewalk-repo-sync is the core CLI utility that synchronizes upstream RPM or DEB repositories into SUSE Multi-Linux Manager software channels."
    },
    {
        type: "FILL",
        text: "On the SUSE Multi-Linux Manager 5 container host, which command is used to execute a server CLI tool (such as spacewalk-repo-sync or mgr-sync) inside the running uyuni-server container?",
        answer: "mgrctl exec",
        validAnswers: ["mgrctl exec", "mgrctl"],
        rationale: "'mgrctl exec' runs commands inside the containerized SUSE Multi-Linux Manager 5 server directly from the host OS."
    },
    {
        type: "FILL",
        text: "What is the exact directory path inside the SUSE Multi-Linux Manager 5 server container where per-channel repository synchronization log files are written?",
        answer: "/var/log/rhn/reposync",
        validAnswers: ["/var/log/rhn/reposync", "/var/log/rhn/reposync/"],
        rationale: "All spacewalk-repo-sync operations write channel-specific logs to /var/log/rhn/reposync/<channel-label>.log inside the server container."
    },
    {
        type: "FILL",
        text: "Which CLI command inside the SUSE Multi-Linux Manager 5 container is used to refresh and synchronize SUSE Customer Center (SCC) products and channels?",
        answer: "mgr-sync",
        validAnswers: ["mgr-sync", "/usr/bin/mgr-sync"],
        rationale: "mgr-sync interacts with SUSE Customer Center (SCC) from the command line to refresh catalogs, list products, and add/sync channels."
    },
    {
        type: "FILL",
        text: "What is the full path of the repository configuration file managed by SUSE Multi-Linux Manager 5 on a SLES 15 Salt minion that defines its subscribed channels?",
        answer: "/etc/zypp/repos.d/susemanager:channels.repo",
        validAnswers: ["/etc/zypp/repos.d/susemanager:channels.repo"],
        rationale: "On SLES clients, applying the 'channels' Salt state generates and manages /etc/zypp/repos.d/susemanager:channels.repo containing all subscribed Base and Child Channels."
    },
    {
        type: "FILL",
        text: "In Content Lifecycle Management (CLM), what is the exact acronym representing Name, Epoch, Version, Release, and Architecture used for precise package filtering?",
        answer: "NEVRA",
        validAnswers: ["NEVRA", "nevra"],
        rationale: "NEVRA stands for Name, Epoch, Version, Release, Architecture and is used in CLM Package filters to target exact package builds."
    },
    {
        type: "FILL",
        text: "Which directory inside the SUSE Multi-Linux Manager 5 server container is publicly served over HTTP/HTTPS at /pub/ and is commonly used to host custom GPG public keys for clients?",
        answer: "/srv/www/htdocs/pub",
        validAnswers: ["/srv/www/htdocs/pub", "/srv/www/htdocs/pub/"],
        rationale: "Files placed in /srv/www/htdocs/pub inside the server container are served at https://<smlm-server>/pub/ for client access, including CA certificates and custom GPG keys."
    },
    {
        type: "FILL",
        text: "Which spacewalk-repo-sync command-line option specifies the target software channel label to synchronize (provide the short flag)?",
        answer: "-c",
        validAnswers: ["-c", "--channel"],
        rationale: "The '-c' (or '--channel') flag specifies the label of the software channel to synchronize with spacewalk-repo-sync."
    },

    // =========================================================================
    // ORDERING QUESTIONS (55-58)
    // =========================================================================
    {
        type: "ORDER",
        text: "Arrange the steps to set up and publish a new Content Lifecycle Management (CLM) pipeline (Dev -> Test -> Prod) in SUSE Multi-Linux Manager 5 in the correct order.",
        items: [
            "Create a new CLM Project with a unique label and name",
            "Attach a Base Channel and its required Child Channels as Project Sources",
            "Create and attach any required Allow/Deny Filters to the Project",
            "Add the lifecycle Environments in sequence (Dev, then Test, then Prod)",
            "Click Build to populate Dev, then Promote to Test and Prod after validation"
        ],
        correct: [
            "Create a new CLM Project with a unique label and name",
            "Attach a Base Channel and its required Child Channels as Project Sources",
            "Create and attach any required Allow/Deny Filters to the Project",
            "Add the lifecycle Environments in sequence (Dev, then Test, then Prod)",
            "Click Build to populate Dev, then Promote to Test and Prod after validation"
        ],
        rationale: "A CLM workflow begins by creating the Project, defining its Sources and Filters, adding the ordered Environments, and finally running Build (to populate the first environment) followed by Promote to advance validated snapshots."
    },
    {
        type: "ORDER",
        text: "Order the steps required to create and synchronize a Custom Software Channel backed by a third-party RPM repository in SUSE Multi-Linux Manager 5.",
        items: [
            "Create a Custom Repository under Software -> Manage -> Repositories with the upstream URL",
            "Create a Custom Channel under Software -> Manage -> Channels with a matching architecture",
            "Assign the Custom Repository to the Custom Channel on the Repositories tab",
            "Trigger synchronization via the Web UI Sync tab or mgrctl exec -- spacewalk-repo-sync",
            "Wait for Taskomatic to complete repodata generation before subscribing clients"
        ],
        correct: [
            "Create a Custom Repository under Software -> Manage -> Repositories with the upstream URL",
            "Create a Custom Channel under Software -> Manage -> Channels with a matching architecture",
            "Assign the Custom Repository to the Custom Channel on the Repositories tab",
            "Trigger synchronization via the Web UI Sync tab or mgrctl exec -- spacewalk-repo-sync",
            "Wait for Taskomatic to complete repodata generation before subscribing clients"
        ],
        rationale: "To host third-party software, you define the upstream repository, create the custom channel, link the repository to the channel, synchronize the packages, and allow Taskomatic to build the channel's repository metadata."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to apply a newly created CLM Deny filter to Production servers in an existing Dev -> Test -> Prod pipeline.",
        items: [
            "Create the new Deny filter under Content Lifecycle -> Filters",
            "Attach the filter to the existing CLM Project",
            "Click Build on the CLM Project to generate a new Dev snapshot",
            "Verify the filtered package set on systems subscribed to Dev",
            "Promote the validated snapshot from Dev to Test and then from Test to Prod"
        ],
        correct: [
            "Create the new Deny filter under Content Lifecycle -> Filters",
            "Attach the filter to the existing CLM Project",
            "Click Build on the CLM Project to generate a new Dev snapshot",
            "Verify the filtered package set on systems subscribed to Dev",
            "Promote the validated snapshot from Dev to Test and then from Test to Prod"
        ],
        rationale: "New filters do not retroactively alter existing environments; they must be attached to the project, built into the first environment (Dev), verified, and promoted sequentially through Test to Prod."
    },
    {
        type: "ORDER",
        text: "Order the steps to synchronize vendor SLES 15 SP6 channels from SUSE Customer Center (SCC) using the Web UI Setup Wizard.",
        items: [
            "Navigate to Admin -> Setup Wizard -> Organization Credentials",
            "Add valid SCC organization mirror credentials and verify authentication",
            "Open the SUSE Products tab in the Setup Wizard and wait for the product catalog to refresh",
            "Select SUSE Linux Enterprise Server 15 SP6 and desired modules, then click Add Products",
            "Monitor channel synchronization progress until Taskomatic finishes building repodata"
        ],
        correct: [
            "Navigate to Admin -> Setup Wizard -> Organization Credentials",
            "Add valid SCC organization mirror credentials and verify authentication",
            "Open the SUSE Products tab in the Setup Wizard and wait for the product catalog to refresh",
            "Select SUSE Linux Enterprise Server 15 SP6 and desired modules, then click Add Products",
            "Monitor channel synchronization progress until Taskomatic finishes building repodata"
        ],
        rationale: "Vendor channel synchronization starts by adding SCC Organization Credentials, refreshing the product catalog, selecting the desired products/modules, and monitoring the background sync and repodata generation."
    },

    // =========================================================================
    // MATCHING QUESTIONS (59-63)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Content Lifecycle Management (CLM) concept to its correct description in SUSE Multi-Linux Manager 5.",
        pairs: [
            { term: "Project", def: "Top-level container linking sources, filters, and lifecycle environments" },
            { term: "Source", def: "Input Base Channel and Child Channels feeding content into a build" },
            { term: "Filter", def: "Allow or Deny rule controlling which packages, patches, or modules enter a build" },
            { term: "Environment", def: "Lifecycle stage such as Dev, Test, or Prod exposing generated channels to clients" }
        ],
        rationale: "CLM organizes software promotion into Projects containing Sources, Filters, and ordered Environments."
    },
    {
        type: "MATCHING",
        text: "Match each spacewalk-repo-sync command-line option to its function.",
        pairs: [
            { term: "-c / --channel", def: "Specifies the target software channel label to synchronize" },
            { term: "-t / --type", def: "Defines the upstream repository format such as yum or deb" },
            { term: "--latest", def: "Downloads only the newest version of each package from the upstream repo" },
            { term: "--dry-run", def: "Tests synchronization without downloading or importing packages" }
        ],
        rationale: "Understanding spacewalk-repo-sync flags is essential for troubleshooting and automating repository synchronization via mgrctl exec."
    },
    {
        type: "MATCHING",
        text: "Match each CLM filter type to the scenario where it is most appropriate.",
        pairs: [
            { term: "Patch (Issue Date)", def: "Freezing an environment to patches released on or before a specific cutoff date" },
            { term: "Patch (CVE)", def: "Explicitly allowing a critical security fix even when newer patches are denied" },
            { term: "Package (NEVRA)", def: "Blocking a specific faulty release of a single RPM package" },
            { term: "AppStream Module", def: "Selecting a specific modular stream on RHEL, AlmaLinux, or Rocky Linux" }
        ],
        rationale: "CLM provides specialized filter types for date-based freezes, CVE exceptions, exact package version control, and DNF modularity."
    },
    {
        type: "MATCHING",
        text: "Match each Linux distribution family to its corresponding repository format and client package manager used with SUSE Multi-Linux Manager 5 channels.",
        pairs: [
            { term: "SLES / SLE Micro", def: "RPM-MD repositories managed via zypper or transactional-update" },
            { term: "RHEL / AlmaLinux / Rocky Linux", def: "RPM-MD repositories with AppStream modularity managed via dnf" },
            { term: "Ubuntu / Debian", def: "APT deb repositories managed via apt" },
            { term: "Oracle Linux (ULN)", def: "Unbreakable Linux Network channels synced with type uln and managed via dnf" }
        ],
        rationale: "SUSE Multi-Linux Manager 5 supports multi-distribution channel management by pairing each OS family with its native repository metadata format and package manager."
    },
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5 channel management path or tool to its primary role.",
        pairs: [
            { term: "/var/spacewalk/packages", def: "Storage location for synchronized RPM and DEB package files inside the container" },
            { term: "/var/log/rhn/reposync", def: "Directory containing per-channel synchronization log files" },
            { term: "Taskomatic", def: "Background service responsible for generating channel repodata and scheduled syncs" },
            { term: "mgr-sync", def: "CLI utility for listing, refreshing, and adding SCC vendor products and channels" }
        ],
        rationale: "Knowing where packages and logs reside and which services/CLI tools handle SCC sync and metadata generation is vital for SMLM 5 administration."
    }
]);
