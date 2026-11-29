// =============================================================================
// 🔑 SECTION 7: CENTRALIZED AUTHENTICATION
// =============================================================================
// [💡 Topic Overview] 
// This section covers modular Linux authentication architectures via PAM,
// system-level security controls, and enterprise identity management integration using SSSD.
// -----------------------------------------------------------------------------
//
// 🛡️ PAM (Pluggable Authentication Modules)
//    ├─ Understand PAM (Module types: auth, account, session, password)
//    └─ Configure PAM (/etc/pam.d/ orchestration, control flags, and stacking)
//
// 🗃️ SSSD (System Security Services Daemon)
//    ├─ Understand SSSD (Caching, offline authentication, and identity providers)
//    └─ Deploy SSSD (Integration with Active Directory, LDAP, and sssd.conf configuration)
//
// =============================================================================
window.loadTopic("Centralized Authentication", [
    {
        type: "SINGLE",
        text: "Which PAM management group is responsible for verifying that a user account is permitted to log in at the current time, has not expired, and is not locked?",
        options: [
            { text: "account", correct: true },
            { text: "auth", correct: false },
            { text: "session", correct: false },
            { text: "password", correct: false }
        ],
        rationale: "The 'account' management group handles non-authentication-based account checks such as account expiration, time-of-day access restrictions, and host access control. The 'auth' group verifies user identity credentials."
    },
    {
        type: "SINGLE",
        text: "In a PAM service configuration file under /etc/pam.d/, what is the key difference between the 'required' and 'requisite' control flags when a module fails?",
        options: [
            { text: "'requisite' immediately terminates stack evaluation and returns failure, whereas 'required' continues evaluating the remaining modules before returning failure.", correct: true },
            { text: "'required' immediately terminates stack evaluation, whereas 'requisite' logs a warning and grants access if a later module succeeds.", correct: false },
            { text: "'requisite' is only valid in the 'auth' stack, whereas 'required' can be used in all four management groups.", correct: false },
            { text: "'required' ignores the return value unless it is the only module in the stack, whereas 'requisite' enforces strict ordering.", correct: false }
        ],
        rationale: "Both 'required' and 'requisite' cause overall authentication to fail if the module fails. However, 'requisite' stops processing immediately, while 'required' continues running subsequent modules (preventing attackers from knowing which specific check failed)."
    },
    {
        type: "SINGLE",
        text: "An administrator configures a PAM stack with a 'sufficient' module followed by a 'required' module. If an earlier 'required' module in the same stack has already failed, what happens when the 'sufficient' module succeeds?",
        options: [
            { text: "The stack continues evaluating remaining modules, and the overall result still fails because of the earlier 'required' failure.", correct: true },
            { text: "The 'sufficient' module overrides the earlier failure and immediately grants access.", correct: false },
            { text: "The PAM library ignores the 'sufficient' module and terminates immediately with an error.", correct: false },
            { text: "The user is prompted to re-enter their password to satisfy the earlier 'required' module.", correct: false }
        ],
        rationale: "A 'sufficient' module only short-circuits and grants immediate success if no previous 'required' module in the same management group has failed."
    },
    {
        type: "SINGLE",
        text: "On SUSE Linux Enterprise Server 15, which tool is recommended for safely adding, removing, and querying PAM modules in the /etc/pam.d/common-*-pc configuration files?",
        options: [
            { text: "pam-config", correct: true },
            { text: "authselect", correct: false },
            { text: "pam-auth-update", correct: false },
            { text: "yast2-pamctl", correct: false }
        ],
        rationale: "SLES 15 uses 'pam-config' to manage the common PAM configuration files (/etc/pam.d/common-auth-pc, common-account-pc, common-session-pc, and common-password-pc) while preserving symlinks and module ordering."
    },
    {
        type: "SINGLE",
        text: "You need to enable automatic home directory creation on first login for centralized LDAP/AD users on SLES 15 using pam-config. Which command accomplishes this?",
        options: [
            { text: "pam-config -a --mkhomedir", correct: true },
            { text: "pam-config --enable pam_mkhomedir.so", correct: false },
            { text: "pam-config -i --homedir-create", correct: false },
            { text: "pam-config -m --add-mkhomedir", correct: false }
        ],
        rationale: "The 'pam-config -a --mkhomedir' command adds the pam_mkhomedir.so module to the session stack in /etc/pam.d/common-session-pc so that missing home directories are automatically created from /etc/skel upon login."
    },
    {
        type: "SINGLE",
        text: "Which PAM control keyword executes a referenced configuration file as an isolated sub-stack so that a 'sufficient' or 'requisite' outcome inside it only exits the sub-stack rather than the parent stack?",
        options: [
            { text: "substack", correct: true },
            { text: "include", correct: false },
            { text: "optional", correct: false },
            { text: "binding", correct: false }
        ],
        rationale: "Unlike 'include', which inserts lines directly into the calling stack where 'sufficient' or 'requisite' affects the entire parent stack, 'substack' isolates jump outcomes to the included sub-stack."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of the /etc/pam.d/other configuration file on SLES 15?",
        options: [
            { text: "It defines the fallback PAM rules applied to any PAM-aware service that does not have its own file in /etc/pam.d/.", correct: true },
            { text: "It stores PAM configuration rules exclusively for non-root local system accounts.", correct: false },
            { text: "It acts as a backup copy of /etc/pam.d/common-auth generated by pam-config.", correct: false },
            { text: "It defines authentication rules for third-party SSSD identity providers.", correct: false }
        ],
        rationale: "By default, /etc/pam.d/other contains 'pam_deny.so' (and often 'pam_warn.so') for all four management groups, enforcing a default-deny security posture for any unconfigured PAM-aware application."
    },
    {
        type: "SINGLE",
        text: "Which PAM module enforces per-user and per-group resource limits such as maximum open files (nofile) and maximum user processes (nproc) during session initialization?",
        options: [
            { text: "pam_limits.so", correct: true },
            { text: "pam_access.so", correct: false },
            { text: "pam_env.so", correct: false },
            { text: "pam_unix.so", correct: false }
        ],
        rationale: "The pam_limits.so module runs in the 'session' management group and reads /etc/security/limits.conf and /etc/security/limits.d/*.conf to apply soft and hard resource limits."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to enforce password complexity rules requiring a minimum length of 12 characters, at least one uppercase letter, and at least one digit for local users. Which PAM module and configuration file are used on SLES 15?",
        options: [
            { text: "pam_pwquality.so and /etc/security/pwquality.conf", correct: true },
            { text: "pam_unix.so and /etc/security/unix_pw.conf", correct: false },
            { text: "pam_faillock.so and /etc/security/faillock.conf", correct: false },
            { text: "pam_limits.so and /etc/security/limits.conf", correct: false }
        ],
        rationale: "pam_pwquality.so (replacing the older pam_cracklib.so) performs password quality checking in the 'password' stack and reads its policy parameters from /etc/security/pwquality.conf."
    },
    {
        type: "SINGLE",
        text: "Which PAM module restricts login access based on user names, group names, hostnames, IP addresses, or TTYs using rules defined in /etc/security/access.conf?",
        options: [
            { text: "pam_access.so", correct: true },
            { text: "pam_listfile.so", correct: false },
            { text: "pam_securetty.so", correct: false },
            { text: "pam_time.so", correct: false }
        ],
        rationale: "pam_access.so operates in the 'account' management group and evaluates login access rules formatted as permission:users:origins inside /etc/security/access.conf."
    },
    {
        type: "SINGLE",
        text: "A security policy requires locking out user accounts for 15 minutes after 5 consecutive failed authentication attempts. Which modern PAM module handles failed login tracking and temporary account lockouts on SLES 15?",
        options: [
            { text: "pam_faillock.so", correct: true },
            { text: "pam_deny.so", correct: false },
            { text: "pam_nologin.so", correct: false },
            { text: "pam_succeed_if.so", correct: false }
        ],
        rationale: "pam_faillock.so (the modern successor to pam_tally2.so) tracks failed authentication attempts and temporarily locks accounts according to parameters such as deny=5 and unlock_time=900."
    },
    {
        type: "SINGLE",
        text: "Which command is used to inspect and reset a user's failed authentication counter when pam_faillock.so is configured?",
        options: [
            { text: "faillock --user <username> --reset", correct: true },
            { text: "pam-config --reset-faillock <username>", correct: false },
            { text: "passwd --unlock-fail <username>", correct: false },
            { text: "sss_cache --reset-lock <username>", correct: false }
        ],
        rationale: "The 'faillock' utility displays failed login records and clears a user's lockout tally when invoked with '--user <username> --reset'."
    },
    {
        type: "SINGLE",
        text: "In /etc/pam.d/common-auth-pc, what does the 'try_first_pass' argument passed to a module such as pam_unix.so or pam_sss.so instruct PAM to do?",
        options: [
            { text: "Attempt authentication with the password already collected by a previous module, and prompt the user only if no password was previously entered.", correct: true },
            { text: "Always prompt the user for a new password even if a previous module already collected one.", correct: false },
            { text: "Fail immediately if no previous module supplied a password, without prompting the user.", correct: false },
            { text: "Skip the module completely if the user is authenticating via SSH public key.", correct: false }
        ],
        rationale: "'try_first_pass' reuses an existing password token from an earlier module in the stack and prompts only if none is present. By contrast, 'use_first_pass' never prompts and fails if no password token exists."
    },
    {
        type: "SINGLE",
        text: "What happens if an administrator manually edits /etc/pam.d/common-auth (which is a symlink to common-auth-pc) and later runs pam-config?",
        options: [
            { text: "pam-config will overwrite or refuse to preserve manual edits in common-auth-pc unless the symlink is replaced with a standalone file.", correct: true },
            { text: "pam-config automatically merges manual edits into its internal template database.", correct: false },
            { text: "pam-config ignores /etc/pam.d/common-auth-pc and only edits /etc/pam.d/login.", correct: false },
            { text: "The PAM daemon refuses to start until the manual edits are reverted with YaST.", correct: false }
        ],
        rationale: "On SLES 15, /etc/pam.d/common-* files are symlinks to common-*-pc files managed by pam-config. If you want completely manual control without pam-config overwriting changes, you remove the symlink and maintain a regular file."
    },
    {
        type: "SINGLE",
        text: "Which PAM module prevents non-root users from logging into the system whenever the file /run/nologin or /etc/nologin exists?",
        options: [
            { text: "pam_nologin.so", correct: true },
            { text: "pam_rootok.so", correct: false },
            { text: "pam_wheel.so", correct: false },
            { text: "pam_deny.so", correct: false }
        ],
        rationale: "pam_nologin.so checks for the presence of /run/nologin (or /etc/nologin), displays its contents to non-root users attempting to log in, and denies their login while still allowing root access."
    },
    {
        type: "SINGLE",
        text: "What is the primary architectural advantage of SSSD (System Security Services Daemon) over legacy nss_ldap and pam_ldap configurations?",
        options: [
            { text: "SSSD provides a unified local cache for identity and credential data, enabling offline authentication and reducing directory server load.", correct: true },
            { text: "SSSD eliminates the need for /etc/nsswitch.conf and PAM on Linux systems.", correct: false },
            { text: "SSSD acts as a full Active Directory Domain Controller on SLES 15.", correct: false },
            { text: "SSSD stores user passwords in plaintext in /etc/shadow for faster local lookups.", correct: false }
        ],
        rationale: "SSSD centralizes access to remote identity and authentication providers (LDAP, AD, Kerberos, FreeIPA) and caches entries and salted credential hashes locally in /var/lib/sss/db/, supporting offline logins and minimizing network traffic."
    },
    {
        type: "SINGLE",
        text: "After creating /etc/sssd/sssd.conf manually, the sssd.service fails to start with a permissions error. What ownership and permissions are strictly required on /etc/sssd/sssd.conf?",
        options: [
            { text: "Owned by root:root with mode 0600", correct: true },
            { text: "Owned by sssd:sssd with mode 0640", correct: false },
            { text: "Owned by root:root with mode 0644", correct: false },
            { text: "Owned by root:shadow with mode 0400", correct: false }
        ],
        rationale: "SSSD enforces strict security checks on /etc/sssd/sssd.conf and refuses to start unless the file is owned by root:root and has mode 0600 (read/write by owner only)."
    },
    {
        type: "SINGLE",
        text: "In /etc/sssd/sssd.conf, which section defines the list of active responders (such as nss and pam) and the comma-separated list of identity domains?",
        options: [
            { text: "[sssd]", correct: true },
            { text: "[nss]", correct: false },
            { text: "[pam]", correct: false },
            { text: "[domain/default]", correct: false }
        ],
        rationale: "The [sssd] section contains global daemon directives including 'services = nss, pam' and 'domains = example.com', which determine which responders and domain sections SSSD activates."
    },
    {
        type: "SINGLE",
        text: "Which SSSD responder allows central sudo rules stored in LDAP or Active Directory to be retrieved and evaluated locally by the sudo command?",
        options: [
            { text: "sudo", correct: true },
            { text: "pam", correct: false },
            { text: "pac", correct: false },
            { text: "autofs", correct: false }
        ],
        rationale: "Adding 'sudo' to the 'services' directive in [sssd] (and 'sudoers: files sss' in /etc/nsswitch.conf) enables the SSSD sudo responder to serve centralized sudo rules."
    },
    {
        type: "SINGLE",
        text: "When integrating SLES 15 with an Active Directory domain using SSSD, what does setting 'ldap_id_mapping = True' in the domain section achieve?",
        options: [
            { text: "SSSD algorithmically generates consistent POSIX UIDs and GIDs from Active Directory SIDs without requiring POSIX attributes in AD.", correct: true },
            { text: "SSSD requires uidNumber and gidNumber attributes to be manually populated in Active Directory for every user.", correct: false },
            { text: "SSSD maps all Active Directory users to the local 'nobody' UID.", correct: false },
            { text: "SSSD disables Kerberos authentication and falls back to simple LDAP bind.", correct: false }
        ],
        rationale: "With 'ldap_id_mapping = True' (the default for id_provider = ad), SSSD deterministically converts Windows Security Identifiers (SIDs) into POSIX UIDs and GIDs across all Linux clients."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to join a SLES 15 host to an Active Directory domain named corp.example.com using realmd with the domain administrator account 'adadmin'. Which command initiates the domain join?",
        options: [
            { text: "realm join --user=adadmin corp.example.com", correct: true },
            { text: "sssd-join -u adadmin -d corp.example.com", correct: false },
            { text: "adcli connect --admin=adadmin corp.example.com", correct: false },
            { text: "kinit adadmin && sssctl domain-join corp.example.com", correct: false }
        ],
        rationale: "The 'realm join --user=adadmin corp.example.com' command discovers the AD domain, joins the computer object using adcli or Samba, generates /etc/krb5.keytab, and automatically configures /etc/sssd/sssd.conf."
    },
    {
        type: "SINGLE",
        text: "Before joining an Active Directory domain with realmd, which command verifies that DNS SRV records are reachable and displays the domain's configuration details?",
        options: [
            { text: "realm discover corp.example.com", correct: true },
            { text: "realm status corp.example.com", correct: false },
            { text: "sssctl domain-discover corp.example.com", correct: false },
            { text: "pam-config --discover corp.example.com", correct: false }
        ],
        rationale: "'realm discover <domain>' queries DNS SRV records for the domain and reports whether it is reachable, what client software (sssd) is required, and what login formats are supported."
    },
    {
        type: "SINGLE",
        text: "To allow Active Directory users to log in using short usernames (for example, 'jdoe' instead of 'jdoe@corp.example.com'), which directive should be set in the domain section of /etc/sssd/sssd.conf?",
        options: [
            { text: "use_fully_qualified_names = False", correct: true },
            { text: "short_names_only = True", correct: false },
            { text: "strip_domain_prefix = True", correct: false },
            { text: "default_domain_suffix = none", correct: false }
        ],
        rationale: "Setting 'use_fully_qualified_names = False' in the [domain/<name>] section allows users to authenticate and be resolved without appending the @domain suffix."
    },
    {
        type: "SINGLE",
        text: "Which directive in a domain section of /etc/sssd/sssd.conf enables users to authenticate even when the SLES 15 server temporarily loses network connectivity to the LDAP or AD server?",
        options: [
            { text: "cache_credentials = True", correct: true },
            { text: "offline_mode = True", correct: false },
            { text: "enumerate = True", correct: false },
            { text: "pam_offline_cache = always", correct: false }
        ],
        rationale: "Setting 'cache_credentials = True' instructs SSSD to store salted password hashes locally in its LDB cache upon successful online login so subsequent logins succeed while offline."
    },
    {
        type: "SINGLE",
        text: "You updated a user's group memberships in Active Directory, but running 'id jdoe' on SLES 15 still shows the old groups due to SSSD caching. Which command immediately invalidates the cached entries for user 'jdoe'?",
        options: [
            { text: "sss_cache -u jdoe", correct: true },
            { text: "sss_cache -d jdoe", correct: false },
            { text: "sssctl user-clear jdoe", correct: false },
            { text: "nscd -i jdoe", correct: false }
        ],
        rationale: "'sss_cache -u <username>' marks the specified user's cached record as expired so SSSD fetches fresh data from the backend on the next lookup."
    },
    {
        type: "SINGLE",
        text: "Which command checks /etc/sssd/sssd.conf for syntax errors, invalid options, or misconfigured sections before restarting the sssd service?",
        options: [
            { text: "sssctl config-check", correct: true },
            { text: "sssd --verify-config", correct: false },
            { text: "sss_cache --check", correct: false },
            { text: "realm validate", correct: false }
        ],
        rationale: "'sssctl config-check' validates /etc/sssd/sssd.conf and any drop-in snippets in /etc/sssd/conf.d/ against SSSD's schema and reports configuration errors."
    },
    {
        type: "SINGLE",
        text: "Which command shows whether an SSSD domain is currently online or offline and displays the active identity/authentication servers it is connected to?",
        options: [
            { text: "sssctl domain-status <domain_name>", correct: true },
            { text: "sss_cache --status <domain_name>", correct: false },
            { text: "realm ping <domain_name>", correct: false },
            { text: "getent domain <domain_name>", correct: false }
        ],
        rationale: "'sssctl domain-status <domain_name>' queries SSSD's runtime state and displays whether the domain is online or offline, along with active servers and discovered server lists."
    },
    {
        type: "SINGLE",
        text: "When using SSSD for user and group resolution on SLES 15, how should the 'passwd' and 'group' databases be configured in /etc/nsswitch.conf?",
        options: [
            { text: "passwd: files sss / group: files sss", correct: true },
            { text: "passwd: sss only / group: sss only", correct: false },
            { text: "passwd: files ldap / group: files ldap", correct: false },
            { text: "passwd: pam sss / group: pam sss", correct: false }
        ],
        rationale: "Listing 'files sss' ensures local system accounts in /etc/passwd and /etc/group are resolved first, followed by centralized accounts served by SSSD's NSS responder."
    },
    {
        type: "SINGLE",
        text: "Why is setting 'enumerate = True' in an SSSD domain section generally discouraged in large enterprise LDAP or Active Directory environments?",
        options: [
            { text: "It causes SSSD to periodically download and cache all users and groups from the directory, creating heavy network, memory, and directory server load.", correct: true },
            { text: "It disables Kerberos ticket caching for all domain users.", correct: false },
            { text: "It prevents 'id' and 'getent passwd <user>' from returning single-user lookups.", correct: false },
            { text: "It exposes user password hashes to non-root users via getent shadow.", correct: false }
        ],
        rationale: "With 'enumerate = False' (the default), SSSD fetches and caches user and group objects on demand. Enabling enumeration forces full directory downloads that degrade performance in large environments."
    },
    {
        type: "SINGLE",
        text: "In an SLES 15 server joined to Active Directory via realmd, which command restricts SSH and console login strictly to members of the AD group 'linux-admins'?",
        options: [
            { text: "realm permit -g linux-admins", correct: true },
            { text: "realm allow --group=linux-admins", correct: false },
            { text: "sssctl access-permit -g linux-admins", correct: false },
            { text: "pam-config -a --ad-group linux-admins", correct: false }
        ],
        rationale: "'realm permit -g <group>' updates the SSSD access control configuration (simple_allow_groups) so that only members of the specified Active Directory group are permitted to log in."
    },
    {
        type: "SINGLE",
        text: "Which SSSD domain directive defines a default home directory template (such as /home/%d/%u) for directory users whose remote account lacks a homeDirectory attribute?",
        options: [
            { text: "fallback_homedir", correct: true },
            { text: "override_homedir_only", correct: false },
            { text: "default_skel_dir", correct: false },
            { text: "homedir_template", correct: false }
        ],
        rationale: "'fallback_homedir' supplies a home directory path template (using placeholders like %u for username and %d for domain) whenever the remote directory does not provide a home directory attribute."
    },
    {
        type: "MULTI",
        text: "Which of the following are valid PAM management groups (module types) used in /etc/pam.d/ configuration files? (Select 3 options)",
        options: [
            { text: "auth", correct: true },
            { text: "account", correct: true },
            { text: "session", correct: true },
            { text: "identity", correct: false },
            { text: "audit", correct: false }
        ],
        rationale: "PAM defines exactly four management groups: 'auth', 'account', 'session', and 'password'. 'identity' and 'audit' are not PAM management groups."
    },
    {
        type: "MULTI",
        text: "Which statements accurately describe how 'pam-config' operates on SUSE Linux Enterprise Server 15? (Select 2 options)",
        options: [
            { text: "It manages the common-*-pc files in /etc/pam.d/ for centralized PAM module updates.", correct: true },
            { text: "Running 'pam-config -q --sss' queries whether the SSSD PAM module is currently configured.", correct: true },
            { text: "It replaces the need for /etc/nsswitch.conf when configuring SSSD.", correct: false },
            { text: "It automatically joins the server to an Active Directory domain when --ad is passed.", correct: false }
        ],
        rationale: "pam-config manages /etc/pam.d/common-{auth,account,session,password}-pc and supports querying active modules with '-q'. It does not edit /etc/nsswitch.conf or join AD domains."
    },
    {
        type: "MULTI",
        text: "Which tasks are performed by modules in the PAM 'session' management group? (Select 2 options)",
        options: [
            { text: "Creating a user's home directory on first login via pam_mkhomedir.so", correct: true },
            { text: "Applying user resource limits from /etc/security/limits.conf via pam_limits.so", correct: true },
            { text: "Verifying the user's password hash against /etc/shadow", correct: false },
            { text: "Enforcing password complexity during a passwd change", correct: false }
        ],
        rationale: "The 'session' group handles environment setup and teardown at login/logout, including creating home directories (pam_mkhomedir.so), setting limits (pam_limits.so), and registering systemd-logind sessions (pam_systemd.so)."
    },
    {
        type: "MULTI",
        text: "Which of the following are valid SSSD responders that can be enabled in the 'services' directive of the [sssd] section? (Select 3 options)",
        options: [
            { text: "nss", correct: true },
            { text: "pam", correct: true },
            { text: "ssh", correct: true },
            { text: "krb5", correct: false },
            { text: "ldap", correct: false }
        ],
        rationale: "Valid SSSD responders include nss, pam, sudo, autofs, ssh, pac, and ifp. 'krb5' and 'ldap' are backend providers, not responders."
    },
    {
        type: "MULTI",
        text: "Which backend provider types can be configured within a [domain/<name>] section of /etc/sssd/sssd.conf? (Select 3 options)",
        options: [
            { text: "id_provider", correct: true },
            { text: "auth_provider", correct: true },
            { text: "access_provider", correct: true },
            { text: "nss_provider", correct: false },
            { text: "cache_provider", correct: false }
        ],
        rationale: "SSSD domain sections configure backend providers using directives such as id_provider, auth_provider, access_provider, chpass_provider, sudo_provider, and autofs_provider."
    },
    {
        type: "MULTI",
        text: "Which prerequisites are required for a SLES 15 server to successfully join an Active Directory domain using 'realm join' and SSSD? (Select 3 options)",
        options: [
            { text: "Accurate time synchronization (e.g., via chronyd) with the AD Domain Controllers for Kerberos", correct: true },
            { text: "Proper DNS resolution pointing to DNS servers that host the AD SRV records", correct: true },
            { text: "Required packages such as sssd, sssd-ad, realmd, adcli, and krb5-client installed", correct: true },
            { text: "Disabling TLS/SSL encryption on all LDAP queries", correct: false },
            { text: "Enabling nscd alongside SSSD to cache passwd and group lookups", correct: false }
        ],
        rationale: "Active Directory integration relies on Kerberos (requiring synchronized clocks within 5 minutes), DNS SRV record resolution, and the sssd/realmd/adcli/krb5 packages. Running nscd for passwd/group caching alongside SSSD is discouraged because it conflicts with SSSD's cache."
    },
    {
        type: "MULTI",
        text: "Which two actions should an administrator take if SSSD and nscd are both installed on a SLES 15 host to avoid stale cache conflicts? (Select 2 options)",
        options: [
            { text: "Disable caching for passwd, group, and netgroup in /etc/nscd.conf (or stop/disable nscd).", correct: true },
            { text: "Allow SSSD to handle identity caching exclusively via /var/lib/sss/db/.", correct: true },
            { text: "Set cache_credentials = False in /etc/sssd/sssd.conf so nscd handles passwords.", correct: false },
            { text: "Configure nscd to read /etc/sssd/sssd.conf directly.", correct: false }
        ],
        rationale: "Because SSSD maintains its own high-performance persistent cache, running nscd for passwd/group/netgroup creates double-caching and stale data issues. Either disable nscd or disable those maps in /etc/nscd.conf."
    },
    {
        type: "MULTI",
        text: "Which diagnostic operations can be performed with the 'sssctl' command-line tool? (Select 3 options)",
        options: [
            { text: "Validate /etc/sssd/sssd.conf syntax using 'sssctl config-check'", correct: true },
            { text: "Inspect a user's cached object and simulate PAM authentication with 'sssctl user-checks'", correct: true },
            { text: "List configured domains and check their online/offline status with 'sssctl domain-list' and 'sssctl domain-status'", correct: true },
            { text: "Modify /etc/pam.d/common-auth-pc symlinks directly", correct: false },
            { text: "Create new Active Directory user accounts on the domain controller", correct: false }
        ],
        rationale: "sssctl is the primary SSSD management and troubleshooting utility for config validation, domain status checks, cache management, and PAM/NSS user verification."
    },
    {
        type: "MULTI",
        text: "Which statements are true regarding PAM control flags in /etc/pam.d/ files? (Select 2 options)",
        options: [
            { text: "An 'optional' module's success or failure only determines the stack outcome if it is the sole module in that management group.", correct: true },
            { text: "Bracketed control syntax such as [success=1 default=ignore] allows fine-grained jumping over subsequent modules.", correct: true },
            { text: "A 'sufficient' module causes immediate failure if it returns PAM_AUTH_ERR.", correct: false },
            { text: "The 'include' directive prevents any module in the included file from short-circuiting the parent stack.", correct: false }
        ],
        rationale: "'optional' modules are ignored unless no other module determines the result, and extended bracketed syntax enables custom jump counts per return code. A failing 'sufficient' module is ignored (not fatal), and 'include' does allow short-circuiting."
    },
    {
        type: "MULTI",
        text: "When configuring an LDAP-only domain in /etc/sssd/sssd.conf, which directives are commonly required in the [domain/<name>] section? (Select 2 options)",
        options: [
            { text: "id_provider = ldap", correct: true },
            { text: "ldap_uri and ldap_search_base", correct: true },
            { text: "ad_gpo_access_control = enforcing", correct: false },
            { text: "pam_unix_shadow_path = /etc/shadow", correct: false }
        ],
        rationale: "An LDAP domain requires 'id_provider = ldap' along with connection and directory tree parameters such as 'ldap_uri' and 'ldap_search_base' (plus TLS certificate settings like ldap_tls_cacert)."
    },
    {
        type: "FILL",
        text: "Provide the full path to the primary SSSD configuration file on SLES 15.",
        answer: "/etc/sssd/sssd.conf",
        validAnswers: ["/etc/sssd/sssd.conf"],
        rationale: "SSSD reads its main configuration from /etc/sssd/sssd.conf (and optional drop-in files in /etc/sssd/conf.d/*.conf), which must be owned by root:root with 0600 permissions."
    },
    {
        type: "FILL",
        text: "What octal file permission mode is strictly required on /etc/sssd/sssd.conf for the sssd service to start?",
        answer: "0600",
        validAnswers: ["0600", "600"],
        rationale: "SSSD refuses to start if /etc/sssd/sssd.conf is readable or writable by group or others; it requires mode 0600 (rw-------)."
    },
    {
        type: "FILL",
        text: "Enter the SUSE-specific command-line utility used to add, delete, or query PAM modules in /etc/pam.d/common-*-pc files.",
        answer: "pam-config",
        validAnswers: ["pam-config", "/usr/sbin/pam-config"],
        rationale: "'pam-config' is the standard SLES tool for safely updating common PAM configuration stacks without breaking module order."
    },
    {
        type: "FILL",
        text: "Provide the full path to the Name Service Switch configuration file where 'sss' is added to the passwd and group databases.",
        answer: "/etc/nsswitch.conf",
        validAnswers: ["/etc/nsswitch.conf"],
        rationale: "/etc/nsswitch.conf controls the order of sources (such as 'files sss') consulted by glibc NSS libraries for passwd, group, shadow, and sudoers lookups."
    },
    {
        type: "FILL",
        text: "What command invalidates ALL cached entries (users, groups, netgroups, and services) in the SSSD cache?",
        answer: "sss_cache -E",
        validAnswers: ["sss_cache -E", "sss_cache --everything"],
        rationale: "'sss_cache -E' (or '--everything') marks all records in the SSSD cache as expired so they will be refreshed from the identity provider on the next request."
    },
    {
        type: "FILL",
        text: "Provide the full path to the configuration file read by the pam_limits.so module to enforce soft and hard system resource limits.",
        answer: "/etc/security/limits.conf",
        validAnswers: ["/etc/security/limits.conf"],
        rationale: "pam_limits.so reads /etc/security/limits.conf (as well as drop-in files under /etc/security/limits.d/) during session initialization."
    },
    {
        type: "FILL",
        text: "Enter the PAM module filename (including the .so extension) that integrates PAM authentication and account verification with SSSD.",
        answer: "pam_sss.so",
        validAnswers: ["pam_sss.so"],
        rationale: "pam_sss.so communicates with the SSSD PAM responder to authenticate users, verify account access, and handle password changes against centralized providers."
    },
    {
        type: "ORDER",
        text: "Place the four PAM management groups in the typical chronological order in which they are invoked during a standard user login (followed by a later password update).",
        items: [
            "session (Set up user environment, limits, and home directory)",
            "password (Update user authentication tokens when requested)",
            "account (Verify account expiration, locks, and access rules)",
            "auth (Prompt for and verify user credentials)"
        ],
        correct: [
            "auth (Prompt for and verify user credentials)",
            "account (Verify account expiration, locks, and access rules)",
            "session (Set up user environment, limits, and home directory)",
            "password (Update user authentication tokens when requested)"
        ],
        rationale: "During login, PAM first authenticates the user (auth), then validates account eligibility (account), then opens the user session (session). The 'password' group is invoked when changing credentials."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to join a SLES 15 server to an Active Directory domain using realmd and verify user resolution.",
        items: [
            "Verify domain user lookup with 'id user@corp.example.com'",
            "Discover the AD domain via 'realm discover corp.example.com'",
            "Ensure DNS points to AD DNS servers and time is synchronized via chronyd",
            "Join the domain using 'realm join --user=Administrator corp.example.com'"
        ],
        correct: [
            "Ensure DNS points to AD DNS servers and time is synchronized via chronyd",
            "Discover the AD domain via 'realm discover corp.example.com'",
            "Join the domain using 'realm join --user=Administrator corp.example.com'",
            "Verify domain user lookup with 'id user@corp.example.com'"
        ],
        rationale: "DNS and NTP synchronization must be in place first; then discover the domain with 'realm discover', join it with 'realm join', and finally confirm NSS/SSSD resolution with 'id'."
    },
    {
        type: "ORDER",
        text: "Order the steps required to manually configure and activate SSSD for an LDAP directory on SLES 15.",
        items: [
            "Run 'sssctl config-check' and start/enable sssd.service",
            "Set ownership to root:root and permissions to 0600 on /etc/sssd/sssd.conf",
            "Create /etc/sssd/sssd.conf with [sssd] and [domain/ldap] sections",
            "Enable pam_sss.so with 'pam-config -a --sss' and add 'sss' to /etc/nsswitch.conf"
        ],
        correct: [
            "Create /etc/sssd/sssd.conf with [sssd] and [domain/ldap] sections",
            "Set ownership to root:root and permissions to 0600 on /etc/sssd/sssd.conf",
            "Run 'sssctl config-check' and start/enable sssd.service",
            "Enable pam_sss.so with 'pam-config -a --sss' and add 'sss' to /etc/nsswitch.conf"
        ],
        rationale: "After creating /etc/sssd/sssd.conf, you must enforce 0600 permissions, validate and start sssd.service, and integrate SSSD into PAM and NSS."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to safely enable automatic home directory creation in PAM and verify that it works for a centralized user.",
        items: [
            "Log in as a centralized user who has no local home directory and verify creation",
            "Query the current PAM configuration with 'pam-config -q --mkhomedir'",
            "Inspect /etc/pam.d/common-session-pc to confirm pam_mkhomedir.so is listed",
            "Add the module using 'pam-config -a --mkhomedir'"
        ],
        correct: [
            "Query the current PAM configuration with 'pam-config -q --mkhomedir'",
            "Add the module using 'pam-config -a --mkhomedir'",
            "Inspect /etc/pam.d/common-session-pc to confirm pam_mkhomedir.so is listed",
            "Log in as a centralized user who has no local home directory and verify creation"
        ],
        rationale: "Always check existing PAM state with 'pam-config -q', apply the change with 'pam-config -a', inspect the generated session stack, and test with an actual login."
    },
    {
        type: "MATCHING",
        text: "Match each PAM management group with its primary responsibility.",
        pairs: [
            { term: "auth", def: "Verifies user identity using passwords, keys, or tokens" },
            { term: "account", def: "Checks account validity, expiration, and login access policies" },
            { term: "session", def: "Performs setup and cleanup tasks when a user session opens or closes" },
            { term: "password", def: "Manages updates and complexity enforcement for authentication tokens" }
        ],
        rationale: "Each of the four PAM management groups isolates a specific phase of authentication, authorization, session lifecycle, or credential management."
    },
    {
        type: "MATCHING",
        text: "Match each PAM control flag with its behavior during stack evaluation.",
        pairs: [
            { term: "required", def: "Failure causes overall failure, but remaining modules in the stack still execute" },
            { term: "requisite", def: "Failure immediately aborts the stack and returns failure to the application" },
            { term: "sufficient", def: "Success immediately grants access if no prior required module has failed" },
            { term: "optional", def: "Result is ignored unless this is the only module in the management group" }
        ],
        rationale: "Understanding control flags is essential for designing secure PAM stacks without inadvertently bypassing authentication or leaking failure causes."
    },
    {
        type: "MATCHING",
        text: "Match each PAM module with the security or session function it provides.",
        pairs: [
            { term: "pam_limits.so", def: "Enforces per-user CPU, memory, process, and open file limits" },
            { term: "pam_mkhomedir.so", def: "Creates a missing user home directory from /etc/skel at login" },
            { term: "pam_pwquality.so", def: "Checks new passwords for length, complexity, and dictionary words" },
            { term: "pam_access.so", def: "Controls login access by user, group, host, or TTY via access.conf" }
        ],
        rationale: "PAM's modular architecture delegates specialized security tasks to dedicated shared libraries configured in /etc/pam.d/."
    },
    {
        type: "MATCHING",
        text: "Match each SSSD utility or path with its primary purpose on SLES 15.",
        pairs: [
            { term: "sss_cache", def: "Invalidates specific or all cached user and group records" },
            { term: "sssctl", def: "Checks configuration syntax, domain status, and user authentication" },
            { term: "/etc/sssd/sssd.conf", def: "Defines SSSD responders, global options, and identity domains" },
            { term: "/var/lib/sss/db/", def: "Stores persistent LDB cache files for offline lookups and logins" }
        ],
        rationale: "Administering SSSD effectively requires knowing where configuration and cache databases reside and which CLI tools inspect or invalidate them."
    }
]);
