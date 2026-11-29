// =============================================================================
// SECTION 3: VM LIFECYCLE, TEMPLATES & CLOUD-INIT
// =============================================================================
// [Topic Overview]
// This section covers the end-to-end management of Virtual Machines in SUSE
// Virtualization (Harvester HCI), including VM Images, resource allocation,
// templates, Cloud-Init automation, console access, hot-plugging, hardware
// passthrough, and daily VM lifecycle operations.
// -----------------------------------------------------------------------------
//
// * VM Images & Storage Backing
//   - Uploading via URL or local file, qcow2/raw/ISO formats, Longhorn caching
//
// * Virtual Machine Creation & Compute Tuning
//   - CPU/Memory allocation, CPU pinning, Hugepages, RunStrategy, Boot Order,
//     BIOS vs UEFI/Secure Boot
//
// * VM Templates & Template Versions
//   - Reusable VM definitions, default version management, built-in templates
//
// * Cloud-Init Automation
//   - User Data & Network Data YAML, SSH keys, packages, runcmd, qemu-guest-agent
//
// * Console Access & Troubleshooting
//   - VNC and Serial Console via Harvester UI and virtctl
//
// * Hot-Plugging & Hardware Passthrough
//   - Hot-plugging volumes and NICs, PCI/GPU/USB passthrough, IOMMU
//
// * VM Lifecycle Operations
//   - Start, Stop, Restart, Pause, Unpause, Clone, Delete, VM vs VMI
//
// =============================================================================
window.loadTopic("VM Lifecycle, Templates & Cloud-Init", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "When you upload a QCOW2 cloud image to SUSE Virtualization (Harvester) via the Images page, how does Harvester store and prepare the image for VM provisioning?",
        options: [
            { text: "Harvester downloads or ingests the image and stores it as a Longhorn backing image so VM root volumes can be provisioned rapidly from it", correct: true },
            { text: "Harvester extracts the QCOW2 file directly into /var/lib/libvirt/images on every cluster node", correct: false },
            { text: "Harvester converts the image into a container image and pushes it to the local Docker registry", correct: false },
            { text: "Harvester keeps the image only in etcd as a compressed ConfigMap object", correct: false }
        ],
        rationale: "Harvester stores uploaded VM images as Longhorn BackingImage resources. When a VM is created from that image, Longhorn clones the backing image into a new PVC/volume, accelerating provisioning and deduplicating base image data."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes Custom Resource Definition (CRD) represents an uploaded VM operating system image in Harvester?",
        options: [
            { text: "VirtualMachineImage (harvesterhci.io)", correct: true },
            { text: "VirtualMachineDiskImage (kubevirt.io)", correct: false },
            { text: "PersistentVolumeImage (longhorn.io)", correct: false },
            { text: "OperatingSystemImage (cattle.io)", correct: false }
        ],
        rationale: "Harvester manages VM images through the VirtualMachineImage CRD in the harvesterhci.io API group, which coordinates with Longhorn BackingImage resources under the hood."
    },
    {
        type: "SINGLE",
        text: "You need to deploy a Windows Server VM from an installation ISO in Harvester. Which disk bus type should you select for the CD-ROM ISO volume during initial installation to ensure broad compatibility before VirtIO drivers are loaded?",
        options: [
            { text: "SATA", correct: true },
            { text: "VirtIO", correct: false },
            { text: "NVMe", correct: false },
            { text: "iSCSI", correct: false }
        ],
        rationale: "Windows installation media does not include VirtIO drivers out of the box. Attaching the installation ISO (and optionally the VirtIO driver ISO) on a SATA bus ensures the Windows installer can read the optical media immediately."
    },
    {
        type: "SINGLE",
        text: "In Harvester, what is the primary difference between a VirtualMachine (VM) object and a VirtualMachineInstance (VMI) object?",
        options: [
            { text: "A VM defines the persistent desired state and configuration, whereas a VMI represents a currently running instance of that VM", correct: true },
            { text: "A VM runs on Linux nodes only, whereas a VMI runs on Windows worker nodes", correct: false },
            { text: "A VM is used for templates, whereas a VMI is used exclusively for cloned snapshots", correct: false },
            { text: "A VM is managed by Longhorn, whereas a VMI is managed by Rancher Fleet", correct: false }
        ],
        rationale: "In KubeVirt (the virtualization engine inside Harvester), a VirtualMachine is a declarative resource defining persistent configuration and RunStrategy, while a VirtualMachineInstance represents the active, running execution backed by a virt-launcher pod."
    },
    {
        type: "SINGLE",
        text: "Which RunStrategy setting ensures that a Harvester VM automatically restarts if the guest crashes or exits with a non-zero status, but remains stopped if an administrator gracefully shuts it down from inside the guest OS?",
        options: [
            { text: "RerunOnFailure", correct: true },
            { text: "Always", correct: false },
            { text: "Manual", correct: false },
            { text: "Halted", correct: false }
        ],
        rationale: "RerunOnFailure instructs KubeVirt to recreate the VMI if it fails unexpectedly, while respecting a clean guest-initiated shutdown (exit code 0). Always restarts the VM even after a graceful OS shutdown."
    },
    {
        type: "SINGLE",
        text: "An administrator configures a critical database VM with RunStrategy set to Always. What happens if someone runs 'shutdown -h now' inside the guest operating system?",
        options: [
            { text: "KubeVirt detects the VMI stopped and automatically boots a new VMI to keep the VM running", correct: true },
            { text: "The VM remains in the Stopped state until manually started from the Harvester UI", correct: false },
            { text: "The VM enters the Paused state and preserves RAM contents on disk", correct: false },
            { text: "The VM object and its attached Longhorn volumes are deleted automatically", correct: false }
        ],
        rationale: "With RunStrategy: Always, the KubeVirt virt-controller ensures a running VMI always exists for the VM. Even a clean shutdown inside the guest triggers an automatic restart."
    },
    {
        type: "SINGLE",
        text: "Which RunStrategy value is applied when you stop a VM through the Harvester UI?",
        options: [
            { text: "Halted", correct: true },
            { text: "Paused", correct: false },
            { text: "RerunOnFailure", correct: false },
            { text: "Once", correct: false }
        ],
        rationale: "Stopping a VM from the Harvester UI sets its RunStrategy to Halted, which terminates the running VMI and prevents the controller from starting it again until the user starts the VM."
    },
    {
        type: "SINGLE",
        text: "You are configuring a latency-sensitive telecom workload in Harvester and enable Dedicated CPU Placement (CPU pinning). What Kubernetes/KubeVirt requirement must be met for CPU pinning to work properly?",
        options: [
            { text: "The host kubelet must have the CPU Manager static policy enabled and the VM must request integer CPU values with Guaranteed QoS", correct: true },
            { text: "The VM must use the Halted RunStrategy and disable VirtIO networking", correct: false },
            { text: "All Longhorn volumes attached to the VM must use dataLocality set to disabled", correct: false },
            { text: "The guest OS must boot in Legacy BIOS mode instead of UEFI", correct: false }
        ],
        rationale: "Dedicated CPU placement relies on the Kubernetes CPU Manager static policy on the host and integer CPU requests/limits (Guaranteed QoS) so each vCPU thread is pinned exclusively to a physical host CPU core."
    },
    {
        type: "SINGLE",
        text: "Why would an administrator enable Hugepages (for example, 2Mi or 1Gi pages) for a memory-intensive Virtual Machine in Harvester?",
        options: [
            { text: "To reduce Translation Lookaside Buffer (TLB) misses and page table overhead, improving memory access performance", correct: true },
            { text: "To allow the VM to overcommit RAM beyond the physical memory capacity of the host", correct: false },
            { text: "To enable automatic disk compression on Longhorn volumes", correct: false },
            { text: "To allow VNC console connections without TLS encryption", correct: false }
        ],
        rationale: "Hugepages map larger contiguous memory regions per page table entry, dramatically reducing TLB misses and memory management overhead for high-performance VMs such as databases and NFV workloads."
    },
    {
        type: "SINGLE",
        text: "You need to install Windows 11 on a Harvester VM, which requires UEFI firmware, Secure Boot, and a Trusted Platform Module. Which features must be enabled in the Harvester VM Advanced Options?",
        options: [
            { text: "Booting in EFI mode, Enable Secure Boot, and Enable TPM", correct: true },
            { text: "Legacy BIOS mode, Enable Serial Console, and CPU Pinning", correct: false },
            { text: "Booting in EFI mode, Disable VirtIO, and Enable Hugepages", correct: false },
            { text: "Enable TPM only, as Harvester automatically forces Secure Boot on all VMs", correct: false }
        ],
        rationale: "Windows 11 enforces UEFI with Secure Boot and TPM 2.0. Harvester supports all three via OVMF UEFI firmware, Secure Boot (which uses SMM), and an emulated vTPM device (swtpm)."
    },
    {
        type: "SINGLE",
        text: "When installing an operating system from an ISO attached alongside an empty root disk, how do you control which device the VM attempts to boot from first in Harvester?",
        options: [
            { text: "Assign a lower Boot Order number (such as 1) to the desired primary boot volume in the Volumes tab", correct: true },
            { text: "Rename the PVC alphabetically so the ISO volume appears first in Kubernetes", correct: false },
            { text: "Set the RunStrategy to BootISO in the YAML specification", correct: false },
            { text: "Detach all non-boot disks permanently before powering on the VM", correct: false }
        ],
        rationale: "Harvester exposes the KubeVirt bootOrder field per volume (and network interface for PXE). Lower integers have higher boot priority, so setting bootOrder: 1 on the CD-ROM boots the installer first."
    },
    {
        type: "SINGLE",
        text: "In Harvester, what happens when you create a new version of an existing VM Template?",
        options: [
            { text: "A new VirtualMachineTemplateVersion resource is created while previous versions remain preserved, and you can optionally set the new version as the default", correct: true },
            { text: "All existing VMs previously deployed from that template are immediately rebooted and overwritten", correct: false },
            { text: "The previous template version is permanently deleted from the cluster", correct: false },
            { text: "The template is converted into a read-only Longhorn snapshot", correct: false }
        ],
        rationale: "VM Templates in Harvester are versioned using VirtualMachineTemplateVersion CRDs. Existing VMs are unaffected by new template versions, and administrators can designate any version as the default for future deployments."
    },
    {
        type: "SINGLE",
        text: "Which built-in VM template provided by Harvester is preconfigured with UEFI, TPM, and SATA/VirtIO settings tailored for Microsoft Windows installations?",
        options: [
            { text: "windows-iso-image-base-template", correct: true },
            { text: "sles-minimal-cloud-template", correct: false },
            { text: "raw-image-base-template", correct: false },
            { text: "kubevirt-default-bios-template", correct: false }
        ],
        rationale: "Harvester ships with built-in base templates including iso-image-base-template, raw-image-base-template, and windows-iso-image-base-template to streamline common provisioning scenarios."
    },
    {
        type: "SINGLE",
        text: "In a Cloud-Init User Data configuration for a SLES 15 VM in Harvester, which mandatory first line must appear at the very top of the YAML payload so cloud-init recognizes it as a cloud-config document?",
        options: [
            { text: "#cloud-config", correct: true },
            { text: "#!/bin/cloud-init", correct: false },
            { text: "apiVersion: cloud-init/v1", correct: false },
            { text: "---cloud-config", correct: false }
        ],
        rationale: "Cloud-Init inspects the first line of the user data payload; #cloud-config tells the cloud-init parser to interpret the content as YAML cloud-config directives rather than a shell script."
    },
    {
        type: "SINGLE",
        text: "How does Harvester deliver Cloud-Init User Data and Network Data to a guest Virtual Machine at boot time?",
        options: [
            { text: "By attaching a virtual NoCloud configuration drive (ISO) populated from a Kubernetes Secret", correct: true },
            { text: "By injecting environment variables directly into the guest Linux kernel command line", correct: false },
            { text: "By connecting over SSH from the Harvester management pod into the guest before login", correct: false },
            { text: "By writing files into the Longhorn backing image before cloning", correct: false }
        ],
        rationale: "Harvester stores Cloud-Init User Data and Network Data in a Kubernetes Secret and attaches it to the VM via KubeVirt's cloudInitNoCloud volume source, which presents a virtual ISO (cidata) to the guest."
    },
    {
        type: "SINGLE",
        text: "Why is installing and enabling qemu-guest-agent inside Harvester VMs considered a critical best practice?",
        options: [
            { text: "It reports guest IP addresses and OS info to the Harvester UI, enables graceful guest shutdown/reboot, and quiesces filesystems during snapshots and backups", correct: true },
            { text: "It replaces the Linux kernel inside the guest with a paravirtualized KVM microkernel", correct: false },
            { text: "It is required to mount the root filesystem during initial BIOS POST", correct: false },
            { text: "It encrypts all East-West VLAN traffic between VMs using IPsec", correct: false }
        ],
        rationale: "qemu-guest-agent communicates with the host QEMU process over a virtio-serial channel to report live guest IP addresses, perform clean ACPI/OS shutdowns, and freeze/thaw filesystems for application-consistent snapshots and backups."
    },
    {
        type: "SINGLE",
        text: "You configured a static IP address using Cloud-Init Network Data for a SLES 15 cloud image, but after booting, the VM still requests a DHCP lease. Which Network Data format version is standard for netplan/wicked/NetworkManager cloud-init configurations?",
        options: [
            { text: "version: 2 (or version: 1) with an explicit ethernets/config block matching the guest interface name or MAC address", correct: true },
            { text: "version: 4 using Kubernetes Ingress YAML syntax", correct: false },
            { text: "version: 0 using /etc/hosts key-value pairs", correct: false },
            { text: "Cloud-Init Network Data does not support static IP configuration in Harvester", correct: false }
        ],
        rationale: "Cloud-Init Network Data requires either version: 1 (config list) or version: 2 (Netplan-style ethernets block) accurately matching the guest NIC name (e.g., eth0/enp1s0) or MAC address; syntax errors or mismatched interface names cause fallback to DHCP."
    },
    {
        type: "SINGLE",
        text: "Where in the Harvester UI can you pre-register reusable public SSH keys so users can select them from a dropdown when creating VMs?",
        options: [
            { text: "Advanced -> SSH Keys", correct: true },
            { text: "Virtual Machines -> Cloud-Init Secrets", correct: false },
            { text: "Hosts -> Authorized Keys", correct: false },
            { text: "Volumes -> Key Management", correct: false }
        ],
        rationale: "Harvester provides a dedicated SSH Keys resource (KeyPair CRD) under Advanced -> SSH Keys. Selecting a registered SSH key during VM creation automatically injects it into the VM's Cloud-Init User Data."
    },
    {
        type: "SINGLE",
        text: "What happens if you select an SSH key in the Harvester VM creation wizard AND also provide custom Cloud-Init User Data that defines an ssh_authorized_keys list?",
        options: [
            { text: "Harvester merges the selected SSH key into the generated Cloud-Init User Data so SSH access is provisioned", correct: true },
            { text: "Harvester rejects the VM creation with an HTTP 409 Conflict error", correct: false },
            { text: "Harvester strips all custom Cloud-Init User Data and only applies the SSH key", correct: false },
            { text: "The VM boots without any Cloud-Init volume attached", correct: false }
        ],
        rationale: "The Harvester UI automatically injects the selected KeyPair public key into the ssh_authorized_keys section of the Cloud-Init User Data YAML alongside any additional keys or directives you specify."
    },
    {
        type: "SINGLE",
        text: "When troubleshooting a Linux VM in Harvester that fails to boot into a graphical desktop, you open the Serial Console from the UI, but the screen remains completely blank. What is the most likely cause?",
        options: [
            { text: "The guest OS bootloader does not have a serial console kernel parameter (such as console=ttyS0) configured", correct: true },
            { text: "Serial Console only works for Windows VMs with VirtIO GPU drivers", correct: false },
            { text: "Longhorn replicas are degraded and blocking TTY allocation", correct: false },
            { text: "VNC must be open simultaneously for Serial Console output to appear", correct: false }
        ],
        rationale: "Unlike VNC (which reads the virtual framebuffer), the Serial Console attaches to the emulated COM1/ttyS0 port. The guest kernel and getty service must be configured to output to ttyS0 (e.g., console=ttyS0,115200n8)."
    },
    {
        type: "SINGLE",
        text: "Which key difference distinguishes the VNC Console from the Serial Console in Harvester?",
        options: [
            { text: "VNC provides graphical framebuffer access including BIOS/UEFI menus and desktop GUIs, while Serial Console provides text-only terminal access with easy copy/paste", correct: true },
            { text: "VNC requires qemu-guest-agent to be running, while Serial Console does not", correct: false },
            { text: "Serial Console supports graphical X11 forwarding, while VNC is strictly command-line only", correct: false },
            { text: "VNC only works over SSH tunnels, while Serial Console requires an external RDP gateway", correct: false }
        ],
        rationale: "VNC renders the virtual display adapter (VGA/VirtIO-GPU), making it ideal for OS installers, UEFI setup, and GUIs. Serial Console streams text over ttyS0, offering lightweight CLI interaction and seamless clipboard copy/paste."
    },
    {
        type: "SINGLE",
        text: "Which command-line utility from the KubeVirt ecosystem allows an administrator to connect to a Harvester VM's serial console or VNC directly from a workstation with kubeconfig access?",
        options: [
            { text: "virtctl", correct: true },
            { text: "virsh-k8s", correct: false },
            { text: "longhornctl", correct: false },
            { text: "harvester-vnc", correct: false }
        ],
        rationale: "virtctl is the official KubeVirt CLI tool. Administrators can run 'virtctl console <vm-name>' for serial access or 'virtctl vnc <vm-name>' for graphical VNC access."
    },
    {
        type: "SINGLE",
        text: "You need to add a new 200 GiB data disk to a production Linux VM in Harvester without rebooting it. Which operation accomplishes this?",
        options: [
            { text: "Use the Add Volume (hot-plug) action on the running VM to attach an existing Longhorn volume over the SCSI bus", correct: true },
            { text: "Edit the VM's root disk size in the template and click Soft Reboot", correct: false },
            { text: "Create a new VirtualMachineImage and mount it as a read-only ISO", correct: false },
            { text: "Pause the VM, manually edit /etc/fstab on the host node, and unpause", correct: false }
        ],
        rationale: "Harvester supports hot-plugging existing Longhorn volumes to running VMs using the Add Volume action (backed by KubeVirt hotplug volumes over virtio-scsi), making the new block device immediately visible inside the guest without downtime."
    },
    {
        type: "SINGLE",
        text: "When hot-plugging a volume into a running Harvester VM, which disk bus is used by KubeVirt to attach the hot-plugged volume?",
        options: [
            { text: "SCSI (virtio-scsi)", correct: true },
            { text: "IDE", correct: false },
            { text: "Floppy", correct: false },
            { text: "SATA", correct: false }
        ],
        rationale: "KubeVirt hot-plugs volumes using a virtio-scsi controller because SCSI natively supports dynamic device attachment and detachment on running VMs."
    },
    {
        type: "SINGLE",
        text: "Before hot-unplugging (detaching) a hot-plugged data volume from a running Linux VM in Harvester, what action should you perform inside the guest OS first?",
        options: [
            { text: "Unmount the filesystem and flush any pending writes to prevent filesystem corruption", correct: true },
            { text: "Stop the qemu-guest-agent daemon", correct: false },
            { text: "Delete the partition table using fdisk", correct: false },
            { text: "Disable the eth0 network interface", correct: false }
        ],
        rationale: "Hot-unplugging a mounted block device simulates a sudden physical drive removal and can corrupt dirty buffers. Always unmount the filesystem (and deactivate LVM/RAID if used) inside the guest before detaching the volume."
    },
    {
        type: "SINGLE",
        text: "Which Harvester addon must be enabled to discover and pass through host PCI devices (such as GPUs or physical NICs) directly to Virtual Machines?",
        options: [
            { text: "pcidevices-controller", correct: true },
            { text: "rancher-monitoring", correct: false },
            { text: "vm-import-controller", correct: false },
            { text: "nvidia-driver-toolkit", correct: false }
        ],
        rationale: "The pcidevices-controller addon discovers IOMMU-capable PCI devices on Harvester nodes, binds selected devices to the vfio-pci driver, and exposes them as allocatable resources for VM PCI passthrough."
    },
    {
        type: "SINGLE",
        text: "What hardware and BIOS/UEFI prerequisite must be enabled on a Harvester physical node before PCI or GPU passthrough can function?",
        options: [
            { text: "Hardware IOMMU support (Intel VT-d or AMD-Vi) enabled in BIOS/UEFI and in the host kernel parameters", correct: true },
            { text: "Secure Boot disabled on all guest VMs", correct: false },
            { text: "Hyper-Threading disabled on all host CPU cores", correct: false },
            { text: "A minimum of 100 Gbps InfiniBand networking on the management interface", correct: false }
        ],
        rationale: "PCI passthrough relies on IOMMU (Intel VT-d or AMD-Vi) to isolate DMA memory spaces per device group and safely map physical PCI devices into a VM's address space via VFIO."
    },
    {
        type: "SINGLE",
        text: "When a host PCI device is enabled for passthrough in Harvester, which Linux kernel driver binds to the device on the Harvester host node to isolate it from the host OS?",
        options: [
            { text: "vfio-pci", correct: true },
            { text: "virtio-net", correct: false },
            { text: "nouveau", correct: false },
            { text: "igb_uio", correct: false }
        ],
        rationale: "The pcidevices-controller binds passthrough-enabled PCI devices to the vfio-pci kernel driver so the host OS releases control and QEMU/KVM can safely assign the device to a VM."
    },
    {
        type: "SINGLE",
        text: "What is a key operational limitation of a Harvester VM that has a physical PCI or USB device passed through to it?",
        options: [
            { text: "The VM cannot be live-migrated to another Harvester host while the passthrough device is attached", correct: true },
            { text: "The VM cannot use Longhorn replicated storage for its root disk", correct: false },
            { text: "The VM cannot access the management network or VLAN networks", correct: false },
            { text: "The VM cannot use Cloud-Init for initial provisioning", correct: false }
        ],
        rationale: "Because the VM directly controls a physical PCI or USB device bound to a specific host node, live migration to another node is not possible while the passthrough device is attached."
    },
    {
        type: "SINGLE",
        text: "What happens to a running VM's memory state and CPU execution when you click 'Pause' on a VM in the Harvester UI?",
        options: [
            { text: "Guest vCPU execution is frozen while the VM's RAM remains allocated in the virt-launcher pod on the host", correct: true },
            { text: "The VM's RAM is written to a Longhorn snapshot and the virt-launcher pod is terminated", correct: false },
            { text: "The guest OS receives an ACPI shutdown signal and powers off cleanly", correct: false },
            { text: "The VM is automatically migrated to the least-loaded node in the cluster", correct: false }
        ],
        rationale: "Pausing a VM suspends vCPU execution inside QEMU while keeping the virt-launcher pod and memory footprint intact on the host, allowing near-instant resumption via Unpause."
    },
    {
        type: "SINGLE",
        text: "You want to create an exact copy of an existing VM (including its disks and configuration) in Harvester to test an application upgrade. Which lifecycle operation should you use?",
        options: [
            { text: "Clone", correct: true },
            { text: "Migrate", correct: false },
            { text: "Soft Reboot", correct: false },
            { text: "Export Image", correct: false }
        ],
        rationale: "The Clone action creates a new VM with cloned copies of the source VM's Longhorn volumes and configuration (with regenerated MAC addresses/identities), ideal for testing upgrades without affecting production."
    },
    {
        type: "SINGLE",
        text: "When deleting a Virtual Machine from the Harvester UI, what option is presented regarding the VM's attached Longhorn volumes?",
        options: [
            { text: "You can select which attached volumes to delete along with the VM and which volumes to retain as standalone PVCs", correct: true },
            { text: "All attached volumes are always retained permanently and must be deleted via kubectl", correct: false },
            { text: "All attached volumes are unconditionally wiped without confirmation", correct: false },
            { text: "Volumes are automatically converted into VirtualMachineImage resources upon VM deletion", correct: false }
        ],
        rationale: "Harvester's Delete VM dialog displays checkboxes for each attached volume, letting administrators choose whether to delete the underlying PVCs/Longhorn volumes or keep them for later attachment to another VM."
    },
    {
        type: "SINGLE",
        text: "What is the difference between 'Restart' and 'Soft Reboot' for a running VM in Harvester?",
        options: [
            { text: "Restart terminates and recreates the VMI pod (hard power cycle), while Soft Reboot sends a guest-agent reboot command so the OS reboots cleanly inside the existing VMI", correct: true },
            { text: "Restart requires qemu-guest-agent, while Soft Reboot kills the QEMU process with SIGKILL", correct: false },
            { text: "Soft Reboot deletes all ephemeral disks, while Restart preserves them", correct: false },
            { text: "There is no difference; both actions perform an identical ACPI reset", correct: false }
        ],
        rationale: "Soft Reboot relies on qemu-guest-agent to trigger an orderly OS reboot within the same VMI/pod. Restart stops and recreates the VMI, applying any pending VM spec changes that require a cold restart."
    },
    {
        type: "SINGLE",
        text: "You modify the vCPU count and memory allocation of a running Harvester VM via Edit Config. When do these compute resource changes take effect by default?",
        options: [
            { text: "After the VM is restarted (the VMI is recreated with the new pod resource requests)", correct: true },
            { text: "Immediately without restarting, because Harvester hot-plugs RAM and vCPUs on all OS types by default", correct: false },
            { text: "Only after exporting the VM to a template and redeploying it", correct: false },
            { text: "Only after draining and rebooting the underlying Harvester host node", correct: false }
        ],
        rationale: "In KubeVirt/Harvester, changes to VM compute specifications like CPU and memory are saved to the VirtualMachine spec and take effect when the VMI is next restarted, creating a new virt-launcher pod with updated resources."
    },
    {
        type: "SINGLE",
        text: "When uploading a VM image to Harvester using a remote URL, which optional security field can you specify to verify the integrity of the downloaded image?",
        options: [
            { text: "SHA-512 checksum", correct: true },
            { text: "SSH private key", correct: false },
            { text: "TLS client certificate", correct: false },
            { text: "MD5 password salt", correct: false }
        ],
        rationale: "Harvester's VirtualMachineImage spec supports a checksum field (SHA-512) so Longhorn verifies the integrity of the downloaded image before marking it Ready for VM provisioning."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which VM image file formats are natively supported for upload and provisioning in SUSE Virtualization (Harvester)? (Select 3 options)",
        options: [
            { text: "QCOW2 (.qcow2)", correct: true },
            { text: "RAW (.raw / .img)", correct: true },
            { text: "ISO (.iso)", correct: true },
            { text: "OVA (.ova) directly without import controller", correct: false },
            { text: "VHDX (.vhdx) natively as a Longhorn backing image", correct: false }
        ],
        rationale: "Harvester natively supports QCOW2, RAW, and ISO images on the Images page. Formats like OVA/VMDK require conversion or the vm-import-controller."
    },
    {
        type: "MULTI",
        text: "Which methods can an administrator use to add a new VM image to a Harvester cluster? (Select 2 options)",
        options: [
            { text: "Downloading from an HTTP/HTTPS URL", correct: true },
            { text: "Uploading a local image file from the administrator's workstation via the web UI", correct: true },
            { text: "Pulling directly from a Docker Hub OCI registry as a BackingImage", correct: false },
            { text: "Copying the file via SCP into /etc/harvester/images on a single node", correct: false }
        ],
        rationale: "Harvester supports creating VirtualMachineImage resources either by specifying a remote HTTP/HTTPS URL (download) or by uploading a local file directly through the browser."
    },
    {
        type: "MULTI",
        text: "Which tasks can be automated using Cloud-Init User Data during the first boot of a Linux VM in Harvester? (Select 3 options)",
        options: [
            { text: "Installing packages such as qemu-guest-agent via the packages directive", correct: true },
            { text: "Creating local user accounts and injecting SSH public keys", correct: true },
            { text: "Executing custom shell commands via the runcmd directive", correct: true },
            { text: "Enabling Intel VT-d in the physical Harvester server BIOS", correct: false },
            { text: "Expanding the physical NVMe drive capacity on the Harvester host", correct: false }
        ],
        rationale: "Cloud-Init User Data handles guest-level first-boot provisioning, including package installation (packages), user/SSH key setup (users, ssh_authorized_keys), and arbitrary post-boot scripts (runcmd)."
    },
    {
        type: "MULTI",
        text: "Which statements accurately describe VM Templates in SUSE Virtualization (Harvester)? (Select 2 options)",
        options: [
            { text: "A single VM Template can maintain multiple versioned configurations via VirtualMachineTemplateVersion objects", correct: true },
            { text: "Templates can predefine CPU, memory, volumes, network interfaces, and Cloud-Init User Data/Network Data", correct: true },
            { text: "Updating the default version of a template automatically reconfigures all previously created VMs", correct: false },
            { text: "Templates can only be created in the harvester-system namespace", correct: false }
        ],
        rationale: "Harvester VM Templates encapsulate reusable compute, storage, network, and Cloud-Init definitions with full version history. Existing VMs are decoupled from future template version updates."
    },
    {
        type: "MULTI",
        text: "Which two capabilities require qemu-guest-agent to be installed and running inside a Harvester VM? (Select 2 options)",
        options: [
            { text: "Displaying the guest OS's dynamically assigned IP address on the Harvester VM overview page", correct: true },
            { text: "Performing filesystem freeze/thaw (quiescing) for consistent VM backups and snapshots", correct: true },
            { text: "Booting the VM into the UEFI firmware setup menu", correct: false },
            { text: "Attaching a VNC console session from the Harvester web UI", correct: false }
        ],
        rationale: "qemu-guest-agent reports guest IP addresses, hostname, and OS details to KubeVirt/Harvester and handles filesystem quiescing (fsfreeze) during snapshots/backups. UEFI boot and VNC operate independently of the guest agent."
    },
    {
        type: "MULTI",
        text: "Which RunStrategy values are valid in a Harvester VirtualMachine specification? (Select 3 options)",
        options: [
            { text: "RerunOnFailure", correct: true },
            { text: "Always", correct: true },
            { text: "Manual", correct: true },
            { text: "AutoHeal", correct: false },
            { text: "Suspended", correct: false }
        ],
        rationale: "Valid KubeVirt/Harvester RunStrategy values include Always, RerunOnFailure, Manual, Halted, and Once. AutoHeal and Suspended are not valid RunStrategy values."
    },
    {
        type: "MULTI",
        text: "When configuring a VM for high-performance virtualization in Harvester, which two VirtIO features provide paravirtualized performance advantages over emulated legacy hardware? (Select 2 options)",
        options: [
            { text: "Using the VirtIO disk bus instead of SATA or IDE for data and root disks", correct: true },
            { text: "Using the VirtIO network interface model instead of e1000", correct: true },
            { text: "Using the Legacy BIOS firmware instead of UEFI", correct: false },
            { text: "Disabling Cloud-Init NoCloud ISO attachment", correct: false }
        ],
        rationale: "Paravirtualized VirtIO block/SCSI drivers and VirtIO network drivers bypass expensive legacy hardware emulation (IDE/SATA/e1000), delivering significantly higher IOPS, throughput, and lower CPU overhead."
    },
    {
        type: "MULTI",
        text: "Which hardware passthrough capabilities are supported in SUSE Virtualization (Harvester) when the appropriate addons and host BIOS settings are configured? (Select 3 options)",
        options: [
            { text: "Full PCI device passthrough (e.g., physical GPUs or NICs via vfio-pci)", correct: true },
            { text: "NVIDIA vGPU passthrough (sharing a physical GPU across multiple VMs via SR-IOV/vGPU)", correct: true },
            { text: "USB device passthrough from a Harvester host to a VM", correct: true },
            { text: "Live migration of a VM while a physical GPU is passed through", correct: false }
        ],
        rationale: "Harvester supports PCI passthrough, NVIDIA vGPU passthrough (via pcidevices-controller and nvidia-driver-toolkit), and USB device passthrough. However, VMs with passthrough hardware cannot be live-migrated."
    },
    {
        type: "MULTI",
        text: "What happens during a VM Clone operation in Harvester? (Select 2 options)",
        options: [
            { text: "New independent Longhorn volumes are cloned from the source VM's disks", correct: true },
            { text: "The administrator can choose whether to clone the VM's data volumes or only its configuration", correct: true },
            { text: "The source VM is automatically deleted once the clone finishes", correct: false },
            { text: "The cloned VM retains the exact same MAC address on all NICs to preserve licensing", correct: false }
        ],
        rationale: "Cloning a VM in Harvester creates a new VM with optional volume data cloning (Clone volume data checkbox). New MAC addresses are generated to avoid Layer 2 conflicts, and the source VM remains untouched."
    },
    {
        type: "MULTI",
        text: "Which two console access methods are built directly into the Harvester web UI for interacting with a running Virtual Machine? (Select 2 options)",
        options: [
            { text: "Open in Web VNC", correct: true },
            { text: "Open in Serial Console", correct: true },
            { text: "Open in Native RDP Gateway", correct: false },
            { text: "Open in SPICE HTML5 Proxy", correct: false }
        ],
        rationale: "Harvester's web UI provides built-in browser access to both Web VNC (noVNC) and Serial Console (xterm.js) for every running VM."
    },
    {
        type: "MULTI",
        text: "Which considerations apply when hot-plugging a secondary network interface (NIC) or disk to a running VM in Harvester? (Select 2 options)",
        options: [
            { text: "Hot-plugged volumes are attached over the SCSI bus and require guest OS support for virtio-scsi hot-plug", correct: true },
            { text: "Hot-plugging a secondary VLAN NIC requires the guest OS to recognize and configure the newly added network interface (e.g., via DHCP or NetworkManager)", correct: true },
            { text: "Hot-plugging a disk automatically formats it with XFS and mounts it to /mnt/data inside the guest", correct: false },
            { text: "Hot-plugging is only allowed when the VM RunStrategy is set to Halted", correct: false }
        ],
        rationale: "Hot-plugging attaches the virtual hardware dynamically to a running VM; the guest OS must still partition/format/mount new disks and bring up newly attached network interfaces."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "Enter the exact header line that must appear at the very top of a Cloud-Init User Data YAML document so cloud-init parses it as a cloud configuration.",
        answer: "#cloud-config",
        validAnswers: ["#cloud-config"],
        rationale: "The #cloud-config header at line 1 tells cloud-init to process the file as YAML cloud-config directives."
    },
    {
        type: "FILL",
        text: "What is the name of the guest daemon that must be installed inside Harvester VMs to report IP addresses, enable soft reboot, and quiesce filesystems during backups?",
        answer: "qemu-guest-agent",
        validAnswers: ["qemu-guest-agent", "qemu-ga"],
        rationale: "The qemu-guest-agent package runs inside the guest OS and communicates with QEMU on the host via a virtio-serial channel."
    },
    {
        type: "FILL",
        text: "Which RunStrategy value ensures a Harvester VM is restarted automatically on crashes but stays powered off if cleanly shut down from within the guest OS?",
        answer: "RerunOnFailure",
        validAnswers: ["RerunOnFailure", "rerunonfailure"],
        rationale: "RerunOnFailure is the default and recommended RunStrategy for most VMs because it recovers from unexpected failures without fighting intentional guest shutdowns."
    },
    {
        type: "FILL",
        text: "What is the name of the KubeVirt CLI command used to open a serial console or VNC session to a Harvester VM from an external terminal?",
        answer: "virtctl",
        validAnswers: ["virtctl"],
        rationale: "virtctl is the KubeVirt command-line tool providing subcommands such as virtctl console, virtctl vnc, virtctl start, and virtctl stop."
    },
    {
        type: "FILL",
        text: "Enter the name of the Harvester addon required to discover host PCI devices and bind them to vfio-pci for PCI/GPU passthrough.",
        answer: "pcidevices-controller",
        validAnswers: ["pcidevices-controller"],
        rationale: "The pcidevices-controller addon manages PCIDevice and PCIDeviceClaim resources in Harvester to enable PCI and GPU passthrough."
    },
    {
        type: "FILL",
        text: "Which Linux kernel driver binds to a host PCI device when it is claimed for passthrough to a Harvester VM?",
        answer: "vfio-pci",
        validAnswers: ["vfio-pci"],
        rationale: "The vfio-pci driver detaches the physical PCI device from its native host driver and exposes it safely via VFIO/IOMMU to QEMU/KVM."
    },
    {
        type: "FILL",
        text: "Which Cloud-Init User Data YAML key is used to specify a list of shell commands to execute near the end of the first boot process?",
        answer: "runcmd",
        validAnswers: ["runcmd", "runcmd:"],
        rationale: "The runcmd directive accepts a list of commands or command arrays that cloud-init executes once during the initial VM boot."
    },
    {
        type: "FILL",
        text: "Which Kubernetes Custom Resource represents a currently running instance of a Virtual Machine in Harvester/KubeVirt (provide either the full name or short name)?",
        answer: "VirtualMachineInstance",
        validAnswers: ["VirtualMachineInstance", "vmi", "VMI", "virtualmachineinstance"],
        rationale: "A VirtualMachineInstance (short name: vmi) is the KubeVirt object representing an active, running VM instance backed by a virt-launcher pod."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to provision a new SLES 15 Virtual Machine in Harvester using a QCOW2 cloud image and SSH key authentication.",
        items: [
            "Create the VM selecting the uploaded image, SSH key, and Cloud-Init User Data",
            "Upload or download the SLES 15 QCOW2 image under Images and wait for Ready status",
            "Register your public SSH key under Advanced -> SSH Keys",
            "Verify the VM reaches Running state and connect via SSH using the reported IP address"
        ],
        correct: [
            "Upload or download the SLES 15 QCOW2 image under Images and wait for Ready status",
            "Register your public SSH key under Advanced -> SSH Keys",
            "Create the VM selecting the uploaded image, SSH key, and Cloud-Init User Data",
            "Verify the VM reaches Running state and connect via SSH using the reported IP address"
        ],
        rationale: "First ensure the OS image is uploaded and Ready, then register the reusable SSH key, create the VM referencing both along with Cloud-Init configuration, and finally connect once the VM is Running."
    },
    {
        type: "ORDER",
        text: "Order the steps required to safely configure PCI GPU passthrough to a Virtual Machine in Harvester.",
        items: [
            "Enable the pcidevices-controller addon in Harvester Advanced -> Add-ons",
            "Enable Intel VT-d or AMD-Vi (IOMMU) in the physical host BIOS/UEFI",
            "Attach the enabled PCI device in the VM's PCI Devices tab and start the VM",
            "Enable the target GPU under Advanced -> PCI Devices so it binds to vfio-pci"
        ],
        correct: [
            "Enable Intel VT-d or AMD-Vi (IOMMU) in the physical host BIOS/UEFI",
            "Enable the pcidevices-controller addon in Harvester Advanced -> Add-ons",
            "Enable the target GPU under Advanced -> PCI Devices so it binds to vfio-pci",
            "Attach the enabled PCI device in the VM's PCI Devices tab and start the VM"
        ],
        rationale: "Hardware IOMMU must be enabled first, followed by enabling the pcidevices-controller addon, claiming/enabling the specific PCI device (binding it to vfio-pci), and finally attaching it to the VM."
    },
    {
        type: "ORDER",
        text: "Arrange the workflow to hot-plug a new data disk to a running Linux VM in Harvester and make it usable by applications.",
        items: [
            "Partition, format, and mount the new block device inside the guest OS",
            "Create a new standalone Longhorn volume under Volumes",
            "Use the Add Volume action on the running VM to hot-plug the volume",
            "Verify the new SCSI disk (e.g., /dev/sda or /dev/sdb) is detected inside the guest"
        ],
        correct: [
            "Create a new standalone Longhorn volume under Volumes",
            "Use the Add Volume action on the running VM to hot-plug the volume",
            "Verify the new SCSI disk (e.g., /dev/sda or /dev/sdb) is detected inside the guest",
            "Partition, format, and mount the new block device inside the guest OS"
        ],
        rationale: "Hot-plugging requires an existing volume first, then attaching it to the running VM via Add Volume, confirming the guest kernel detects the new virtio-scsi device, and finally formatting and mounting it."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct order to install a Windows VM from an ISO in Harvester and prepare it for normal production boot.",
        items: [
            "Complete the Windows installation and install VirtIO drivers inside the guest",
            "Create a VM from windows-iso-image-base-template with Boot Order 1 on the Windows ISO",
            "Open Web VNC to run the installer and load VirtIO storage/network drivers from the driver ISO",
            "Eject the installation ISO and ensure the root disk is set as the primary boot volume"
        ],
        correct: [
            "Create a VM from windows-iso-image-base-template with Boot Order 1 on the Windows ISO",
            "Open Web VNC to run the installer and load VirtIO storage/network drivers from the driver ISO",
            "Complete the Windows installation and install VirtIO drivers inside the guest",
            "Eject the installation ISO and ensure the root disk is set as the primary boot volume"
        ],
        rationale: "Start by creating the VM with the ISO first in boot order, run the graphical installer via VNC loading VirtIO drivers, finish OS and driver/guest-agent installation, and finally eject the ISO so the VM boots from its root disk."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Harvester/KubeVirt RunStrategy value with its exact runtime behavior.",
        pairs: [
            { term: "Always", def: "Automatically starts the VM and restarts it even after a clean guest OS shutdown" },
            { term: "RerunOnFailure", def: "Restarts the VM on crashes but leaves it stopped after a graceful guest shutdown" },
            { term: "Halted", def: "Ensures no VMI is running and keeps the VM powered off" },
            { term: "Manual", def: "Allows starting and stopping only through explicit user or API commands" }
        ],
        rationale: "Understanding RunStrategy values is essential for controlling automated VM recovery versus manual lifecycle management in Harvester."
    },
    {
        type: "MATCHING",
        text: "Match each Cloud-Init User Data directive with its function during VM initialization.",
        pairs: [
            { term: "packages", def: "Installs specified OS software packages such as qemu-guest-agent on first boot" },
            { term: "runcmd", def: "Executes a list of arbitrary shell commands near the end of first boot" },
            { term: "ssh_authorized_keys", def: "Injects public SSH keys for passwordless remote login" },
            { term: "write_files", def: "Creates custom configuration files with specified paths and permissions" }
        ],
        rationale: "These four Cloud-Init modules are the core building blocks for automated, repeatable Linux VM provisioning in Harvester."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester VM lifecycle action with its effect on the VM and its VMI.",
        pairs: [
            { term: "Pause", def: "Freezes vCPU execution while keeping RAM allocated in the running virt-launcher pod" },
            { term: "Soft Reboot", def: "Sends a graceful OS reboot command via qemu-guest-agent without recreating the VMI" },
            { term: "Restart", def: "Stops and recreates the VMI pod to apply pending spec changes" },
            { term: "Clone", def: "Creates a new independent VM and optionally duplicates its Longhorn volumes" }
        ],
        rationale: "Each lifecycle action interacts differently with the underlying KubeVirt VMI pod and Longhorn storage layer."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester virtualization resource or CRD with its primary role.",
        pairs: [
            { term: "VirtualMachineImage", def: "Represents an uploaded OS image backed by a Longhorn BackingImage" },
            { term: "VirtualMachineTemplate", def: "Stores a reusable VM blueprint with support for multiple versions" },
            { term: "KeyPair", def: "Stores a reusable public SSH key under Advanced SSH Keys" },
            { term: "VirtualMachineInstance", def: "Represents an active running VM backed by a virt-launcher pod" }
        ],
        rationale: "Harvester combines harvesterhci.io CRDs (VirtualMachineImage, VirtualMachineTemplate, KeyPair) with kubevirt.io CRDs (VirtualMachine, VirtualMachineInstance)."
    },
    {
        type: "MATCHING",
        text: "Match each Harvester VM hardware or console feature with its primary purpose.",
        pairs: [
            { term: "Hugepages", def: "Allocates large memory pages to reduce TLB misses for memory-intensive workloads" },
            { term: "CPU Pinning", def: "Binds VM vCPUs exclusively to dedicated physical host CPU cores" },
            { term: "Web VNC", def: "Provides graphical framebuffer access for OS installers and desktop GUIs" },
            { term: "Serial Console", def: "Provides lightweight text-based terminal access over emulated ttyS0" }
        ],
        rationale: "Choosing the right compute tuning (Hugepages, CPU Pinning) and console interface (VNC, Serial Console) optimizes both VM performance and day-2 operations."
    }
]);
