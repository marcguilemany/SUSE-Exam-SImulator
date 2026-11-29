// =============================================================================
// 📦 SECTION 8: ADVANCED SOFTWARE MANAGEMENT
// =============================================================================
// [💡 Topic Overview] 
// This section covers enterprise software lifecycles, advanced RPM compilation
// and signing, custom repository orchestration, and RMT infrastructure deployment.
// -----------------------------------------------------------------------------
//
// 🛠️ RPM (Red Hat Package Manager)
//    ├─ Manage RPM Packages (Advanced verification, querying, and payloads)
//    ├─ Build RPM Packages (Compilation workflows & build environments)
//    ├─ Understand the RPM spec file (Macros, build stages, and dependencies)
//    └─ Sign RPM Packages with GPG (Securing packages via custom keyrings)
//
// 🗃️ Repositories
//    ├─ Understand Software Repository Concepts (Metadata structures & lifecycles)
//    ├─ Create a Software Repository with createrepo (Custom package hosting)
//    ├─ Sign RPM-MD Software Repositories (Ensuring repository integrity)
//    └─ Manage Software Repositories with libzypp (Zypper backend optimization)
//
// 🪞 RMT (Repository Mirroring Tool)
//    ├─ Understand the Repository Mirroring Tool (RMT) (Local updates & firewall proxying)
//    ├─ Install and Configure an RMT Server (Database setup & synchronization)
//    ├─ Mirror Software Repositories with RMT (Entitlements and package staging)
//    └─ Configure SMT Clients (Legacy integration & client registration migration)
//
// =============================================================================
window.loadTopic("Advanced Software Management", [
    {
        type: "SINGLE",
        text: "When you run 'rpm -V openssh', the output includes the line 'S.5....T.  c /etc/ssh/sshd_config'. What do the flags S, 5, T, and c indicate?",
        options: [
            { text: "The file size (S), cryptographic digest (5), and modification time (T) changed, and it is a configuration file (c).", correct: true },
            { text: "The file SELinux context (S), permissions (5), and target symlink (T) changed, and it is corrupted (c).", correct: false },
            { text: "The file ownership (S), group (5), and device major number (T) changed, and it is a cached file (c).", correct: false },
            { text: "The file signature (S), SHA-512 hash (5), and trigger (T) failed verification on a critical file (c).", correct: false }
        ],
        rationale: "In 'rpm -V' output, 'S' denotes file size differs, '5' denotes digest differs, 'T' denotes mTime differs, and 'c' identifies the file as a configuration file."
    },
    {
        type: "SINGLE",
        text: "You need to extract a single configuration file from an uninstalled RPM package named 'app-1.2-1.x86_64.rpm' into the current directory without installing the package. Which command pipeline accomplishes this?",
        options: [
            { text: "rpm2cpio app-1.2-1.x86_64.rpm | cpio -idmv", correct: true },
            { text: "rpm -xvf app-1.2-1.x86_64.rpm | tar -xz", correct: false },
            { text: "rpm --extract app-1.2-1.x86_64.rpm ./", correct: false },
            { text: "zypper unpack app-1.2-1.x86_64.rpm", correct: false }
        ],
        rationale: "'rpm2cpio' converts the RPM payload into a cpio archive on stdout, which is piped to 'cpio -idmv' to extract files, create directories (-d), preserve modification times (-m), and display verbose output (-v)."
    },
    {
        type: "SINGLE",
        text: "Before installing a third-party RPM file named 'vendor-tool-2.0.rpm', you want to inspect any pre-install or post-install shell scripts embedded in the package. Which command should you run?",
        options: [
            { text: "rpm -qp --scripts vendor-tool-2.0.rpm", correct: true },
            { text: "rpm -q --triggers vendor-tool-2.0.rpm", correct: false },
            { text: "rpm -V --scripts vendor-tool-2.0.rpm", correct: false },
            { text: "rpm -qi --hooks vendor-tool-2.0.rpm", correct: false }
        ],
        rationale: "The '-q' flag queries packages, '-p' specifies an uninstalled package file, and '--scripts' prints preinstall, postinstall, preuninstall, and postuninstall scriptlets."
    },
    {
        type: "SINGLE",
        text: "Which command displays the security patches and maintenance history recorded in the changelog of an installed package named 'kernel-default'?",
        options: [
            { text: "rpm -q --changelog kernel-default", correct: true },
            { text: "rpm -V --history kernel-default", correct: false },
            { text: "zypper log kernel-default", correct: false },
            { text: "rpm -ql --changes kernel-default", correct: false }
        ],
        rationale: "'rpm -q --changelog <package>' outputs the chronological %changelog entries embedded in the RPM header, including CVE references and SUSE bug numbers."
    },
    {
        type: "SINGLE",
        text: "Which 'rpm -V' verification flag indicates that a file's permissions or file type (mode) no longer match the RPM database?",
        options: [
            { text: "M", correct: true },
            { text: "P", correct: false },
            { text: "U", correct: false },
            { text: "L", correct: false }
        ],
        rationale: "In RPM verification output, 'M' stands for Mode differs (includes permissions and file type). 'U' is user ownership, 'G' is group ownership, 'L' is symlink path, and 'P' is POSIX capabilities."
    },
    {
        type: "SINGLE",
        text: "When building RPM packages as a non-root user on SLES 15, which directory inside the standard ~/rpmbuild tree holds the original upstream tarballs and patch files?",
        options: [
            { text: "~/rpmbuild/SOURCES", correct: true },
            { text: "~/rpmbuild/BUILD", correct: false },
            { text: "~/rpmbuild/SPECS", correct: false },
            { text: "~/rpmbuild/SRPMS", correct: false }
        ],
        rationale: "Upstream source archives and patches are placed in ~/rpmbuild/SOURCES. ~/rpmbuild/SPECS holds .spec files, ~/rpmbuild/BUILD is where sources are unpacked and compiled, and ~/rpmbuild/RPMS and SRPMS store the resulting packages."
    },
    {
        type: "SINGLE",
        text: "Which rpmbuild option builds both the binary RPM package(s) and the source RPM (.src.rpm) from a .spec file?",
        options: [
            { text: "rpmbuild -ba myapp.spec", correct: true },
            { text: "rpmbuild -bb myapp.spec", correct: false },
            { text: "rpmbuild -bs myapp.spec", correct: false },
            { text: "rpmbuild -bc myapp.spec", correct: false }
        ],
        rationale: "'-ba' builds all (both binary and source RPMs). '-bb' builds only binary RPMs, '-bs' builds only the source RPM, and '-bc' stops after the %build compilation stage."
    },
    {
        type: "SINGLE",
        text: "In an RPM .spec file, what is the purpose of the %prep section?",
        options: [
            { text: "To unpack source archives into the BUILD directory and apply any patches before compilation.", correct: true },
            { text: "To compile the source code using make or cmake.", correct: false },
            { text: "To copy compiled binaries into %{buildroot} for packaging.", correct: false },
            { text: "To list all files and directories owned by the resulting binary RPM.", correct: false }
        ],
        rationale: "The %prep section prepares the build tree, typically invoking '%setup -q' (or '%autosetup') to extract source tarballs and apply patches."
    },
    {
        type: "SINGLE",
        text: "In an RPM .spec file, what is the difference between 'BuildRequires' and 'Requires'?",
        options: [
            { text: "'BuildRequires' specifies packages needed at compile/build time, whereas 'Requires' specifies runtime dependencies needed when installing the binary RPM.", correct: true },
            { text: "'Requires' specifies packages needed by rpmbuild, whereas 'BuildRequires' specifies packages installed by zypper.", correct: false },
            { text: "'BuildRequires' is only used for noarch packages, whereas 'Requires' is used for compiled C binaries.", correct: false },
            { text: "Both directives are identical aliases evaluated only during 'rpm -ivh'.", correct: false }
        ],
        rationale: "BuildRequires ensures compilers, headers, and build tools are present during rpmbuild; Requires records runtime package or library dependencies in the resulting RPM metadata."
    },
    {
        type: "SINGLE",
        text: "Inside the %files section of an RPM .spec file, what does marking a file with '%config(noreplace) /etc/myapp/app.conf' ensure during a package upgrade?",
        options: [
            { text: "If the administrator modified /etc/myapp/app.conf, RPM preserves the existing file and writes the new package version as /etc/myapp/app.conf.rpmnew.", correct: true },
            { text: "RPM overwrites /etc/myapp/app.conf and saves the administrator's version as /etc/myapp/app.conf.rpmsave.", correct: false },
            { text: "RPM refuses to upgrade the package whenever /etc/myapp/app.conf has been edited.", correct: false },
            { text: "RPM deletes /etc/myapp/app.conf during an upgrade and regenerates it from %post.", correct: false }
        ],
        rationale: "'%config(noreplace)' protects locally modified configuration files by keeping the existing file intact and installing the updated template with a '.rpmnew' suffix."
    },
    {
        type: "SINGLE",
        text: "In an RPM .spec file, which macro represents the temporary staging root directory where '%install' places files before they are packaged into the binary RPM?",
        options: [
            { text: "%{buildroot}", correct: true },
            { text: "%{_sourcedir}", correct: false },
            { text: "%{_specdir}", correct: false },
            { text: "%{_rpmdir}", correct: false }
        ],
        rationale: "%{buildroot} (also referenced as $RPM_BUILD_ROOT) is the isolated staging tree populated during %install so rpmbuild can package files without modifying the live host filesystem."
    },
    {
        type: "SINGLE",
        text: "Which command expands and displays the value of an RPM macro such as %{_sysconfdir} on a SLES 15 system?",
        options: [
            { text: "rpm --eval '%{_sysconfdir}'", correct: true },
            { text: "rpmbuild --macro %{_sysconfdir}", correct: false },
            { text: "rpm -q --macro %{_sysconfdir}", correct: false },
            { text: "zypper eval %{_sysconfdir}", correct: false }
        ],
        rationale: "'rpm --eval' evaluates and prints any RPM macro expression using the system and user macro definitions."
    },
    {
        type: "SINGLE",
        text: "To configure rpmbuild/rpmsign to use your GPG key when signing custom RPM packages, which file in your home directory should define '%_signature gpg' and '%_gpg_name'?",
        options: [
            { text: "~/.rpmmacros", correct: true },
            { text: "~/.rpmsign.conf", correct: false },
            { text: "~/.gnupg/rpm.conf", correct: false },
            { text: "~/rpmbuild/SPECS/macros", correct: false }
        ],
        rationale: "User-specific RPM signing and build macros such as '%_signature gpg' and '%_gpg_name <Key ID or Email>' are configured in ~/.rpmmacros."
    },
    {
        type: "SINGLE",
        text: "Which command attaches a GPG cryptographic signature to a newly built package named 'custom-app-1.0-1.x86_64.rpm'?",
        options: [
            { text: "rpm --addsign custom-app-1.0-1.x86_64.rpm", correct: true },
            { text: "rpm --sign-verify custom-app-1.0-1.x86_64.rpm", correct: false },
            { text: "gpg --rpm-sign custom-app-1.0-1.x86_64.rpm", correct: false },
            { text: "zypper sign custom-app-1.0-1.x86_64.rpm", correct: false }
        ],
        rationale: "'rpm --addsign <pkg.rpm>' (or 'rpmsign --addsign <pkg.rpm>') signs the RPM package using the GPG key defined in ~/.rpmmacros."
    },
    {
        type: "SINGLE",
        text: "Before verifying signed custom RPM packages on a client SLES 15 server with 'rpm -K', which command imports the exported ASCII-armored GPG public key into the RPM database?",
        options: [
            { text: "rpm --import RPM-GPG-KEY-custom", correct: true },
            { text: "gpg --import RPM-GPG-KEY-custom", correct: false },
            { text: "rpm -i RPM-GPG-KEY-custom", correct: false },
            { text: "zypper addkey RPM-GPG-KEY-custom", correct: false }
        ],
        rationale: "RPM maintains its own keyring inside the RPM database (visible via 'rpm -qa gpg-pubkey*'). 'rpm --import <keyfile>' imports the public key so 'rpm -K' (--checksig) can validate signatures."
    },
    {
        type: "SINGLE",
        text: "Which command verifies both the GPG signature and the internal digests of an RPM file named 'custom-app-1.0-1.x86_64.rpm' without installing it?",
        options: [
            { text: "rpm -K custom-app-1.0-1.x86_64.rpm", correct: true },
            { text: "rpm -V custom-app-1.0-1.x86_64.rpm", correct: false },
            { text: "rpm -q --sig custom-app-1.0-1.x86_64.rpm", correct: false },
            { text: "zypper verify custom-app-1.0-1.x86_64.rpm", correct: false }
        ],
        rationale: "'rpm -K' (or 'rpm --checksig') checks the digests and GPG signatures of an RPM package file and reports 'digests signatures OK' when valid."
    },
    {
        type: "SINGLE",
        text: "You placed several custom RPM packages into /srv/www/htdocs/custom-repo/ on a SLES 15 server. Which command generates the RPM-MD repository metadata directory (repodata/)?",
        options: [
            { text: "createrepo_c /srv/www/htdocs/custom-repo/", correct: true },
            { text: "zypper mkrepo /srv/www/htdocs/custom-repo/", correct: false },
            { text: "rpm --initrepo /srv/www/htdocs/custom-repo/", correct: false },
            { text: "rmt-cli init /srv/www/htdocs/custom-repo/", correct: false }
        ],
        rationale: "'createrepo_c' (the modern C implementation replacing legacy createrepo) scans the RPMs in the directory and builds the repodata/ folder containing repomd.xml, primary.xml.gz, filelists.xml.gz, and other.xml.gz."
    },
    {
        type: "SINGLE",
        text: "In an RPM-MD software repository, which metadata file serves as the top-level index containing checksums and locations of all other repository metadata files?",
        options: [
            { text: "repodata/repomd.xml", correct: true },
            { text: "repodata/packages.db", correct: false },
            { text: "repodata/index.json", correct: false },
            { text: "repodata/zypp.meta", correct: false }
        ],
        rationale: "repodata/repomd.xml is the master metadata index read first by libzypp/zypper; signing repomd.xml cryptographically protects the integrity of all referenced metadata files."
    },
    {
        type: "SINGLE",
        text: "How do you create a detached ASCII-armored GPG signature for an RPM-MD repository's repomd.xml file so that zypper can verify repository metadata integrity?",
        options: [
            { text: "gpg -a --detach-sign repodata/repomd.xml", correct: true },
            { text: "rpm --addsign repodata/repomd.xml", correct: false },
            { text: "createrepo_c --gpg-sign repodata/repomd.xml", correct: false },
            { text: "zypper --sign-repo repodata/repomd.xml", correct: false }
        ],
        rationale: "'gpg -a --detach-sign repodata/repomd.xml' generates 'repodata/repomd.xml.asc'. Placing the corresponding public key at 'repodata/repomd.xml.key' allows zypper to offer key import and verify the repository."
    },
    {
        type: "SINGLE",
        text: "When configuring repository priorities in zypper on SLES 15, if Repository A has priority 80 and Repository B has priority 99 (default), which repository is preferred when both provide the same package?",
        options: [
            { text: "Repository A (priority 80), because lower numerical values represent higher priority in libzypp.", correct: true },
            { text: "Repository B (priority 99), because higher numerical values represent higher priority in libzypp.", correct: false },
            { text: "Both are treated equally because priority only affects autorefresh frequency.", correct: false },
            { text: "Zypper always chooses whichever repository appears first alphabetically in /etc/zypp/repos.d/.", correct: false }
        ],
        rationale: "In libzypp/zypper, priority values range from 1 (highest priority) to 200 (lowest priority), with 99 as the default. A lower number takes precedence."
    },
    {
        type: "SINGLE",
        text: "Which command modifies an existing zypper repository named 'custom-repo' to set its priority to 50 and enable autorefresh?",
        options: [
            { text: "zypper mr -p 50 -r custom-repo", correct: true },
            { text: "zypper ar -p 50 -f custom-repo", correct: false },
            { text: "zypper lr --priority 50 --refresh custom-repo", correct: false },
            { text: "zypper ref -p 50 custom-repo", correct: false }
        ],
        rationale: "'zypper mr' (modifyrepo) updates existing repository settings: '-p 50' sets priority to 50 and '-r' enables autorefresh."
    },
    {
        type: "SINGLE",
        text: "In /etc/zypp/zypp.conf, which parameter enables keeping multiple kernel versions installed simultaneously on SLES 15 (such as 'multiversion = provides:multiversion(kernel)')?",
        options: [
            { text: "multiversion", correct: true },
            { text: "keep_old_kernels", correct: false },
            { text: "solver.onlyRequires", correct: false },
            { text: "repo.refresh.delay", correct: false }
        ],
        rationale: "The 'multiversion' and 'multiversion.kernels' settings in /etc/zypp/zypp.conf instruct libzypp to retain multiple versions of matching packages (such as running and latest kernels)."
    },
    {
        type: "SINGLE",
        text: "What is the primary role of the SUSE Repository Mirroring Tool (RMT) in a SLES 15 enterprise infrastructure?",
        options: [
            { text: "It acts as a local proxy for SUSE Customer Center (SCC), mirroring SUSE repositories and handling client system registrations inside private or air-gapped networks.", correct: true },
            { text: "It compiles custom RPM packages from Git repositories using rpmbuild.", correct: false },
            { text: "It replaces systemd timers with cron jobs for package updates.", correct: false },
            { text: "It provides centralized LDAP and Kerberos authentication for SLES 15 clients.", correct: false }
        ],
        rationale: "RMT (which replaced SMT in SLES 15) mirrors selected SUSE product repositories locally, registers internal SLES clients without requiring direct internet access, and forwards registration status to SCC."
    },
    {
        type: "SINGLE",
        text: "Which database backend does the Repository Mirroring Tool (RMT) use on SLES 15 to store product catalogs, repository metadata, and registered client information?",
        options: [
            { text: "MariaDB", correct: true },
            { text: "PostgreSQL", correct: false },
            { text: "SQLite", correct: false },
            { text: "Oracle DB", correct: false }
        ],
        rationale: "RMT uses MariaDB (configured via 'yast2 rmt' or /etc/rmt.conf) together with nginx and the rmt-server Rails application."
    },
    {
        type: "SINGLE",
        text: "Which command synchronizes the list of available products and repositories from SUSE Customer Center (SCC) into the local RMT server's MariaDB database without downloading RPM packages yet?",
        options: [
            { text: "rmt-cli sync", correct: true },
            { text: "rmt-cli mirror", correct: false },
            { text: "rmt-cli products fetch", correct: false },
            { text: "rmt-cli update-db", correct: false }
        ],
        rationale: "'rmt-cli sync' retrieves product and repository metadata from SCC into the RMT database. Downloading the actual RPM payloads for enabled repositories is performed afterward by 'rmt-cli mirror'."
    },
    {
        type: "SINGLE",
        text: "After enabling the desired SLES 15 products on an RMT server using 'rmt-cli products enable', which command downloads the actual RPM packages and repository metadata to the local RMT storage?",
        options: [
            { text: "rmt-cli mirror", correct: true },
            { text: "rmt-cli sync", correct: false },
            { text: "rmt-cli download --all", correct: false },
            { text: "zypper mirror --rmt", correct: false }
        ],
        rationale: "'rmt-cli mirror' mirrors all enabled SUSE and custom repositories to the local filesystem (by default under /usr/share/rmt/public/repo/) so clients can consume updates locally."
    },
    {
        type: "SINGLE",
        text: "Which YaST module provides a guided interface on SLES 15 to configure organization SCC credentials, MariaDB database settings, SSL certificates, and firewall rules for an RMT server?",
        options: [
            { text: "yast2 rmt", correct: true },
            { text: "yast2 smt", correct: false },
            { text: "yast2 repositories-mirror", correct: false },
            { text: "yast2 scc-proxy", correct: false }
        ],
        rationale: "'yast2 rmt' (from the rmt-server package) automates initial RMT setup, including /etc/rmt.conf, MariaDB setup, TLS CA/server certificates, nginx configuration, and systemd timers."
    },
    {
        type: "SINGLE",
        text: "Which script hosted by an RMT server can be downloaded and executed on a SLES 15 client to automatically import the RMT server's CA certificate and register the client?",
        options: [
            { text: "rmt-client-setup", correct: true },
            { text: "scc-client-join", correct: false },
            { text: "zypper-rmt-bootstrap", correct: false },
            { text: "rmt-register.sh", correct: false }
        ],
        rationale: "RMT serves the 'rmt-client-setup' script over HTTP/HTTPS (for example, 'https://<rmt-host>/tools/rmt-client-setup'), which trusts the RMT CA certificate and registers the client via SUSEConnect."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to register a SLES 15 client directly against an internal RMT server at https://rmt.example.com using SUSEConnect (assuming the RMT CA certificate is already trusted). Which command is correct?",
        options: [
            { text: "SUSEConnect --url https://rmt.example.com", correct: true },
            { text: "SUSEConnect --rmt-host rmt.example.com", correct: false },
            { text: "zypper register --url https://rmt.example.com", correct: false },
            { text: "rmt-cli register --server https://rmt.example.com", correct: false }
        ],
        rationale: "'SUSEConnect --url https://<rmt-server>' registers the SLES 15 system against the specified RMT server instead of the public SUSE Customer Center."
    },
    {
        type: "SINGLE",
        text: "When migrating from a legacy SLES 12 SMT (Subscription Management Tool) server to a SLES 15 RMT server, how are existing SMT client registrations and repository configurations transferred?",
        options: [
            { text: "Export data on the SMT server with 'smt-data-export' and import it on the RMT server with 'rmt-data-import'.", correct: true },
            { text: "Copy /etc/smt.conf directly to /etc/rmt.conf and restart nginx.", correct: false },
            { text: "Run 'zypper dup --from smt' on the RMT server.", correct: false },
            { text: "SMT data cannot be migrated; every client must be reinstalled from scratch.", correct: false }
        ],
        rationale: "SUSE provides 'smt-data-export' (on SMT) and 'rmt-data-import' (on RMT) to migrate repository selections and system registrations cleanly from SMT to RMT."
    },
    {
        type: "SINGLE",
        text: "How does an RMT server in a completely air-gapped (disconnected) environment receive SUSE product metadata and RPM packages from an internet-connected RMT server?",
        options: [
            { text: "Using 'rmt-cli export data' and 'rmt-cli export repos' on the online RMT server, transferring the files via removable media, and running 'rmt-cli import data' and 'rmt-cli import repos' on the offline RMT server.", correct: true },
            { text: "By running 'SUSEConnect --offline-sync' on the air-gapped RMT server.", correct: false },
            { text: "By copying /etc/zypp/repos.d/ from the online RMT server to the offline RMT server.", correct: false },
            { text: "By running 'createrepo_c --scc-export' on the online server.", correct: false }
        ],
        rationale: "RMT supports air-gapped deployments natively via 'rmt-cli export' (data, settings, repos) and 'rmt-cli import' (data, settings, repos)."
    },
    {
        type: "MULTI",
        text: "Which of the following are valid RPM verification flags displayed by 'rpm -V'? (Select 3 options)",
        options: [
            { text: "S (File size differs)", correct: true },
            { text: "U (User ownership differs)", correct: true },
            { text: "G (Group ownership differs)", correct: true },
            { text: "X (Executable bit added)", correct: false },
            { text: "K (Kernel module signature invalid)", correct: false }
        ],
        rationale: "Standard 'rpm -V' flags are S (size), M (mode), 5 (digest), D (device major/minor), L (readLink path), U (user), G (group), T (mTime), and P (capabilities)."
    },
    {
        type: "MULTI",
        text: "Which subdirectories are part of the standard RPM build tree under ~/rpmbuild? (Select 3 options)",
        options: [
            { text: "SOURCES", correct: true },
            { text: "SPECS", correct: true },
            { text: "SRPMS", correct: true },
            { text: "SCRIPTS", correct: false },
            { text: "REPOS", correct: false }
        ],
        rationale: "The five standard ~/rpmbuild directories are BUILD, RPMS, SOURCES, SPECS, and SRPMS (plus BUILDROOT during build execution)."
    },
    {
        type: "MULTI",
        text: "Which sections are commonly defined inside an RPM .spec file? (Select 3 options)",
        options: [
            { text: "%prep", correct: true },
            { text: "%build", correct: true },
            { text: "%files", correct: true },
            { text: "%compile", correct: false },
            { text: "%verify-deps", correct: false }
        ],
        rationale: "Standard .spec file sections include %description, %prep, %build, %install, %check, %files, %changelog, and scriptlet sections such as %pre and %post."
    },
    {
        type: "MULTI",
        text: "Which files are placed in the repodata/ directory when hosting a signed RPM-MD repository for zypper clients? (Select 3 options)",
        options: [
            { text: "repomd.xml", correct: true },
            { text: "repomd.xml.asc", correct: true },
            { text: "repomd.xml.key", correct: true },
            { text: "repomd.rpm", correct: false },
            { text: "zypp.secret", correct: false }
        ],
        rationale: "A signed RPM-MD repository includes repomd.xml (the metadata index), repomd.xml.asc (the detached ASCII-armored GPG signature), and repomd.xml.key (the ASCII-armored GPG public key)."
    },
    {
        type: "MULTI",
        text: "Which statements are true regarding libzypp configuration on SLES 15? (Select 2 options)",
        options: [
            { text: "Global libzypp behavior such as solver options and multiversion kernel rules is configured in /etc/zypp/zypp.conf.", correct: true },
            { text: "Individual software repository definitions are stored as .repo files in /etc/zypp/repos.d/.", correct: true },
            { text: "Repository priority 100 is evaluated before repository priority 50.", correct: false },
            { text: "libzypp requires an active RMT server before it can read local directory repositories.", correct: false }
        ],
        rationale: "libzypp reads global settings from /etc/zypp/zypp.conf and per-repository definitions from /etc/zypp/repos.d/*.repo. Lower priority numbers take higher precedence, and local repositories work without RMT."
    },
    {
        type: "MULTI",
        text: "Which systemd timers are installed by default on a SLES 15 RMT server to automate SCC metadata synchronization and package mirroring? (Select 2 options)",
        options: [
            { text: "rmt-server-sync.timer", correct: true },
            { text: "rmt-server-mirror.timer", correct: true },
            { text: "rmt-mariadb-vacuum.timer", correct: false },
            { text: "zypper-rmt-push.timer", correct: false }
        ],
        rationale: "RMT automates periodic catalog synchronization via 'rmt-server-sync.timer' and package mirroring via 'rmt-server-mirror.timer' (along with 'rmt-server-systems-scc-sync.timer')."
    },
    {
        type: "MULTI",
        text: "Which operations can be performed using the 'rmt-cli' command-line utility? (Select 3 options)",
        options: [
            { text: "List and enable SUSE products with 'rmt-cli products list' and 'rmt-cli products enable'", correct: true },
            { text: "Attach custom third-party repositories with 'rmt-cli repos custom add'", correct: true },
            { text: "List registered client systems with 'rmt-cli systems list'", correct: true },
            { text: "Compile RPM packages directly from .spec files", correct: false },
            { text: "Configure PAM authentication stacks on client machines", correct: false }
        ],
        rationale: "rmt-cli manages products, standard and custom repositories, SCC syncing, mirroring, data import/export, and registered client listings on an RMT server."
    },
    {
        type: "MULTI",
        text: "Which RPM query commands correctly identify which installed package owns /usr/bin/vim or list all files provided by the 'bash' package? (Select 2 options)",
        options: [
            { text: "rpm -qf /usr/bin/vim", correct: true },
            { text: "rpm -ql bash", correct: true },
            { text: "rpm -Vf /usr/bin/vim", correct: false },
            { text: "rpm -qp bash", correct: false }
        ],
        rationale: "'rpm -qf <file>' queries which installed package owns a file, and 'rpm -ql <pkg>' lists all files belonging to an installed package."
    },
    {
        type: "MULTI",
        text: "When updating an existing custom RPM-MD repository after adding two new RPM files, which actions are required so clients see the new packages and trust the updated metadata? (Select 2 options)",
        options: [
            { text: "Re-run 'createrepo_c --update <repo_dir>' to refresh repodata/.", correct: true },
            { text: "Re-sign the updated repodata/repomd.xml with 'gpg -a --detach-sign' to regenerate repomd.xml.asc.", correct: true },
            { text: "Delete /etc/zypp/zypp.conf on every client.", correct: false },
            { text: "Re-import the GPG public key on every client even though the key did not change.", correct: false }
        ],
        rationale: "Whenever packages are added or removed, metadata must be regenerated with createrepo_c and repomd.xml must be re-signed because its content changed. Clients already trusting the key do not need to re-import it."
    },
    {
        type: "MULTI",
        text: "Which reasons explain why RPM packages should always be built as an unprivileged user rather than root? (Select 2 options)",
        options: [
            { text: "A buggy %install script or Makefile cannot accidentally overwrite or delete critical files on the live host OS.", correct: true },
            { text: "Ownership and permissions of packaged files are explicitly declared in %files (e.g., %defattr) rather than relying on root execution.", correct: true },
            { text: "rpmbuild refuses to parse %changelog entries when invoked by root.", correct: false },
            { text: "GPG signing only works when executed by UID 1000.", correct: false }
        ],
        rationale: "Building RPMs as a regular user protects the host system from destructive Makefile or %install bugs, while %files/%defattr safely defines target ownership in the resulting RPM."
    },
    {
        type: "FILL",
        text: "Provide the full path to the global libzypp configuration file on SLES 15.",
        answer: "/etc/zypp/zypp.conf",
        validAnswers: ["/etc/zypp/zypp.conf"],
        rationale: "/etc/zypp/zypp.conf controls global libzypp settings including solver behavior, download caching, and multiversion kernel retention."
    },
    {
        type: "FILL",
        text: "Enter the directory path where zypper stores individual .repo repository definition files on SLES 15.",
        answer: "/etc/zypp/repos.d",
        validAnswers: ["/etc/zypp/repos.d", "/etc/zypp/repos.d/"],
        rationale: "Each configured software repository has a corresponding .repo INI file stored under /etc/zypp/repos.d/."
    },
    {
        type: "FILL",
        text: "What is the default numerical repository priority assigned by zypper when adding a new repository without specifying -p?",
        answer: "99",
        validAnswers: ["99"],
        rationale: "Zypper assigns a default priority of 99 to newly added repositories (range 1-200, where lower numbers have higher priority)."
    },
    {
        type: "FILL",
        text: "Enter the exact filename of the user home directory configuration file where '%_signature gpg' and '%_gpg_name' are set for signing RPMs.",
        answer: "~/.rpmmacros",
        validAnswers: ["~/.rpmmacros", ".rpmmacros"],
        rationale: "RPM reads per-user macro overrides, including GPG signing configuration, from ~/.rpmmacros."
    },
    {
        type: "FILL",
        text: "Provide the full path to the main RMT server configuration file on SLES 15.",
        answer: "/etc/rmt.conf",
        validAnswers: ["/etc/rmt.conf"],
        rationale: "/etc/rmt.conf stores the RMT server's MariaDB credentials, SCC organization credentials, mirroring options, and HTTP/HTTPS settings."
    },
    {
        type: "FILL",
        text: "Enter the command used to create RPM-MD metadata (repodata/) for a directory of custom RPM packages on SLES 15.",
        answer: "createrepo_c",
        validAnswers: ["createrepo_c", "createrepo"],
        rationale: "'createrepo_c' generates the repodata/ directory and repomd.xml index required for an RPM-MD repository."
    },
    {
        type: "FILL",
        text: "What command-line utility is used on an RMT server to sync with SCC, enable products, and mirror repositories?",
        answer: "rmt-cli",
        validAnswers: ["rmt-cli", "/usr/bin/rmt-cli"],
        rationale: "'rmt-cli' is the primary administrative CLI for managing an RMT server's SCC sync, products, repositories, mirroring, and registered clients."
    },
    {
        type: "ORDER",
        text: "Place the RPM .spec file build stages in the exact chronological order in which 'rpmbuild -ba' executes them.",
        items: [
            "%install (Stage built files into %{buildroot})",
            "%build (Compile source code)",
            "%files (Package staged files into the binary RPM)",
            "%prep (Unpack sources and apply patches)"
        ],
        correct: [
            "%prep (Unpack sources and apply patches)",
            "%build (Compile source code)",
            "%install (Stage built files into %{buildroot})",
            "%files (Package staged files into the binary RPM)"
        ],
        rationale: "rpmbuild executes %prep to extract/patch sources, %build to compile them, %install to stage files into %{buildroot}, and %files to assemble the final RPM archive."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct order to sign a custom RPM package with GPG and verify it on a SLES 15 client.",
        items: [
            "Verify the package on the client with 'rpm -K package.rpm'",
            "Sign the package on the build host with 'rpm --addsign package.rpm'",
            "Generate a GPG key pair and configure %_gpg_name in ~/.rpmmacros",
            "Export the public key and import it on the client with 'rpm --import'"
        ],
        correct: [
            "Generate a GPG key pair and configure %_gpg_name in ~/.rpmmacros",
            "Sign the package on the build host with 'rpm --addsign package.rpm'",
            "Export the public key and import it on the client with 'rpm --import'",
            "Verify the package on the client with 'rpm -K package.rpm'"
        ],
        rationale: "First configure the signing key in ~/.rpmmacros, sign the RPM with --addsign, distribute and import the public key into the client's RPM DB, and verify with 'rpm -K'."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to create, sign, and register a custom RPM-MD repository on SLES 15.",
        items: [
            "Add the repository on clients with 'zypper ar' and refresh with 'zypper ref'",
            "Generate repodata/ with 'createrepo_c /srv/www/htdocs/repo'",
            "Sign repomd.xml with 'gpg -a --detach-sign' and export repomd.xml.key",
            "Copy the custom .rpm files into /srv/www/htdocs/repo"
        ],
        correct: [
            "Copy the custom .rpm files into /srv/www/htdocs/repo",
            "Generate repodata/ with 'createrepo_c /srv/www/htdocs/repo'",
            "Sign repomd.xml with 'gpg -a --detach-sign' and export repomd.xml.key",
            "Add the repository on clients with 'zypper ar' and refresh with 'zypper ref'"
        ],
        rationale: "Place RPMs in the web directory, build metadata with createrepo_c, sign repomd.xml and publish repomd.xml.key, and then register and refresh the repo on zypper clients."
    },
    {
        type: "ORDER",
        text: "Order the administrative workflow to deploy an RMT server on SLES 15 and make SUSE repositories available to internal clients.",
        items: [
            "Download enabled repository packages locally using 'rmt-cli mirror'",
            "Synchronize product and repository catalogs from SCC using 'rmt-cli sync'",
            "Install rmt-server and run 'yast2 rmt' to configure MariaDB, SCC credentials, and SSL",
            "Enable required SLES products via 'rmt-cli products enable <ID>'"
        ],
        correct: [
            "Install rmt-server and run 'yast2 rmt' to configure MariaDB, SCC credentials, and SSL",
            "Synchronize product and repository catalogs from SCC using 'rmt-cli sync'",
            "Enable required SLES products via 'rmt-cli products enable <ID>'",
            "Download enabled repository packages locally using 'rmt-cli mirror'"
        ],
        rationale: "After installing and configuring RMT via yast2 rmt, sync the SCC catalog, enable the desired products/repositories, and mirror the RPM packages."
    },
    {
        type: "MATCHING",
        text: "Match each 'rpm -V' verification character with the attribute discrepancy it reports.",
        pairs: [
            { term: "S", def: "File size differs from the RPM database" },
            { term: "M", def: "File permissions or file type mode differs" },
            { term: "5", def: "Cryptographic file digest differs" },
            { term: "T", def: "File modification timestamp differs" }
        ],
        rationale: "RPM verification flags provide rapid integrity auditing of installed system files against the RPM database."
    },
    {
        type: "MATCHING",
        text: "Match each ~/rpmbuild subdirectory with the artifacts stored inside it.",
        pairs: [
            { term: "SOURCES", def: "Upstream source tarballs and patch files" },
            { term: "SPECS", def: "RPM recipe files defining metadata, build steps, and file lists" },
            { term: "BUILD", def: "Workspace where sources are unpacked and compiled" },
            { term: "SRPMS", def: "Output directory for generated source RPM packages" }
        ],
        rationale: "Understanding the ~/rpmbuild layout is essential for organizing sources, spec files, and resulting binary or source RPMs."
    },
    {
        type: "MATCHING",
        text: "Match each zypper repository subcommand with its administrative function.",
        pairs: [
            { term: "zypper ar", def: "Adds a new software repository definition" },
            { term: "zypper mr", def: "Modifies properties such as priority or autorefresh on an existing repository" },
            { term: "zypper lr -d", def: "Lists configured repositories along with their URIs, priorities, and status" },
            { term: "zypper ref", def: "Downloads and updates cached metadata for enabled repositories" }
        ],
        rationale: "Zypper's short repository subcommands (ar, mr, lr, ref) streamline daily repository administration on SLES 15."
    },
    {
        type: "MATCHING",
        text: "Match each RMT command or tool with its primary function in a SLES 15 environment.",
        pairs: [
            { term: "rmt-cli sync", def: "Fetches product and repository catalog metadata from SUSE Customer Center" },
            { term: "rmt-cli mirror", def: "Downloads RPM packages and metadata for enabled repositories to local storage" },
            { term: "rmt-client-setup", def: "Client-side script that imports the RMT CA certificate and registers the host" },
            { term: "rmt-data-import", def: "Imports exported SMT registration and repository data into an RMT server" }
        ],
        rationale: "RMT separates catalog synchronization, package mirroring, client onboarding, and legacy SMT migration into dedicated commands."
    }
]);
