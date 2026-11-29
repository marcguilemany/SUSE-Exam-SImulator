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
    },
    {
        type: "SINGLE",
        text: "In the YaST Security Center and Hardening module on SLES 15, which file permissions preset enforces the strictest default file ownership and mode checks for high-security servers?",
        options: [
            { text: "paranoid", correct: true },
            { text: "secure", correct: false },
            { text: "easy", correct: false },
            { text: "hardened", correct: false }
        ],
        rationale: "SLES 15 defines three built-in permission profiles managed by chkstat: 'easy', 'secure', and 'paranoid'. The 'paranoid' profile applies the most restrictive permissions, removing setuid/setgid bits from many utilities."
    },
    {
        type: "SINGLE",
        text: "Which command-line utility does SLES 15 use under the hood to verify and enforce file permission profiles configured in /etc/sysconfig/security?",
        options: [
            { text: "chkstat", correct: true },
            { text: "permcheck", correct: false },
            { text: "auditctl", correct: false },
            { text: "setfacl --system", correct: false }
        ],
        rationale: "The 'chkstat' utility checks and sets file permissions and ownership according to the system profiles defined in /etc/permissions.* and /etc/sysconfig/security."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to configure password aging, minimum password length, and login failure delays using YaST on SLES 15. Which YaST module centralizes these local security settings?",
        options: [
            { text: "yast2 security", correct: true },
            { text: "yast2 apparmor", correct: false },
            { text: "yast2 firewall", correct: false },
            { text: "yast2 auth-client", correct: false }
        ],
        rationale: "The 'yast2 security' (Security Center and Hardening) module manages local security policies including password settings, login settings, boot settings, and file permission presets."
    },
    {
        type: "SINGLE",
        text: "After modifying /etc/permissions.local on SLES 15 to enforce custom file permissions on a sensitive binary, which command applies the system-wide permission rules immediately?",
        options: [
            { text: "chkstat --system --set", correct: true },
            { text: "chkstat --reload", correct: false },
            { text: "yast2 security apply", correct: false },
            { text: "systemctl reload permissions", correct: false }
        ],
        rationale: "Running 'chkstat --system --set' reads the active permission profiles (including /etc/permissions.local) and enforces the configured permissions and ownership across the filesystem."
    },
    {
        type: "SINGLE",
        text: "You accidentally modified /etc/hosts and /etc/resolv.conf during a maintenance window and want to revert only those changes using Snapper snapshots 42 and 43 without performing a full system rollback. Which command accomplishes this?",
        options: [
            { text: "snapper undochange 42..43 /etc/hosts /etc/resolv.conf", correct: true },
            { text: "snapper rollback 42 --files /etc/hosts /etc/resolv.conf", correct: false },
            { text: "snapper restore 42..43 /etc/hosts /etc/resolv.conf", correct: false },
            { text: "snapper diff --revert 42..43 /etc/hosts /etc/resolv.conf", correct: false }
        ],
        rationale: "The 'snapper undochange <num1>..<num2> [files]' command reverts file changes made between two snapshots while keeping the rest of the system intact."
    },
    {
        type: "SINGLE",
        text: "A SLES 15 administrator creates a new Btrfs subvolume mounted at /srv/data and wants Snapper to manage snapshots for it. Which command initializes a new Snapper configuration named 'data' for /srv/data?",
        options: [
            { text: "snapper -c data create-config /srv/data", correct: true },
            { text: "snapper init /srv/data --name data", correct: false },
            { text: "snapper create -c data /srv/data", correct: false },
            { text: "btrfs subvolume snapper-enable /srv/data", correct: false }
        ],
        rationale: "The 'snapper -c <config_name> create-config <subvolume>' command creates a new Snapper configuration file under /etc/snapper/configs/ and sets up the .snapshots subvolume."
    },
    {
        type: "SINGLE",
        text: "During a boot failure on SLES 15, you select a previous read-only Btrfs snapshot from the GRUB2 boot menu and successfully log in. Which command must you run from within that booted read-only snapshot to make it the new writable default root filesystem?",
        options: [
            { text: "snapper rollback", correct: true },
            { text: "snapper set-default", correct: false },
            { text: "btrfs subvolume mount-rw /", correct: false },
            { text: "snapper undochange 0..1", correct: false }
        ],
        rationale: "When booted into a read-only snapshot, executing 'snapper rollback' creates a read-only snapshot of the current system state and a new read-write snapshot based on the booted snapshot, setting it as the default Btrfs subvolume."
    },
    {
        type: "SINGLE",
        text: "Where are individual Snapper configuration files (such as the configuration for the root filesystem) stored on SLES 15?",
        options: [
            { text: "/etc/snapper/configs/", correct: true },
            { text: "/var/lib/snapper/configs/", correct: false },
            { text: "/etc/sysconfig/snapper.d/", correct: false },
            { text: "/.snapshots/configs/", correct: false }
        ],
        rationale: "Each Snapper configuration has its own file inside '/etc/snapper/configs/' (for example, '/etc/snapper/configs/root'), while '/etc/sysconfig/snapper' lists the active configuration names."
    },
    {
        type: "SINGLE",
        text: "Which statement accurately describes the SONAME of a Linux shared library such as libexample.so.2?",
        options: [
            { text: "It identifies the library name and major ABI version used by the dynamic linker at runtime", correct: true },
            { text: "It is the full file path including minor and patch release numbers compiled into the kernel", correct: false },
            { text: "It is a static archive symbol table used only during compilation with gcc -static", correct: false },
            { text: "It is a cryptographic hash stored in /etc/ld.so.cache to prevent library tampering", correct: false }
        ],
        rationale: "The SONAME (Shared Object Name) embeds the library name and major interface version (e.g., libfoo.so.2). Binaries record the SONAME so minor backwards-compatible updates can be installed without recompiling applications."
    },
    {
        type: "SINGLE",
        text: "What is the recommended best practice for adding a custom directory of third-party shared libraries (/opt/vendor/lib64) permanently to the dynamic linker search path on SLES 15?",
        options: [
            { text: "Create a .conf file in /etc/ld.so.conf.d/ containing /opt/vendor/lib64 and run ldconfig", correct: true },
            { text: "Export LD_LIBRARY_PATH in /etc/profile for all users", correct: false },
            { text: "Copy all third-party libraries directly into /usr/lib64", correct: false },
            { text: "Add the directory to /etc/ld.so.cache using a text editor", correct: false }
        ],
        rationale: "Dropping a dedicated .conf file into '/etc/ld.so.conf.d/' and running 'ldconfig' keeps custom paths modular, upgrade-safe, and available system-wide without relying on environment variables."
    },
    {
        type: "SINGLE",
        text: "A developer wants to test a patched shared library in /tmp/testlib without modifying system-wide linker configurations. Which environment variable overrides the default dynamic linker search order for a single command invocation?",
        options: [
            { text: "LD_LIBRARY_PATH", correct: true },
            { text: "LIBRARY_SEARCH_DIR", correct: false },
            { text: "SO_PATH", correct: false },
            { text: "LD_CACHE_DIR", correct: false }
        ],
        rationale: "Setting 'LD_LIBRARY_PATH' instructs the dynamic linker (ld.so) to search the specified directories before the standard system paths listed in /etc/ld.so.cache."
    },
    {
        type: "SINGLE",
        text: "Which command displays the list of all shared libraries currently cached in /etc/ld.so.cache so you can verify that a newly added library was indexed properly?",
        options: [
            { text: "ldconfig -p", correct: true },
            { text: "ldd -a", correct: false },
            { text: "ldconfig --list-all", correct: false },
            { text: "rpm -ql ld.so.cache", correct: false }
        ],
        rationale: "Running 'ldconfig -p' prints the lists of directories and candidate shared libraries stored in the current binary cache (/etc/ld.so.cache)."
    },
    {
        type: "SINGLE",
        text: "You suspect a SLES 15 database server is experiencing heavy storage I/O wait times. Which command from the sysstat package reports detailed per-device disk utilization, average request queue length, and I/O wait percentages?",
        options: [
            { text: "iostat -xz 2", correct: true },
            { text: "vmstat -d 2", correct: false },
            { text: "mpstat -P ALL 2", correct: false },
            { text: "free -s 2", correct: false }
        ],
        rationale: "The 'iostat -xz' command prints extended disk statistics including %util, await, and avgqu-sz while omitting inactive devices, making it ideal for diagnosing storage I/O bottlenecks."
    },
    {
        type: "SINGLE",
        text: "When opening a technical support case with SUSE Global Services for a SLES 15 server experiencing intermittent kernel panics, which native utility gathers comprehensive system logs, hardware details, and configuration files into a single archive?",
        options: [
            { text: "supportconfig", correct: true },
            { text: "sosreport-suse", correct: false },
            { text: "yast2 diag-bundle", correct: false },
            { text: "journalctl --export-support", correct: false }
        ],
        rationale: "The 'supportconfig' utility (from the supportutils package) collects extensive SLES system information, logs, and configuration data into a compressed tarball under /var/log/ for SUSE Technical Support."
    },
    {
        type: "SINGLE",
        text: "An administrator runs 'sar -u -f /var/log/sa/sa14' on a SLES 15 server. What information does this command display?",
        options: [
            { text: "Historical CPU utilization statistics recorded on the 14th day of the month", correct: true },
            { text: "Real-time memory paging statistics sampled every 14 seconds", correct: false },
            { text: "Network interface packet drops recorded over the last 14 hours", correct: false },
            { text: "Disk block I/O latency metrics for device sda14", correct: false }
        ],
        rationale: "The 'sar' command reads historical performance data collected by sysstat. The '-u' flag displays CPU utilization, and '-f /var/log/sa/sa14' specifies the binary archive file for the 14th day of the month."
    },
    {
        type: "SINGLE",
        text: "In the output of 'vmstat 1 5' on a SLES 15 server, you observe consistently high values in the 'si' and 'so' columns alongside elevated 'wa' percentages. What does this indicate?",
        options: [
            { text: "The system is actively swapping memory pages to and from disk, causing I/O wait bottlenecks", correct: true },
            { text: "Network sockets are saturated with incoming and outgoing SYN packets", correct: false },
            { text: "The CPU scheduler is experiencing excessive hardware interrupts from NIC queues", correct: false },
            { text: "Btrfs copy-on-write snapshots are being deduplicated in RAM", correct: false }
        ],
        rationale: "In vmstat, 'si' (swap in) and 'so' (swap out) measure memory pages moved between swap space and RAM per second. Sustained non-zero values indicate memory pressure causing heavy disk swapping and I/O wait (wa)."
    },
    {
        type: "SINGLE",
        text: "In enterprise server monitoring methodology, what is the primary purpose of establishing a performance baseline before deploying monitoring alerts?",
        options: [
            { text: "To define normal resource behavior under typical workloads so anomalies and degradation can be accurately detected", correct: true },
            { text: "To lock kernel sysctl parameters so no dynamic tuning can occur", correct: false },
            { text: "To disable logging for all services that consume less than 50% CPU", correct: false },
            { text: "To guarantee zero hardware failures over the server lifecycle", correct: false }
        ],
        rationale: "A performance baseline captures normal CPU, memory, I/O, and network patterns during typical operation, enabling administrators to set meaningful alert thresholds and distinguish real anomalies from normal peaks."
    },
    {
        type: "SINGLE",
        text: "Which Tuned command evaluates the current hardware and workload environment on SLES 15 and prints the profile best suited for the system without immediately activating it?",
        options: [
            { text: "tuned-adm recommend", correct: true },
            { text: "tuned-adm suggest", correct: false },
            { text: "tuned-adm active", correct: false },
            { text: "tuned-adm verify", correct: false }
        ],
        rationale: "The 'tuned-adm recommend' command inspects the system environment (such as whether it is a bare-metal server or virtual guest) and outputs the recommended Tuned profile name."
    },
    {
        type: "SINGLE",
        text: "You need to persist a custom kernel parameter (vm.swappiness = 10) across reboots on SLES 15 following SUSE best practices. Where should you place this configuration?",
        options: [
            { text: "In a custom .conf file under /etc/sysctl.d/", correct: true },
            { text: "Directly inside /proc/sys/vm/swappiness", correct: false },
            { text: "In /usr/lib/sysctl.d/00-default.conf", correct: false },
            { text: "In /etc/tuned/sysctl.conf", correct: false }
        ],
        rationale: "Custom persistent sysctl settings should be stored in '/etc/sysctl.d/<priority>-<name>.conf'. Files in /usr/lib/sysctl.d/ belong to packages and may be overwritten on updates, while /proc/sys/ changes are volatile."
    },
    {
        type: "SINGLE",
        text: "Which Tuned profile is specifically optimized for low-latency, deterministic performance by disabling power-saving mechanisms and locking CPU C-states?",
        options: [
            { text: "latency-performance", correct: true },
            { text: "throughput-performance", correct: false },
            { text: "balanced", correct: false },
            { text: "powersave", correct: false }
        ],
        rationale: "The 'latency-performance' profile disables dynamic power-saving features and sets CPU governors to performance mode to achieve minimal response latency at the expense of higher power consumption."
    },
    {
        type: "SINGLE",
        text: "When applying a systematic performance optimization process on a production SLES 15 server, why should you modify only one tuning parameter per test iteration?",
        options: [
            { text: "To isolate the exact impact of each change and avoid masking regressions caused by interacting parameters", correct: true },
            { text: "Because sysctl only allows writing one kernel parameter per boot cycle", correct: false },
            { text: "Because Tuned automatically reverts profiles if more than one value changes", correct: false },
            { text: "Because Btrfs snapshots cannot record multiple configuration edits", correct: false }
        ],
        rationale: "Changing one variable at a time and re-measuring against the baseline ensures clear attribution of performance gains or regressions and prevents unintended side effects."
    },
    {
        type: "SINGLE",
        text: "You want to cap the hard memory limit of the apache2.service unit on SLES 15 to 2 GB persistently using systemd cgroup properties. Which command accomplishes this?",
        options: [
            { text: "systemctl set-property apache2.service MemoryMax=2G", correct: true },
            { text: "systemctl limit apache2.service MemoryMax=2G", correct: false },
            { text: "systemd-cgtop --set apache2.service MemoryMax=2G", correct: false },
            { text: "sysctl -w cgroup.apache2.memory_max=2G", correct: false }
        ],
        rationale: "The 'systemctl set-property <unit> <property>=<value>' command applies cgroup resource limits immediately and writes a persistent drop-in file under /etc/systemd/system/<unit>.d/ unless '--runtime' is specified."
    },
    {
        type: "SINGLE",
        text: "Which systemd command displays the complete cgroup hierarchy tree along with the running processes organized under system.slice, user.slice, and machine.slice?",
        options: [
            { text: "systemd-cgls", correct: true },
            { text: "systemd-cgtop", correct: false },
            { text: "systemctl list-cgroups", correct: false },
            { text: "ps --cgroup-tree", correct: false }
        ],
        rationale: "The 'systemd-cgls' utility recursively lists the contents of the selected Linux control group hierarchy in a tree format, showing slices, services, scopes, and their PIDs."
    },
    {
        type: "SINGLE",
        text: "In cgroups v2 managed by systemd on SLES 15, what is the difference between MemoryHigh and MemoryMax on a service unit?",
        options: [
            { text: "MemoryHigh throttles processes and triggers aggressive memory reclaim, whereas MemoryMax is a hard cap that invokes the OOM killer if exceeded", correct: true },
            { text: "MemoryHigh applies only to swap usage, whereas MemoryMax applies only to physical RAM", correct: false },
            { text: "MemoryHigh is a hard limit that immediately terminates the service, whereas MemoryMax sends a warning to journald", correct: false },
            { text: "MemoryHigh is used only in cgroups v1, whereas MemoryMax is used only in cgroups v2", correct: false }
        ],
        rationale: "MemoryHigh acts as a soft throttling boundary that puts the cgroup under heavy memory reclaim pressure when exceeded. MemoryMax enforces a strict upper limit; if reclaim cannot free enough memory, the OOM killer terminates processes in the cgroup."
    },
    {
        type: "MULTI",
        text: "Which of the following security settings can be directly configured using the YaST Security Center and Hardening module (yast2 security) on SLES 15? (Select 3 options)",
        options: [
            { text: "Password encryption method and minimum password length", correct: true },
            { text: "File permission presets (easy, secure, paranoid)", correct: true },
            { text: "Ctrl+Alt+Del reboot behavior and shutdown permissions", correct: true },
            { text: "Btrfs subvolume quota limits", correct: false },
            { text: "Kernel live patching repository URLs", correct: false }
        ],
        rationale: "The YaST Security module provides centralized configuration for password policies, login settings, boot/shutdown behavior (such as Ctrl+Alt+Del), and system file permission presets."
    },
    {
        type: "MULTI",
        text: "Which two systemd timers are responsible for automatically creating periodic Snapper snapshots and cleaning up expired snapshots on SLES 15? (Select 2 options)",
        options: [
            { text: "snapper-timeline.timer", correct: true },
            { text: "snapper-cleanup.timer", correct: true },
            { text: "snapper-rollback.timer", correct: false },
            { text: "btrfs-snapshot.timer", correct: false }
        ],
        rationale: "Snapper relies on 'snapper-timeline.timer' to create hourly timeline snapshots and 'snapper-cleanup.timer' to run the configured cleanup algorithms (number, timeline, empty-pre-post)."
    },
    {
        type: "MULTI",
        text: "Which statements accurately distinguish static libraries (.a) from shared libraries (.so) in Linux? (Select 2 options)",
        options: [
            { text: "Shared libraries are loaded at runtime, reducing executable file size and allowing multiple processes to share memory pages", correct: true },
            { text: "Static libraries are embedded directly into the compiled binary, requiring recompilation to apply library security patches", correct: true },
            { text: "Static libraries require ldconfig to be executed before any binary can run", correct: false },
            { text: "Shared libraries cannot be updated without rebuilding every dependent executable", correct: false }
        ],
        rationale: "Shared libraries (.so) are dynamically linked at runtime, saving disk and RAM and simplifying security updates. Static libraries (.a) are copied into the binary at compile time, making binaries self-contained but larger and harder to patch."
    },
    {
        type: "MULTI",
        text: "Which two commands from the sysstat package help analyze CPU utilization across individual processor cores and historical system activity on SLES 15? (Select 2 options)",
        options: [
            { text: "mpstat", correct: true },
            { text: "sar", correct: true },
            { text: "dmesg", correct: false },
            { text: "lsblk", correct: false }
        ],
        rationale: "The 'mpstat' tool reports per-CPU and global processor statistics, while 'sar' collects, reports, and saves historical system activity metrics across CPU, memory, I/O, and network subsystems."
    },
    {
        type: "MULTI",
        text: "According to the USE (Utilization, Saturation, Errors) monitoring methodology, which three metrics should be inspected for every hardware or software resource during performance triage? (Select 3 options)",
        options: [
            { text: "Utilization (percentage of time the resource is busy or capacity used)", correct: true },
            { text: "Saturation (degree to which extra work is queued waiting for the resource)", correct: true },
            { text: "Errors (count of error events reported by the resource)", correct: true },
            { text: "Encryption (cipher strength applied to resource traffic)", correct: false },
            { text: "Uptime (total days since last kernel reboot)", correct: false }
        ],
        rationale: "The USE method systematically checks Utilization, Saturation, and Errors for every system resource (CPU, memory, storage, network) to quickly identify bottlenecks and hardware faults."
    },
    {
        type: "MULTI",
        text: "Which two commands are valid for loading kernel parameters from configuration files under /etc/sysctl.d/ without rebooting a SLES 15 server? (Select 2 options)",
        options: [
            { text: "sysctl --system", correct: true },
            { text: "sysctl -p /etc/sysctl.d/99-custom.conf", correct: true },
            { text: "sysctl --commit-all", correct: false },
            { text: "tuned-adm sysctl-reload", correct: false }
        ],
        rationale: "Running 'sysctl --system' loads settings from all standard sysctl directories in priority order, while 'sysctl -p <file>' loads parameters from a specific configuration file."
    },
    {
        type: "MULTI",
        text: "Which three default top-level systemd slices exist on SLES 15 to organize system services, user sessions, and virtual machines or containers? (Select 3 options)",
        options: [
            { text: "system.slice", correct: true },
            { text: "user.slice", correct: true },
            { text: "machine.slice", correct: true },
            { text: "kernel.slice", correct: false },
            { text: "network.slice", correct: false }
        ],
        rationale: "Systemd organizes cgroup hierarchies under three primary slices: 'system.slice' for system daemons, 'user.slice' for interactive user sessions, and 'machine.slice' for VMs and containers."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe advantages of cgroups v2 over cgroups v1 on SLES 15? (Select 2 options)",
        options: [
            { text: "It uses a single unified hierarchy instead of separate per-controller mount points", correct: true },
            { text: "It provides improved coordination between memory and I/O controllers, including buffered writeback accounting", correct: true },
            { text: "It allows a single process to belong to different cgroups across multiple independent hierarchies simultaneously", correct: false },
            { text: "It removes systemd integration in favor of manual cgconfig.conf files", correct: false }
        ],
        rationale: "cgroups v2 replaces multiple fragmented v1 hierarchies with a single unified hierarchy at /sys/fs/cgroup and enables accurate cross-controller accounting such as tracking dirty page writebacks."
    },
    {
        type: "MULTI",
        text: "Which two Tuned commands can be used to inspect available profiles and confirm whether the active profile matches all expected system settings? (Select 2 options)",
        options: [
            { text: "tuned-adm list", correct: true },
            { text: "tuned-adm verify", correct: true },
            { text: "tuned-adm inspect", correct: false },
            { text: "tuned-adm status --all", correct: false }
        ],
        rationale: "The 'tuned-adm list' command displays all available profiles and the currently active one, while 'tuned-adm verify' checks that current system settings match the active profile."
    },
    {
        type: "FILL",
        text: "Enter the exact Snapper subcommand used to display a table of all existing snapshots (including their ID, type, date, cleanup algorithm, and description) for the default root configuration:",
        answer: "snapper list",
        validAnswers: ["snapper list", "snapper ls"],
        rationale: "The 'snapper list' (or 'snapper ls') command displays all snapshots for the default root configuration along with their numbers, types, timestamps, and descriptions."
    },
    {
        type: "FILL",
        text: "Enter the absolute directory path where administrators drop custom .conf files to permanently add shared library search directories for ldconfig on SLES 15:",
        answer: "/etc/ld.so.conf.d",
        validAnswers: ["/etc/ld.so.conf.d", "/etc/ld.so.conf.d/"],
        rationale: "The main '/etc/ld.so.conf' file includes all '*.conf' files located inside '/etc/ld.so.conf.d/'."
    },
    {
        type: "FILL",
        text: "Enter the exact sysctl command and flag used to temporarily set the kernel parameter 'net.ipv4.ip_forward' to 1 at runtime:",
        answer: "sysctl -w net.ipv4.ip_forward=1",
        validAnswers: ["sysctl -w net.ipv4.ip_forward=1", "sysctl -w net.ipv4.ip_forward = 1"],
        rationale: "The 'sysctl -w <key>=<value>' command writes a new value directly to the corresponding /proc/sys/ kernel parameter immediately at runtime."
    },
    {
        type: "FILL",
        text: "Enter the absolute mount point path of the unified cgroups v2 filesystem hierarchy in SLES 15:",
        answer: "/sys/fs/cgroup",
        validAnswers: ["/sys/fs/cgroup", "/sys/fs/cgroup/"],
        rationale: "In SLES 15 with cgroups v2 enabled, the unified control group hierarchy is mounted at '/sys/fs/cgroup'."
    },
    {
        type: "FILL",
        text: "Enter the systemd unit property name used in cgroups v2 to limit a service to a maximum of 50% of one CPU core (for example, setting it to 50%):",
        answer: "CPUQuota",
        validAnswers: ["CPUQuota", "CPUQuota=50%"],
        rationale: "The 'CPUQuota=' systemd resource control directive assigns an absolute CPU time quota to a unit (e.g., CPUQuota=50% caps usage to half of one CPU core)."
    },
    {
        type: "FILL",
        text: "Enter the absolute path to the configuration file that defines the active PERMISSION_SECURITY preset (such as easy, secure, or paranoid) on SLES 15:",
        answer: "/etc/sysconfig/security",
        validAnswers: ["/etc/sysconfig/security"],
        rationale: "The '/etc/sysconfig/security' file stores the PERMISSION_SECURITY variable used by chkstat and the YaST Security module."
    },
    {
        type: "ORDER",
        text: "Place the steps of a proper enterprise system performance optimization methodology in the correct chronological order:",
        items: [
            "Define performance goals and capture a baseline of current system metrics",
            "Identify the primary resource bottleneck using monitoring tools",
            "Modify a single tuning parameter or profile configuration",
            "Re-measure workload performance and document the verified result"
        ],
        correct: [
            "Define performance goals and capture a baseline of current system metrics",
            "Identify the primary resource bottleneck using monitoring tools",
            "Modify a single tuning parameter or profile configuration",
            "Re-measure workload performance and document the verified result"
        ],
        rationale: "A disciplined optimization workflow starts with a baseline, identifies the bottleneck, applies one isolated change at a time, and re-measures to validate and document the impact."
    },
    {
        type: "ORDER",
        text: "Place the steps required to recover a broken SLES 15 root filesystem using a Snapper bootable snapshot rollback in the correct order:",
        items: [
            "Select 'Start bootloader from a read-only snapshot' in the GRUB2 boot menu",
            "Boot into the known-good read-only snapshot and verify system functionality",
            "Execute 'snapper rollback' as root to set a new writable default subvolume",
            "Reboot the server into the newly restored default read-write root subvolume"
        ],
        correct: [
            "Select 'Start bootloader from a read-only snapshot' in the GRUB2 boot menu",
            "Boot into the known-good read-only snapshot and verify system functionality",
            "Execute 'snapper rollback' as root to set a new writable default subvolume",
            "Reboot the server into the newly restored default read-write root subvolume"
        ],
        rationale: "To roll back via GRUB2, boot the read-only snapshot, verify it works, run 'snapper rollback' to create and set the new default writable subvolume, and reboot."
    },
    {
        type: "ORDER",
        text: "Place the steps to permanently register a new third-party shared library directory (/opt/app/lib64) on SLES 15 in the correct order:",
        items: [
            "Create /etc/ld.so.conf.d/app.conf containing the path /opt/app/lib64",
            "Run ldconfig to rebuild /etc/ld.so.cache and create SONAME symlinks",
            "Run ldconfig -p to confirm the new shared library is listed in the cache",
            "Run ldd on the target application binary to verify all dependencies resolve"
        ],
        correct: [
            "Create /etc/ld.so.conf.d/app.conf containing the path /opt/app/lib64",
            "Run ldconfig to rebuild /etc/ld.so.cache and create SONAME symlinks",
            "Run ldconfig -p to confirm the new shared library is listed in the cache",
            "Run ldd on the target application binary to verify all dependencies resolve"
        ],
        rationale: "After adding the .conf file in /etc/ld.so.conf.d/, run ldconfig to update the cache, verify the entry with ldconfig -p, and confirm binary resolution with ldd."
    },
    {
        type: "ORDER",
        text: "Place the steps to create and activate a custom Tuned profile named 'custom-db' that inherits from 'throughput-performance' on SLES 15 in the correct order:",
        items: [
            "Create the directory /etc/tuned/custom-db/",
            "Write /etc/tuned/custom-db/tuned.conf with [main] include=throughput-performance and custom sysctl entries",
            "Activate the profile by running tuned-adm profile custom-db",
            "Run tuned-adm verify to confirm all profile parameters were applied cleanly"
        ],
        correct: [
            "Create the directory /etc/tuned/custom-db/",
            "Write /etc/tuned/custom-db/tuned.conf with [main] include=throughput-performance and custom sysctl entries",
            "Activate the profile by running tuned-adm profile custom-db",
            "Run tuned-adm verify to confirm all profile parameters were applied cleanly"
        ],
        rationale: "Custom Tuned profiles live in /etc/tuned/<profile_name>/tuned.conf, can inherit from built-in profiles via include=, are activated with tuned-adm profile, and validated with tuned-adm verify."
    },
    {
        type: "MATCHING",
        text: "Match each Linux performance diagnostic command with the primary subsystem information it reports:",
        pairs: [
            { term: "iostat", def: "Storage device throughput, utilization, and disk I/O wait metrics" },
            { term: "mpstat", def: "Per-core and aggregate CPU utilization percentages" },
            { term: "vmstat", def: "Virtual memory paging, swap activity, process queues, and CPU summary" },
            { term: "free", def: "Total, used, available RAM, buffers, cache, and swap memory" }
        ],
        rationale: "iostat focuses on block device I/O, mpstat reports per-processor CPU metrics, vmstat summarizes memory/swap/process queues, and free displays RAM and swap usage."
    },
    {
        type: "MATCHING",
        text: "Match each Snapper subcommand with its exact operational function:",
        pairs: [
            { term: "snapper diff", def: "Displays unified text differences in file contents between two snapshots" },
            { term: "snapper status", def: "Lists created, modified, and deleted file paths between two snapshots" },
            { term: "snapper undochange", def: "Reverts specific file modifications recorded between two snapshots" },
            { term: "snapper delete", def: "Permanently removes one or more specified snapshots to free Btrfs space" }
        ],
        rationale: "Snapper provides granular subcommands for auditing (status, diff), selective restoration (undochange), and lifecycle management (delete)."
    },
    {
        type: "MATCHING",
        text: "Match each systemd cgroups v2 resource control directive with its exact behavior:",
        pairs: [
            { term: "CPUWeight", def: "Assigns relative CPU scheduling priority between competing sibling cgroups" },
            { term: "CPUQuota", def: "Enforces a hard percentage cap on CPU time consumed by a unit" },
            { term: "MemoryMax", def: "Sets a strict memory limit that triggers OOM termination if exceeded" },
            { term: "TasksMax", def: "Limits the maximum number of processes and threads a unit can spawn" }
        ],
        rationale: "systemd exposes cgroups v2 controllers through clear directives: CPUWeight (proportional), CPUQuota (absolute cap), MemoryMax (hard RAM ceiling), and TasksMax (PIDs controller limit)."
    },
    {
        type: "MATCHING",
        text: "Match each Tuned profile on SLES 15 with its intended workload optimization:",
        pairs: [
            { term: "throughput-performance", def: "Maximizes sustained disk and network I/O bandwidth for busy servers" },
            { term: "latency-performance", def: "Minimizes response time by disabling CPU power-saving states" },
            { term: "virtual-guest", def: "Optimizes kernel parameters for systems running inside a hypervisor" },
            { term: "powersave", def: "Reduces electrical power consumption at the expense of peak performance" }
        ],
        rationale: "Tuned ships with specialized profiles tailored to throughput, low latency, virtualized guests, and power conservation."
    }
]);
