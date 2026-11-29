// =============================================================================
// 📚 SECTION 4: CLUSTER RESOURCES, AGENTS, GROUPS & CLONES
// =============================================================================
// [💡 Topic Overview]
// This section covers Pacemaker resource agent classes, OCF specifications and
// return codes, primitive resources, resource groups, anonymous and globally-
// unique clones, promotable clones, operation monitoring, and meta attributes.
// -----------------------------------------------------------------------------
//
// 🧩 Resource Agent Standards & OCF Specification
//    ├─ Classes: ocf (heartbeat, pacemaker, suse), systemd, stonith, lsb, service
//    ├─ Mandatory OCF Actions (start, stop, monitor, meta-data, validate-all)
//    └─ OCF Exit / Return Codes (0, 1, 5, 6, 7, 8, 9)
//
// ⚙️ Primitive Resources & Common Agents
//    ├─ IPaddr2, Filesystem, apache, LVM-activate & VirtualDomain
//    └─ crm ra Inspection & Validation Commands
//
// 📦 Resource Groups, Clones & Promotable Clones
//    ├─ Resource Groups (Implicit Colocation & Ordering)
//    ├─ Anonymous vs Globally-Unique Clones (clone-max, clone-node-max)
//    └─ Promotable Clones (Promoted / Unpromoted Roles)
//
// ⏱️ Operations, Timeouts & Meta Attributes
//    ├─ op monitor Intervals, Timeouts & on-fail Policies
//    └─ target-role, is-managed, maintenance & op_defaults
//
// =============================================================================
window.loadTopic("Cluster Resources, Agents, Groups & Clones", [
    // --- SINGLE (35) ---
    {
        type: "SINGLE",
        text: "Which resource agent class is the preferred, most feature-rich standard in SUSE Linux Enterprise High Availability 15 because it supports parameterized configurations, rich exit codes, and XML metadata?",
        options: [
            { text: "ocf", correct: true },
            { text: "lsb", correct: false },
            { text: "service", correct: false },
            { text: "upstart", correct: false }
        ],
        rationale: "Open Cluster Framework (OCF) resource agents are the primary standard in Pacemaker, providing structured XML meta-data, strict return codes, parameter validation, and support for promotable clones."
    },
    {
        type: "SINGLE",
        text: "Where are OCF resource agent scripts stored on a SUSE Linux Enterprise High Availability 15 node?",
        options: [
            { text: "/usr/lib/ocf/resource.d/<provider>/<agent>", correct: true },
            { text: "/etc/pacemaker/agents/<provider>/<agent>", correct: false },
            { text: "/usr/share/corosync/ocf/<agent>", correct: false },
            { text: "/var/lib/pacemaker/ra/<provider>/<agent>", correct: false }
        ],
        rationale: "OCF resource agents follow the directory layout /usr/lib/ocf/resource.d/<provider>/<agent> (for example, /usr/lib/ocf/resource.d/heartbeat/IPaddr2)."
    },
    {
        type: "SINGLE",
        text: "When defining a Pacemaker primitive resource using an OCF resource agent, which syntax correctly specifies the class, provider, and agent name?",
        options: [
            { text: "ocf:heartbeat:IPaddr2", correct: true },
            { text: "heartbeat:ocf:IPaddr2", correct: false },
            { text: "ocf::IPaddr2", correct: false },
            { text: "ra:ocf:heartbeat:IPaddr2", correct: false }
        ],
        rationale: "OCF agents require a three-part identifier in the format <class>:<provider>:<agent>, such as ocf:heartbeat:IPaddr2 or ocf:suse:SAPHana."
    },
    {
        type: "SINGLE",
        text: "When managing a service with a 'systemd' resource agent in Pacemaker (e.g., systemd:haproxy), what must you ensure about that unit in systemd on every cluster node?",
        options: [
            { text: "The systemd unit must be disabled ('systemctl disable haproxy') so systemd does not start it at boot outside of Pacemaker's control", correct: true },
            { text: "The systemd unit must be enabled ('systemctl enable haproxy') so it starts before Corosync", correct: false },
            { text: "The systemd unit must be masked ('systemctl mask haproxy') on all standby nodes", correct: false },
            { text: "The systemd unit must have Restart=always configured so systemd and Pacemaker recover it together", correct: false }
        ],
        rationale: "Pacemaker must have exclusive control over clustered services. Enabling the unit at boot or configuring systemd Restart=always causes split control and unexpected resource conflicts. Masking prevents Pacemaker from starting it."
    },
    {
        type: "SINGLE",
        text: "What does the 'service' resource agent class do in Pacemaker?",
        options: [
            { text: "It acts as a generic alias that automatically resolves to systemd (or LSB if no systemd unit exists) for managing OS services", correct: true },
            { text: "It is used exclusively for STONITH fencing devices", correct: false },
            { text: "It executes custom OCF scripts located in /etc/init.d/", correct: false },
            { text: "It exposes a Pacemaker resource as a Kubernetes LoadBalancer service", correct: false }
        ],
        rationale: "The 'service' class is a Pacemaker convenience wrapper that searches for a matching systemd unit first and falls back to LSB init scripts if no systemd unit is found."
    },
    {
        type: "SINGLE",
        text: "Which OCF return code indicates that a resource is cleanly stopped (not running) during a 'monitor' operation?",
        options: [
            { text: "7 (OCF_NOT_RUNNING)", correct: true },
            { text: "0 (OCF_SUCCESS)", correct: false },
            { text: "1 (OCF_ERR_GENERIC)", correct: false },
            { text: "6 (OCF_ERR_CONFIGURED)", correct: false }
        ],
        rationale: "Return code 7 (OCF_NOT_RUNNING) means the resource is cleanly stopped. This is the expected result of an initial probe monitor on a node where the resource is not supposed to be running."
    },
    {
        type: "SINGLE",
        text: "During a Pacemaker monitor probe, an OCF resource agent returns exit code 8 (OCF_RUNNING_MASTER). What does this tell Pacemaker?",
        options: [
            { text: "The resource is running cleanly in the Promoted (formerly Master) role", correct: true },
            { text: "The resource failed to promote and requires immediate STONITH fencing", correct: false },
            { text: "The resource binary is not installed on the node", correct: false },
            { text: "The resource is running in the Unpromoted (formerly Slave) role", correct: false }
        ],
        rationale: "For promotable clones, OCF exit code 0 means running in the Unpromoted role, while exit code 8 (OCF_RUNNING_MASTER) means running cleanly in the Promoted role."
    },
    {
        type: "SINGLE",
        text: "What does OCF return code 6 (OCF_ERR_CONFIGURED) indicate, and how does Pacemaker react to it?",
        options: [
            { text: "A hard configuration error in the resource parameters; Pacemaker stops trying to start the resource anywhere in the cluster", correct: true },
            { text: "A transient error; Pacemaker immediately retries starting the resource on the same node", correct: false },
            { text: "The resource is already configured and running normally", correct: false },
            { text: "The resource is stopped on this node and should be started on a different node", correct: false }
        ],
        rationale: "OCF_ERR_CONFIGURED (6) is a fatal error indicating invalid resource configuration in the CIB. Because the configuration itself is broken, Pacemaker will not attempt to start the resource on any node until the configuration is fixed and cleaned up."
    },
    {
        type: "SINGLE",
        text: "What does OCF return code 5 (OCF_ERR_INSTALLED) mean, and how does Pacemaker handle it?",
        options: [
            { text: "A required binary or package is missing on that specific node; Pacemaker marks the resource unable to run on that node and tries starting it on another node", correct: true },
            { text: "The resource is installed and healthy on all cluster nodes", correct: false },
            { text: "Pacemaker automatically invokes zypper to install the missing RPM package", correct: false },
            { text: "Pacemaker immediately fences the node where the package is missing", correct: false }
        ],
        rationale: "OCF_ERR_INSTALLED (5) is a node-specific hard error meaning a required executable or component is missing locally. Pacemaker bans the resource from that node and attempts recovery on another eligible node."
    },
    {
        type: "SINGLE",
        text: "Which OCF action is invoked by Pacemaker and crmsh to retrieve an XML document describing the agent's parameters, data types, defaults, and recommended operation timeouts?",
        options: [
            { text: "meta-data", correct: true },
            { text: "validate-all", correct: false },
            { text: "status", correct: false },
            { text: "describe", correct: false }
        ],
        rationale: "The 'meta-data' action outputs an XML schema detailing the agent's short/long description, required and optional parameters, and recommended start/stop/monitor timeouts."
    },
    {
        type: "SINGLE",
        text: "Which command displays the full documentation, required parameters, and advised operation timeouts for the 'ocf:heartbeat:IPaddr2' resource agent?",
        options: [
            { text: "crm ra info ocf:heartbeat:IPaddr2", correct: true },
            { text: "crm resource describe IPaddr2", correct: false },
            { text: "crm_mon --ra-info IPaddr2", correct: false },
            { text: "pacemakerd --meta-data IPaddr2", correct: false }
        ],
        rationale: "'crm ra info <class>:<provider>:<agent>' invokes the agent's meta-data action and formats the parameters and recommended timeouts cleanly for the administrator."
    },
    {
        type: "SINGLE",
        text: "Which OCF resource agent is used to manage a highly available virtual IP address (VIP) in SUSE SLE HA 15?",
        options: [
            { text: "ocf:heartbeat:IPaddr2", correct: true },
            { text: "ocf:pacemaker:VirtualIP", correct: false },
            { text: "ocf:suse:NetworkVIP", correct: false },
            { text: "systemd:vip-manager", correct: false }
        ],
        rationale: "ocf:heartbeat:IPaddr2 is the standard OCF agent for managing floating IPv4/IPv6 virtual IP addresses using the Linux iproute2 ('ip addr') interface and sending gratuitous ARPs."
    },
    {
        type: "SINGLE",
        text: "In an 'ocf:heartbeat:Filesystem' primitive resource, which three instance parameters are mandatory?",
        options: [
            { text: "device, directory, and fstype", correct: true },
            { text: "lun, mountpoint, and uuid", correct: false },
            { text: "source, target, and options", correct: false },
            { text: "blockdev, path, and fstab", correct: false }
        ],
        rationale: "The ocf:heartbeat:Filesystem agent requires 'device' (block device, UUID, or NFS export), 'directory' (mount point), and 'fstype' (e.g., xfs, ext4, ocfs2, nfs)."
    },
    {
        type: "SINGLE",
        text: "When configuring an 'ocf:heartbeat:LVM-activate' resource in SUSE SLE HA 15 to exclusively activate a shared Volume Group on a single active node (active/passive HA-LVM), which parameter controls the locking/access mode?",
        options: [
            { text: "vg_access_mode", correct: true },
            { text: "exclusive_lock", correct: false },
            { text: "lvm_mode", correct: false },
            { text: "activation_type", correct: false }
        ],
        rationale: "ocf:heartbeat:LVM-activate uses 'vg_access_mode' (with values such as 'system_id', 'lvmlockd', 'clvmd', or 'tagging') to guarantee exclusive or clustered VG activation."
    },
    {
        type: "SINGLE",
        text: "Which OCF resource agent is used to monitor an Apache HTTP Server by querying its '/server-status' URL and managing the httpd process?",
        options: [
            { text: "ocf:heartbeat:apache", correct: true },
            { text: "ocf:pacemaker:httpd", correct: false },
            { text: "ocf:suse:apache2_ha", correct: false },
            { text: "systemd:apache2-status", correct: false }
        ],
        rationale: "ocf:heartbeat:apache starts, stops, and monitors Apache HTTP Server using parameters like 'configfile' and 'statusurl' (requiring mod_status enabled)."
    },
    {
        type: "SINGLE",
        text: "Which OCF resource agent manages KVM or Xen virtual machines as highly available Pacemaker resources, including support for live migration?",
        options: [
            { text: "ocf:heartbeat:VirtualDomain", correct: true },
            { text: "ocf:pacemaker:KVMGuest", correct: false },
            { text: "ocf:suse:libvirtd", correct: false },
            { text: "systemd:qemu-kvm", correct: false }
        ],
        rationale: "ocf:heartbeat:VirtualDomain manages libvirt-based virtual machines (KVM/Xen) using an XML domain definition file ('config') and supports live migration when 'allow-migrate=true' is set."
    },
    {
        type: "SINGLE",
        text: "A resource group 'grp_web' is defined as: `group grp_web rsc_lvm rsc_fs rsc_ip rsc_apache`. In what order does Pacemaker START and STOP these resources by default?",
        options: [
            { text: "Starts in order: rsc_lvm -> rsc_fs -> rsc_ip -> rsc_apache; stops in reverse order: rsc_apache -> rsc_ip -> rsc_fs -> rsc_lvm", correct: true },
            { text: "Starts and stops all four resources simultaneously in parallel", correct: false },
            { text: "Starts in reverse order (rsc_apache first) and stops in forward order (rsc_lvm first)", correct: false },
            { text: "Starts in alphabetical order and stops in random order", correct: false }
        ],
        rationale: "A Pacemaker resource group provides implicit ordering (left-to-right on start, right-to-left on stop) and implicit colocation (all members run on the same node)."
    },
    {
        type: "SINGLE",
        text: "In the resource group `group grp_web rsc_lvm rsc_fs rsc_ip rsc_apache`, what happens if 'rsc_ip' fails and is restarted on the same node?",
        options: [
            { text: "rsc_apache is stopped first, rsc_ip is restarted, and then rsc_apache is started again, while rsc_lvm and rsc_fs remain running", correct: true },
            { text: "All four resources including rsc_lvm and rsc_fs are stopped and restarted", correct: false },
            { text: "Only rsc_ip is restarted; rsc_apache is unaffected and never stops", correct: false },
            { text: "The entire node is immediately fenced regardless of on-fail settings", correct: false }
        ],
        rationale: "Because group ordering applies sequentially, any resource listed after a failing member (rsc_apache) depends on it and must be stopped before recovery and started afterward, whereas earlier members (rsc_lvm, rsc_fs) remain untouched."
    },
    {
        type: "SINGLE",
        text: "What is the primary purpose of a Pacemaker Clone resource?",
        options: [
            { text: "To allow multiple identical instances of a resource to run simultaneously across multiple cluster nodes", correct: true },
            { text: "To create a backup copy of a primitive resource in the CIB", correct: false },
            { text: "To synchronize disk blocks between two nodes like DRBD", correct: false },
            { text: "To restrict a resource so it can never fail over to another node", correct: false }
        ],
        rationale: "Clone resources enable a service (such as dlm, ocfs2, or a load-balanced web server) to run concurrently on multiple (or all) cluster nodes."
    },
    {
        type: "SINGLE",
        text: "What is the difference between an anonymous clone (default, `globally-unique=false`) and a globally-unique clone (`globally-unique=true`)?",
        options: [
            { text: "Anonymous clones behave identically on every node and allow at most one instance per node, whereas globally-unique clones distinguish each numbered instance (e.g., :0, :1) and can run multiple instances on a single node", correct: true },
            { text: "Anonymous clones do not support monitor operations, whereas globally-unique clones do", correct: false },
            { text: "Globally-unique clones can only run on 2-node clusters", correct: false },
            { text: "Anonymous clones are automatically promoted to Master on all nodes", correct: false }
        ],
        rationale: "Anonymous clones (globally-unique=false) have identical behavior across nodes (e.g., dlm or ocfs2 mounts) and max 1 per node. Globally-unique clones (globally-unique=true) give each instance a distinct clone ID (e.g., IPaddr2 ClusterIP hash buckets) and can run multiple instances per node via clone-node-max."
    },
    {
        type: "SINGLE",
        text: "Which clone meta attribute specifies the maximum total number of clone instances that may be active across the entire cluster?",
        options: [
            { text: "clone-max", correct: true },
            { text: "clone-node-max", correct: false },
            { text: "max-instances", correct: false },
            { text: "cluster-clone-limit", correct: false }
        ],
        rationale: "'clone-max' sets the total maximum number of copies of the cloned resource across the cluster (defaulting to the number of cluster nodes), while 'clone-node-max' limits how many copies can run on any single node."
    },
    {
        type: "SINGLE",
        text: "In a cloned resource stack where Clone B (e.g., OCFS2 filesystem) is ordered after Clone A (e.g., DLM), what does setting `interleave=true` on the clones accomplish?",
        options: [
            { text: "It allows Clone B to start on a node as soon as Clone A is running on that same node, rather than waiting for Clone A to start on every node in the cluster", correct: true },
            { text: "It alternates running Clone A on even nodes and Clone B on odd nodes", correct: false },
            { text: "It disables ordering constraints between Clone A and Clone B", correct: false },
            { text: "It merges both clones into a single Linux process", correct: false }
        ],
        rationale: "With interleave=true, ordering between two clones is evaluated per-node, preventing unnecessary cluster-wide stalls or restarts when a single node joins or leaves."
    },
    {
        type: "SINGLE",
        text: "What is a Promotable Clone (formerly known as a Master/Slave or ms resource) in Pacemaker 2.x on SUSE SLE HA 15?",
        options: [
            { text: "A clone resource whose instances can operate in two distinct active roles: Promoted (primary) and Unpromoted (secondary)", correct: true },
            { text: "A primitive resource that automatically converts into a resource group during high CPU load", correct: false },
            { text: "A STONITH resource that promotes standby nodes to Designated Coordinator", correct: false },
            { text: "A clone resource that runs only on Pacemaker Remote nodes", correct: false }
        ],
        rationale: "Promotable clones (configured with `promotable=true`) are used for replicated stateful services like DRBD, SAP HANA System Replication, or PostgreSQL where one instance acts as Promoted (Primary/Master) and others as Unpromoted (Secondary/Slave)."
    },
    {
        type: "SINGLE",
        text: "When configuring monitor operations for a Promotable Clone resource, what is a mandatory requirement regarding the monitor intervals for the Promoted and Unpromoted roles?",
        options: [
            { text: "The Promoted role and Unpromoted role must have DIFFERENT monitor intervals (for example, interval=15s for Promoted and interval=30s for Unpromoted)", correct: true },
            { text: "Both roles must share the exact same monitor interval", correct: false },
            { text: "Only the Promoted role may have a monitor operation; Unpromoted instances cannot be monitored", correct: false },
            { text: "Monitor intervals for Promotable Clones must always be set to 0", correct: false }
        ],
        rationale: "Pacemaker uniquely identifies recurring monitor operations by their interval value on a resource. Therefore, a Promotable Clone must define distinct intervals for its `role=Promoted` and `role=Unpromoted` monitor operations."
    },
    {
        type: "SINGLE",
        text: "What is the DEFAULT `on-fail` action in Pacemaker when a resource's `stop` operation fails?",
        options: [
            { text: "fence (when STONITH is enabled)", correct: true },
            { text: "restart", correct: false },
            { text: "ignore", correct: false },
            { text: "standby", correct: false }
        ],
        rationale: "If Pacemaker cannot cleanly stop a resource, it cannot guarantee the resource is no longer accessing shared data. Therefore, the default on-fail action for a failed 'stop' operation is 'fence' (or 'block' if STONITH is disabled)."
    },
    {
        type: "SINGLE",
        text: "What happens when a resource's monitor operation has `on-fail=block` configured and the monitor detects a failure?",
        options: [
            { text: "Pacemaker stops managing the resource in its current state and takes no further recovery action until an administrator intervenes", correct: true },
            { text: "Pacemaker immediately fences the node hosting the resource", correct: false },
            { text: "Pacemaker puts the entire node into standby mode and migrates all other resources", correct: false },
            { text: "Pacemaker ignores the failure and reports the resource as healthy", correct: false }
        ],
        rationale: "`on-fail=block` freezes management of the failed resource so an administrator can inspect it, whereas `standby` moves all resources off the node, `fence` STONITHs the node, and `restart` (the default for monitor) restarts the resource."
    },
    {
        type: "SINGLE",
        text: "What does setting `op monitor interval=0` on a resource mean in Pacemaker?",
        options: [
            { text: "It disables recurring monitoring for that operation (interval=0 is used only for one-time probes, not periodic health checks)", correct: true },
            { text: "It monitors the resource continuously with zero delay between checks", correct: false },
            { text: "It instructs Pacemaker to inherit the Corosync token timeout as the monitor interval", correct: false },
            { text: "It forces the resource to restart every 60 seconds", correct: false }
        ],
        rationale: "In Pacemaker, `interval=0` disables recurring execution of an operation. To perform periodic health checks, a non-zero interval (e.g., `interval=10s`) must be specified."
    },
    {
        type: "SINGLE",
        text: "Which meta attribute allows you to instruct Pacemaker to stop a specific resource gracefully without deleting its configuration from the CIB?",
        options: [
            { text: "target-role=Stopped", correct: true },
            { text: "is-managed=false", correct: false },
            { text: "maintenance=true", correct: false },
            { text: "enabled=false", correct: false }
        ],
        rationale: "Setting `target-role=Stopped` (which is what `crm resource stop <rsc>` does) instructs Pacemaker to cleanly stop the resource while preserving its definition in the CIB."
    },
    {
        type: "SINGLE",
        text: "An administrator needs to perform manual maintenance on a running Apache cluster resource without Pacemaker stopping, starting, or recovering it during the work. What is the effect of setting `is-managed=false` (via `crm resource unmanage`) on that resource?",
        options: [
            { text: "The resource stays in its current running state, and Pacemaker will NOT start, stop, or recover it, though monitor operations still run and report its status", correct: true },
            { text: "Pacemaker immediately stops the resource and deletes it from the CIB", correct: false },
            { text: "Pacemaker puts the entire cluster into maintenance mode", correct: false },
            { text: "Pacemaker disables all monitor operations and marks the resource as Stopped", correct: false }
        ],
        rationale: "Setting `is-managed=false` leaves the resource running and continues monitoring it for visibility, while preventing Pacemaker from performing any start/stop/recovery actions. (By contrast, `maintenance=true` also disables monitoring.)"
    },
    {
        type: "SINGLE",
        text: "How does setting the resource meta attribute `maintenance=true` differ from setting `is-managed=false` on a single resource?",
        options: [
            { text: "maintenance=true both unmanages the resource AND disables its recurring monitor operations, whereas is-managed=false keeps monitor operations active", correct: true },
            { text: "maintenance=true stops the resource first, whereas is-managed=false leaves it running", correct: false },
            { text: "maintenance=true only applies to STONITH resources", correct: false },
            { text: "There is no difference; they are identical aliases", correct: false }
        ],
        rationale: "With `maintenance=true` (`crm resource maintenance <rsc> on`), Pacemaker neither takes actions nor runs monitor checks on that resource, preventing failcount increments during manual service restarts."
    },
    {
        type: "SINGLE",
        text: "Which crmsh command clears recorded failure counts and operation error history for a resource named 'rsc_apache' so Pacemaker can re-evaluate and start it?",
        options: [
            { text: "crm resource cleanup rsc_apache", correct: true },
            { text: "crm resource reset-errors rsc_apache", correct: false },
            { text: "crm configure flush rsc_apache", correct: false },
            { text: "crm_mon --clear rsc_apache", correct: false }
        ],
        rationale: "'crm resource cleanup <rsc>' (or `crm_resource --cleanup -r <rsc>`) erases the resource's failcount and failed operation history from the CIB status section and triggers a fresh probe."
    },
    {
        type: "SINGLE",
        text: "Which Pacemaker configuration section defines default operation parameters (such as default timeout or record-pending) that apply to all resource operations unless overridden?",
        options: [
            { text: "op_defaults", correct: true },
            { text: "rsc_defaults", correct: false },
            { text: "property cib-bootstrap-options", correct: false },
            { text: "ra_defaults", correct: false }
        ],
        rationale: "`op_defaults` sets cluster-wide default operation attributes (such as `timeout=60s`), whereas `rsc_defaults` sets default resource meta attributes (such as `resource-stickiness`)."
    },
    {
        type: "SINGLE",
        text: "Which command tests an OCF resource agent directly from the command line outside of Pacemaker to debug parameter or script issues?",
        options: [
            { text: "ocf-tester", correct: true },
            { text: "crm_simulate --ra-debug", correct: false },
            { text: "corosync-ra-check", correct: false },
            { text: "systemd-analyze ocf", correct: false }
        ],
        rationale: "The `ocf-tester` utility (and `crm_resource --force-start / --force-check`) lets administrators test OCF resource agents directly with specified parameters to verify compliance and behavior."
    },
    {
        type: "SINGLE",
        text: "When a Promotable Clone is configured with `promoted-max=1` and `promoted-node-max=1` in a 3-node cluster, what is the expected steady-state distribution of instances?",
        options: [
            { text: "1 node runs the resource in the Promoted role, and the remaining 2 nodes run it in the Unpromoted role", correct: true },
            { text: "Only 1 node runs the resource, and the other 2 nodes leave it stopped", correct: false },
            { text: "All 3 nodes run the resource in the Promoted role simultaneously", correct: false },
            { text: "2 nodes run the resource in the Promoted role, and 1 node runs it in the Unpromoted role", correct: false }
        ],
        rationale: "By default `clone-max` equals the number of nodes (3). With `promoted-max=1`, exactly 1 instance is promoted to Promoted while the other 2 remain active in the Unpromoted role."
    },
    {
        type: "SINGLE",
        text: "Which clone meta attribute must be enabled (`true`) when a cloned or promotable resource agent (such as DRBD or SAP HANA) needs to receive pre-start, post-start, pre-promote, and post-demote notifications about peer instances?",
        options: [
            { text: "notify=true", correct: true },
            { text: "interleave=true", correct: false },
            { text: "globally-unique=true", correct: false },
            { text: "ordered=true", correct: false }
        ],
        rationale: "Setting `notify=true` causes Pacemaker to invoke the agent's `notify` action before and after start, stop, promote, and demote transitions so peer instances stay synchronized."
    },

    // --- MULTI (11) ---
    {
        type: "MULTI",
        text: "Which THREE are official OCF resource agent providers commonly available in SUSE Linux Enterprise High Availability 15? (Select 3 options)",
        options: [
            { text: "heartbeat", correct: true },
            { text: "pacemaker", correct: true },
            { text: "suse", correct: true },
            { text: "corosync", correct: false },
            { text: "systemd", correct: false }
        ],
        rationale: "In SLE HA 15, the main OCF providers under /usr/lib/ocf/resource.d/ include 'heartbeat', 'pacemaker', and 'suse' (as well as 'linbit' for DRBD). 'systemd' is a separate RA class, not an OCF provider."
    },
    {
        type: "MULTI",
        text: "Which THREE actions are mandatory for every compliant OCF resource agent? (Select 3 options)",
        options: [
            { text: "start", correct: true },
            { text: "stop", correct: true },
            { text: "monitor", correct: true },
            { text: "migrate_to", correct: false },
            { text: "reload-agent", correct: false }
        ],
        rationale: "Mandatory OCF actions include start, stop, monitor, meta-data, and validate-all. Live migration actions (migrate_to/migrate_from) and reload are optional."
    },
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe Pacemaker Resource Groups? (Select 2 options)",
        options: [
            { text: "All members of a group are implicitly colocated on the same node by default", correct: true },
            { text: "A resource can belong to at most one resource group", correct: true },
            { text: "Resource groups can contain Clone or Promotable Clone resources as members", correct: false },
            { text: "Members of a group start in parallel by default", correct: false }
        ],
        rationale: "Resource groups provide implicit colocation and sequential ordering, and each primitive can belong to only one group. Clones cannot be placed inside a group (instead, a group can be cloned)."
    },
    {
        type: "MULTI",
        text: "Which TWO valid values can be assigned to the `on-fail` attribute of a resource's `monitor` operation? (Select 2 options)",
        options: [
            { text: "restart", correct: true },
            { text: "standby", correct: true },
            { text: "reboot-service", correct: false },
            { text: "unmanage", correct: false }
        ],
        rationale: "Valid `on-fail` values include `ignore`, `block`, `stop`, `restart`, `standby`, `fence`, and `demote` (for promoted monitors)."
    },
    {
        type: "MULTI",
        text: "Which THREE resource agent classes are supported by Pacemaker on SUSE Linux Enterprise High Availability 15? (Select 3 options)",
        options: [
            { text: "ocf", correct: true },
            { text: "systemd", correct: true },
            { text: "stonith", correct: true },
            { text: "docker", correct: false },
            { text: "ansible", correct: false }
        ],
        rationale: "Pacemaker supports ocf, systemd, stonith, lsb, service, and nagios resource agent classes (inspectable with `crm ra classes`)."
    },
    {
        type: "MULTI",
        text: "Which TWO parameters are commonly configured on an `ocf:heartbeat:IPaddr2` primitive resource? (Select 2 options)",
        options: [
            { text: "ip", correct: true },
            { text: "cidr_netmask", correct: true },
            { text: "fstype", correct: false },
            { text: "statusurl", correct: false }
        ],
        rationale: "IPaddr2 requires `ip` and commonly uses `cidr_netmask` (e.g., 24) and `nic` (e.g., eth0). `fstype` is for Filesystem and `statusurl` is for apache."
    },
    {
        type: "MULTI",
        text: "Which TWO meta attributes can be used on a Pacemaker resource group to override its default implicit behavior? (Select 2 options)",
        options: [
            { text: "ordered=false", correct: true },
            { text: "collocated=false", correct: true },
            { text: "promotable=true", correct: false },
            { text: "interleave=true", correct: false }
        ],
        rationale: "Resource groups support `ordered=false` (to allow parallel start/stop) and `collocated=false` (to disable implicit colocation among members)."
    },
    {
        type: "MULTI",
        text: "Which TWO statements are true regarding `target-role` in Pacemaker? (Select 2 options)",
        options: [
            { text: "Valid values for standard primitives include Started and Stopped", correct: true },
            { text: "For Promotable Clones, setting target-role=Unpromoted keeps instances running as Unpromoted without promoting any instance", correct: true },
            { text: "Setting target-role=Stopped deletes the resource definition from the CIB", correct: false },
            { text: "target-role is an instance parameter rather than a meta attribute", correct: false }
        ],
        rationale: "`target-role` is a resource meta attribute supporting Started, Stopped, Promoted (Master), and Unpromoted (Slave). Setting it to Stopped cleanly stops the resource without deleting it."
    },
    {
        type: "MULTI",
        text: "Which TWO OCF return codes represent hard errors that prevent Pacemaker from simply retrying the resource on the same node? (Select 2 options)",
        options: [
            { text: "5 (OCF_ERR_INSTALLED)", correct: true },
            { text: "6 (OCF_ERR_CONFIGURED)", correct: true },
            { text: "0 (OCF_SUCCESS)", correct: false },
            { text: "7 (OCF_NOT_RUNNING)", correct: false }
        ],
        rationale: "OCF_ERR_INSTALLED (5) bans the resource from the local node, and OCF_ERR_CONFIGURED (6) halts start attempts cluster-wide. 0 and 7 are normal status codes."
    },
    {
        type: "MULTI",
        text: "Which TWO commands can be used to view all available OCF resource agents under the 'heartbeat' provider in SUSE SLE HA 15? (Select 2 options)",
        options: [
            { text: "crm ra list ocf heartbeat", correct: true },
            { text: "ls /usr/lib/ocf/resource.d/heartbeat", correct: true },
            { text: "crm_mon --list-ocf", correct: false },
            { text: "systemctl list-unit-files --type=ocf", correct: false }
        ],
        rationale: "Both `crm ra list ocf heartbeat` and listing `/usr/lib/ocf/resource.d/heartbeat` display all installed heartbeat OCF agents."
    },
    {
        type: "MULTI",
        text: "Which TWO use cases typically require a Pacemaker Clone or Promotable Clone resource rather than a standalone Primitive? (Select 2 options)",
        options: [
            { text: "Running the Distributed Lock Manager (ocf:pacemaker:controld) and OCFS2 mounts across all cluster nodes", correct: true },
            { text: "Managing a DRBD or SAP HANA System Replication setup with one Promoted primary and one Unpromoted secondary", correct: true },
            { text: "Mounting a single non-clustered ext4 filesystem on an active/passive file server", correct: false },
            { text: "Assigning a single non-ClusterIP virtual IP address to one active web server", correct: false }
        ],
        rationale: "DLM/OCFS2 require active clones on every node, and DRBD/SAP HANA require promotable clones. Non-clustered ext4 filesystems and standard VIPs must run as single-instance primitives."
    },

    // --- FILL (8) ---
    {
        type: "FILL",
        text: "What is the numeric OCF return code that indicates a resource is cleanly stopped (OCF_NOT_RUNNING)?",
        answer: "7",
        validAnswers: [
            "7",
            "OCF_NOT_RUNNING"
        ],
        rationale: "Exit code 7 (OCF_NOT_RUNNING) tells Pacemaker that the resource is cleanly stopped."
    },
    {
        type: "FILL",
        text: "What is the numeric OCF return code indicating that a promotable clone instance is running cleanly in the Promoted (Master) role?",
        answer: "8",
        validAnswers: [
            "8",
            "OCF_RUNNING_MASTER"
        ],
        rationale: "Exit code 8 (OCF_RUNNING_MASTER) indicates the resource is active in the Promoted role."
    },
    {
        type: "FILL",
        text: "What is the full directory path on SUSE SLE HA 15 where OCF resource agent provider directories (heartbeat, pacemaker, suse) are located?",
        answer: "/usr/lib/ocf/resource.d",
        validAnswers: [
            "/usr/lib/ocf/resource.d",
            "/usr/lib/ocf/resource.d/"
        ],
        rationale: "All OCF resource agents reside in provider subdirectories under /usr/lib/ocf/resource.d/."
    },
    {
        type: "FILL",
        text: "Provide the exact crmsh command to list all supported resource agent classes on the system.",
        answer: "crm ra classes",
        validAnswers: [
            "crm ra classes"
        ],
        rationale: "'crm ra classes' outputs all resource agent classes recognized by Pacemaker (lsb, ocf, service, stonith, systemd, etc.)."
    },
    {
        type: "FILL",
        text: "What is the exact name of the resource meta attribute that prevents Pacemaker from starting, stopping, or recovering a resource while leaving its monitor operations active?",
        answer: "is-managed",
        validAnswers: [
            "is-managed",
            "is-managed=false"
        ],
        rationale: "Setting the meta attribute `is-managed=false` (via `crm resource unmanage`) stops Pacemaker from taking actions on the resource while keeping monitoring active."
    },
    {
        type: "FILL",
        text: "What is the exact name of the clone meta attribute that limits how many instances of a clone can run simultaneously on a single cluster node?",
        answer: "clone-node-max",
        validAnswers: [
            "clone-node-max"
        ],
        rationale: "`clone-node-max` specifies the maximum number of clone instances allowed per individual node (default is 1)."
    },
    {
        type: "FILL",
        text: "Provide the exact crmsh command to stop a resource named 'rsc_web' without removing it from the cluster configuration.",
        answer: "crm resource stop rsc_web",
        validAnswers: [
            "crm resource stop rsc_web",
            "crm resource meta rsc_web set target-role Stopped"
        ],
        rationale: "'crm resource stop rsc_web' sets target-role=Stopped on rsc_web so Pacemaker cleanly stops it."
    },
    {
        type: "FILL",
        text: "What is the exact name of the OCF action that verifies whether the supplied resource parameters are syntactically and logically valid?",
        answer: "validate-all",
        validAnswers: [
            "validate-all"
        ],
        rationale: "The `validate-all` OCF action validates instance parameters and returns 0 on success or 2/6 on invalid arguments/configuration."
    },

    // --- ORDER (4) ---
    {
        type: "ORDER",
        text: "Place the resources of a classic active/passive Apache web stack in the correct START order inside a Pacemaker Resource Group.",
        items: [
            "ocf:heartbeat:LVM-activate (activate shared volume group)",
            "ocf:heartbeat:Filesystem (mount /srv/www)",
            "ocf:heartbeat:IPaddr2 (bring up virtual IP address)",
            "ocf:heartbeat:apache (start web server bound to VIP and /srv/www)"
        ],
        correct: [
            "ocf:heartbeat:LVM-activate (activate shared volume group)",
            "ocf:heartbeat:Filesystem (mount /srv/www)",
            "ocf:heartbeat:IPaddr2 (bring up virtual IP address)",
            "ocf:heartbeat:apache (start web server bound to VIP and /srv/www)"
        ],
        rationale: "Storage must be activated (LVM) and mounted (Filesystem) and the network VIP (IPaddr2) must be up before Apache starts; on stop, Pacemaker reverses this exact sequence."
    },
    {
        type: "ORDER",
        text: "Order the lifecycle actions Pacemaker performs when bringing up a Promotable Clone resource on a newly booted node that becomes the Primary.",
        items: [
            "Run an initial probe (monitor interval=0) and receive exit code 7 (OCF_NOT_RUNNING)",
            "Execute the 'start' action to bring the resource up in the Unpromoted role",
            "Execute the 'promote' action to transition the instance from Unpromoted to Promoted",
            "Run recurring 'monitor' operations for role=Promoted expecting exit code 8 (OCF_RUNNING_MASTER)"
        ],
        correct: [
            "Run an initial probe (monitor interval=0) and receive exit code 7 (OCF_NOT_RUNNING)",
            "Execute the 'start' action to bring the resource up in the Unpromoted role",
            "Execute the 'promote' action to transition the instance from Unpromoted to Promoted",
            "Run recurring 'monitor' operations for role=Promoted expecting exit code 8 (OCF_RUNNING_MASTER)"
        ],
        rationale: "Pacemaker always probes first, starts the instance in Unpromoted state, promotes it to Promoted, and then runs the Promoted recurring monitor expecting exit code 8."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to safely perform manual maintenance on a single clustered service 'rsc_app' without triggering failovers or alarms.",
        items: [
            "Enable maintenance mode on the resource ('crm resource maintenance rsc_app on')",
            "Perform the manual software update or configuration change and restart the service locally",
            "Verify the service is healthy and running in the exact state expected by the cluster",
            "Disable maintenance mode on the resource ('crm resource maintenance rsc_app off') so Pacemaker resumes monitoring and management"
        ],
        correct: [
            "Enable maintenance mode on the resource ('crm resource maintenance rsc_app on')",
            "Perform the manual software update or configuration change and restart the service locally",
            "Verify the service is healthy and running in the exact state expected by the cluster",
            "Disable maintenance mode on the resource ('crm resource maintenance rsc_app off') so Pacemaker resumes monitoring and management"
        ],
        rationale: "Enabling per-resource maintenance suspends both actions and monitoring, allowing safe manual intervention before verifying service health and returning control to Pacemaker."
    },
    {
        type: "ORDER",
        text: "Order the steps Pacemaker takes when a primitive resource's recurring monitor operation fails (returns exit code 1) with default `on-fail=restart`.",
        items: [
            "pacemaker-execd executes the recurring monitor operation and receives OCF_ERR_GENERIC (1)",
            "Pacemaker increments the resource's failcount on that node and records the failure in the CIB",
            "Pacemaker executes the 'stop' action to cleanly halt the failed resource",
            "Pacemaker executes the 'start' action to bring the resource back online (locally or on another node if migration-threshold is reached)"
        ],
        correct: [
            "pacemaker-execd executes the recurring monitor operation and receives OCF_ERR_GENERIC (1)",
            "Pacemaker increments the resource's failcount on that node and records the failure in the CIB",
            "Pacemaker executes the 'stop' action to cleanly halt the failed resource",
            "Pacemaker executes the 'start' action to bring the resource back online (locally or on another node if migration-threshold is reached)"
        ],
        rationale: "When a monitor fails, pacemaker-execd reports the error, failcount is incremented, and Pacemaker recovers by executing stop followed by start."
    },

    // --- MATCHING (5) ---
    {
        type: "MATCHING",
        text: "Match each OCF return code to its official meaning in Pacemaker.",
        pairs: [
            { term: "0 (OCF_SUCCESS)", def: "Operation succeeded or resource is running cleanly in standard/Unpromoted role" },
            { term: "6 (OCF_ERR_CONFIGURED)", def: "Fatal configuration error; Pacemaker halts start attempts cluster-wide" },
            { term: "7 (OCF_NOT_RUNNING)", def: "Resource is cleanly stopped and not running on the queried node" },
            { term: "8 (OCF_RUNNING_MASTER)", def: "Promotable clone instance is running cleanly in the Promoted role" }
        ],
        rationale: "Pacemaker relies on precise OCF exit codes to distinguish normal states (0, 7, 8) from fatal configuration errors (6) and node-local errors (5)."
    },
    {
        type: "MATCHING",
        text: "Match each Pacemaker resource agent class to its description.",
        pairs: [
            { term: "ocf", def: "Primary cluster standard with XML metadata, parameters, and rich exit codes" },
            { term: "systemd", def: "Manages native Linux systemd unit files directly without init scripts" },
            { term: "stonith", def: "Specialized fencing agents executed by pacemaker-fenced to isolate nodes" },
            { term: "lsb", def: "Legacy Linux Standard Base init scripts located in /etc/init.d" }
        ],
        rationale: "Each RA class integrates a different category of services or fencing mechanisms into Pacemaker."
    },
    {
        type: "MATCHING",
        text: "Match each commonly used OCF primitive agent to its primary function in SUSE SLE HA 15.",
        pairs: [
            { term: "ocf:heartbeat:IPaddr2", def: "Manages floating virtual IP addresses using iproute2 and gratuitous ARP" },
            { term: "ocf:heartbeat:Filesystem", def: "Mounts and unmounts local, SAN, NFS, or clustered filesystems" },
            { term: "ocf:heartbeat:LVM-activate", def: "Activates and deactivates LVM volume groups exclusively or via lvmlockd" },
            { term: "ocf:heartbeat:VirtualDomain", def: "Controls and live-migrates KVM or Xen virtual machines via libvirt" }
        ],
        rationale: "These four heartbeat OCF agents form the core building blocks of most SLE HA 15 active/passive and virtualization clusters."
    },
    {
        type: "MATCHING",
        text: "Match each resource operation `on-fail` policy to the action Pacemaker takes upon failure.",
        pairs: [
            { term: "restart", def: "Stops the failed resource and starts it again on the current or another node" },
            { term: "fence", def: "Immediately triggers STONITH against the node where the operation failed" },
            { term: "block", def: "Leaves the resource in its current state and stops managing it automatically" },
            { term: "standby", def: "Places the hosting node in standby mode and moves all resources away" }
        ],
        rationale: "Choosing the right `on-fail` policy controls how aggressively Pacemaker responds to failed start, stop, or monitor operations."
    },
    {
        type: "MATCHING",
        text: "Match each Pacemaker resource or clone meta attribute to its exact effect.",
        pairs: [
            { term: "target-role", def: "Defines the desired state of a resource such as Started, Stopped, or Unpromoted" },
            { term: "is-managed", def: "Controls whether Pacemaker may start, stop, or recover the resource" },
            { term: "globally-unique", def: "Allows distinct numbered clone instances to run multiple copies per node" },
            { term: "interleave", def: "Evaluates ordering between two dependent clones on a per-node basis" }
        ],
        rationale: "Meta attributes govern how Pacemaker schedules, manages, and coordinates primitives, groups, and clones."
    }
]);
