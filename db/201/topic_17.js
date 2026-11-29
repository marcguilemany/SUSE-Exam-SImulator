window.loadTopic("17 Software Management", [

      // -------------------------------------------------------------------------
    // 17 Software Management
    // -------------------------------------------------------------------------
        { 
        type: "MULTI", 
        text: "Which statements about 'rpm -U' vs 'rpm -F' are true? (Select 2)", 
        options: [
            {text: "-U (Upgrade) installs the package even if not previously installed.", correct: true},
            {text: "-F (Freshen) installs the package even if not previously installed.", correct: false},
            {text: "-U removes binaries from the database only.", correct: false},
            {text: "-F installs the package ONLY if an older version is already installed.", correct: true}
        ], 
        rationale: "-U (Upgrade) = Install or Update. -F (Freshen) = Update only (must exist)." 
    },
    { 
        type: "SINGLE", 
        text: "Which zypper command lists available patches (updates) needed by your system?", 
        options: [
            {text: "zypper lp", correct: true},
            {text: "zypper patch", correct: false}, // Esto INSTALA los parches
            {text: "zypper up", correct: false},
            {text: "zypper list-updates", correct: false}
        ], 
        rationale: "'lp' stands for 'list-patches'. 'patch' installs them." 
    },
    { 
        type: "HOTSPOT", 
        text: "In the filename 'bash-4.4-23.1.x86_64.rpm', click specifically on the 'Release' number.", 
        image: "assets/img/rpm_release.svg", 
        target: { xMin: 40, xMax: 55, yMin: 38, yMax: 64 },
        rationale: "RPM naming convention is: Name-Version-Release.Arch.rpm.<br>In 'bash-4.4-23.1', 'bash' is the Name, '4.4' is the Version, and '23.1' is the Release (SUSE build number).<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-sw-cl.html' target='_blank'>📚 SUSE Docs: RPM Naming</a>" 
    },
    { 
        type: "SINGLE", 
        text: "You have added a new directory to /etc/exports. Which command makes it available without restarting the service?", 
        options: [
            {text: "exportfs -r", correct: true},
            {text: "/usr/sbin/rpc.mountd -restart", correct: false},
            {text: "systemctl restart nfs", correct: false},
            {text: "mount -a", correct: false}
        ], 
        rationale: "'exportfs -r' (reexport) refreshes the list of exported directories from /etc/exports without disconnecting active clients.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-nfs.html' target='_blank'>📚 SUSE Docs: Exporting NFS</a>" 
    },
    { 
        type: "SINGLE", 
        text: "What is required to access updates for SLE?", 
        options: [
            {text: "A Software Subscription", correct: false},
            {text: "Nothing", correct: false},
            {text: "Account Registration", correct: false},
            {text: "An account with SUSE Customer Center", correct: false},
            {text: "An account with SUSE Customer Center and a SLE Product Key", correct: true}
        ], 
        rationale: "To access repositories and updates, you need to register with SCC using a Product Key." 
    },
    { 
        type: "MULTI", 
        text: "What two commands will you use if you are going to compile and install from source code? (Choose two)", 
        options: [
            {text: "compile", correct: false},
            {text: "make install", correct: true},
            {text: "assemble", correct: false},
            {text: "./configure", correct: true},
            {text: "./compile", correct: false}
        ], 
        rationale: "The standard workflow is usually: ./configure, make, and make install." 
    },
    { 
        type: "SINGLE", 
        text: "What is the command to remove repository number 4?", 
        options: [
            {text: "yumrepo -del 4", correct: false},
            {text: "zypper rr 4", correct: true},
            {text: "rpm -e 4", correct: false},
            {text: "yast remove 4", correct: false}
        ], 
        rationale: "`zypper rr` stands for removerepo." 
    },
    { 
        type: "FILL", 
        text: "Which rpm flag displays a progress bar with hash marks (#) during installation?", 
        validAnswers: ["-h", "--hash"], 
        rationale: "-h (hash) prints hashes. -v is just verbose text." 
    },
    { 
        type: "SINGLE", 
        text: "In the package name 'bash-4.4-23.1.x86_64.rpm', which part is the Release?", 
        options: [
            {text: "4.4", correct: false},
            {text: "23.1", correct: true},
            {text: "x86_64", correct: false}
        ], 
        rationale: "Format is Name-Version-Release. Release (23.1) is the SUSE build number." 
    },
    {
        type: "MATCHING",
        text: "Match each RPM concept with its correct description.",
        pairs: [
            {term: "RPM Package", def: "Compressed archive containing files and metadata"},
            {term: "Spec File", def: "Defines how an RPM package is built"},
            {term: "GPG Signature", def: "Verifies package authenticity and integrity"}
        ],
        rationale: "RPM packages include metadata. Spec files define build instructions. GPG signatures ensure trust."
    },

    {
        type: "MATCHING",
        text: "Match the RPM database element to its purpose.",
        pairs: [
            {term: "Installed Packages", def: "Tracks software currently installed on the system"},
            {term: "File Ownership", def: "Determines which package owns a file"},
            {term: "Version Information", def: "Stores package version and release data"}
        ],
        rationale: "The RPM database stores detailed metadata about installed software."
    },

    {
        type: "MATCHING",
        text: "Match the software management tool with its main responsibility.",
        pairs: [
            {term: "rpm", def: "Low-level package management"},
            {term: "zypper", def: "High-level dependency resolution"},
            {term: "YaST Software", def: "Graphical package management"}
        ],
        rationale: "rpm works locally, zypper resolves dependencies, YaST provides UI."
    },

    {
        type: "MATCHING",
        text: "Match the package action with the correct behavior.",
        pairs: [
            {term: "Install", def: "Adds a package to the system"},
            {term: "Update", def: "Replaces an installed package with a newer version"},
            {term: "Remove", def: "Deletes package files but keeps configuration files"}
        ],
        rationale: "Remove usually keeps config files unless explicitly erased."
    },

    {
        type: "MATCHING",
        text: "Match the repository component to its function.",
        pairs: [
            {term: "Base URL", def: "Location where packages are downloaded from"},
            {term: "Metadata", def: "Information used to resolve dependencies"},
            {term: "GPG Key", def: "Used to verify repository packages"}
        ],
        rationale: "Repositories rely on metadata and GPG keys for secure package management."
    },

    {
        type: "MATCHING",
        text: "Match the Zypper feature with its description.",
        pairs: [
            {term: "Refresh", def: "Updates repository metadata"},
            {term: "Vendor Change", def: "Switches package provider"},
            {term: "Lock", def: "Prevents package modification"}
        ],
        rationale: "Zypper locks protect packages from upgrades or removal."
    },

    {
        type: "MATCHING",
        text: "Match the dependency concept with its meaning.",
        pairs: [
            {term: "Requires", def: "Package must be present for installation"},
            {term: "Provides", def: "Capabilities offered by a package"},
            {term: "Conflicts", def: "Packages that cannot coexist"}
        ],
        rationale: "These dependency tags control installation logic."
    },

    {
        type: "MATCHING",
        text: "Match the package source with its usage.",
        pairs: [
            {term: "Repository", def: "Central source of signed packages"},
            {term: "Local RPM file", def: "Manual package installation"},
            {term: "Pattern", def: "Group of related packages"}
        ],
        rationale: "Patterns are commonly used in YaST installations."
    },

    {
        type: "MATCHING",
        text: "Match each software management concept with its correct meaning.",
        pairs: [
            {term: "Low-level package tool", def: "Does not resolve dependencies automatically"},
            {term: "High-level package tool", def: "Resolves dependencies using repositories"},
            {term: "Graphical package management", def: "Provides pattern-based installation"}
        ],
        rationale: "rpm is low-level. zypper resolves dependencies. YaST installs via patterns."
    },

    {
        type: "MATCHING",
        text: "Match the RPM-related term with its description.",
        pairs: [
            {term: "Package Integrity", def: "Ensures files are not modified"},
            {term: "Package Authenticity", def: "Ensures package source is trusted"},
            {term: "GPG Signature", def: "Used to verify integrity and authenticity"}
        ],
        rationale: "Integrity = unchanged. Authenticity = trusted source. GPG covers both."
    },

    {
        type: "MATCHING",
        text: "Match the repository element with its role in software management.",
        pairs: [
            {term: "Repository Metadata", def: "Used to calculate dependencies"},
            {term: "Repository URL", def: "Location of package files"},
            {term: "GPG Key", def: "Validates repository packages"}
        ],
        rationale: "Metadata enables dependency resolution, not the packages themselves."
    },

    {
        type: "MATCHING",
        text: "Match the Zypper behavior with the scenario.",
        pairs: [
            {term: "Refresh repositories", def: "Updates metadata before installations"},
            {term: "Vendor change", def: "Switches package provider"},
            {term: "Package lock", def: "Prevents upgrades or removal"}
        ],
        rationale: "Locks override solver decisions."
    },

    {
        type: "MATCHING",
        text: "Match the installation source with its characteristic.",
        pairs: [
            {term: "Pattern", def: "Installs a predefined set of packages"},
            {term: "Repository", def: "Provides signed packages and updates"},
            {term: "Local RPM", def: "Bypasses repository dependency resolution"}
        ],
        rationale: "Local RPM installs do not automatically resolve dependencies."
    },

    {
        type: "MATCHING",
        text: "Match the dependency tag with its effect.",
        pairs: [
            {term: "Requires", def: "Must be present to install"},
            {term: "Provides", def: "Satisfies dependency requirements"},
            {term: "Conflicts", def: "Prevents coexistence of packages"}
        ],
        rationale: "These tags define dependency relationships."
    },

    {
        type: "MATCHING",
        text: "Match the package lifecycle phase with its description.",
        pairs: [
            {term: "Installation", def: "Package files are added to the system"},
            {term: "Upgrade", def: "Older package version is replaced"},
            {term: "Removal", def: "Files are removed but configs may remain"}
        ],
        rationale: "Configuration files are preserved unless erased."
    },
    {
        type: "SINGLE",
        text: "What is the command and options to remove repository number 4?",
        options: [
            { text: "yumrepo -del 4", correct: false },
            { text: "zypper rr 4", correct: true },
            { text: "libzypp --remove-repo 4", correct: false },
            { text: "yast repo-manag", correct: false },
            { text: "rpm -rr 4", correct: false }
        ],
        rationale: "To remove a repository in SUSE, you use the <b>zypper</b> command with the <code>removerepo</code> action, which can be abbreviated as <code>rr</code>. You can specify the repository by its alias, name, or number.<br><br>Command: <code>zypper rr 4</code>"
    },
    {
        type: "MULTI",
        text: "What are the basic components of RPM? (Choose two)",
        options: [
            { text: "RPM Compiler", correct: false },
            { text: "RPM Database", correct: true },
            { text: "RPM Package Manager", correct: true },
            { text: "RPM Packager", correct: false },
            { text: "RPM Editor", correct: false }
        ],
        rationale: "The RPM system consists primarily of two main components:<br>1. <b>The RPM Database:</b> Stores information about all installed packages, their files, and dependencies (located in <code>/var/lib/rpm</code>).<br>2. <b>The RPM Package Manager:</b> The suite of programs (like the <code>rpm</code> command) that allows you to install, query, verify, and remove packages using the data in the database."
    },
    {
        type: "SINGLE",
        text: "If a system administrator needs to install a group of related packages (often called a Pattern in SUSE) using Zypper, which command acts as the standard install command to achieve this?",
        options: [
            { text: "zypper install --group package_group_name", correct: false },
            { text: "zypper in package_group_name", correct: true },
            { text: "zypper install --bundle package_group_name", correct: false },
            { text: "zypper install --set-group package_group_name", correct: false }
        ],
        rationale: "<b>Why B is correct:</b> The command <code>zypper install</code> (or its abbreviation <code>zypper in</code>) is the universal command to install software. Zypper automatically searches for packages, patterns, or capabilities that match the name provided.<br><br><b>Note:</b> While you can be more specific using <code>zypper in -t pattern &lt;name&gt;</code>, the options A, C, and D contain flags (`--group`, `--bundle`) that do not exist in the standard zypper syntax."
    },
    { 
        type: "SINGLE", 
        text: "What is the key functional variance between executing 'zypper patches' and executing 'zypper updates' on SLES 15?", 
        options: [
            {text: "'zypper patches' queries official maintenance fixes targeting specific vulnerabilities; 'zypper updates' checks for overall package version bumps.", correct: true},
            {text: "'zypper patches' changes the core kernel; 'zypper updates' only modifies applications.", correct: false},
            {text: "There is no difference; they leverage the exact same execution paths.", correct: false},
            {text: "'zypper patches' requires absolute registration with SMT servers.", correct: false}
        ], 
        rationale: "`zypper patches` is the enterprise-recommended strategy because it targets specific fixed bugs or CVE issues tracked by maintenance channels. `zypper updates` pulls newer package versions regardless of whether they fix a specific tracking bug.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-sw-cl.html' target='_blank'>📚 SUSE Docs: Patches vs Updates</a>" 
    },    
    { 
        type: "SINGLE", 
        text: "Which of the following is used to install a pattern?", 
        options: [
            {text: "zypper in -t [OPTIONS] PATTERN", correct: true},
            {text: "zypper in -p [OPTIONS] PATTERN", correct: false},
            {text: "zypper install [OPTIONS] PATTERN", correct: false},
            {text: "zypp in [OPTIONS] PACKAGE", correct: false}
        ], 
        rationale: "In SLES 15, software bundles that serve a specific architectural purpose (such as a DHCP server, a container host, or a LAMP stack) are grouped into a meta-package format called a <b>Pattern</b>. When using the command line tool `zypper` to install a specific package type other than a standard RPM, you must explicitly declare the target type using the <b>`-t`</b> (or `--type`) switch followed by the argument <b>`pattern`</b> (e.g., `zypper in -t pattern lamp_server`). Just using `zypper install` without specifying the type will cause the system to search exclusively for standard individual packages matching that name.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-sw-cl.html#sec-zypper-inst' target='_blank'>📚 SUSE Docs: Installing Patterns via Zypper</a>" 
    },
    {
        type: "SINGLE",
        text: "If a system administrator wishes to check which files belong to a specific RPM package, what command should be executed?",
        options: [
            {text: "rpm -qa | grep package_name", correct: false},
            {text: "rpm -ql package_name", correct: true},
            {text: "rpm -qf file_path", correct: false},
            {text: "rpm -q --filesbypkg package_name", correct: false}
        ],
        rationale: "The correct answer is <b>rpm -ql package_name</b>. In the RPM package management ecosystem, the `-q` flag switches the utility to query mode, and appending the `-l` (list) modifier instructs it to display every absolute file path owned and deployed by that specific package. Alternatively, `-qf` is used in reverse to find which package owns a specific file path, and `-qa` lists all installed packages across the entire system.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-rpm.html' target='_blank'>📚 SUSE Docs: Managing Packages with RPM</a>"
    },
    {
        type: "SINGLE",
        text: "Which zypper command locks the package 'kernel-default' so that subsequent zypper update or patch operations will not upgrade or remove it?",
        options: [
            {text: "zypper addlock kernel-default", correct: true},
            {text: "zypper pin kernel-default", correct: false},
            {text: "zypper hold kernel-default", correct: false},
            {text: "zypper freeze kernel-default", correct: false}
        ],
        rationale: "<b>zypper addlock</b> (shorthand <b>zypper al</b>) records a package lock in <b>/etc/zypp/locks</b>, preventing Zypper from upgrading, installing, or removing matching packages until removed with <b>zypper removelock</b>."
    },
    {
        type: "SINGLE",
        text: "Which rpm command identifies which installed RPM package owns the file /usr/sbin/sshd?",
        options: [
            {text: "rpm -qf /usr/sbin/sshd", correct: true},
            {text: "rpm -ql /usr/sbin/sshd", correct: false},
            {text: "rpm -qi /usr/sbin/sshd", correct: false},
            {text: "rpm -qp /usr/sbin/sshd", correct: false}
        ],
        rationale: "<b>rpm -qf</b> (query file) looks up the given filesystem path in the local RPM database and prints the owning package name. <b>-ql</b> lists files in a package, <b>-qi</b> shows package info, and <b>-qp</b> queries an uninstalled .rpm file."
    },
    {
        type: "FILL",
        text: "Enter the zypper command used to search all enabled repositories for packages matching the keyword 'chrony'.",
        answer: "zypper search chrony",
        validAnswers: [
            "zypper search chrony",
            "zypper se chrony"
        ],
        rationale: "<b>zypper search chrony</b> (or its short alias <b>zypper se chrony</b>) searches package names and summaries across all enabled repositories."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct order to add a new Zypper repository, synchronize its metadata, and apply security patches.",
        items: [
            "Add the repository using zypper addrepo <URI> <alias>",
            "Refresh repository metadata using zypper refresh",
            "Inspect available security patches with zypper list-patches --category security",
            "Apply security patches using zypper patch --category security"
        ],
        correct: [
            "Add the repository using zypper addrepo <URI> <alias>",
            "Refresh repository metadata using zypper refresh",
            "Inspect available security patches with zypper list-patches --category security",
            "Apply security patches using zypper patch --category security"
        ],
        rationale: "After registering a repository with <b>zypper addrepo</b>, its metadata must be fetched with <b>zypper refresh</b> before inspecting and applying security patches via <b>zypper list-patches</b> and <b>zypper patch</b>."
    }
]);
