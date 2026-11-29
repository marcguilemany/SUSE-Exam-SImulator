// =============================================================================
// SECTION 2: INITIAL SETUP, WEB UI & ORGANIZATION MANAGEMENT
// =============================================================================
// [Topic Overview]
// This section covers initial Web UI setup, Organization and Administrator
// creation, SUSE Customer Center (SCC) credentials and mgr-sync synchronization,
// Organization Trusts, User Roles, PAM/LDAP/SSO authentication, Web UI
// navigation, System Search, System Set Manager, and XML-RPC API / spacecmd.
// -----------------------------------------------------------------------------
//
// 1. Initial Web UI Setup Wizard & First Organization / Admin Account
// 2. SCC Credentials, HTTP Proxy & Channel Synchronization (mgr-sync)
// 3. Organization Management & Organization Trusts
// 4. User Roles, Permissions & Regular User Access Control
// 5. External Authentication (PAM, LDAP/SSSD & SAML 2.0 SSO)
// 6. Web UI Navigation, System Set Manager, Advanced Search & spacecmd / API
//
// =============================================================================
window.loadTopic("Initial Setup, Web UI & Organization Management", [
    // --- SINGLE CHOICE (35 questions) ---
    {
        type: "SINGLE",
        text: "When you access the SUSE Multi-Linux Manager 5.0 Web UI at 'https://<smlm-fqdn>/' for the very first time after installation, what are you prompted to create?",
        options: [
            { text: "The initial Organization and the first SUSE Multi-Linux Manager Administrator account.", correct: true },
            { text: "A Salt Master encryption key pair and a Cobbler PXE profile.", correct: false },
            { text: "An external PostgreSQL database schema and a Podman volume.", correct: false },
            { text: "A default Activation Key and a Content Lifecycle Management project.", correct: false }
        ],
        rationale: "Upon first access to the Web UI, SMLM displays the 'Create Organization' page to define Organization ID 1 and the first administrator account."
    },
    {
        type: "SINGLE",
        text: "Which roles are automatically assigned to the very first user account created during the initial SMLM 5.0 Web UI setup?",
        options: [
            { text: "SUSE Multi-Linux Manager Administrator and Organization Administrator", correct: true },
            { text: "Organization Administrator only", correct: false },
            { text: "Channel Administrator and System Group Administrator only", correct: false },
            { text: "Read-Only API User and Image Administrator", correct: false }
        ],
        rationale: "The first user created in SMLM receives both the global SUSE Multi-Linux Manager Administrator role and the Organization Administrator role for Organization 1."
    },
    {
        type: "SINGLE",
        text: "Where in the SMLM 5.0 Web UI do you enter your SUSE Customer Center (SCC) organization credentials to synchronize SUSE products and repositories?",
        options: [
            { text: "Admin > Setup Wizard > Organization Credentials", correct: true },
            { text: "Users > User List > SCC Integration", correct: false },
            { text: "Software > Manage > Repositories > SCC Login", correct: false },
            { text: "Systems > Bootstrapping > SUSE Credentials", correct: false }
        ],
        rationale: "SCC Organization Credentials (mirroring credentials from scc.suse.com) are configured under 'Admin > Setup Wizard > Organization Credentials'."
    },
    {
        type: "SINGLE",
        text: "Your SMLM 5.0 Server resides in a restricted corporate network and must route outbound HTTPS traffic through a corporate proxy to reach SUSE Customer Center. Where in the Web UI is this configured?",
        options: [
            { text: "Admin > Setup Wizard > HTTP Proxy", correct: true },
            { text: "Systems > Proxy Configuration > Upstream Proxy", correct: false },
            { text: "Salt > Formulas > Squid Proxy", correct: false },
            { text: "Home > My Preferences > Network Proxy", correct: false }
        ],
        rationale: "Outbound HTTP/HTTPS proxy settings (hostname, port, username, password) for connecting to SCC and external repositories are configured under 'Admin > Setup Wizard > HTTP Proxy'."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to refresh the SCC product catalog and channel metadata from the SLE Micro container host CLI. Which command should they run?",
        options: [
            { text: "mgrctl exec -- mgr-sync refresh", correct: true },
            { text: "mgradm scc refresh", correct: false },
            { text: "mgrctl exec -- zypper ref --scc", correct: false },
            { text: "mgrpxy sync scc", correct: false }
        ],
        rationale: "Because 'mgr-sync' resides inside the SMLM Server container, host administrators execute it using 'mgrctl exec -- mgr-sync refresh'."
    },
    {
        type: "SINGLE",
        text: "Which 'mgr-sync' command lists all available SUSE software channels from SCC along with their installation status (installed or available)?",
        options: [
            { text: "mgr-sync list channels", correct: true },
            { text: "mgr-sync show products --all", correct: false },
            { text: "mgr-sync query repos", correct: false },
            { text: "mgr-sync status --channels", correct: false }
        ],
        rationale: "'mgr-sync list channels' displays available and already-added vendor channels (using [I] for installed and [ ] for available)."
    },
    {
        type: "SINGLE",
        text: "Where does 'mgr-sync' store cached SMLM login credentials inside the Server container when an administrator opts to save them during initial execution?",
        options: [
            { text: "/root/.mgr-sync", correct: true },
            { text: "/etc/rhn/mgr-sync.conf", correct: false },
            { text: "/var/spacewalk/.scc-creds", correct: false },
            { text: "/etc/sysconfig/susemanager-sync", correct: false }
        ],
        rationale: "'mgr-sync' caches the SMLM administrator username and password in '/root/.mgr-sync' inside the container to allow non-interactive execution."
    },
    {
        type: "SINGLE",
        text: "Which user role is strictly required to create a new Organization or establish an Organization Trust in SUSE Multi-Linux Manager 5.0?",
        options: [
            { text: "SUSE Multi-Linux Manager Administrator", correct: true },
            { text: "Organization Administrator", correct: false },
            { text: "Channel Administrator", correct: false },
            { text: "System Group Administrator", correct: false }
        ],
        rationale: "Creating Organizations and managing Organization Trusts are global server-wide actions restricted exclusively to the SUSE Multi-Linux Manager Administrator role."
    },
    {
        type: "SINGLE",
        text: "What are the two primary capabilities unlocked when an Organization Trust is established between Organization A and Organization B?",
        options: [
            { text: "Sharing custom software channels and migrating registered systems between the two organizations.", correct: true },
            { text: "Merging both organizations' PostgreSQL tables and sharing a single Organization Admin password.", correct: false },
            { text: "Allowing regular users in Org A to delete users in Org B and view Org B's configuration files.", correct: false },
            { text: "Automatically synchronizing Salt minion keys to an external Kubernetes cluster.", correct: false }
        ],
        rationale: "Organization Trusts specifically permit sharing custom software channels (when access control allows) and migrating systems between trusted organizations."
    },
    {
        type: "SINGLE",
        text: "Organization A has created a custom software channel for internal monitoring agents and established a Trust with Organization B. However, administrators in Organization B still cannot see the custom channel. What is the most likely cause?",
        options: [
            { text: "The custom channel's access control is still set to 'Private' instead of 'Protected' (with Org B selected) or 'Public'.", correct: true },
            { text: "Organization B must first run 'mgr-sync refresh' to download custom channels from SCC.", correct: false },
            { text: "Custom channels cannot be shared across organizations; only vendor channels can be shared via Trusts.", correct: false },
            { text: "The SMLM Server container must be restarted with 'mgradm restart' after creating a Trust.", correct: false }
        ],
        rationale: "Even after establishing an Organization Trust, custom channels remain Private by default until the owning organization changes channel access to 'Public' (all trusted orgs) or 'Protected' (explicitly selected trusted orgs)."
    },
    {
        type: "SINGLE",
        text: "When a managed system is migrated from Organization A to trusted Organization B, what happens to its System Group memberships from Organization A?",
        options: [
            { text: "All System Group memberships from Organization A are removed because System Groups are strictly scoped to a single organization.", correct: true },
            { text: "The System Groups are automatically cloned into Organization B along with all their users.", correct: false },
            { text: "The system retains membership in Organization A's groups in read-only mode.", correct: false },
            { text: "Migration fails until the Organization A groups are deleted.", correct: false }
        ],
        rationale: "System Groups are organization-specific; migrating a system strips its previous organization's group memberships and unshared custom/configuration channel subscriptions."
    },
    {
        type: "SINGLE",
        text: "Which user role grants permission to create, clone, and modify custom software channels and repositories within an organization without granting full Organization Administrator privileges?",
        options: [
            { text: "Channel Administrator", correct: true },
            { text: "Configuration Administrator", correct: false },
            { text: "Activation Key Administrator", correct: false },
            { text: "System Group Administrator", correct: false }
        ],
        rationale: "The Channel Administrator role delegates software channel and repository management within the organization without granting user management or full Org Admin authority."
    },
    {
        type: "SINGLE",
        text: "An engineer needs to create and edit centrally managed configuration channels (such as '/etc/chrony.conf' and '/etc/ssh/sshd_config') for their organization, but should not be able to create users or manage software channels. Which role should be assigned?",
        options: [
            { text: "Configuration Administrator", correct: true },
            { text: "Channel Administrator", correct: false },
            { text: "Image Administrator", correct: false },
            { text: "Organization Administrator", correct: false }
        ],
        rationale: "The Configuration Administrator role specifically governs creating, editing, and managing configuration channels and centrally managed files."
    },
    {
        type: "SINGLE",
        text: "Which role should be granted to a DevOps engineer whose sole responsibility is building OS images and managing container image stores and profiles in SMLM 5.0?",
        options: [
            { text: "Image Administrator", correct: true },
            { text: "Activation Key Administrator", correct: false },
            { text: "Configuration Administrator", correct: false },
            { text: "Channel Administrator", correct: false }
        ],
        rationale: "The Image Administrator role grants permissions to manage image stores, image profiles, and OS/container image builds."
    },
    {
        type: "SINGLE",
        text: "A newly created user in Organization 1 has NO administrative roles assigned. By default, which systems can this user view and manage after logging into the Web UI?",
        options: [
            { text: "None, until an Organization Administrator assigns one or more System Groups to the user.", correct: true },
            { text: "All systems in Organization 1 in read-only mode.", correct: false },
            { text: "All Salt minions across all organizations on the server.", correct: false },
            { text: "Only systems that the user manually registers using the root password.", correct: false }
        ],
        rationale: "Regular users without administrative roles follow least-privilege access and can only see and manage systems belonging to System Groups explicitly assigned to them."
    },
    {
        type: "SINGLE",
        text: "What is the key difference between deactivating a user account and deleting a user account in SUSE Multi-Linux Manager 5.0?",
        options: [
            { text: "Deactivating prevents login while preserving the user account, audit history, and role/group assignments for future reactivation; deleting permanently removes the account.", correct: true },
            { text: "Deactivating deletes all systems registered by the user, whereas deleting leaves the systems untouched.", correct: false },
            { text: "Deactivating only blocks XML-RPC API access while still allowing Web UI logins.", correct: false },
            { text: "Deleted users can be restored within 30 days from the Archived Actions tab.", correct: false }
        ],
        rationale: "Deactivating a user immediately revokes login and API access while preserving their configuration and allowing reactivation later."
    },
    {
        type: "SINGLE",
        text: "When enabling PAM authentication (such as LDAP/Active Directory via SSSD) for a SMLM 5.0 user, which configuration file inside the Server container defines the 'pam_auth_service' parameter?",
        options: [
            { text: "/etc/rhn/rhn.conf", correct: true },
            { text: "/etc/salt/master", correct: false },
            { text: "/etc/sysconfig/uyuni-pam", correct: false },
            { text: "/var/lib/pgsql/data/pg_hba.conf", correct: false }
        ],
        rationale: "Setting 'pam_auth_service = susemanager' (or another service name matching '/etc/pam.d/<service>') in '/etc/rhn/rhn.conf' enables PAM authentication support in SMLM."
    },
    {
        type: "SINGLE",
        text: "Which statement is true regarding user accounts when PAM authentication is enabled in SUSE Multi-Linux Manager 5.0?",
        options: [
            { text: "Each user account must still be created in SMLM with 'Use PAM Authentication' enabled so SMLM can track their Organization and Roles.", correct: true },
            { text: "Any LDAP user can automatically log into SMLM as an Organization Administrator without an existing SMLM user record.", correct: false },
            { text: "PAM replaces SMLM's role-based access control entirely using POSIX UID numbers.", correct: false },
            { text: "Enabling PAM disables password authentication for the local SMLM Administrator account.", correct: false }
        ],
        rationale: "PAM handles password verification against an external directory, but the user record must still exist in SMLM to map the user to an Organization, Roles, and System Groups."
    },
    {
        type: "SINGLE",
        text: "Which protocol does SUSE Multi-Linux Manager 5.0 use to provide Single Sign-On (SSO) integration with external identity providers such as Keycloak, Okta, or ADFS?",
        options: [
            { text: "SAML 2.0", correct: true },
            { text: "RADIUS", correct: false },
            { text: "Kerberos v4", correct: false },
            { text: "TACACS+", correct: false }
        ],
        rationale: "SMLM 5.0 supports Single Sign-On via SAML 2.0 by enabling 'java.sso = true' in '/etc/rhn/rhn.conf' and configuring the IdP/SP metadata."
    },
    {
        type: "SINGLE",
        text: "Which Web UI feature allows an administrator to select an arbitrary subset of systems from different groups and perform bulk operations such as applying patches, running remote commands, or changing channel subscriptions?",
        options: [
            { text: "System Set Manager (SSM)", correct: true },
            { text: "Content Lifecycle Management (CLM)", correct: false },
            { text: "Task Engine Status", correct: false },
            { text: "Formula Catalog", correct: false }
        ],
        rationale: "The System Set Manager (SSM) temporarily holds selected systems so administrators can execute bulk actions across all selected hosts at once."
    },
    {
        type: "SINGLE",
        text: "Which internal service powers the Web UI's Advanced Search functionality for querying systems, packages, errata, and documentation?",
        options: [
            { text: "rhn-search", correct: true },
            { text: "cobblerd", correct: false },
            { text: "salt-api", correct: false },
            { text: "squid", correct: false }
        ],
        rationale: "'rhn-search' maintains the Lucene search indexes that enable fast full-text and attribute-based queries across systems, packages, and patches."
    },
    {
        type: "SINGLE",
        text: "Where in the SMLM 5.0 Web UI can an administrator check whether background Taskomatic jobs (such as 'repo-sync' or 'errata-cache') are currently running, finished, or failing?",
        options: [
            { text: "Admin > Task Engine Status", correct: true },
            { text: "Schedule > Pending Actions", correct: false },
            { text: "Audit > OpenSCAP > Scans", correct: false },
            { text: "Salt > Remote Commands", correct: false }
        ],
        rationale: "'Admin > Task Engine Status' displays the live runtime state, schedules, and last execution results of all Taskomatic background tasks."
    },
    {
        type: "SINGLE",
        text: "Where in the Web UI are system-level alerts such as failed repository synchronizations, onboarding errors, or expiring subscriptions displayed to administrators?",
        options: [
            { text: "Home > Notification Messages (or the notification bell icon in the top bar)", correct: true },
            { text: "Systems > Bootstrapping > Alerts", correct: false },
            { text: "Software > Errata > Warnings", correct: false },
            { text: "Admin > Organizations > Logs", correct: false }
        ],
        rationale: "SMLM surfaces asynchronous alerts and operational warnings in 'Home > Notification Messages', accessible directly from the top navigation bell icon."
    },
    {
        type: "SINGLE",
        text: "What is the standard URL endpoint for the SUSE Multi-Linux Manager 5.0 XML-RPC API?",
        options: [
            { text: "https://<smlm-fqdn>/rpc/api", correct: true },
            { text: "https://<smlm-fqdn>/api/v5/rest", correct: false },
            { text: "http://<smlm-fqdn>:4505/xmlrpc", correct: false },
            { text: "https://<smlm-fqdn>/salt/rpc", correct: false }
        ],
        rationale: "All XML-RPC API clients, including 'spacecmd' and custom Python scripts, connect to 'https://<smlm-fqdn>/rpc/api'."
    },
    {
        type: "SINGLE",
        text: "Which command-line utility provides an interactive shell and scriptable interface to administer SUSE Multi-Linux Manager via its XML-RPC API?",
        options: [
            { text: "spacecmd", correct: true },
            { text: "mgradm", correct: false },
            { text: "zypper", correct: false },
            { text: "salt-call", correct: false }
        ],
        rationale: "'spacecmd' is the official CLI client for the SMLM XML-RPC API, allowing interactive or automated management of systems, channels, organizations, users, and activation keys."
    },
    {
        type: "SINGLE",
        text: "Where can an administrator store default server, username, and password settings so that 'spacecmd' connects non-interactively in automation scripts?",
        options: [
            { text: "~/.spacecmd/config", correct: true },
            { text: "/etc/rhn/spacecmd.yaml", correct: false },
            { text: "/var/spacewalk/spacecmd.ini", correct: false },
            { text: "/root/.mgr-sync", correct: false }
        ],
        rationale: "'spacecmd' reads connection profiles and credentials from '~/.spacecmd/config' in INI format (with sections such as '[spacecmd]')."
    },
    {
        type: "SINGLE",
        text: "Which 'spacecmd' command creates a new Organization Trust between 'orgA' and 'orgB'?",
        options: [
            { text: "spacecmd org_addtrust orgA orgB", correct: true },
            { text: "spacecmd trust_create orgA orgB", correct: false },
            { text: "spacecmd org_link orgA orgB", correct: false },
            { text: "spacecmd system_trust orgA orgB", correct: false }
        ],
        rationale: "The 'org_addtrust <org1> <org2>' subcommand in spacecmd establishes a mutual Organization Trust between two organizations."
    },
    {
        type: "SINGLE",
        text: "Which 'spacecmd' command grants the 'channel_admin' role to an existing user named 'jdoe'?",
        options: [
            { text: "spacecmd user_addrole jdoe channel_admin", correct: true },
            { text: "spacecmd role_assign channel_admin jdoe", correct: false },
            { text: "spacecmd org_grant jdoe channel_admin", correct: false },
            { text: "spacecmd user_modify jdoe --role=channel", correct: false }
        ],
        rationale: "'spacecmd user_addrole <user> <role>' assigns an administrative role (such as channel_admin, org_admin, config_admin, or activation_key_admin) to a user."
    },
    {
        type: "SINGLE",
        text: "Which 'spacecmd' command searches for all registered systems that have a specific package installed or match a search criterion?",
        options: [
            { text: "spacecmd system_search <query>", correct: true },
            { text: "spacecmd find_hosts <query>", correct: false },
            { text: "spacecmd query_minions <query>", correct: false },
            { text: "spacecmd rhn_search <query>", correct: false }
        ],
        rationale: "'spacecmd system_search' queries the rhn-search index using filters such as 'hostname:', 'ip:', or 'package:'."
    },
    {
        type: "SINGLE",
        text: "A security auditor needs programmatic XML-RPC API access to generate compliance and inventory reports without any ability to modify systems, channels, or configurations. Which setting should be enabled on their SMLM user account?",
        options: [
            { text: "Read-only API user", correct: true },
            { text: "Organization Administrator with PAM disabled", correct: false },
            { text: "System Group Administrator", correct: false },
            { text: "Activation Key Administrator", correct: false }
        ],
        rationale: "Checking 'Read-only API user' restricts the account to read-only XML-RPC API calls (getter/list methods) and blocks all mutating API operations."
    },
    {
        type: "SINGLE",
        text: "Under which Web UI menu can a SUSE Multi-Linux Manager Administrator view the total count of systems, users, activation keys, and system groups across all Organizations on the server?",
        options: [
            { text: "Admin > Organizations", correct: true },
            { text: "Systems > System List > All", correct: false },
            { text: "Home > Overview", correct: false },
            { text: "Audit > Subscription Matching", correct: false }
        ],
        rationale: "'Admin > Organizations' lists every organization on the SMLM Server along with its system count, user count, and trust relationships."
    },
    {
        type: "SINGLE",
        text: "If an administrator adds a new SUSE product via 'Admin > Setup Wizard > Products' in the Web UI, what happens automatically once they click 'Add products'?",
        options: [
            { text: "SMLM creates the required base and child channels and schedules Taskomatic to synchronize the RPM/DEB packages from SCC.", correct: true },
            { text: "SMLM immediately upgrades all registered Salt minions to that product version.", correct: false },
            { text: "SMLM creates a new Organization dedicated exclusively to that product.", correct: false },
            { text: "SMLM downloads an ISO image into '/root/' on the SLE Micro host.", correct: false }
        ],
        rationale: "Selecting a product in the Setup Wizard adds its corresponding base and recommended child channels and automatically triggers background repository synchronization via Taskomatic."
    },
    {
        type: "SINGLE",
        text: "Which 'mgrctl' subcommand allows you to invoke XML-RPC API calls directly from the container host without manually installing Python XML-RPC libraries?",
        options: [
            { text: "mgrctl api", correct: true },
            { text: "mgrctl rpc-call", correct: false },
            { text: "mgrctl query", correct: false },
            { text: "mgrctl rest", correct: false }
        ],
        rationale: "'mgrctl api' provides direct host-side access to SMLM XML-RPC API endpoints."
    },
    {
        type: "SINGLE",
        text: "In the Web UI, where can an administrator view the status of scheduled client actions—categorized into Pending, Failed, Completed, and Archived?",
        options: [
            { text: "Schedule", correct: true },
            { text: "Admin > Task Engine Status", correct: false },
            { text: "Salt > Keys", correct: false },
            { text: "Systems > System Set Manager", correct: false }
        ],
        rationale: "The 'Schedule' top-level menu tracks all user-scheduled and automated client actions across Pending, Failed, Completed, and Archived views."
    },
    {
        type: "SINGLE",
        text: "When configuring an Activation Key Administrator role for a junior operator, what actions can they perform?",
        options: [
            { text: "Create, modify, and delete Activation Keys used to register and configure new client systems within their organization.", correct: true },
            { text: "Create new Organizations and configure global SCC mirroring credentials.", correct: false },
            { text: "Modify '/etc/rhn/rhn.conf' to enable SAML 2.0 Single Sign-On.", correct: false },
            { text: "Approve or reject Salt minion keys for other organizations.", correct: false }
        ],
        rationale: "The Activation Key Administrator role scopes permissions specifically to creating and managing Activation Keys within the user's own organization."
    },

    // --- MULTIPLE CHOICE (11 questions) ---
    {
        type: "MULTI",
        text: "Which THREE items are isolated per Organization in a multi-tenant SUSE Multi-Linux Manager 5.0 deployment? (Select 3 options)",
        options: [
            { text: "Registered systems and System Groups", correct: true },
            { text: "Users and Activation Keys", correct: true },
            { text: "Custom software channels and Configuration channels", correct: true },
            { text: "The underlying PostgreSQL server port and container image", correct: false },
            { text: "Vendor SUSE channels synchronized from SCC", correct: false }
        ],
        rationale: "Organizations isolate systems, groups, users, activation keys, custom software channels, and configuration channels, while sharing the underlying SMLM server infrastructure and SCC vendor channels."
    },
    {
        type: "MULTI",
        text: "Which TWO tasks can be performed inside 'Admin > Setup Wizard' in the SMLM 5.0 Web UI? (Select 2 options)",
        options: [
            { text: "Configuring corporate HTTP Proxy settings for outbound internet access", correct: true },
            { text: "Entering SCC Organization Credentials and selecting SUSE products to synchronize", correct: true },
            { text: "Formatting external XFS storage disks on the SLE Micro host", correct: false },
            { text: "Creating new Salt States and Pillars for managed clients", correct: false }
        ],
        rationale: "The Setup Wizard consists of three tabs: HTTP Proxy, Organization Credentials (SCC), and SUSE Products."
    },
    {
        type: "MULTI",
        text: "Which THREE user roles are organization-scoped administrative roles in SUSE Multi-Linux Manager 5.0? (Select 3 options)",
        options: [
            { text: "Channel Administrator", correct: true },
            { text: "Configuration Administrator", correct: true },
            { text: "Activation Key Administrator", correct: true },
            { text: "SUSE Multi-Linux Manager Administrator", correct: false },
            { text: "Kubernetes Cluster Administrator", correct: false }
        ],
        rationale: "Channel Admin, Configuration Admin, Activation Key Admin, Image Admin, System Group Admin, and Organization Admin are organization-scoped; SUSE Multi-Linux Manager Admin is global."
    },
    {
        type: "MULTI",
        text: "Which TWO statements about Organization Trusts in SMLM 5.0 are correct? (Select 2 options)",
        options: [
            { text: "Trusts are bidirectional once established by a SUSE Multi-Linux Manager Administrator.", correct: true },
            { text: "Removing a Trust immediately revokes access to shared custom channels between the two organizations.", correct: true },
            { text: "Any Organization Administrator can unilaterally create a Trust with another organization.", correct: false },
            { text: "Trusts automatically migrate all systems from the smaller organization into Organization 1.", correct: false }
        ],
        rationale: "Only a SMLM Admin can create or remove Trusts; Trusts are mutual, and removing a Trust revokes cross-organization custom channel access."
    },
    {
        type: "MULTI",
        text: "Which TWO methods can be used to synchronize SUSE product channels from SCC in SMLM 5.0? (Select 2 options)",
        options: [
            { text: "Selecting products in the Web UI under Admin > Setup Wizard > Products", correct: true },
            { text: "Running 'mgrctl exec -- mgr-sync add product <product>' or 'mgr-sync add channel <label>' from the host CLI", correct: true },
            { text: "Running 'mgradm sync scc' on a SMLM Proxy host", correct: false },
            { text: "Editing '/etc/zypp/repos.d/scc.repo' on the SLE Micro container host", correct: false }
        ],
        rationale: "Products and channels can be added either via the Web UI Setup Wizard or via 'mgr-sync' executed inside the server container using 'mgrctl exec'."
    },
    {
        type: "MULTI",
        text: "Which THREE steps are required to enable PAM authentication (e.g., against LDAP/AD) for an SMLM 5.0 user? (Select 3 options)",
        options: [
            { text: "Configure 'pam_auth_service' in '/etc/rhn/rhn.conf' inside the SMLM Server container.", correct: true },
            { text: "Create and configure the matching PAM service file under '/etc/pam.d/' inside the container.", correct: true },
            { text: "Enable the 'Use PAM Authentication' checkbox on the user's account in the SMLM Web UI.", correct: true },
            { text: "Disable HTTPS (port 443) so PAM tokens can be transmitted in plaintext.", correct: false },
            { text: "Delete all local SUSE Multi-Linux Manager Administrator accounts.", correct: false }
        ],
        rationale: "PAM integration requires setting 'pam_auth_service' in rhn.conf, providing the corresponding '/etc/pam.d/<service>' configuration, and enabling PAM on the target SMLM user accounts."
    },
    {
        type: "MULTI",
        text: "Which TWO actions can an administrator perform using the System Set Manager (SSM) in the SMLM 5.0 Web UI? (Select 2 options)",
        options: [
            { text: "Add or remove all selected systems to/from a System Group in a single operation.", correct: true },
            { text: "Schedule package upgrades, patch installations, or reboots across all selected systems.", correct: true },
            { text: "Create a new Organization Trust between two organizations.", correct: false },
            { text: "Upgrade the underlying SLE Micro host kernel on the SMLM Server.", correct: false }
        ],
        rationale: "SSM streamlines bulk client management operations—such as patching, group membership changes, channel subscriptions, and remote commands—across selected systems."
    },
    {
        type: "MULTI",
        text: "Which THREE attributes can be queried using Advanced Search ('Systems > Advanced Search') in the SMLM 5.0 Web UI? (Select 3 options)",
        options: [
            { text: "Hostname, IP address, or hardware CPU/memory specifications", correct: true },
            { text: "Installed software packages or missing security patches", correct: true },
            { text: "Custom System Info key-value pairs", correct: true },
            { text: "Plaintext root passwords of managed Salt minions", correct: false },
            { text: "Podman host Btrfs snapshot IDs of the SMLM Server", correct: false }
        ],
        rationale: "Advanced Search leverages rhn-search to query hardware, networking, installed packages, errata, custom info values, and system details."
    },
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe 'spacecmd' in SUSE Multi-Linux Manager 5.0? (Select 2 options)",
        options: [
            { text: "It communicates with the SMLM Server over the HTTPS XML-RPC API.", correct: true },
            { text: "It can be run either inside the Server container via 'mgrctl exec -- spacecmd' or remotely from an administrator workstation.", correct: true },
            { text: "It connects directly to PostgreSQL on port 5432, bypassing user role permissions.", correct: false },
            { text: "It is only available on SMLM Proxy hosts and cannot manage Organizations.", correct: false }
        ],
        rationale: "'spacecmd' is an XML-RPC API client that enforces SMLM user roles and can run either locally inside the container or remotely from any workstation with network access to TCP 443."
    },
    {
        type: "MULTI",
        text: "Which TWO capabilities belong exclusively to an Organization Administrator (or SMLM Admin within that org) and NOT to a Regular User? (Select 2 options)",
        options: [
            { text: "Creating new users and assigning administrative roles within the organization.", correct: true },
            { text: "Managing all systems in the organization regardless of System Group assignments.", correct: true },
            { text: "Viewing the login page of the SMLM Web UI.", correct: false },
            { text: "Changing their own Web UI display preferences under 'Home > My Preferences'.", correct: false }
        ],
        rationale: "Organization Administrators manage users, roles, and all systems within their organization, whereas Regular Users can only access assigned System Groups and their own preferences."
    },
    {
        type: "MULTI",
        text: "Which TWO custom channel access levels allow a custom software channel to be shared with another organization that has an active Organization Trust? (Select 2 options)",
        options: [
            { text: "Public (accessible to all trusted organizations)", correct: true },
            { text: "Protected (accessible only to specifically selected trusted organizations)", correct: true },
            { text: "Private (accessible only within the owning organization)", correct: false },
            { text: "Read-Only Anonymous (accessible without authentication over HTTP)", correct: false }
        ],
        rationale: "Custom channels shared across Organization Trusts must be configured as either 'Public' (all trusted orgs) or 'Protected' (explicitly chosen trusted orgs)."
    },

    // --- FILL IN THE BLANK (8 questions) ---
    {
        type: "FILL",
        text: "Enter the exact command executed inside the SMLM Server container to refresh the SCC product and channel catalog.",
        answer: "mgr-sync refresh",
        validAnswers: ["mgr-sync refresh", "mgrctl exec -- mgr-sync refresh"],
        rationale: "'mgr-sync refresh' synchronizes product, subscription, and channel metadata from the SUSE Customer Center into SMLM."
    },
    {
        type: "FILL",
        text: "Enter the exact CLI tool name used to interact with the SUSE Multi-Linux Manager XML-RPC API interactively or in shell scripts.",
        answer: "spacecmd",
        validAnswers: ["spacecmd", "/usr/bin/spacecmd"],
        rationale: "'spacecmd' is the official command-line client for the SMLM XML-RPC API."
    },
    {
        type: "FILL",
        text: "Enter the full path to the main SMLM server configuration file inside the container where 'pam_auth_service' and 'java.sso' are configured.",
        answer: "/etc/rhn/rhn.conf",
        validAnswers: ["/etc/rhn/rhn.conf"],
        rationale: "'/etc/rhn/rhn.conf' is the central configuration file for SMLM Web UI, Taskomatic, PAM, and SAML SSO settings."
    },
    {
        type: "FILL",
        text: "Enter the relative URL path appended to 'https://<smlm-fqdn>' to reach the SMLM XML-RPC API endpoint.",
        answer: "/rpc/api",
        validAnswers: ["/rpc/api", "rpc/api"],
        rationale: "The XML-RPC API is exposed at 'https://<smlm-fqdn>/rpc/api'."
    },
    {
        type: "FILL",
        text: "Enter the exact service name inside the SMLM Server container that maintains Lucene indexes for Web UI Advanced Search.",
        answer: "rhn-search",
        validAnswers: ["rhn-search", "rhn-search.service"],
        rationale: "'rhn-search' indexes systems, packages, errata, and documentation to power Advanced Search."
    },
    {
        type: "FILL",
        text: "Enter the exact 'spacecmd' subcommand (without arguments) used to establish a trust relationship between two organizations.",
        answer: "org_addtrust",
        validAnswers: ["org_addtrust"],
        rationale: "'spacecmd org_addtrust <org1> <org2>' creates an Organization Trust between two organizations."
    },
    {
        type: "FILL",
        text: "Enter the full file path inside the SMLM Server container where 'mgr-sync' caches administrator credentials when saved.",
        answer: "/root/.mgr-sync",
        validAnswers: ["/root/.mgr-sync"],
        rationale: "'/root/.mgr-sync' stores cached credentials for non-interactive 'mgr-sync' execution."
    },
    {
        type: "FILL",
        text: "Enter the default configuration file path in a user's home directory used by 'spacecmd' to store server connection credentials.",
        answer: "~/.spacecmd/config",
        validAnswers: ["~/.spacecmd/config", "$HOME/.spacecmd/config"],
        rationale: "'~/.spacecmd/config' holds default connection parameters (server, username, password) for 'spacecmd'."
    },

    // --- ORDERING (4 questions) ---
    {
        type: "ORDER",
        text: "Place the steps to configure SCC synchronization and start syncing SLES 15 SP6 channels on a newly installed SMLM 5.0 Server in the correct order.",
        items: [
            "Select the SLES 15 SP6 product in Admin > Setup Wizard > Products and click Add products",
            "Create the initial Organization and Administrator account in the Web UI",
            "Enter corporate HTTP Proxy settings (if required) and add SCC Organization Credentials in the Setup Wizard",
            "Monitor repository synchronization progress in Admin > Task Engine Status"
        ],
        correct: [
            "Create the initial Organization and Administrator account in the Web UI",
            "Enter corporate HTTP Proxy settings (if required) and add SCC Organization Credentials in the Setup Wizard",
            "Select the SLES 15 SP6 product in Admin > Setup Wizard > Products and click Add products",
            "Monitor repository synchronization progress in Admin > Task Engine Status"
        ],
        rationale: "First create the initial org/admin, then configure proxy and SCC credentials, add the desired SUSE products, and monitor the background Taskomatic repo-sync jobs."
    },
    {
        type: "ORDER",
        text: "Place the steps to share a custom software channel from Organization A to Organization B in the correct order.",
        items: [
            "Log in as an Organization B administrator and subscribe Organization B systems to the shared custom channel",
            "Log in as a SUSE Multi-Linux Manager Administrator and establish an Organization Trust between Org A and Org B",
            "Log in as an Organization A Channel Administrator and edit the custom channel's Access Control settings",
            "Change the custom channel's access from Private to Protected (selecting Org B) or Public and save"
        ],
        correct: [
            "Log in as a SUSE Multi-Linux Manager Administrator and establish an Organization Trust between Org A and Org B",
            "Log in as an Organization A Channel Administrator and edit the custom channel's Access Control settings",
            "Change the custom channel's access from Private to Protected (selecting Org B) or Public and save",
            "Log in as an Organization B administrator and subscribe Organization B systems to the shared custom channel"
        ],
        rationale: "A global SMLM Admin must first establish the Organization Trust; then Org A exposes the custom channel as Protected or Public before Org B can subscribe systems to it."
    },
    {
        type: "ORDER",
        text: "Place the steps to configure PAM authentication for a user in SUSE Multi-Linux Manager 5.0 in the correct chronological order.",
        items: [
            "Enable the 'Use PAM Authentication' option on the target user account in the SMLM Web UI",
            "Set 'pam_auth_service = susemanager' inside '/etc/rhn/rhn.conf' in the SMLM Server container",
            "Create the '/etc/pam.d/susemanager' PAM policy file pointing to the external directory module (e.g., pam_sss or pam_ldap)",
            "Restart the SMLM Server services so the rhn.conf change takes effect"
        ],
        correct: [
            "Set 'pam_auth_service = susemanager' inside '/etc/rhn/rhn.conf' in the SMLM Server container",
            "Create the '/etc/pam.d/susemanager' PAM policy file pointing to the external directory module (e.g., pam_sss or pam_ldap)",
            "Restart the SMLM Server services so the rhn.conf change takes effect",
            "Enable the 'Use PAM Authentication' option on the target user account in the SMLM Web UI"
        ],
        rationale: "Configure rhn.conf and the '/etc/pam.d/' service file first, restart SMLM services to activate PAM support, and then enable PAM per user in the Web UI."
    },
    {
        type: "ORDER",
        text: "Place the steps to perform a bulk security patch update on 15 specific database servers using the System Set Manager (SSM) in the correct order.",
        items: [
            "Open the System Set Manager (SSM) icon in the top bar and navigate to the Patches tab",
            "Use Systems > Advanced Search or System List to locate the 15 database servers",
            "Select the desired security patches and schedule the action for the maintenance window",
            "Check the selection box next to each of the 15 database servers to add them to the SSM"
        ],
        correct: [
            "Use Systems > Advanced Search or System List to locate the 15 database servers",
            "Check the selection box next to each of the 15 database servers to add them to the SSM",
            "Open the System Set Manager (SSM) icon in the top bar and navigate to the Patches tab",
            "Select the desired security patches and schedule the action for the maintenance window"
        ],
        rationale: "Locate the target systems, select them into SSM, open SSM to the Patches tab, and schedule the bulk patch action."
    },

    // --- MATCHING (5 questions) ---
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5.0 user role with its primary scope of authority.",
        pairs: [
            { term: "SUSE Multi-Linux Manager Administrator", def: "Global server-wide role managing Organizations, Trusts, SCC credentials, and server configuration" },
            { term: "Organization Administrator", def: "Full administrative control over users, roles, systems, and channels within a single Organization" },
            { term: "Channel Administrator", def: "Creates, clones, and manages custom software channels and repositories within an Organization" },
            { term: "Configuration Administrator", def: "Creates and manages centrally stored configuration channels and files within an Organization" }
        ],
        rationale: "SMLM implements granular role-based access control separating global administration from organization-level and functional roles."
    },
    {
        type: "MATCHING",
        text: "Match each specialized SMLM 5.0 role or flag with its exact permission set.",
        pairs: [
            { term: "Activation Key Administrator", def: "Creates and edits activation keys used for client registration and initial configuration" },
            { term: "Image Administrator", def: "Manages OS image profiles, container image stores, and image builds" },
            { term: "System Group Administrator", def: "Creates and deletes System Groups and manages group membership within an Organization" },
            { term: "Read-only API User", def: "Restricts an account to non-mutating XML-RPC API query methods for auditing and reporting" }
        ],
        rationale: "Delegating specialized roles enforces the principle of least privilege across operations, DevOps, and auditing teams."
    },
    {
        type: "MATCHING",
        text: "Match each SMLM 5.0 Web UI section with its primary operational purpose.",
        pairs: [
            { term: "Admin > Setup Wizard", def: "Configures HTTP Proxy, SCC Organization Credentials, and SUSE Product synchronization" },
            { term: "Admin > Task Engine Status", def: "Displays runtime status and schedules of background Taskomatic jobs" },
            { term: "Systems > System Set Manager", def: "Executes bulk actions across an ad-hoc set of selected client systems" },
            { term: "Schedule", def: "Tracks Pending, Failed, Completed, and Archived client actions" }
        ],
        rationale: "Knowing where each administrative workflow lives in the Web UI is essential for daily SMLM operations."
    },
    {
        type: "MATCHING",
        text: "Match each 'spacecmd' subcommand with the administrative task it performs.",
        pairs: [
            { term: "org_create", def: "Creates a new multi-tenant Organization and its initial Organization Administrator" },
            { term: "org_addtrust", def: "Establishes a mutual trust relationship between two Organizations" },
            { term: "user_addrole", def: "Assigns an administrative role such as channel_admin or org_admin to a user" },
            { term: "system_search", def: "Queries the rhn-search index for managed systems matching specific criteria" }
        ],
        rationale: "spacecmd provides consistent naming prefixes (org_, user_, system_) for automating XML-RPC API workflows."
    },
    {
        type: "MATCHING",
        text: "Match each SMLM 5.0 authentication or synchronization component with its role.",
        pairs: [
            { term: "mgr-sync", def: "Container CLI tool for refreshing SCC catalogs and adding SUSE products or channels" },
            { term: "PAM (pam_auth_service)", def: "Delegates password verification for existing SMLM users to external directories such as LDAP or SSSD" },
            { term: "SAML 2.0 (java.sso)", def: "Provides Single Sign-On Web UI authentication via external Identity Providers like Keycloak or Okta" },
            { term: "rhn-search", def: "Lucene indexing daemon that powers fast Web UI and API Advanced Search queries" }
        ],
        rationale: "Each subsystem plays a distinct role in synchronizing content, authenticating administrators, and indexing inventory data."
    }
]);
