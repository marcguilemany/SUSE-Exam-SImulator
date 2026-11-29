// =============================================================================
// SECTION 7: CLUSTER MANAGEMENT WITH CRMSH & HAWK2
// =============================================================================
// [Topic Overview]
// This section covers day-to-day administration and configuration of SUSE Linux
// Enterprise High Availability 15 clusters using crmsh, Pacemaker CLI tools,
// Shadow CIBs, the Hawk2 web interface, and Pacemaker Access Control Lists.
// -----------------------------------------------------------------------------
//
// * crmsh Interactive Shell & CLI Subcommands
//   - crm status, crm configure (show/edit/verify/commit/property/rsc_defaults)
//   - crm resource (status/start/stop/move/clear/cleanup/unmanage/manage/maintenance)
//   - crm node (standby/online/maintenance/ready), crm ra (list/info), crm history
//   - crm_mon -1r and cibadmin XML operations
//
// * Shadow CIBs & Cluster Simulation
//   - crm cib (new/use/diff/commit/delete) and crm_simulate
//
// * Hawk2 Web Interface
//   - hawk.service, TCP port 7630, hacluster authentication
//   - Dashboard, Status, Constraints, Wizards, Batch Mode, History Explorer
//
// * Pacemaker Access Control Lists (ACLs)
//   - enable-acl=true, acl_role, acl_target, read/write/deny rules
//
// =============================================================================
window.loadTopic("Cluster Management with crmsh & Hawk2", [
    // --- SINGLE (1-35) ---
    {
        type: "SINGLE",
        text: "You run `crm configure edit` to modify a resource definition in the Cluster Information Base (CIB). After saving and exiting the editor, what must you do in the `crm(live/node1)configure#` interactive shell for the changes to take effect in the live cluster?",
        options: [
            { text: "Run the `commit` subcommand inside the configure level", correct: true },
            { text: "Restart the pacemaker.service daemon on all cluster nodes", correct: false },
            { text: "Run `crm cib sync` to push the changes to the Designated Coordinator", correct: false },
            { text: "Nothing, because `crm configure edit` always writes immediately to the live CIB", correct: false }
        ],
        rationale: "Inside the interactive `crm configure` level, changes made with `edit`, `primitive`, or `property` are staged in memory until you execute `commit`. (Running `crm configure edit` directly from the bash shell commits automatically upon exit if verification succeeds, whereas inside the interactive shell `commit` is required.)"
    },
    {
        type: "SINGLE",
        text: "Which command displays a single, non-interactive snapshot of the cluster status including both active and inactive resources, without remaining in continuous refresh mode?",
        options: [
            { text: "crm_mon -1r", correct: true },
            { text: "crm_mon -A -f", correct: false },
            { text: "crm status --watch", correct: false },
            { text: "cibadmin --query --status", correct: false }
        ],
        rationale: "The `crm_mon -1r` command outputs a one-shot (`-1`) cluster status summary and includes inactive resources (`-r`), making it ideal for scripts and quick command-line checks."
    },
    {
        type: "SINGLE",
        text: "An administrator runs `crm resource move rsc_web node2`. What does Pacemaker automatically create in the CIB to enforce this administrative move?",
        options: [
            { text: "A temporary location constraint with a score of INFINITY preferring node2", correct: true },
            { text: "A permanent colocation constraint binding rsc_web to node2", correct: false },
            { text: "A resource-stickiness meta-attribute set to 0 on rsc_web", correct: false },
            { text: "A node standby attribute on the node that previously hosted rsc_web", correct: false }
        ],
        rationale: "`crm resource move <rsc> <node>` creates an explicit `cli-prefer-<rsc>` location constraint with score INFINITY for the target node. This constraint remains in the CIB until explicitly removed with `crm resource clear <rsc>` (or until its lifetime expires if `--lifetime` was specified)."
    },
    {
        type: "SINGLE",
        text: "After migrating a resource using `crm resource move rsc_db node2`, you want to remove the temporary CLI location constraint so the cluster can resume normal placement rules. Which command should you run?",
        options: [
            { text: "crm resource clear rsc_db", correct: true },
            { text: "crm resource cleanup rsc_db", correct: false },
            { text: "crm resource refresh rsc_db", correct: false },
            { text: "crm configure delete rsc_db", correct: false }
        ],
        rationale: "`crm resource clear <rsc>` (formerly `unmove`) removes any `cli-prefer-*` or `cli-ban-*` location constraints created by `crm resource move` or `crm resource ban`."
    },
    {
        type: "SINGLE",
        text: "What is the primary difference between `crm resource cleanup <rsc>` and `crm resource clear <rsc>`?",
        options: [
            { text: "`cleanup` resets failcounts and failure history for the resource, while `clear` removes CLI-generated move/ban location constraints", correct: true },
            { text: "`cleanup` stops and deletes the resource from the CIB, while `clear` restarts the resource on the same node", correct: false },
            { text: "`cleanup` puts the resource into unmanaged mode, while `clear` returns it to managed mode", correct: false },
            { text: "`cleanup` removes location constraints, while `clear` resets failcounts in the LRM", correct: false }
        ],
        rationale: "`crm resource cleanup` erases the resource's failure history and failcount from the cluster status section and triggers a re-probe. `crm resource clear` removes temporary CLI location constraints (`cli-prefer` / `cli-ban`)."
    },
    {
        type: "SINGLE",
        text: "Which command shows the full metadata, supported parameters, default timeouts, and operations of the `ocf:heartbeat:IPaddr2` resource agent?",
        options: [
            { text: "crm ra info ocf:heartbeat:IPaddr2", correct: true },
            { text: "crm ra list ocf:heartbeat:IPaddr2", correct: false },
            { text: "crm resource meta IPaddr2", correct: false },
            { text: "crm configure show IPaddr2", correct: false }
        ],
        rationale: "`crm ra info <class>:<provider>:<type>` queries the resource agent's XML metadata and displays its description, required/optional parameters, and recommended operation timeouts."
    },
    {
        type: "SINGLE",
        text: "You want to list all available OCF resource agents provided by the `heartbeat` provider on a SLES HA 15 node. Which command accomplishes this?",
        options: [
            { text: "crm ra list ocf heartbeat", correct: true },
            { text: "crm ra classes heartbeat", correct: false },
            { text: "crm resource list ocf:heartbeat", correct: false },
            { text: "crm configure ra-list heartbeat", correct: false }
        ],
        rationale: "`crm ra list <class> [provider]` lists all installed resource agents for the specified class and optional provider (for example, `crm ra list ocf heartbeat` or `crm ra list stonith`)."
    },
    {
        type: "SINGLE",
        text: "Which systemd service provides the Hawk2 web-based cluster management interface on SUSE Linux Enterprise High Availability 15?",
        options: [
            { text: "hawk.service", correct: true },
            { text: "hawk2-web.service", correct: false },
            { text: "pacemaker-gui.service", correct: false },
            { text: "crm-web.service", correct: false }
        ],
        rationale: "Hawk2 is managed by the `hawk.service` systemd unit (which runs the Puma web server and Hawk2 backend). It can be started and enabled with `systemctl enable --now hawk.service`."
    },
    {
        type: "SINGLE",
        text: "By default, which TCP port and protocol does Hawk2 listen on for browser connections?",
        options: [
            { text: "TCP port 7630 over HTTPS", correct: true },
            { text: "TCP port 2224 over HTTPS", correct: false },
            { text: "TCP port 8080 over HTTP", correct: false },
            { text: "TCP port 3121 over HTTPS", correct: false }
        ],
        rationale: "Hawk2 listens on TCP port 7630 using HTTPS by default (`https://<cluster-node-or-vip>:7630`). Port 3121 is used by `pacemaker_remote`, and port 2224 is used by `pcsd` on other distributions."
    },
    {
        type: "SINGLE",
        text: "Which default Linux user account is preconfigured to authenticate to the Hawk2 web interface after setting its password?",
        options: [
            { text: "hacluster", correct: true },
            { text: "hawkadmin", correct: false },
            { text: "pacemaker", correct: false },
            { text: "crmadmin", correct: false }
        ],
        rationale: "The `hacluster` system user (member of the `haclient` group) is the default administrative account for Hawk2. Administrators must set a password for `hacluster` using `passwd hacluster` before logging in."
    },
    {
        type: "SINGLE",
        text: "You want to test complex resource and constraint modifications safely without affecting the running production cluster. Which `crmsh` feature allows you to create an isolated copy of the live CIB for staging and simulation?",
        options: [
            { text: "Shadow CIB (`crm cib new <name>`)", correct: true },
            { text: "Cluster Snapshot (`crm history snapshot`)", correct: false },
            { text: "Standby CIB (`crm node standby --cib`)", correct: false },
            { text: "Dry-run Mode (`crm configure dryrun`)", correct: false }
        ],
        rationale: "Shadow CIBs (`crm cib new <name>`) create an isolated copy of the live CIB stored in `/var/lib/pacemaker/cib/shadow.<name>`. You can edit, simulate, diff, and optionally commit or delete the shadow CIB without impacting live resources."
    },
    {
        type: "SINGLE",
        text: "While working inside a Shadow CIB named `test_upgrade`, you want to compare your staged configuration changes against the currently running live CIB. Which command should you use?",
        options: [
            { text: "crm cib diff", correct: true },
            { text: "crm configure verify", correct: false },
            { text: "crm cib status", correct: false },
            { text: "cibadmin --compare live", correct: false }
        ],
        rationale: "When a shadow CIB is active, `crm cib diff` displays the exact configuration differences between the current shadow CIB and the live cluster CIB."
    },
    {
        type: "SINGLE",
        text: "In Hawk2, what is the purpose of **Batch Mode**?",
        options: [
            { text: "It stages multiple configuration changes in a shadow CIB so you can inspect simulated transitions before applying them atomically", correct: true },
            { text: "It schedules recurring cron jobs to restart failed resources overnight", correct: false },
            { text: "It executes shell scripts simultaneously across all cluster nodes via SSH", correct: false },
            { text: "It exports all cluster logs into a compressed tarball for SUSE Support", correct: false }
        ],
        rationale: "Hawk2's Batch Mode uses a Shadow CIB under the hood. It lets administrators queue multiple edits, inject simulated node/resource events, preview the resulting cluster transitions, and then apply or discard all changes at once."
    },
    {
        type: "SINGLE",
        text: "Which cluster property must be enabled in the CIB before Pacemaker enforces `acl_role` and `acl_target` definitions?",
        options: [
            { text: "enable-acl=true", correct: true },
            { text: "acl-enforcement=strict", correct: false },
            { text: "cib-acl-mode=enabled", correct: false },
            { text: "rbac-enabled=true", correct: false }
        ],
        rationale: "Pacemaker ACLs are inactive by default. You must set the cluster property `enable-acl=true` (via `crm configure property enable-acl=true`) for Pacemaker to evaluate and enforce ACL rules."
    },
    {
        type: "SINGLE",
        text: "You want to grant a non-root Linux user named `ops_viewer` read-only access to the cluster configuration and status via `crmsh` and Hawk2. Which prerequisite Linux group membership is required for `ops_viewer` to connect to the Pacemaker CIB daemon?",
        options: [
            { text: "haclient", correct: true },
            { text: "hacluster", correct: false },
            { text: "wheel", correct: false },
            { text: "corosync", correct: false }
        ],
        rationale: "Non-root users must belong to the `haclient` group to communicate with Pacemaker's IPC sockets and authenticate to Hawk2. Once `enable-acl=true` is set, their effective permissions are restricted by the assigned `acl_role`."
    },
    {
        type: "SINGLE",
        text: "Which `crm configure` command sets a default `resource-stickiness` of `100` that applies to all resources unless overridden on an individual primitive?",
        options: [
            { text: "crm configure rsc_defaults resource-stickiness=100", correct: true },
            { text: "crm configure property resource-stickiness=100", correct: false },
            { text: "crm configure op_defaults resource-stickiness=100", correct: false },
            { text: "crm resource defaults resource-stickiness=100", correct: false }
        ],
        rationale: "`resource-stickiness` is a resource meta-attribute, so cluster-wide defaults for it are configured under `rsc_defaults` (`crm configure rsc_defaults resource-stickiness=100`)."
    },
    {
        type: "SINGLE",
        text: "What happens immediately when you execute `crm resource stop rsc_app`?",
        options: [
            { text: "Pacemaker sets the `target-role=Stopped` meta-attribute on `rsc_app` and stops the resource cleanly", correct: true },
            { text: "Pacemaker removes `rsc_app` from the CIB and kills its process with SIGKILL", correct: false },
            { text: "Pacemaker sets `is-managed=false` and leaves the resource running outside cluster control", correct: false },
            { text: "Pacemaker bans `rsc_app` from its current node and migrates it to another node", correct: false }
        ],
        rationale: "`crm resource stop <rsc>` sets the meta-attribute `target-role=Stopped` in the CIB, instructing the Pacemaker Policy Engine to perform a clean stop action on the resource."
    },
    {
        type: "SINGLE",
        text: "Which command places `node2` into standby mode so that all currently running resources on `node2` are gracefully migrated to other eligible nodes, while `node2` remains a Corosync quorum member?",
        options: [
            { text: "crm node standby node2", correct: true },
            { text: "crm node maintenance node2", correct: false },
            { text: "crm node fence node2", correct: false },
            { text: "crm resource ban all node2", correct: false }
        ],
        rationale: "`crm node standby <node>` sets the node attribute `standby=on`. Pacemaker migrates all resources off that node, while the node stays online in Corosync and continues contributing to quorum."
    },
    {
        type: "SINGLE",
        text: "After putting `node2` into node maintenance mode with `crm node maintenance node2`, which command returns `node2` to normal cluster management?",
        options: [
            { text: "crm node ready node2", correct: true },
            { text: "crm node online node2", correct: false },
            { text: "crm node manage node2", correct: false },
            { text: "crm node clear node2", correct: false }
        ],
        rationale: "`crm node maintenance <node>` sets the `maintenance=on` node attribute; the inverse command to exit node maintenance mode is `crm node ready <node>` (`online` is the inverse of `standby`)."
    },
    {
        type: "SINGLE",
        text: "What is the exact effect of running `crm resource unmanage rsc_db`?",
        options: [
            { text: "Pacemaker sets `is-managed=false` on `rsc_db`, leaving it in its current state and stopping start/stop recovery actions while continuing to monitor it", correct: true },
            { text: "Pacemaker stops `rsc_db` and disables all monitoring operations on it", correct: false },
            { text: "Pacemaker sets `maintenance=true` on `rsc_db` and stops all monitoring operations", correct: false },
            { text: "Pacemaker deletes all constraints referencing `rsc_db`", correct: false }
        ],
        rationale: "Setting `is-managed=false` (`crm resource unmanage`) tells Pacemaker not to start or stop the resource, while monitor operations still run (unlike `maintenance=true`, which also suspends monitoring)."
    },
    {
        type: "SINGLE",
        text: "You need to export the complete raw XML of the live CIB to a backup file `/root/cib-backup.xml` for auditing. Which command is specifically designed for low-level XML CIB queries and exports?",
        options: [
            { text: "cibadmin --query > /root/cib-backup.xml", correct: true },
            { text: "crm configure show > /root/cib-backup.xml", correct: false },
            { text: "crm_mon --as-xml > /root/cib-backup.xml", correct: false },
            { text: "crm status xml > /root/cib-backup.xml", correct: false }
        ],
        rationale: "`cibadmin --query` (or `cibadmin -Q`) outputs the exact raw XML of the live CIB, including both `<configuration>` and `<status>` sections. (`crm configure show` outputs crmsh CLI syntax unless `xml` is specified.)"
    },
    {
        type: "SINGLE",
        text: "Which command displays the CIB configuration in raw XML format directly from `crmsh`?",
        options: [
            { text: "crm configure show xml", correct: true },
            { text: "crm configure dump --raw", correct: false },
            { text: "crm cib xml-view", correct: false },
            { text: "crm status --xml", correct: false }
        ],
        rationale: "`crm configure show xml` prints the CIB `<configuration>` section in raw XML format instead of the human-readable crmsh syntax."
    },
    {
        type: "SINGLE",
        text: "When you execute `crm configure verify` in the interactive shell, what does it check?",
        options: [
            { text: "Syntax validity, XML schema compliance, resource agent parameter correctness, and semantic consistency of the staged CIB", correct: true },
            { text: "Network latency between Corosync ring interfaces on all nodes", correct: false },
            { text: "Whether all SBD slots on shared storage are readable", correct: false },
            { text: "Whether Hawk2 SSL certificates are valid and unexpired", correct: false }
        ],
        rationale: "`crm configure verify` validates the staged configuration against Pacemaker's RelaxNG schema and checks resource agent parameters and constraint references before committing."
    },
    {
        type: "SINGLE",
        text: "Which Hawk2 feature allows administrators to inspect past cluster transitions, view resource state timelines, and analyze historical PE (Policy Engine) graphs directly in the browser?",
        options: [
            { text: "History Explorer", correct: true },
            { text: "Batch Mode Simulator", correct: false },
            { text: "Constraint Graph", correct: false },
            { text: "Cluster Dashboard", correct: false }
        ],
        rationale: "Hawk2's **History Explorer** generates and parses cluster reports (`hb_report` / `crm report`), presenting a chronological list of Policy Engine transitions, logs, diffs, and transition graphs in the web UI."
    },
    {
        type: "SINGLE",
        text: "In Hawk2, what is the purpose of **Wizards**?",
        options: [
            { text: "To guide administrators step-by-step through creating common multi-resource configurations (such as Apache, NFS, or DRBD) with appropriate constraints", correct: true },
            { text: "To automatically upgrade SLES packages across all cluster nodes", correct: false },
            { text: "To compile custom OCF resource agents from C source code", correct: false },
            { text: "To configure Corosync multicast routing tables on network switches", correct: false }
        ],
        rationale: "Hawk2 Wizards (backed by `crmsh` cluster scripts) provide guided templates for deploying complex HA workloads—creating primitives, groups, clones, and constraints with validated defaults."
    },
    {
        type: "SINGLE",
        text: "You want to monitor multiple separate SLE HA clusters from a single Hawk2 web interface. Which Hawk2 view provides this multi-cluster overview?",
        options: [
            { text: "Dashboard", correct: true },
            { text: "History Explorer", correct: false },
            { text: "Configuration -> Nodes", correct: false },
            { text: "Batch Mode", correct: false }
        ],
        rationale: "The Hawk2 **Dashboard** can be configured to aggregate and display the real-time health status of multiple independent SUSE HA clusters from a single browser window."
    },
    {
        type: "SINGLE",
        text: "Which `crm` command lists all available cluster configuration scripts (wizards) that can be run from the command line?",
        options: [
            { text: "crm script list", correct: true },
            { text: "crm wizard show", correct: false },
            { text: "crm ra list wizard", correct: false },
            { text: "crm configure templates", correct: false }
        ],
        rationale: "`crm script list` displays the built-in and custom cluster scripts (such as `virtual-ip`, `apache`, `filesystem`, `gfs2`) used by both `crmsh` and Hawk2 Wizards."
    },
    {
        type: "SINGLE",
        text: "What does the command `crm history transition` display?",
        options: [
            { text: "Details, logs, and resource actions associated with a specific Pacemaker Policy Engine transition", correct: true },
            { text: "The current Corosync token timeout and retransmissions", correct: false },
            { text: "A live stream of systemd journal messages from `hawk.service`", correct: false },
            { text: "The list of uncommitted changes in the active Shadow CIB", correct: false }
        ],
        rationale: "Within `crm history`, `transition` (or `peinputs`) inspects Pacemaker Policy Engine transitions, showing which actions were scheduled and the relevant log entries from that transition."
    },
    {
        type: "SINGLE",
        text: "You want to test what Pacemaker would do if `node1` suddenly failed, using a Shadow CIB named `sim1`, without affecting the live cluster. Which command runs this simulation?",
        options: [
            { text: "crm_simulate -x /var/lib/pacemaker/cib/shadow.sim1 -S -d node1", correct: true },
            { text: "crm resource simulate --kill node1", correct: false },
            { text: "crm node fence node1 --dry-run", correct: false },
            { text: "cibadmin --simulate --offline node1", correct: false }
        ],
        rationale: "`crm_simulate` takes an XML CIB (`-x` or `-L` for live), simulates cluster transitions (`-S`), and can inject hypothetical node failures (`-d <node>` for down/offline) or resource failures."
    },
    {
        type: "SINGLE",
        text: "In Pacemaker ACL syntax inside `crmsh`, which rule keyword grants permission to view an XML element and its children without allowing modifications?",
        options: [
            { text: "read", correct: true },
            { text: "view", correct: false },
            { text: "allow-get", correct: false },
            { text: "monitor", correct: false }
        ],
        rationale: "Pacemaker ACL rules use three permission keywords: `read` (view only), `write` (create, modify, delete), and `deny` (explicitly prohibit access)."
    },
    {
        type: "SINGLE",
        text: "In a Pacemaker `acl_role` definition, if a user matches both a `deny` rule and a `read` rule for the same XML path, which rule takes precedence?",
        options: [
            { text: "The first matching rule in the role definition (top-to-bottom evaluation order)", correct: true },
            { text: "The `read` rule always overrides `deny`", correct: false },
            { text: "The `write` rule always overrides `deny`", correct: false },
            { text: "Pacemaker rejects the CIB during commit as a syntax error", correct: false }
        ],
        rationale: "Pacemaker evaluates ACL rules sequentially in the order they appear within an `acl_role`, and the first matching rule wins. Therefore, specific `deny` or `write` rules must be placed before broader catch-all `read` rules."
    },
    {
        type: "SINGLE",
        text: "Which `crm configure` subcommand binds a Linux username (such as `operator1`) to one or more defined `acl_role` entries?",
        options: [
            { text: "acl_target", correct: true },
            { text: "acl_user_bind", correct: false },
            { text: "acl_assign", correct: false },
            { text: "acl_principal", correct: false }
        ],
        rationale: "`acl_target <username> <role1> [role2 ...]` assigns one or more `acl_role` definitions to a specific Linux user (while `acl_group` assigns roles to a Linux group)."
    },
    {
        type: "SINGLE",
        text: "You want to switch back from an active Shadow CIB to managing the live cluster CIB inside `crmsh`. Which command should you run?",
        options: [
            { text: "crm cib use live", correct: true },
            { text: "crm cib exit", correct: false },
            { text: "crm configure live", correct: false },
            { text: "crm cib reset --live", correct: false }
        ],
        rationale: "`crm cib use live` switches the `crmsh` context back to the live cluster CIB (indicated by the prompt changing from `crm(shadow_name/node1)#` back to `crm(live/node1)#`)."
    },
    {
        type: "SINGLE",
        text: "Which command permanently removes an obsolete Shadow CIB named `old_test` from disk?",
        options: [
            { text: "crm cib delete old_test", correct: true },
            { text: "crm cib drop old_test", correct: false },
            { text: "crm configure erase old_test", correct: false },
            { text: "crm_shadow --remove old_test", correct: false }
        ],
        rationale: "`crm cib delete <shadow_name>` deletes the specified Shadow CIB file. (Note: the underlying Pacemaker utility uses `crm_shadow --delete <name>`, not `--remove`.)"
    },
    {
        type: "SINGLE",
        text: "Which command displays the current cluster status with failcounts, resource operations, and inactive resources directly using `crmsh`?",
        options: [
            { text: "crm status full", correct: true },
            { text: "crm status --all-ops", correct: false },
            { text: "crm configure status", correct: false },
            { text: "crm resource failcounts", correct: false }
        ],
        rationale: "`crm status` accepts modifiers such as `full` (equivalent to `crm_mon -1 -r -f -o -n`), `bynode`, `inactive`, `ops`, `timing`, and `failcounts`."
    },

    // --- MULTI (36-46) ---
    {
        type: "MULTI",
        text: "Which two commands can be used to inspect the currently configured Pacemaker cluster properties (such as `stonith-enabled` or `no-quorum-policy`)? (Select 2 options)",
        options: [
            { text: "crm configure show type:property", correct: true },
            { text: "crm configure show cib-bootstrap-options", correct: true },
            { text: "crm node show-properties", correct: false },
            { text: "crm ra info property", correct: false },
            { text: "corosync-cfgtool -p", correct: false }
        ],
        rationale: "Cluster properties are stored in the `cib-bootstrap-options` property set. Both `crm configure show cib-bootstrap-options` and `crm configure show type:property` display them."
    },
    {
        type: "MULTI",
        text: "Which three `crm resource` subcommands can be used to control or troubleshoot the operational state of a resource? (Select 3 options)",
        options: [
            { text: "crm resource start <rsc>", correct: true },
            { text: "crm resource cleanup <rsc>", correct: true },
            { text: "crm resource maintenance <rsc> on", correct: true },
            { text: "crm resource fence <rsc>", correct: false },
            { text: "crm resource quorum <rsc>", correct: false }
        ],
        rationale: "`start`, `cleanup`, and `maintenance` are valid `crm resource` subcommands. Fencing applies to nodes (`crm node fence`), and quorum is a Corosync/cluster-level concept."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe the Hawk2 web interface in SLES HA 15? (Select 2 options)",
        options: [
            { text: "It listens on TCP port 7630 over HTTPS by default", correct: true },
            { text: "It allows administrators to edit resources, constraints, and node states via a browser", correct: true },
            { text: "It must be installed on a dedicated external server outside the cluster", correct: false },
            { text: "It replaces Corosync for cluster membership communication", correct: false },
            { text: "It requires Apache HTTP Server (`apache2.service`) to be running on every node", correct: false }
        ],
        rationale: "Hawk2 runs directly on cluster nodes via `hawk.service` (using an embedded Puma server, not Apache) on HTTPS port 7630, providing full web-based cluster management."
    },
    {
        type: "MULTI",
        text: "Which two commands are valid ways to view the active configuration of a specific primitive named `rsc_vip`? (Select 2 options)",
        options: [
            { text: "crm configure show rsc_vip", correct: true },
            { text: "cibadmin --query --xpath \"//primitive[@id='rsc_vip']\"", correct: true },
            { text: "crm status rsc_vip --config", correct: false },
            { text: "crm ra show rsc_vip", correct: false },
            { text: "crm_mon -r rsc_vip", correct: false }
        ],
        rationale: "`crm configure show <id>` prints the crmsh definition of a specific CIB object, and `cibadmin --query --xpath` extracts the matching XML node directly from the CIB."
    },
    {
        type: "MULTI",
        text: "When working with Shadow CIBs in `crmsh`, which three subcommands belong to the `crm cib` management level? (Select 3 options)",
        options: [
            { text: "new", correct: true },
            { text: "diff", correct: true },
            { text: "commit", correct: true },
            { text: "standby", correct: false },
            { text: "cleanup", correct: false }
        ],
        rationale: "The `crm cib` level provides `new`, `use`, `diff`, `commit`, `delete`, `reset`, `list`, and `import` for managing Shadow CIBs."
    },
    {
        type: "MULTI",
        text: "Which two conditions must be met for a non-root user named `db_ops` to manage a specific database resource using Pacemaker ACLs? (Select 2 options)",
        options: [
            { text: "The cluster property `enable-acl` must be set to `true`", correct: true },
            { text: "The user `db_ops` must be a member of the `haclient` group and mapped via `acl_target` (or `acl_group`) to an `acl_role`", correct: true },
            { text: "The user `db_ops` must have UID 0 in `/etc/passwd`", correct: false },
            { text: "The `stonith-enabled` property must be set to `false`", correct: false },
            { text: "Corosync must be configured with `secauth: off`", correct: false }
        ],
        rationale: "Pacemaker ACLs require `enable-acl=true`, `haclient` group membership for IPC/Hawk2 access, and an `acl_role` bound to the user via `acl_target` or to their group via `acl_group`."
    },
    {
        type: "MULTI",
        text: "Which two statements are true regarding `crm configure rsc_defaults` and `crm configure op_defaults`? (Select 2 options)",
        options: [
            { text: "`rsc_defaults` sets cluster-wide default resource meta-attributes such as `resource-stickiness` or `migration-threshold`", correct: true },
            { text: "`op_defaults` sets cluster-wide default operation attributes such as `timeout` or `record-pending`", correct: true },
            { text: "`rsc_defaults` overrides explicit meta-attributes configured on individual primitives", correct: false },
            { text: "`op_defaults` is used to define STONITH fencing topology levels", correct: false },
            { text: "Changes to `rsc_defaults` require restarting Corosync on all nodes", correct: false }
        ],
        rationale: "`rsc_defaults` provides fallback resource meta-attributes and `op_defaults` provides fallback operation attributes; explicit settings on an individual resource or operation always take precedence over defaults."
    },
    {
        type: "MULTI",
        text: "Which two `crm node` subcommands change whether Pacemaker schedules or manages resources on a specific node without shutting down Corosync? (Select 2 options)",
        options: [
            { text: "crm node standby <node>", correct: true },
            { text: "crm node maintenance <node>", correct: true },
            { text: "crm node fence <node>", correct: false },
            { text: "crm node delete <node>", correct: false },
            { text: "crm node clearstate <node>", correct: false }
        ],
        rationale: "`crm node standby` evacuates resources from the node while keeping it in Corosync; `crm node maintenance` leaves resources running on the node unmanaged and unmonitored while keeping Corosync active."
    },
    {
        type: "MULTI",
        text: "In Hawk2, which three actions can be performed directly from the web UI? (Select 3 options)",
        options: [
            { text: "Switching a node into Standby or Maintenance mode", correct: true },
            { text: "Viewing and creating Location, Colocation, and Order constraints", correct: true },
            { text: "Simulating node failures and resource transitions in Batch Mode", correct: true },
            { text: "Formatting a new OCFS2 block device via `mkfs.ocfs2`", correct: false },
            { text: "Flashing IPMI firmware on cluster hardware nodes", correct: false }
        ],
        rationale: "Hawk2 provides full Pacemaker administration including node state transitions, constraint management, wizards, History Explorer, and Batch Mode simulation, but it does not perform low-level storage formatting or hardware firmware flashing."
    },
    {
        type: "MULTI",
        text: "Which two commands can be used to inspect available resource agent classes (such as `ocf`, `systemd`, `stonith`, `lsb`) on a SLE HA 15 node? (Select 2 options)",
        options: [
            { text: "crm ra classes", correct: true },
            { text: "crm_resource --list-standards", correct: true },
            { text: "crm configure classes", correct: false },
            { text: "cibadmin --list-agents", correct: false },
            { text: "crm status classes", correct: false }
        ],
        rationale: "Both `crm ra classes` and `crm_resource --list-standards` list the supported resource agent classes/standards installed on the node."
    },
    {
        type: "MULTI",
        text: "Which two `crm resource` commands prevent a resource from running on `node1`? (Select 2 options)",
        options: [
            { text: "crm resource ban <rsc> node1", correct: true },
            { text: "crm resource move <rsc> node2", correct: true },
            { text: "crm resource unmanage <rsc>", correct: false },
            { text: "crm resource cleanup <rsc> node1", correct: false },
            { text: "crm resource refresh <rsc>", correct: false }
        ],
        rationale: "`crm resource ban <rsc> node1` creates a `-INFINITY` location constraint banning the resource from `node1`. `crm resource move <rsc> node2` creates an `INFINITY` location constraint preferring `node2`, moving it off `node1`."
    },

    // --- FILL (47-54) ---
    {
        type: "FILL",
        text: "Enter the exact `crm` command to display the current cluster status in a non-interactive CLI view.",
        answer: "crm status",
        validAnswers: ["crm status", "crm_mon -1", "crm_mon -1r"],
        rationale: "`crm status` (a wrapper around `crm_mon -1`) prints the current cluster status including nodes, online/offline state, and running resources."
    },
    {
        type: "FILL",
        text: "Enter the exact TCP port number on which the Hawk2 web interface listens by default.",
        answer: "7630",
        validAnswers: ["7630", "tcp/7630"],
        rationale: "Hawk2 listens on TCP port 7630 over HTTPS (`https://<node>:7630`)."
    },
    {
        type: "FILL",
        text: "Enter the default Linux username used to log in to the Hawk2 web interface.",
        answer: "hacluster",
        validAnswers: ["hacluster"],
        rationale: "The `hacluster` account is the default administrative user for Hawk2 on SUSE Linux Enterprise High Availability."
    },
    {
        type: "FILL",
        text: "Enter the exact Pacemaker cluster property (key=value) required to activate Access Control List (ACL) enforcement.",
        answer: "enable-acl=true",
        validAnswers: ["enable-acl=true", "enable-acl=\"true\""],
        rationale: "Setting `enable-acl=true` via `crm configure property enable-acl=true` enables Pacemaker's CIB ACL engine."
    },
    {
        type: "FILL",
        text: "Enter the exact `crm` command to remove temporary CLI move/ban location constraints from a resource named `rsc_apache`.",
        answer: "crm resource clear rsc_apache",
        validAnswers: ["crm resource clear rsc_apache", "crm resource unmove rsc_apache"],
        rationale: "`crm resource clear rsc_apache` deletes `cli-prefer-rsc_apache` and `cli-ban-rsc_apache` constraints created by `move` or `ban`."
    },
    {
        type: "FILL",
        text: "Enter the exact `crm` command to create a new Shadow CIB named `staging` based on the live cluster configuration.",
        answer: "crm cib new staging",
        validAnswers: ["crm cib new staging"],
        rationale: "`crm cib new staging` copies the current live CIB into a new Shadow CIB named `staging` and switches the context to it."
    },
    {
        type: "FILL",
        text: "Enter the exact `crm` command to bring a node named `node1` back from standby mode to normal online operation.",
        answer: "crm node online node1",
        validAnswers: ["crm node online node1"],
        rationale: "`crm node online node1` removes the `standby=on` attribute so Pacemaker can schedule resources on `node1` again."
    },
    {
        type: "FILL",
        text: "Enter the exact systemd unit name for the Hawk2 web management service.",
        answer: "hawk.service",
        validAnswers: ["hawk.service", "hawk"],
        rationale: "The Hawk2 web interface is controlled by `hawk.service` (`systemctl status hawk.service`)."
    },

    // --- ORDER (55-58) ---
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to safely create, test, and apply a cluster configuration change using a Shadow CIB in `crmsh`.",
        items: [
            "Create and switch to a Shadow CIB with `crm cib new test_cib`",
            "Modify resources or constraints inside `crm configure` and commit to the shadow CIB",
            "Simulate and compare changes using `crm cib diff` and `crm_simulate`",
            "Apply the validated Shadow CIB to the live cluster with `crm cib commit test_cib`"
        ],
        correct: [
            "Create and switch to a Shadow CIB with `crm cib new test_cib`",
            "Modify resources or constraints inside `crm configure` and commit to the shadow CIB",
            "Simulate and compare changes using `crm cib diff` and `crm_simulate`",
            "Apply the validated Shadow CIB to the live cluster with `crm cib commit test_cib`"
        ],
        rationale: "The Shadow CIB workflow is: create the shadow copy (`new`), stage edits inside it, validate/diff/simulate the impact, and finally push the shadow CIB to the live cluster (`commit`)."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to configure Pacemaker ACLs granting read-only access to a new Linux user named `auditor`.",
        items: [
            "Create the Linux user `auditor` and add them to the `haclient` group",
            "Enable ACL enforcement globally with `crm configure property enable-acl=true`",
            "Define a read-only `acl_role` referencing the CIB root xpath",
            "Bind the user to the role with `crm configure acl_target auditor <role_name>`"
        ],
        correct: [
            "Create the Linux user `auditor` and add them to the `haclient` group",
            "Enable ACL enforcement globally with `crm configure property enable-acl=true`",
            "Define a read-only `acl_role` referencing the CIB root xpath",
            "Bind the user to the role with `crm configure acl_target auditor <role_name>`"
        ],
        rationale: "First ensure the OS user exists in `haclient`, enable `enable-acl=true` in cluster properties, define the `acl_role` permissions, and then map the user to the role via `acl_target`."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to enable and access the Hawk2 web interface on a newly deployed SLE HA 15 node.",
        items: [
            "Set a strong password for the `hacluster` user with `passwd hacluster`",
            "Open TCP port 7630 in the firewall if firewalld is active",
            "Start and enable the web service with `systemctl enable --now hawk.service`",
            "Navigate to `https://<node-ip>:7630` in a browser and log in as `hacluster`"
        ],
        correct: [
            "Set a strong password for the `hacluster` user with `passwd hacluster`",
            "Open TCP port 7630 in the firewall if firewalld is active",
            "Start and enable the web service with `systemctl enable --now hawk.service`",
            "Navigate to `https://<node-ip>:7630` in a browser and log in as `hacluster`"
        ],
        rationale: "Before logging into Hawk2, `hacluster` needs a password, port 7630 must be reachable through the firewall, `hawk.service` must be running, and then the administrator connects via HTTPS."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to temporarily move `rsc_web` to `node2` for verification and then restore automatic placement.",
        items: [
            "Run `crm resource move rsc_web node2` to migrate the resource",
            "Verify `rsc_web` is running on `node2` using `crm status`",
            "Inspect the generated `cli-prefer-rsc_web` constraint with `crm configure show`",
            "Remove the temporary constraint with `crm resource clear rsc_web`"
        ],
        correct: [
            "Run `crm resource move rsc_web node2` to migrate the resource",
            "Verify `rsc_web` is running on `node2` using `crm status`",
            "Inspect the generated `cli-prefer-rsc_web` constraint with `crm configure show`",
            "Remove the temporary constraint with `crm resource clear rsc_web`"
        ],
        rationale: "Moving a resource creates a temporary `cli-prefer` location constraint; after verifying operation on the target node, `crm resource clear` removes that constraint so normal placement resumes."
    },

    // --- MATCHING (59-63) ---
    {
        type: "MATCHING",
        text: "Match each `crm resource` subcommand with its exact operational effect.",
        pairs: [
            { term: "crm resource cleanup", def: "Resets failcounts and failure history and forces a resource re-probe" },
            { term: "crm resource clear", def: "Removes temporary cli-prefer or cli-ban location constraints" },
            { term: "crm resource unmanage", def: "Sets is-managed=false so Pacemaker stops starting or stopping the resource" },
            { term: "crm resource stop", def: "Sets target-role=Stopped to cleanly shut down the resource" }
        ],
        rationale: "Understanding the distinction between `cleanup` (failcounts), `clear` (CLI constraints), `unmanage` (is-managed=false), and `stop` (target-role=Stopped) is essential for safe cluster administration."
    },
    {
        type: "MATCHING",
        text: "Match each `crm node` subcommand with its corresponding cluster behavior.",
        pairs: [
            { term: "crm node standby", def: "Migrates all resources off the node while keeping it in Corosync quorum" },
            { term: "crm node online", def: "Clears standby mode so Pacemaker can schedule resources on the node again" },
            { term: "crm node maintenance", def: "Leaves resources running on the node unmanaged and suspends their monitoring" },
            { term: "crm node ready", def: "Exits node maintenance mode and resumes Pacemaker management and monitoring" }
        ],
        rationale: "`standby`/`online` control whether a node can host resources, whereas `maintenance`/`ready` toggle Pacemaker management and monitoring of resources already on that node."
    },
    {
        type: "MATCHING",
        text: "Match each Hawk2 web UI component with its primary function.",
        pairs: [
            { term: "Dashboard", def: "Monitors the real-time health of one or more HA clusters from a single view" },
            { term: "Wizards", def: "Provides guided templates to deploy multi-resource HA workloads and constraints" },
            { term: "Batch Mode", def: "Stages edits in a Shadow CIB to simulate transitions before applying them" },
            { term: "History Explorer", def: "Analyzes past Policy Engine transitions, logs, and graphs in the browser" }
        ],
        rationale: "Each Hawk2 module maps to a core administrative workflow: Dashboard (multi-cluster monitoring), Wizards (templated deployment), Batch Mode (safe staging/simulation), and History Explorer (post-mortem analysis)."
    },
    {
        type: "MATCHING",
        text: "Match each Pacemaker CLI tool with its primary purpose.",
        pairs: [
            { term: "crm_mon -1r", def: "Prints a one-shot cluster status snapshot including inactive resources" },
            { term: "cibadmin --query", def: "Outputs the raw XML content of the live Cluster Information Base" },
            { term: "crm_simulate", def: "Predicts Policy Engine transitions for hypothetical node or resource events" },
            { term: "crm ra info", def: "Displays parameters, timeouts, and metadata for a specific resource agent" }
        ],
        rationale: "`crm_mon`, `cibadmin`, `crm_simulate`, and `crm ra info` are the core CLI tools for status inspection, XML querying, transition simulation, and resource agent documentation."
    },
    {
        type: "MATCHING",
        text: "Match each Pacemaker ACL configuration element with its role in access control.",
        pairs: [
            { term: "enable-acl=true", def: "Cluster property that activates Pacemaker CIB access control enforcement" },
            { term: "acl_role", def: "Named set of read, write, and deny rules targeting CIB XML paths" },
            { term: "acl_target", def: "Binds a specific Linux username to one or more defined ACL roles" },
            { term: "haclient", def: "Linux group required for non-root users to connect to Pacemaker and Hawk2" }
        ],
        rationale: "Pacemaker ACLs combine Linux group access (`haclient`), global activation (`enable-acl=true`), permission sets (`acl_role`), and user-to-role bindings (`acl_target`)."
    }
]);
