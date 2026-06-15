// =============================================================================
// 📚 SECTION 1: ADVANCED SYSTEM ADMINISTRATION
// =============================================================================
// [💡 Topic Overview] 
// This section covers enterprise-grade system orchestration, proactive monitoring,
// kernel resource allocation (Cgroups), and advanced system recovery strategies.
// -----------------------------------------------------------------------------
//
// 🛡️ YaST Security Module
//    └─ Understand and use the YaST Security Module
//
// 🔄 Backup and Recovery
//    └─ Understand and Use Snapper (Btrfs snapshots & rollbacks)
//
// 📦 Software Libraries
//    └─ Understand Software Libraries in Linux (Shared objects, ldconfig, ldd)
//
// 🩺 General Server Health
//    └─ Gather Server Health and Performance Information
//
// 📊 Monitoring Overview
//    └─ Monitoring Methodology & Proactive Alerting Basics
//
// ⚙️ Optimization Tools
//    ├─ What are Optimization Tools?
//    ├─ The Optimization Process
//    └─ System Optimization Tools (Tuned profiles & Sysctl parameters)
//
// 🧠 Control Groups
//    └─ Understand Linux Control Groups (Cgroups v1 / v2 Resource Allocation)
//
// =============================================================================
window.loadTopic("Advanced System Administration", [
    {
        type: "SINGLE",
        text: "You need to audit the filesystem changes made on a SLES 15 server using Snapper. Which is the correct command to list modified, created, or deleted files between two specific snapshots?",
        options: [
            { text: "snapper status status_id..status_id", correct: true },
            { text: "snapper diff status_id..status_id", correct: false },
            { text: "snapper file-changes snapshot_id", correct: false },
            { text: "snapper compare snapshot_id snapshot_id", correct: false }
        ],
        rationale: "The 'status' subcommand displays which files were created (+), modified (c), or deleted (-) between two snapshots using a range syntax. The 'diff' subcommand shows text content differences rather than a high-level file status list."
    },
    {
        type: "SINGLE",
        text: "During a performance analysis on SUSE Linux Enterprise Server 15 SP4, a system administrator evaluates CPU and memory allocation structures. Which version of Control Groups (cgroups) is enabled by default?",
        options: [
            { text: "cgroups v2", correct: true },
            { text: "cgroups v1", correct: false },
            { text: "cgroups hybrid mode", correct: false },
            { text: "cgroups legacy", correct: false }
        ],
        rationale: "Starting with modern SLES 15 Service Packs, SUSE defaults to the cgroups v2 unified hierarchy specification for more consistent, streamlined system resource management within the Linux kernel."
    },
    {
        type: "SINGLE",
        text: "A systems engineer needs to verify which dynamic shared libraries are required by a specific binary file before deploying it to production. Which command-line tool provides this direct dependency mapping information?",
        options: [
            { text: "ldd", correct: true },
            { text: "ldconfig", correct: false },
            { text: "libpath", correct: false },
            { text: "readelf -s", correct: false }
        ],
        rationale: "The 'ldd' command invokes the dynamic linker in a controlled environment to print the shared libraries required by each program or shared library specified on the command line."
    },
    {
        type: "SINGLE",
        text: "You are configuring system performance profiles using Tuned on a SLES 15 heavy compute node. Which command-line utility allows you to check the current active profile and dynamically switch to another optimized profile?",
        options: [
            { text: "tuned-adm", correct: true },
            { text: "tuned-control", correct: false },
            { text: "yast2 tuned", correct: false },
            { text: "sysctl -w tuned.profile", correct: false }
        ],
        rationale: "The 'tuned-adm' command is the command-line administration tool for the Tuned daemon, used to list available profiles, query the active one, and switch settings on the fly."
    },
    {
        type: "SINGLE",
        text: "An administrator on a SLES 15 server has made structural changes to the global dynamic linker configuration file (/etc/ld.so.conf). Which command must be executed to rebuild the binary system cache file (/etc/ld.so.cache)?",
        options: [
            { text: "ldconfig", correct: true },
            { text: "ldd -u", correct: false },
            { text: "systemctl restart systemd-ld", correct: false },
            { text: "zypper refresh-libs", correct: false }
        ],
        rationale: "The 'ldconfig' utility reads the current directories listed in '/etc/ld.so.conf' and creates the necessary links and binary cache to the most recent shared libraries found, speeding up dynamic runtime execution."
    },
    {
        type: "MULTI",
        text: "According to the SUSE Advanced Administration official manual, Snapper automatically creates snapshots based on system events. Which of the following are valid snapshot types created by Snapper? (Select 2 options)",
        options: [
            { text: "timeline", correct: true },
            { text: "pre / post", correct: true },
            { text: "hourly-sync", correct: false },
            { text: "boot-archive", correct: false }
        ],
        rationale: "Snapper categorizes snapshots into 'timeline' (periodic snapshots triggered hourly via cron), 'pre/post' (pairs that bracket a single YaST modification or Zypper transaction), and 'single' (manual snapshots)."
    },
    {
        type: "SINGLE",
        text: "A critical failure is detected after an enterprise application upgrade, and you decide to perform a full root (/) filesystem rollback using Snapper on SLES 15. Which subsequent action is mandatory to consolidate the snapshot change?",
        options: [
            { text: "Reboot the system", correct: true },
            { text: "Execute snapper commit", correct: false },
            { text: "Reinstall the GRUB2 bootloader", correct: false },
            { text: "Execute btrfs balance", correct: false }
        ],
        rationale: "When snapper processes a root filesystem rollback, it clones the target snapshot into a new default Btrfs subvolume. A system reboot is strictly required so that the kernel mounts this new default subvolume as the operational root."
    },
    {
        type: "SINGLE",
        text: "You want to monitor the exact real-time bandwidth, CPU, and disk I/O usage caused by the active Control Groups hierarchy within systemd. Which native interactive tool provides this targeted live layout view?",
        options: [
            { text: "systemd-cgtop", correct: true },
            { text: "top -G", correct: false },
            { text: "cgmon", correct: false },
            { text: "procstat -c", correct: false }
        ],
        rationale: "The 'systemd-cgtop' command shows the top control groups of the local systemd cgroups hierarchy dynamically ordered by their resource consumption (CPU, memory, and disk/net I/O)."
    },
    {
        type: "FILL",
        text: "Enter the absolute configuration file path (full path) that the Tuned daemon reads to determine global default runtime parameters for system dynamic profile tuning in SLES 15:",
        answer: "/etc/tuned/tuned-main.conf",
        validAnswers: ["/etc/tuned/tuned-main.conf", "tuned-main.conf"],
        rationale: "The file '/etc/tuned/tuned-main.conf' contains the main configuration directives for the Tuned daemon, specifying update intervals, dynamic tuning toggles, and logging levels."
    }
]);