// =============================================================================
// 🔌 SECTION 4: HARDWARE
// =============================================================================
// [💡 Topic Overview] 
// This section covers hardware detection subsystems, kernel module orchestration,
// hardware probing utilities, and enterprise driver management.
// -----------------------------------------------------------------------------
//
// 🖥️ Hardware Info
//    └─ Display Hardware Information (hwinfo, lshw, lspci, lsusb, dmidecode)
//
// ⚙️ Drivers Architecture
//    └─ Understand Linux Drivers (Monolithic kernel, built-in vs. dynamic modules)
//
// 🛠️ Driver Management Utilities
//    └─ Use Driver Management Utilities (modprobe, lsmod, insmod, rmmod, modinfo)
//
// =============================================================================
window.loadTopic("Hardware", [
    {
        type: "SINGLE",
        text: "Which SUSE-native hardware probing utility uses libhd to generate both concise summaries and comprehensive hardware reports, and supports options such as --short and --netcard?",
        options: [
            { text: "hwinfo", correct: true },
            { text: "dmidecode", correct: false },
            { text: "lspci", correct: false },
            { text: "udevadm", correct: false }
        ],
        rationale: "hwinfo is the SUSE hardware detection tool built on libhd. It can filter by hardware class (such as --netcard, --disk, --cpu) and produce condensed output with --short."
    },
    {
        type: "SINGLE",
        text: "You need to identify which kernel driver is currently bound to each PCI device on a SLES 15 server, along with the list of kernel modules capable of handling each device. Which command provides this output?",
        options: [
            { text: "lspci -k", correct: true },
            { text: "lspci -t", correct: false },
            { text: "lspci -n", correct: false },
            { text: "lspci -b", correct: false }
        ],
        rationale: "Running 'lspci -k' displays the kernel driver in use and the kernel modules capable of driving each PCI device. '-t' shows a tree view, '-n' shows numeric IDs, and '-b' shows bus-centric addresses."
    },
    {
        type: "SINGLE",
        text: "An administrator needs to retrieve the server's BIOS version, system serial number, and memory DIMM slot population directly from the SMBIOS table. Which utility should be used?",
        options: [
            { text: "dmidecode", correct: true },
            { text: "lsblk", correct: false },
            { text: "lsusb", correct: false },
            { text: "modinfo", correct: false }
        ],
        rationale: "dmidecode parses the system's DMI (Desktop Management Interface) / SMBIOS tables to report firmware, chassis, baseboard, processor, and memory slot details."
    },
    {
        type: "SINGLE",
        text: "Which dmidecode option restricts output strictly to memory module information (such as DIMM size, speed, and locator)?",
        options: [
            { text: "dmidecode -t memory", correct: true },
            { text: "dmidecode --class ram", correct: false },
            { text: "dmidecode -m", correct: false },
            { text: "dmidecode --short memory", correct: false }
        ],
        rationale: "The '-t' (or '--type') flag filters dmidecode output by keyword or DMI type number; 'dmidecode -t memory' displays physical memory array and memory device records."
    },
    {
        type: "SINGLE",
        text: "A storage engineer wants to view the hierarchical topology of all connected USB hubs and devices along with their bus speed and assigned kernel drivers. Which command should they run?",
        options: [
            { text: "lsusb -t", correct: true },
            { text: "lsusb -v", correct: false },
            { text: "lsusb -s", correct: false },
            { text: "lsusb -d", correct: false }
        ],
        rationale: "'lsusb -t' displays the physical USB device hierarchy as a tree, including port numbers, device classes, bound drivers, and link speeds (e.g., 480M, 5000M)."
    },
    {
        type: "SINGLE",
        text: "Which command displays CPU architecture details including socket count, cores per socket, NUMA nodes, cache sizes, and virtualization flags on SLES 15?",
        options: [
            { text: "lscpu", correct: true },
            { text: "lsmod", correct: false },
            { text: "hwinfo --bios", correct: false },
            { text: "sysctl -a", correct: false }
        ],
        rationale: "lscpu gathers CPU architecture information from sysfs and /proc/cpuinfo and formats it cleanly with sockets, cores, threads, NUMA topology, and CPU flags."
    },
    {
        type: "SINGLE",
        text: "Which virtual filesystem exposes a structured, hierarchical view of kernel objects, devices, buses, and drivers directly from kernel data structures?",
        options: [
            { text: "/sys", correct: true },
            { text: "/dev", correct: false },
            { text: "/var", correct: false },
            { text: "/run", correct: false }
        ],
        rationale: "sysfs, mounted at /sys, exports kernel device, bus, class, and module hierarchy to user space. Tools like udev, lscpu, and lsblk rely heavily on /sys."
    },
    {
        type: "SINGLE",
        text: "Which file in the /proc virtual filesystem reports the current interrupt counts per IRQ number and per CPU core?",
        options: [
            { text: "/proc/interrupts", correct: true },
            { text: "/proc/ioports", correct: false },
            { text: "/proc/iomem", correct: false },
            { text: "/proc/devices", correct: false }
        ],
        rationale: "/proc/interrupts lists each IRQ line, the interrupt count on each CPU, the interrupt controller type, and the registered device driver name."
    },
    {
        type: "SINGLE",
        text: "You want to inspect all udev attributes of /dev/sdb and its parent devices in sysfs so you can write a custom persistent naming rule. Which command should you execute?",
        options: [
            { text: "udevadm info -a -n /dev/sdb", correct: true },
            { text: "udevadm trigger --verbose /dev/sdb", correct: false },
            { text: "udevadm monitor -p /dev/sdb", correct: false },
            { text: "udevadm settle --name=/dev/sdb", correct: false }
        ],
        rationale: "'udevadm info -a -n /dev/sdb' (attribute walk) prints all sysfs attributes for /dev/sdb and its parent devices, which can be used directly in ATTRS{} keys in udev rules."
    },
    {
        type: "SINGLE",
        text: "Where should an administrator place custom persistent udev rules on SLES 15 so they override default vendor rules and survive package updates?",
        options: [
            { text: "/etc/udev/rules.d/", correct: true },
            { text: "/usr/lib/udev/rules.d/", correct: false },
            { text: "/run/udev/rules.d/", correct: false },
            { text: "/sys/udev/rules.d/", correct: false }
        ],
        rationale: "Administrator-defined custom udev rules belong in /etc/udev/rules.d/. Files in /usr/lib/udev/rules.d/ are owned by RPM packages and may be overwritten during updates, while /run/udev/rules.d/ is volatile."
    },
    {
        type: "SINGLE",
        text: "After creating a new rule file /etc/udev/rules.d/99-custom-storage.rules, which pair of udevadm subcommands reloads the rule database and replays uevents for existing devices?",
        options: [
            { text: "udevadm control --reload-rules && udevadm trigger", correct: true },
            { text: "udevadm info --reload && udevadm monitor", correct: false },
            { text: "udevadm test --apply && udevadm settle", correct: false },
            { text: "udevadm restart && udevadm probe", correct: false }
        ],
        rationale: "'udevadm control --reload-rules' instructs systemd-udevd to re-read rule files, and 'udevadm trigger' re-emits uevents so the new rules are applied to already attached devices."
    },
    {
        type: "SINGLE",
        text: "How is the Linux kernel architecture classified with respect to device drivers?",
        options: [
            { text: "A monolithic kernel that supports dynamically loadable kernel modules (LKMs)", correct: true },
            { text: "A pure microkernel where all device drivers execute strictly in user space", correct: false },
            { text: "A static kernel that requires full recompilation whenever a new driver is added", correct: false },
            { text: "An exokernel that delegates all hardware access to firmware hypercalls", correct: false }
        ],
        rationale: "Linux is a monolithic kernel—drivers run in kernel space for high performance—but its modular design allows drivers and subsystems to be loaded and unloaded dynamically at runtime as LKMs."
    },
    {
        type: "SINGLE",
        text: "Where are loadable kernel modules stored for the currently running kernel on SLES 15?",
        options: [
            { text: "/lib/modules/$(uname -r)/", correct: true },
            { text: "/usr/share/kernel/$(uname -r)/", correct: false },
            { text: "/etc/modules/$(uname -r)/", correct: false },
            { text: "/boot/modules/$(uname -r)/", correct: false }
        ],
        rationale: "Kernel modules and their metadata files (such as modules.dep and modules.alias) reside under /lib/modules/$(uname -r)/ (which on usr-merged systems links to /usr/lib/modules/$(uname -r)/)."
    },
    {
        type: "SINGLE",
        text: "Which file inside /lib/modules/$(uname -r)/ lists the drivers that are compiled directly into the kernel image rather than built as loadable modules?",
        options: [
            { text: "modules.builtin", correct: true },
            { text: "modules.dep", correct: false },
            { text: "modules.order", correct: false },
            { text: "modules.softdep", correct: false }
        ],
        rationale: "modules.builtin enumerates all modules that were statically compiled into vmlinuz, enabling modprobe to succeed cleanly when asked to load a built-in feature."
    },
    {
        type: "SINGLE",
        text: "Why must storage controller and root filesystem drivers be included in the initrd (initial RAM disk) generated by dracut?",
        options: [
            { text: "The kernel needs those drivers to access and mount the real root filesystem before /lib/modules on root becomes available", correct: true },
            { text: "The Linux kernel cannot load any modules after systemd reaches multi-user.target", correct: false },
            { text: "dracut compiles user-space applications into kernel modules for faster execution", correct: false },
            { text: "GRUB2 executes storage drivers directly from the initrd in real mode", correct: false }
        ],
        rationale: "During early boot, the real root filesystem is not yet mounted, so /lib/modules on disk is inaccessible. The initrd provides the minimal drivers needed to initialize block devices, LVM/RAID/multipath, and mount the root filesystem."
    },
    {
        type: "SINGLE",
        text: "Which command rebuilds the initial RAM disk for the currently running kernel on SLES 15 after modifying driver configurations or blacklisting a storage module?",
        options: [
            { text: "dracut --force", correct: true },
            { text: "depmod --initrd", correct: false },
            { text: "modprobe --rebuild-initrd", correct: false },
            { text: "mkfs.initrd --force", correct: false }
        ],
        rationale: "'dracut --force' (or 'dracut -f') regenerates the initramfs image in /boot/initrd-$(uname -r) so updated module options, blacklists, or added drivers take effect during early boot."
    },
    {
        type: "SINGLE",
        text: "What is the key operational difference between modprobe and insmod when loading a kernel module?",
        options: [
            { text: "modprobe automatically resolves and loads dependent modules using modules.dep, whereas insmod requires an explicit file path and does not resolve dependencies", correct: true },
            { text: "insmod automatically downloads signed modules from SUSE repositories, whereas modprobe only works offline", correct: false },
            { text: "modprobe can only load built-in drivers, whereas insmod loads compressed .ko.xz modules", correct: false },
            { text: "insmod persists module loading across reboots, whereas modprobe is temporary", correct: false }
        ],
        rationale: "modprobe reads /lib/modules/$(uname -r)/modules.dep and /etc/modprobe.d/ to resolve dependencies and apply configured options automatically. insmod is a low-level tool that inserts a single module file directly and fails if dependencies are missing."
    },
    {
        type: "SINGLE",
        text: "You need to unload the kernel module 'dummy' along with any unused modules that it depends on. Which command accomplishes this?",
        options: [
            { text: "modprobe -r dummy", correct: true },
            { text: "insmod -d dummy", correct: false },
            { text: "lsmod -r dummy", correct: false },
            { text: "depmod -u dummy", correct: false }
        ],
        rationale: "'modprobe -r <module>' removes the specified module and also automatically unloads any dependent modules that are no longer in use."
    },
    {
        type: "SINGLE",
        text: "When you attempt to run 'rmmod e1000e', the command fails with 'ERROR: Module e1000e is in use'. What does this indicate?",
        options: [
            { text: "The module's reference count is greater than zero because an active interface, process, or another module is currently using it", correct: true },
            { text: "The e1000e driver is statically compiled into the kernel", correct: false },
            { text: "The module file is missing from /lib/modules/$(uname -r)/", correct: false },
            { text: "The kernel is running in Secure Boot lockdown mode and blocks all module removal", correct: false }
        ],
        rationale: "The Linux kernel prevents unloading a module while its usage count (shown in the 'Used by' column of lsmod) is non-zero to avoid system instability or kernel panics."
    },
    {
        type: "SINGLE",
        text: "Which command displays metadata about a kernel module—including its filename, license, author, description, dependencies, vermagic, and supported parameters—without loading it?",
        options: [
            { text: "modinfo", correct: true },
            { text: "lsmod", correct: false },
            { text: "depmod", correct: false },
            { text: "sysctl", correct: false }
        ],
        rationale: "modinfo inspects the ELF metadata sections of a kernel module file (.ko or .ko.xz) and prints its parameters, aliases, dependencies, license, and signature details."
    },
    {
        type: "SINGLE",
        text: "How can you check the current runtime values of tunable parameters for an already loaded kernel module named 'bonding'?",
        options: [
            { text: "Inspect the files under /sys/module/bonding/parameters/", correct: true },
            { text: "Read /etc/modules-load.d/bonding.conf", correct: false },
            { text: "Run depmod -p bonding", correct: false },
            { text: "Inspect /proc/modules/bonding/params", correct: false }
        ],
        rationale: "Each loaded module exposes its runtime parameter values as readable (and sometimes writable) files in /sys/module/<module_name>/parameters/."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of running 'depmod -a' after manually installing a third-party kernel module into /lib/modules/$(uname -r)/extra/?",
        options: [
            { text: "It scans all modules for the current kernel and regenerates modules.dep and symbol map files so modprobe can find the new module", correct: true },
            { text: "It immediately loads every kernel module found in /lib/modules/$(uname -r)/", correct: false },
            { text: "It strips debugging symbols from all kernel modules to save disk space", correct: false },
            { text: "It adds the new module to /etc/modules-load.d/ automatically", correct: false }
        ],
        rationale: "'depmod -a' analyzes module symbols and rebuilds modules.dep, modules.dep.bin, and modules.alias so modprobe can resolve dependencies and modalias lookups for newly added modules."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to pass the parameter 'max_part=8' persistently whenever the 'loop' kernel module is loaded. Where and how should this be configured?",
        options: [
            { text: "Add 'options loop max_part=8' to a .conf file in /etc/modprobe.d/", correct: true },
            { text: "Add 'loop max_part=8' to /etc/modules-load.d/loop.conf", correct: false },
            { text: "Add 'param loop max_part=8' to /etc/sysctl.conf", correct: false },
            { text: "Add 'set loop.max_part=8' to /etc/udev/udev.conf", correct: false }
        ],
        rationale: "Persistent kernel module parameters are configured using 'options <module_name> <param>=<value>' directives inside a .conf file under /etc/modprobe.d/."
    },
    {
        type: "SINGLE",
        text: "You placed 'blacklist nouveau' in /etc/modprobe.d/50-blacklist.conf, yet another module still pulls 'nouveau' in as a dependency. Which additional directive completely prevents modprobe from loading 'nouveau' even as a dependency?",
        options: [
            { text: "install nouveau /bin/true", correct: true },
            { text: "deny nouveau all", correct: false },
            { text: "remove nouveau /bin/false", correct: false },
            { text: "disable nouveau force", correct: false }
        ],
        rationale: "The 'blacklist' directive ignores a module's internal aliases (preventing udev auto-loading), but explicit dependencies can still load it. Adding 'install <module> /bin/true' (or /bin/false) intercepts the load request completely."
    },
    {
        type: "SINGLE",
        text: "Which directory is used by systemd-modules-load.service on SLES 15 to automatically load specific kernel modules at boot time?",
        options: [
            { text: "/etc/modules-load.d/", correct: true },
            { text: "/etc/modprobe.d/", correct: false },
            { text: "/etc/udev/modules.d/", correct: false },
            { text: "/var/lib/modules-load.d/", correct: false }
        ],
        rationale: "Files with a .conf extension in /etc/modules-load.d/ contain one module name per line and are read at boot by systemd-modules-load.service to load modules explicitly."
    },
    {
        type: "SINGLE",
        text: "In a SLES 15 environment with UEFI Secure Boot enabled, what happens when an administrator attempts to load an unsigned third-party kernel module?",
        options: [
            { text: "The kernel rejects the module with 'Required key not available' unless it is signed with a trusted key (such as an enrolled MOK)", correct: true },
            { text: "The kernel automatically signs the module on first load using the host SSH key", correct: false },
            { text: "modprobe silently converts the module into a user-space daemon", correct: false },
            { text: "Secure Boot only verifies GRUB2 and has no effect on kernel modules", correct: false }
        ],
        rationale: "When UEFI Secure Boot and kernel lockdown are active on SLES 15, kernel module signature enforcement requires modules to be signed by SUSE's key or a Machine Owner Key (MOK) enrolled via mokutil."
    },
    {
        type: "SINGLE",
        text: "What does the 'Tainted' status in the kernel ring buffer (dmesg) indicate when an administrator loads a proprietary out-of-tree driver?",
        options: [
            { text: "The kernel has loaded a non-GPL, out-of-tree, or unsupported module, which may affect SUSE technical supportability", correct: true },
            { text: "The hardware device has suffered a fatal ECC memory error", correct: false },
            { text: "The module failed CRC verification and was immediately unloaded", correct: false },
            { text: "The system is running in emergency single-user mode", correct: false }
        ],
        rationale: "Linux sets taint flags (visible in /proc/sys/kernel/tainted and dmesg) when out-of-tree (O), proprietary (P), or unsupported (X/N) modules are loaded, alerting support engineers that non-standard kernel code is active."
    },
    {
        type: "SINGLE",
        text: "Which command shows the three columns Module, Size, and Used by for all currently loaded kernel modules by formatting the contents of /proc/modules?",
        options: [
            { text: "lsmod", correct: true },
            { text: "modinfo", correct: false },
            { text: "hwinfo --modules", correct: false },
            { text: "lspci -m", correct: false }
        ],
        rationale: "lsmod reads /proc/modules and prints a formatted table listing each loaded module's name, memory size in bytes, usage count, and dependent modules."
    },
    {
        type: "SINGLE",
        text: "In a udev rule file, what is the difference between the '==' operator and the '=' operator?",
        options: [
            { text: "'==' compares a key for a match condition, while '=' assigns a value to a key", correct: true },
            { text: "'==' assigns a permanent value, while '=' assigns a temporary value", correct: false },
            { text: "'==' is used for numeric comparisons only, while '=' is used for strings", correct: false },
            { text: "'==' triggers a kernel module load, while '=' creates a symlink", correct: false }
        ],
        rationale: "In udev rules, '==' and '!=' are matching operators that test device properties or sysfs attributes, whereas '=', '+=', and ':=' are assignment operators that configure actions like SYMLINK, OWNER, GROUP, or MODE."
    },
    {
        type: "SINGLE",
        text: "Which command can be used to watch live kernel uevents and udev rule-processing events in real time as you plug in a USB drive or hot-add a SCSI disk?",
        options: [
            { text: "udevadm monitor", correct: true },
            { text: "udevadm trigger", correct: false },
            { text: "hwinfo --watch", correct: false },
            { text: "lspci --monitor", correct: false }
        ],
        rationale: "'udevadm monitor' listens to kernel uevents (KERNEL) and processed udev events (UDEV) in real time, making it essential for troubleshooting hotplug hardware detection and custom udev rules."
    },
    {
        type: "SINGLE",
        text: "Which lshw option produces a compact, column-aligned hardware summary showing hardware paths, device classes, and descriptions?",
        options: [
            { text: "lshw -short", correct: true },
            { text: "lshw -brief", correct: false },
            { text: "lshw --compact", correct: false },
            { text: "lshw -s", correct: false }
        ],
        rationale: "Running 'lshw -short' outputs a concise table listing the hardware path, device node, class (such as network, disk, processor), and description of each detected component."
    },
    {
        type: "MULTI",
        text: "Which commands can display PCI hardware information on a SLES 15 system? (Select 2 options)",
        options: [
            { text: "lspci", correct: true },
            { text: "hwinfo --pci", correct: true },
            { text: "lsusb -p", correct: false },
            { text: "depmod --pci", correct: false }
        ],
        rationale: "Both 'lspci' and 'hwinfo --pci' query PCI bus hardware information. 'lsusb' is for USB devices, and 'depmod' manages kernel module dependency maps."
    },
    {
        type: "MULTI",
        text: "Which virtual filesystems provide direct kernel-exposed interfaces for inspecting hardware resources, loaded modules, and device topologies? (Select 2 options)",
        options: [
            { text: "/proc", correct: true },
            { text: "/sys", correct: true },
            { text: "/etc", correct: false },
            { text: "/srv", correct: false }
        ],
        rationale: "/proc (procfs) and /sys (sysfs) are pseudo-filesystems generated in memory by the kernel to expose system, process, driver, and hardware information."
    },
    {
        type: "MULTI",
        text: "Which statements accurately describe loadable kernel modules (LKMs) in SLES 15? (Select 3 options)",
        options: [
            { text: "They can be loaded and unloaded at runtime without rebooting the system", correct: true },
            { text: "They are commonly stored as compressed files such as .ko.xz under /lib/modules/$(uname -r)/", correct: true },
            { text: "They execute in kernel space with full hardware privileges", correct: true },
            { text: "They run in isolated user-space processes managed by systemd", correct: false },
            { text: "They are binary-compatible across all major Linux kernel versions without recompilation", correct: false }
        ],
        rationale: "LKMs execute in kernel space, can be loaded/unloaded dynamically, and are stored as .ko or compressed .ko.xz/.ko.zst files under /lib/modules/$(uname -r)/. They are tied to a specific kernel ABI/vermagic."
    },
    {
        type: "MULTI",
        text: "Which configuration files or directories are read by modprobe when resolving options, aliases, or blacklists on SLES 15? (Select 2 options)",
        options: [
            { text: "/etc/modprobe.d/*.conf", correct: true },
            { text: "/usr/lib/modprobe.d/*.conf", correct: true },
            { text: "/etc/udev/hwdb.d/*.hwdb", correct: false },
            { text: "/var/log/modprobe.log", correct: false }
        ],
        rationale: "modprobe reads configuration files from /etc/modprobe.d/, /run/modprobe.d/, and /usr/lib/modprobe.d/ (with /etc taking highest precedence over /usr/lib)."
    },
    {
        type: "MULTI",
        text: "Which information can be retrieved using the 'modinfo' command on a kernel module? (Select 3 options)",
        options: [
            { text: "Supported module parameters (parm)", correct: true },
            { text: "Module dependencies (depends)", correct: true },
            { text: "Full filesystem path to the module file (filename)", correct: true },
            { text: "Current live CPU utilization of the module", correct: false },
            { text: "Current IP address bound to a network interface", correct: false }
        ],
        rationale: "modinfo extracts static ELF metadata from the module file, including filename, license, description, author, depends, alias, vermagic, signer, and parm entries."
    },
    {
        type: "MULTI",
        text: "Which actions are required to ensure a problematic kernel module included in the initial RAM disk is completely prevented from loading at boot on SLES 15? (Select 2 options)",
        options: [
            { text: "Add a blacklist (and optionally install /bin/true) entry in /etc/modprobe.d/", correct: true },
            { text: "Rebuild the initrd using dracut --force", correct: true },
            { text: "Remove the module name from /proc/modules using a text editor", correct: false },
            { text: "Run lsmod --purge", correct: false }
        ],
        rationale: "Blacklisting in /etc/modprobe.d/ prevents loading after root is mounted, and rebuilding the initrd with 'dracut --force' ensures the blacklist is also respected during early boot."
    },
    {
        type: "MULTI",
        text: "Which hardware details can be inspected using 'dmidecode'? (Select 3 options)",
        options: [
            { text: "BIOS vendor and release date", correct: true },
            { text: "System manufacturer, product name, and serial number", correct: true },
            { text: "Physical memory array maximum capacity and populated DIMM slots", correct: true },
            { text: "Active Linux kernel module dependency tree", correct: false },
            { text: "Real-time disk IOPS and latency metrics", correct: false }
        ],
        rationale: "dmidecode reads static SMBIOS/DMI firmware tables containing BIOS, system, chassis, processor, and memory hardware inventory data."
    },
    {
        type: "MULTI",
        text: "Which statements are true regarding the udev subsystem (systemd-udevd) on SLES 15? (Select 2 options)",
        options: [
            { text: "It dynamically creates and removes device nodes under /dev based on kernel uevents", correct: true },
            { text: "It can trigger automatic kernel module loading by matching modalias strings", correct: true },
            { text: "It replaces the Linux kernel scheduler for hardware interrupts", correct: false },
            { text: "It stores persistent device nodes on the /boot partition", correct: false }
        ],
        rationale: "systemd-udevd manages /dev device nodes dynamically in response to kernel uevents, applies permissions/symlinks via rules, and invokes modprobe using hardware modalias attributes."
    },
    {
        type: "MULTI",
        text: "Which files inside /proc provide low-level hardware resource mappings on a Linux system? (Select 2 options)",
        options: [
            { text: "/proc/ioports", correct: true },
            { text: "/proc/iomem", correct: true },
            { text: "/proc/sysconfig", correct: false },
            { text: "/proc/modprobe", correct: false }
        ],
        rationale: "/proc/ioports lists registered I/O port regions used by hardware devices, and /proc/iomem displays the current system memory map for RAM and memory-mapped I/O devices."
    },
    {
        type: "MULTI",
        text: "Which options are valid when running 'hwinfo' to query specific hardware classes on SLES 15? (Select 2 options)",
        options: [
            { text: "hwinfo --disk", correct: true },
            { text: "hwinfo --netcard", correct: true },
            { text: "hwinfo --modprobe", correct: false },
            { text: "hwinfo --udev-rules", correct: false }
        ],
        rationale: "hwinfo supports class-specific flags such as --disk, --netcard, --cpu, --memory, --pci, --usb, and --block to narrow hardware detection output."
    },
    {
        type: "FILL",
        text: "Enter the exact command to display a concise summary of all detected network cards using the SUSE hwinfo utility.",
        answer: "hwinfo --netcard --short",
        validAnswers: [
            "hwinfo --netcard --short",
            "hwinfo --short --netcard"
        ],
        rationale: "Combining '--netcard' with '--short' in hwinfo prints a brief, readable summary of all detected network interfaces and their driver/device descriptions."
    },
    {
        type: "FILL",
        text: "Enter the exact command to list all PCI devices with both numeric vendor/device IDs and human-readable names.",
        answer: "lspci -nn",
        validAnswers: [
            "lspci -nn"
        ],
        rationale: "'lspci -nn' displays both the text description and the bracketed hexadecimal [vendor:device] IDs, which are critical when identifying exact driver support."
    },
    {
        type: "FILL",
        text: "Enter the exact command to list all currently loaded kernel modules along with their sizes and reference counts.",
        answer: "lsmod",
        validAnswers: [
            "lsmod"
        ],
        rationale: "lsmod formats /proc/modules into a readable table showing Module, Size, and Used by."
    },
    {
        type: "FILL",
        text: "Enter the exact command to display only the supported parameters of the 'e1000e' kernel module using modinfo.",
        answer: "modinfo -p e1000e",
        validAnswers: [
            "modinfo -p e1000e",
            "modinfo --parameters e1000e",
            "modinfo -F parm e1000e"
        ],
        rationale: "'modinfo -p <module>' (or '--parameters') prints only the configurable parameters accepted by that kernel module."
    },
    {
        type: "FILL",
        text: "Enter the exact directory path where administrator-created persistent udev rules must be placed on SLES 15.",
        answer: "/etc/udev/rules.d",
        validAnswers: [
            "/etc/udev/rules.d",
            "/etc/udev/rules.d/"
        ],
        rationale: "Custom persistent udev rule files (*.rules) are stored in /etc/udev/rules.d/ so they override vendor defaults in /usr/lib/udev/rules.d/."
    },
    {
        type: "FILL",
        text: "Enter the exact command to regenerate kernel module dependency files (modules.dep) for the currently running kernel.",
        answer: "depmod -a",
        validAnswers: [
            "depmod -a",
            "depmod"
        ],
        rationale: "'depmod -a' scans /lib/modules/$(uname -r)/ and rebuilds modules.dep and associated binary map files used by modprobe."
    },
    {
        type: "FILL",
        text: "Enter the exact directory path used by systemd to automatically load listed kernel modules at boot time.",
        answer: "/etc/modules-load.d",
        validAnswers: [
            "/etc/modules-load.d",
            "/etc/modules-load.d/"
        ],
        rationale: "Configuration files in /etc/modules-load.d/*.conf instruct systemd-modules-load.service to load specific kernel modules during system startup."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to permanently blacklist a storage kernel module that is currently loaded in the initrd on SLES 15.",
        items: [
            "Reboot the system and verify with lsmod that the module is not loaded",
            "Create a .conf file in /etc/modprobe.d/ containing blacklist and install /bin/true directives",
            "Regenerate the initial RAM disk with dracut --force",
            "Identify the exact kernel module name bound to the device using lspci -k or lsmod"
        ],
        correct: [
            "Identify the exact kernel module name bound to the device using lspci -k or lsmod",
            "Create a .conf file in /etc/modprobe.d/ containing blacklist and install /bin/true directives",
            "Regenerate the initial RAM disk with dracut --force",
            "Reboot the system and verify with lsmod that the module is not loaded"
        ],
        rationale: "First identify the exact module name, then configure the blacklist in /etc/modprobe.d/, rebuild the initrd with dracut so early boot honors the blacklist, and finally reboot and verify with lsmod."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to create and activate a custom persistent udev symlink rule for a block device.",
        items: [
            "Reload the udev rules database with udevadm control --reload-rules",
            "Inspect device attributes using udevadm info -a -n /dev/sdb",
            "Replay uevents using udevadm trigger and verify the symlink in /dev",
            "Create a custom rule file in /etc/udev/rules.d/ using matching ATTRS{} and SYMLINK+="
        ],
        correct: [
            "Inspect device attributes using udevadm info -a -n /dev/sdb",
            "Create a custom rule file in /etc/udev/rules.d/ using matching ATTRS{} and SYMLINK+=",
            "Reload the udev rules database with udevadm control --reload-rules",
            "Replay uevents using udevadm trigger and verify the symlink in /dev"
        ],
        rationale: "You first gather unique sysfs attributes with udevadm info, write the rule into /etc/udev/rules.d/, reload rules in systemd-udevd, and trigger uevents to apply and verify the symlink."
    },
    {
        type: "ORDER",
        text: "Arrange the hardware detection and driver binding lifecycle in the correct chronological order when a new hotplug PCI or USB device is connected.",
        items: [
            "udev creates the corresponding device node under /dev and applies custom rules",
            "The Linux kernel detects the device on the bus and emits a uevent with its modalias",
            "systemd-udevd receives the uevent and invokes modprobe to load the matching kernel module",
            "The loaded driver initializes the hardware and registers it in /sys"
        ],
        correct: [
            "The Linux kernel detects the device on the bus and emits a uevent with its modalias",
            "systemd-udevd receives the uevent and invokes modprobe to load the matching kernel module",
            "The loaded driver initializes the hardware and registers it in /sys",
            "udev creates the corresponding device node under /dev and applies custom rules"
        ],
        rationale: "Upon hotplug, the kernel detects the hardware and emits a uevent; systemd-udevd invokes modprobe via modalias; the driver initializes the device in sysfs; and udev creates the /dev node according to its rules."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to manually install a compiled out-of-tree kernel module (.ko) and load it with dependency resolution.",
        items: [
            "Load the module by name using modprobe",
            "Copy the compiled .ko file into /lib/modules/$(uname -r)/extra/",
            "Verify the module is active using lsmod and check dmesg for errors",
            "Rebuild module dependency maps using depmod -a"
        ],
        correct: [
            "Copy the compiled .ko file into /lib/modules/$(uname -r)/extra/",
            "Rebuild module dependency maps using depmod -a",
            "Load the module by name using modprobe",
            "Verify the module is active using lsmod and check dmesg for errors"
        ],
        rationale: "After placing the .ko file in /lib/modules/$(uname -r)/extra/, depmod -a updates modules.dep so modprobe can resolve dependencies and load it, followed by verification with lsmod and dmesg."
    },
    {
        type: "MATCHING",
        text: "Match each hardware inspection utility to its primary function on SLES 15.",
        pairs: [
            { term: "dmidecode", def: "Extracts BIOS, chassis, processor, and DIMM inventory from SMBIOS tables" },
            { term: "lspci", def: "Lists PCI bus devices, numeric vendor/device IDs, and bound kernel drivers" },
            { term: "lsusb", def: "Displays connected USB buses, hubs, devices, and USB topology trees" },
            { term: "hwinfo", def: "SUSE libhd-based probing tool supporting class filters and short hardware summaries" }
        ],
        rationale: "dmidecode reads SMBIOS/DMI firmware tables, lspci enumerates PCI devices, lsusb enumerates USB devices, and hwinfo is SUSE's comprehensive hardware discovery tool."
    },
    {
        type: "MATCHING",
        text: "Match each kernel module management utility to its exact role.",
        pairs: [
            { term: "modprobe", def: "Loads or removes kernel modules while automatically resolving dependencies" },
            { term: "insmod", def: "Inserts a single kernel module file by path without dependency resolution" },
            { term: "modinfo", def: "Displays metadata, parameters, aliases, and license details of a kernel module" },
            { term: "depmod", def: "Analyzes module symbols and generates modules.dep and alias map files" }
        ],
        rationale: "modprobe handles dependency-aware loading/unloading, insmod performs raw single-file insertion, modinfo inspects ELF module metadata, and depmod generates dependency maps."
    },
    {
        type: "MATCHING",
        text: "Match each system path to its specific role in hardware and driver management.",
        pairs: [
            { term: "/etc/modprobe.d/", def: "Stores persistent module options, aliases, and blacklist directives" },
            { term: "/etc/modules-load.d/", def: "Lists kernel modules to be loaded automatically by systemd at boot" },
            { term: "/etc/udev/rules.d/", def: "Contains administrator-defined persistent udev device rules" },
            { term: "/sys/module/", def: "Exposes runtime status and parameter values of currently loaded modules" }
        ],
        rationale: "/etc/modprobe.d/ configures module options/blacklists, /etc/modules-load.d/ defines boot-time module loading, /etc/udev/rules.d/ stores custom udev rules, and /sys/module/ exposes live module state."
    },
    {
        type: "MATCHING",
        text: "Match each udevadm subcommand to the administrative task it performs.",
        pairs: [
            { term: "udevadm info", def: "Queries the udev database and walks sysfs attributes for a device" },
            { term: "udevadm monitor", def: "Displays kernel uevents and udev processing events in real time" },
            { term: "udevadm trigger", def: "Requests the kernel to replay uevents for already connected devices" },
            { term: "udevadm settle", def: "Waits until the udev event queue is empty before returning" }
        ],
        rationale: "udevadm info inspects attributes, monitor watches live events, trigger replays uevents for existing devices, and settle blocks until pending udev events finish processing."
    }
]);
