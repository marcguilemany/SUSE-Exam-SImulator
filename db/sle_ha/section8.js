// =============================================================================
// SECTION 8: MAINTENANCE, UPGRADES & TROUBLESHOOTING (HB_REPORT)
// =============================================================================
// [Topic Overview]
// This section covers safe cluster maintenance workflows, rolling upgrades of
// SUSE Linux Enterprise High Availability 15 nodes, Pacemaker Remote
// architecture, diagnostic utilities, and root-cause troubleshooting.
// -----------------------------------------------------------------------------
//
// * Cluster Maintenance Workflows
//   - Global maintenance-mode=true, Node maintenance, Resource maintenance/unmanage
//   - Standby mode and pre-exit verification checks
//
// * Rolling Upgrades & Health Checks
//   - Node-by-node standby/upgrade/rejoin workflow, crm cluster health
//
// * Pacemaker Remote
//   - pacemaker_remote daemon, Remote Nodes vs Guest Nodes
//   - TCP port 3121, /etc/pacemaker/authkey, ocf:pacemaker:remote
//
// * Troubleshooting & Diagnostics
//   - crm report / hb_report, crm history, crm_verify -L -V, crm_simulate -Ls
//   - journalctl -u pacemaker -u corosync, /var/log/pacemaker/pacemaker.log
//   - sbd list / sbd dump, corosync-quorumtool
//
// * Common Failure Scenarios
//   - Failed monitor actions, unmanaged resources, fencing loops, quorum loss,
//     and unsatisfiable constraints
//
// =============================================================================
window.loadTopic("Maintenance, Upgrades & Troubleshooting (hb_report)", [
    // --- SINGLE (1-35) ---
    {
        type: "SINGLE",
        text: "You need to perform a brief storage array firmware update that may cause transient I/O pauses across all cluster nodes, and you want Pacemaker to leave all resources running without executing any monitor, start, stop, or recovery actions. Which cluster property should you set?",
        options: [
            { text: "crm configure property maintenance-mode=true", correct: true },
            { text: "crm configure property is-managed-default=false", correct: false },
            { text: "crm configure property stop-all-resources=true", correct: false },
            { text: "crm configure property no-quorum-policy=ignore", correct: false }
        ],
        rationale: "Setting global `maintenance-mode=true` puts all resources across the entire cluster into unmanaged mode and suspends all recurring monitor operations, preventing false failures and failovers during maintenance."
    },
    {
        type: "SINGLE",
        text: "What is the critical difference between setting `is-managed=false` on a resource versus setting `maintenance=true` on a resource?",
        options: [
            { text: "`is-managed=false` stops Pacemaker from starting or stopping the resource but keeps running monitor operations, whereas `maintenance=true` also suspends monitor operations", correct: true },
            { text: "`is-managed=false` immediately stops the resource, whereas `maintenance=true` migrates it to another node", correct: false },
            { text: "`maintenance=true` only applies to STONITH resources, whereas `is-managed=false` applies to OCF primitives", correct: false },
            { text: "There is no functional difference; both disable monitoring and recovery identically", correct: false }
        ],
        rationale: "When `is-managed=false` is set (`crm resource unmanage`), Pacemaker continues to run monitor operations and reports status changes (without recovering). When `maintenance=true` is set (`crm resource maintenance <rsc> on`), Pacemaker suspends both recovery and monitoring."
    },
    {
        type: "SINGLE",
        text: "Before setting `maintenance-mode=false` after completing manual work on a cluster, what is the most important verification step an administrator must perform?",
        options: [
            { text: "Verify that every resource is actually running in its expected state on the exact node where Pacemaker last recorded it, and not duplicated on multiple nodes", correct: true },
            { text: "Delete all STONITH primitives from the CIB so fencing cannot trigger on exit", correct: false },
            { text: "Restart `corosync.service` simultaneously on all cluster nodes", correct: false },
            { text: "Reset `resource-stickiness` to 0 across all resources", correct: false }
        ],
        rationale: "When exiting maintenance mode, Pacemaker immediately re-probes all resources. If a resource was accidentally started on two nodes or left stopped unexpectedly, Pacemaker may trigger immediate recovery actions or fencing."
    },
    {
        type: "SINGLE",
        text: "During a rolling upgrade of a 3-node SLE HA 15 cluster, what is the recommended way to evacuate workloads from `node1` before patching and rebooting it?",
        options: [
            { text: "Place `node1` into standby mode (`crm node standby node1`), verify resources migrated cleanly, stop cluster services on `node1`, patch, reboot, and bring it back online", correct: true },
            { text: "Power off `node1` abruptly so STONITH fences it and triggers automatic failover", correct: false },
            { text: "Set `maintenance-mode=true` on the whole cluster and patch all three nodes simultaneously", correct: false },
            { text: "Remove `node1` from `/etc/corosync/corosync.conf` before running `zypper patch`", correct: false }
        ],
        rationale: "A rolling upgrade maintains continuous service availability by moving one node at a time into standby, verifying clean failover, patching/upgrading and rebooting that node, rejoining it (`crm node online`), and repeating for the next node."
    },
    {
        type: "SINGLE",
        text: "Which `crmsh` command runs an automated diagnostic check across cluster nodes to verify cluster configuration, Corosync health, disk space, and package/system consistency prior to or after an upgrade?",
        options: [
            { text: "crm cluster health", correct: true },
            { text: "crm status --health", correct: false },
            { text: "crm_verify --cluster-health", correct: false },
            { text: "crm node audit", correct: false }
        ],
        rationale: "`crm cluster health` executes the built-in health check cluster script across all nodes, inspecting cluster state, software versions, disk usage, and configuration consistency."
    },
    {
        type: "SINGLE",
        text: "What is the primary architectural purpose of **Pacemaker Remote** (`pacemaker_remote`) in SUSE Linux Enterprise High Availability 15?",
        options: [
            { text: "To allow Pacemaker to manage resources on additional physical servers (remote nodes) or VMs/containers (guest nodes) without running the full Corosync membership stack on them", correct: true },
            { text: "To provide an encrypted WebSocket proxy for Hawk2 across WAN links", correct: false },
            { text: "To synchronize `/etc/corosync/corosync.conf` across geographically dispersed clusters", correct: false },
            { text: "To replace SBD shared storage fencing with an SSH-based power management daemon", correct: false }
        ],
        rationale: "`pacemaker_remote` extends Pacemaker resource management beyond the Corosync scalability limit (typically 16-32 Corosync nodes) by running a lightweight daemon on remote or guest nodes that accepts resource commands from full cluster nodes."
    },
    {
        type: "SINGLE",
        text: "Which TCP port does the `pacemaker_remote` daemon listen on by default for TLS-encrypted connections from full Pacemaker cluster nodes?",
        options: [
            { text: "TCP port 3121", correct: true },
            { text: "TCP port 7630", correct: false },
            { text: "TCP port 5405", correct: false },
            { text: "TCP port 21064", correct: false }
        ],
        rationale: "`pacemaker_remote` listens on TCP port 3121 by default. (Port 7630 is Hawk2, UDP 5405 is Corosync, and TCP 21064 is DLM.)"
    },
    {
        type: "SINGLE",
        text: "Which shared secret file must be identical on all full cluster nodes and all `pacemaker_remote` nodes (with `root:haclient` ownership and `0640` permissions) to authenticate Pacemaker Remote connections?",
        options: [
            { text: "/etc/pacemaker/authkey", correct: true },
            { text: "/etc/corosync/authkey", correct: false },
            { text: "/etc/hawk/authkey", correct: false },
            { text: "/var/lib/pacemaker/remote.key", correct: false }
        ],
        rationale: "Pacemaker Remote authenticates TLS PSK connections using `/etc/pacemaker/authkey` (distinct from Corosync's `/etc/corosync/authkey`)."
    },
    {
        type: "SINGLE",
        text: "What distinguishes a Pacemaker **Guest Node** from a Pacemaker **Remote Node**?",
        options: [
            { text: "A Guest Node is a VM or container whose lifecycle is itself managed as a Pacemaker resource (with `remote-node` meta-attributes), whereas a Remote Node is a bare-metal or unmanaged host integrated via an `ocf:pacemaker:remote` primitive", correct: true },
            { text: "A Guest Node runs full Corosync, whereas a Remote Node runs `pacemaker_remote`", correct: false },
            { text: "A Guest Node can participate in Corosync quorum voting, whereas a Remote Node cannot", correct: false },
            { text: "A Guest Node does not require `/etc/pacemaker/authkey`, whereas a Remote Node does", correct: false }
        ],
        rationale: "Both Guest Nodes and Remote Nodes run `pacemaker_remote` and do not vote in Corosync quorum. A Guest Node is a cluster-managed VM/container (e.g., `VirtualDomain` with `remote-node` meta-attributes), while a Remote Node is an externally booted host represented by an `ocf:pacemaker:remote` resource."
    },
    {
        type: "SINGLE",
        text: "Which resource agent is used in the CIB to integrate a standalone physical server running `pacemaker_remote` into the cluster as a Remote Node?",
        options: [
            { text: "ocf:pacemaker:remote", correct: true },
            { text: "ocf:heartbeat:RemoteNode", correct: false },
            { text: "systemd:pacemaker_remote", correct: false },
            { text: "stonith:external/remote", correct: false }
        ],
        rationale: "A standalone Remote Node is added to the cluster by creating a primitive using the `ocf:pacemaker:remote` resource agent pointing to the remote host's IP/hostname and port 3121."
    },
    {
        type: "SINGLE",
        text: "SUSE Support asks you to collect logs, CIB snapshots, PE inputs, and Corosync data from all cluster nodes for a specific incident that occurred between 08:00 and 10:00 today. Which command generates this comprehensive troubleshooting archive?",
        options: [
            { text: "crm report -f 08:00 -t 10:00 /tmp/ha-incident", correct: true },
            { text: "crm status --export /tmp/ha-incident.tar.bz2", correct: false },
            { text: "cibadmin --archive 08:00..10:00 /tmp/ha-incident", correct: false },
            { text: "supportconfig -H 08:00-10:00", correct: false }
        ],
        rationale: "`crm report` (which replaced/wraps `hb_report`) gathers synchronized logs, CIBs, PE graphs, Corosync status, and system info from all cluster nodes for the specified `-f` (from) and `-t` (to) time window."
    },
    {
        type: "SINGLE",
        text: "Which command verifies the currently active live CIB for XML schema errors, deprecated syntax, or configuration problems and prints verbose warnings?",
        options: [
            { text: "crm_verify -L -V", correct: true },
            { text: "crm_mon -V -L", correct: false },
            { text: "cibadmin --verify --live", correct: false },
            { text: "corosync-cfgtool -V", correct: false }
        ],
        rationale: "`crm_verify -L -V` connects to the live CIB (`-L`) and runs full validation with verbose output (`-V`), reporting errors such as missing STONITH devices or invalid resource parameters."
    },
    {
        type: "SINGLE",
        text: "You want to see the exact placement scores and allocation decisions Pacemaker's Policy Engine is currently calculating for all resources in the live cluster. Which command displays the live allocation scores and simulated transitions?",
        options: [
            { text: "crm_simulate -Ls", correct: true },
            { text: "crm_verify -Ls", correct: false },
            { text: "crm status scores", correct: false },
            { text: "cibadmin --scores", correct: false }
        ],
        rationale: "`crm_simulate -Ls` reads the live CIB (`-L`) and prints the complete resource allocation scores (`-s`) for every resource on every node, which is essential for diagnosing why a resource will not start or migrate."
    },
    {
        type: "SINGLE",
        text: "Where is Pacemaker's dedicated detail log file located by default on SLES 15 HA systems?",
        options: [
            { text: "/var/log/pacemaker/pacemaker.log", correct: true },
            { text: "/var/log/cluster/corosync-pacemaker.log", correct: false },
            { text: "/var/log/ha-debug.log", correct: false },
            { text: "/var/lib/pacemaker/logs/cluster.log", correct: false }
        ],
        rationale: "On SLES 15 HA, Pacemaker writes detailed daemon and Policy Engine logs to `/var/log/pacemaker/pacemaker.log` in addition to logging key events to the systemd journal."
    },
    {
        type: "SINGLE",
        text: "Which `journalctl` command displays the combined systemd journal logs for both the `pacemaker` and `corosync` services?",
        options: [
            { text: "journalctl -u pacemaker -u corosync", correct: true },
            { text: "journalctl --cluster-all", correct: false },
            { text: "journalctl -f /var/log/pacemaker/pacemaker.log", correct: false },
            { text: "journalctl -u ha-stack", correct: false }
        ],
        rationale: "Passing multiple `-u` unit flags (`journalctl -u pacemaker -u corosync`) interleaves log entries from both services chronologically, making it easy to correlate membership changes with Pacemaker actions."
    },
    {
        type: "SINGLE",
        text: "You suspect a node was recently fenced via SBD (STONITH Block Device). Which command lists all node slots and their current poison-pill message status on the SBD device `/dev/disk/by-id/scsi-SBD1`?",
        options: [
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 list", correct: true },
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 status", correct: false },
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 query-slots", correct: false },
            { text: "crm stonith sbd-list", correct: false }
        ],
        rationale: "`sbd -d <device> list` displays every allocated node slot on the SBD block device along with the last message written to each slot (such as `clear`, `reset`, or `off`)."
    },
    {
        type: "SINGLE",
        text: "Which command displays the SBD device header metadata, including the configured `watchdog` timeout and `msgwait` timeout values?",
        options: [
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 dump", correct: true },
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 list", correct: false },
            { text: "sbd -d /dev/disk/by-id/scsi-SBD1 info", correct: false },
            { text: "sbd --show-timers", correct: false }
        ],
        rationale: "`sbd -d <device> dump` reads and prints the SBD metadata header from the block device, showing the UUID, number of slots, `Timeout (watchdog)`, `Timeout (allocate)`, `Timeout (loop)`, and `Timeout (msgwait)`."
    },
    {
        type: "SINGLE",
        text: "Which command shows the current Corosync votequorum state, including expected votes, total votes, quorum status, and each node's vote count?",
        options: [
            { text: "corosync-quorumtool -s", correct: true },
            { text: "corosync-cfgtool -q", correct: false },
            { text: "crm quorum status", correct: false },
            { text: "crm_mon --quorum-only", correct: false }
        ],
        rationale: "`corosync-quorumtool -s` (or `-l` to list nodes) queries Corosync's `votequorum` service and displays `Quorate: Yes/No`, `Expected votes`, `Total votes`, `Quorum`, and node membership."
    },
    {
        type: "SINGLE",
        text: "In `crm status`, a resource named `rsc_fs` appears with the status `Started node1 (unmanaged)` and a failed stop action in the `Failed Resource Actions` section. What caused Pacemaker to automatically mark this resource as unmanaged?",
        options: [
            { text: "A stop operation failed while STONITH was disabled (or `on-fail=block` was configured), so Pacemaker stopped managing the resource to prevent data corruption", correct: true },
            { text: "The resource's `migration-threshold` was exceeded during a monitor action", correct: false },
            { text: "The administrator ran `crm resource clear rsc_fs`", correct: false },
            { text: "Corosync lost a single heartbeat packet on Ring 1", correct: false }
        ],
        rationale: "When a stop action fails, Pacemaker normally fences the node (`on-fail=fence`) to guarantee the resource is truly stopped before starting it elsewhere. If STONITH is disabled or `on-fail=block` is set, Pacemaker cannot safely recover and marks the resource `(unmanaged)`."
    },
    {
        type: "SINGLE",
        text: "After a failed monitor operation on `rsc_web`, you see `rsc_web` has `fail-count=INFINITY` on `node1` and will not fail back to `node1` even after you fixed the underlying Apache configuration error. What must you run to allow `rsc_web` to run on `node1` again?",
        options: [
            { text: "crm resource cleanup rsc_web node1", correct: true },
            { text: "crm resource clear rsc_web", correct: false },
            { text: "crm resource start rsc_web", correct: false },
            { text: "crm node ready node1", correct: false }
        ],
        rationale: "When a resource hits its `migration-threshold` or experiences a fatal failure (`INFINITY` failcount), Pacemaker bans it from that node until the failcount is reset using `crm resource cleanup` (or until `failure-timeout` expires)."
    },
    {
        type: "SINGLE",
        text: "In a 2-node cluster, both nodes repeatedly fence each other right after rebooting, causing a **fencing loop** (STONITH death match). What is the most common cause and standard prevention mechanism in SLE HA 15?",
        options: [
            { text: "The cluster stack starts automatically at boot while the network link between nodes is partitioned or delayed; disable auto-start of `pacemaker.service` or configure `pcmk_delay_max` / `stonith-watchdog-timeout` and wait for peer discovery", correct: true },
            { text: "Setting `resource-stickiness=100` causes nodes to fight over resources", correct: false },
            { text: "Enabling `hawk.service` on both nodes creates a port 7630 conflict", correct: false },
            { text: "Setting `two_node: 1` in `corosync.conf` disables SBD heartbeats", correct: false }
        ],
        rationale: "Fencing loops typically happen when a fenced node reboots, auto-starts Pacemaker before seeing its peer across a faulty/slow network, and immediately fences the surviving node. Using `pcmk_delay_max` (asymmetric fencing delay), Corosync `wait_for_all: 1`, or disabling automatic cluster start at boot prevents fencing loops."
    },
    {
        type: "SINGLE",
        text: "A 3-node cluster loses 2 nodes simultaneously due to a power failure in Rack B. The single surviving node in Rack A has `no-quorum-policy=stop` (the default). What does Pacemaker do on the surviving node?",
        options: [
            { text: "It cleanly stops all running resources on the surviving node to prevent split-brain data corruption", correct: true },
            { text: "It continues running all resources normally without interruption", correct: false },
            { text: "It freezes all resources in unmanaged state until quorum returns", correct: false },
            { text: "It immediately fences itself via SBD watchdog reset", correct: false }
        ],
        rationale: "With `no-quorum-policy=stop` (the default), losing quorum instructs Pacemaker to stop all resources on the non-quorate partition. (`freeze` leaves existing resources running without starting new ones; `suicide` fences the node; `ignore` keeps managing resources.)"
    },
    {
        type: "SINGLE",
        text: "You notice a primitive `rsc_app` remains `Stopped` even though all nodes are online and quorate, and `crm status` shows no failed actions. Running `crm_simulate -Ls` shows `native_color: rsc_app allocation score on node1: -INFINITY` and `on node2: -INFINITY`. What is the most likely cause?",
        options: [
            { text: "A location ban, unsatisfied colocation constraint, or node attribute rule is giving `rsc_app` a `-INFINITY` score on every eligible node", correct: true },
            { text: "The `hawk.service` daemon is stopped on the Designated Coordinator", correct: false },
            { text: "The `rsc_app` OCF script has a syntax error in its `monitor` function", correct: false },
            { text: "The SBD shared disk is full", correct: false }
        ],
        rationale: "When `crm_simulate -Ls` shows `-INFINITY` on every node without failed actions, Pacemaker's Policy Engine is mathematically prohibited from placing the resource due to constraints (such as an active `cli-ban-*`, a broken colocation target, or an unmet location rule)."
    },
    {
        type: "SINGLE",
        text: "Which `crm history` subcommand sets the time window or loads an existing `hb_report` / `crm report` archive for interactive post-mortem analysis?",
        options: [
            { text: "source", correct: true },
            { text: "load-cib", correct: false },
            { text: "import-log", correct: false },
            { text: "attach", correct: false }
        ],
        rationale: "Inside `crm history`, `source <path-to-report.tar.bz2>` loads a collected `crm report` / `hb_report` archive (or `source live` analyzes the live cluster), and `timeframe` narrows the analysis window."
    },
    {
        type: "SINGLE",
        text: "In `crm history`, which subcommand shows the exact timeline of state changes for a specific resource named `rsc_db` across the analyzed time window?",
        options: [
            { text: "resource rsc_db", correct: true },
            { text: "trace rsc_db", correct: false },
            { text: "audit rsc_db", correct: false },
            { text: "events rsc_db", correct: false }
        ],
        rationale: "Inside `crm history`, running `resource <rsc_id>` filters the cluster logs and transitions to show every start, stop, monitor failure, and migration event for that specific resource."
    },
    {
        type: "SINGLE",
        text: "When you run `crm report`, why is passwordless SSH (or a configured root SSH key) between cluster nodes important?",
        options: [
            { text: "`crm report` connects via SSH from the initiating node to all other cluster nodes to collect their local logs, CIBs, and system data into a single synchronized archive", correct: true },
            { text: "`crm report` uses SSH to restart `pacemaker.service` on remote nodes", correct: false },
            { text: "`crm report` transfers the `/etc/pacemaker/authkey` file over SSH before starting", correct: false },
            { text: "`crm report` requires SSH to fence unresponsive nodes before gathering logs", correct: false }
        ],
        rationale: "`crm report` (and `hb_report`) runs a collector on the local node and uses SSH to invoke collectors on all peer nodes, aggregating their logs and state into one compressed tarball."
    },
    {
        type: "SINGLE",
        text: "If a cluster node is experiencing a resource failure and you want to run a one-time OCF resource agent debug trace (such as `start` or `monitor`) with shell execution tracing (`set -x`) enabled, which `crm` subcommand provides this?",
        options: [
            { text: "crm resource trace <rsc> <op>", correct: true },
            { text: "crm ra debug <rsc> <op>", correct: false },
            { text: "crm configure trace <rsc>", correct: false },
            { text: "crm_verify --trace <rsc>", correct: false }
        ],
        rationale: "`crm resource trace <rsc> [op]` enables `trace_ra=1` on the resource operation, causing the OCF resource agent to write full shell execution traces to `/var/lib/heartbeat/trace_ra/` for debugging."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of the `crm resource untrace <rsc>` command?",
        options: [
            { text: "It disables OCF resource agent tracing (`trace_ra`) on the resource so trace files stop accumulating on disk", correct: true },
            { text: "It erases all historical entries for the resource from `/var/log/pacemaker/pacemaker.log`", correct: false },
            { text: "It unmanages the resource during maintenance", correct: false },
            { text: "It removes location constraints from the resource", correct: false }
        ],
        rationale: "Leaving `trace_ra` enabled generates a trace file on every recurring monitor interval, which can quickly consume disk space. `crm resource untrace <rsc>` turns tracing back off."
    },
    {
        type: "SINGLE",
        text: "You are troubleshooting why `pacemaker_remote` on a Remote Node cannot connect to the cluster. Running `crm status` shows the `ocf:pacemaker:remote` resource failed to start. Which two items should you check first on the Remote Node?",
        options: [
            { text: "That `pacemaker_remote.service` is active, TCP port 3121 is open, and `/etc/pacemaker/authkey` matches the cluster nodes", correct: true },
            { text: "That `corosync.service` is active and UDP port 5405 is open on the Remote Node", correct: false },
            { text: "That `hawk.service` is active on TCP port 7630 on the Remote Node", correct: false },
            { text: "That `sbd.service` is configured with `two_node: 1` on the Remote Node", correct: false }
        ],
        rationale: "Remote Nodes do not run Corosync or Hawk2; they require `pacemaker_remote.service` running, TCP port 3121 reachable, and an identical `/etc/pacemaker/authkey` with proper permissions (`root:haclient`, `0640`)."
    },
    {
        type: "SINGLE",
        text: "Which command shows the current Corosync communication ring status (including active/faulty ring links and IP addresses) when diagnosing network-related cluster instability?",
        options: [
            { text: "corosync-cfgtool -s", correct: true },
            { text: "corosync-quorumtool -r", correct: false },
            { text: "crm cluster rings", correct: false },
            { text: "crm_mon --rings", correct: false }
        ],
        rationale: "`corosync-cfgtool -s` prints the status of all configured Corosync rings/links (Knet links in SLES 15 SP2+ or UDB/UDPU rings), showing whether each link is connected or faulty."
    },
    {
        type: "SINGLE",
        text: "During a maintenance window, you placed only `node2` into maintenance mode (`crm node maintenance node2`). What happens to resources running on `node1`?",
        options: [
            { text: "Resources on `node1` continue to be fully managed and monitored by Pacemaker as normal", correct: true },
            { text: "Resources on `node1` are also placed into maintenance mode automatically", correct: false },
            { text: "Resources on `node1` are stopped until `node2` returns to ready state", correct: false },
            { text: "Resources on `node1` are migrated to `node2` immediately", correct: false }
        ],
        rationale: "Node maintenance mode (`crm node maintenance <node>`) scopes unmanaged/unmonitored behavior strictly to the resources hosted on that specific node; resources on all other nodes remain fully protected."
    },
    {
        type: "SINGLE",
        text: "In a rolling upgrade of a SLES 15 HA cluster, why should you avoid modifying the CIB schema or enabling new Pacemaker features while nodes are running mixed SLES Service Pack versions?",
        options: [
            { text: "Older Pacemaker nodes may not understand newer CIB XML schema versions or attributes, causing CIB synchronization or validation failures until all nodes are upgraded", correct: true },
            { text: "Corosync automatically deletes the CIB whenever two nodes report different kernel versions", correct: false },
            { text: "SBD refuses to fence any node running a newer Service Pack", correct: false },
            { text: "Hawk2 automatically locks the CIB read-only during any `zypper` operation", correct: false }
        ],
        rationale: "During a rolling upgrade, the cluster operates in mixed-version mode. You should freeze configuration changes until all nodes are upgraded to the target version, and only then upgrade the CIB schema (`crm configure upgrade`) if needed."
    },
    {
        type: "SINGLE",
        text: "Which command upgrades the CIB XML syntax/schema version to the latest schema supported by Pacemaker after all cluster nodes have been upgraded to a newer SLES HA release?",
        options: [
            { text: "crm configure upgrade", correct: true },
            { text: "cibadmin --upgrade --force-all", correct: false },
            { text: "crm cib migrate-schema", correct: false },
            { text: "crm cluster upgrade-cib", correct: false }
        ],
        rationale: "`crm configure upgrade` (which invokes `cibadmin --upgrade`) updates the CIB's `validate-with` schema attribute to the newest Pacemaker XML schema once every node in the cluster supports it."
    },
    {
        type: "SINGLE",
        text: "When troubleshooting a resource failure, you see `OCF_ERR_INSTALLED (5)` returned by a resource agent in `/var/log/pacemaker/pacemaker.log`. What does this OCF exit code signify, and how does Pacemaker react?",
        options: [
            { text: "A required binary, package, or dependency is missing on that node; Pacemaker treats it as a hard failure (`INFINITY` failcount) and immediately bans the resource from that node", correct: true },
            { text: "The resource is cleanly stopped; Pacemaker simply restarts it on the same node", correct: false },
            { text: "The resource timed out temporarily; Pacemaker retries on the same node up to `migration-threshold` times", correct: false },
            { text: "The resource is running in promoted (Master) mode; Pacemaker takes no recovery action", correct: false }
        ],
        rationale: "In the OCF specification, exit code 5 (`OCF_ERR_INSTALLED`) indicates a missing prerequisite/binary on the host. Pacemaker treats it as a hard error and immediately moves the resource away without futile local retries."
    },
    {
        type: "SINGLE",
        text: "You want to prevent Pacemaker from taking action on a specific resource `rsc_sap` while you manually restart the underlying database, without affecting any other resources on the same node. Which command is most appropriate?",
        options: [
            { text: "crm resource maintenance rsc_sap on", correct: true },
            { text: "crm node maintenance node1", correct: false },
            { text: "crm configure property maintenance-mode=true", correct: false },
            { text: "crm resource stop rsc_sap", correct: false }
        ],
        rationale: "`crm resource maintenance <rsc> on` sets `maintenance=true` solely on `rsc_sap`, suspending both recovery and monitoring for that single resource while leaving all other resources on the node fully protected."
    },

    // --- MULTI (36-46) ---
    {
        type: "MULTI",
        text: "Which three maintenance scopes are natively supported by Pacemaker and `crmsh` in SLE HA 15? (Select 3 options)",
        options: [
            { text: "Global cluster maintenance (`crm configure property maintenance-mode=true`)", correct: true },
            { text: "Node-level maintenance (`crm node maintenance <node>`)", correct: true },
            { text: "Resource-level maintenance (`crm resource maintenance <rsc> on`)", correct: true },
            { text: "Corosync ring-level maintenance (`corosync-cfgtool --maintenance`)", correct: false },
            { text: "SBD slot-level maintenance (`sbd maintenance <slot>`)", correct: false }
        ],
        rationale: "Pacemaker provides three granular maintenance scopes: cluster-wide (`maintenance-mode=true`), per-node (`maintenance=on`), and per-resource (`maintenance=true` / `is-managed=false`)."
    },
    {
        type: "MULTI",
        text: "Which two statements are true about Pacemaker Remote nodes (both Remote Nodes and Guest Nodes)? (Select 2 options)",
        options: [
            { text: "They do not run Corosync and do not contribute votes to cluster quorum", correct: true },
            { text: "They communicate with full cluster nodes over TCP port 3121 authenticated by `/etc/pacemaker/authkey`", correct: true },
            { text: "They can be elected as the Pacemaker Designated Coordinator (DC)", correct: false },
            { text: "They store a local writable copy of the Corosync `corosync.conf` ring database", correct: false },
            { text: "They require a dedicated multicast VLAN separate from the cluster nodes", correct: false }
        ],
        rationale: "Remote and Guest Nodes run `pacemaker_remote` over TCP 3121 using `/etc/pacemaker/authkey`, do not run Corosync, do not vote in quorum, and can never become the DC."
    },
    {
        type: "MULTI",
        text: "Which three types of diagnostic artifacts are automatically collected by `crm report` (formerly `hb_report`)? (Select 3 options)",
        options: [
            { text: "Cluster and system logs from all reachable nodes within the requested time window", correct: true },
            { text: "CIB snapshots and Policy Engine (PE) input files (`pe-input-*.bz2`)", correct: true },
            { text: "Corosync configuration and membership/quorum status", correct: true },
            { text: "Full raw binary disk images of all OCFS2 and DRBD block devices", correct: false },
            { text: "Plaintext passwords from `/etc/shadow` on all nodes", correct: false }
        ],
        rationale: "`crm report` collects logs, CIB/PE transition files, Corosync configs, DLM/SBD status, and system info while redacting sensitive data when requested—it never dumps entire storage block devices or `/etc/shadow`."
    },
    {
        type: "MULTI",
        text: "Which two commands help you diagnose why a resource is failing to start or refuses to migrate to a specific node? (Select 2 options)",
        options: [
            { text: "crm_simulate -Ls", correct: true },
            { text: "crm_verify -L -V", correct: true },
            { text: "sbd dump", correct: false },
            { text: "crm ra classes", correct: false },
            { text: "hawk-passwd --check", correct: false }
        ],
        rationale: "`crm_simulate -Ls` reveals exact placement scores and constraint blocks, while `crm_verify -L -V` detects CIB syntax, parameter, and configuration errors."
    },
    {
        type: "MULTI",
        text: "During a rolling upgrade of a 2-node SLE HA 15 cluster, which two practices are recommended by SUSE? (Select 2 options)",
        options: [
            { text: "Put one node into standby, confirm all services migrated cleanly to the surviving node, and stop cluster services on the standby node before patching/upgrading", correct: true },
            { text: "Avoid making CIB configuration changes until all cluster nodes have been upgraded to the same version", correct: true },
            { text: "Disable STONITH permanently before starting the upgrade", correct: false },
            { text: "Upgrade both nodes simultaneously while `pacemaker.service` is running", correct: false },
            { text: "Delete `/var/lib/pacemaker/cib/cib.xml` on the upgraded node before rejoining", correct: false }
        ],
        rationale: "Rolling upgrades rely on evacuating one node at a time via standby, verifying service continuity, and freezing CIB schema/config edits until all nodes run the same version."
    },
    {
        type: "MULTI",
        text: "Which two mechanisms help prevent **fencing loops** (STONITH death matches) in a 2-node SLE HA cluster? (Select 2 options)",
        options: [
            { text: "Configuring `pcmk_delay_max` (or `pcmk_delay_base`) on the STONITH resource so one node fences slightly faster than the other", correct: true },
            { text: "Enabling `wait_for_all: 1` in Corosync `quorum` settings (or disabling automatic cluster start at boot)", correct: true },
            { text: "Setting `no-quorum-policy=ignore` on a 3-node cluster", correct: false },
            { text: "Setting `enable-acl=true` in cluster properties", correct: false },
            { text: "Lowering the Corosync `token` timeout to 100ms", correct: false }
        ],
        rationale: "Asymmetric fencing delays (`pcmk_delay_max` / `pcmk_delay_base`) break simultaneous fencing ties, and `wait_for_all: 1` (or manual cluster start after reboot) prevents a freshly rebooted node from fencing its peer before seeing it."
    },
    {
        type: "MULTI",
        text: "Which two commands are used to inspect SBD (STONITH Block Device) configuration headers and active node slot messages? (Select 2 options)",
        options: [
            { text: "sbd -d <device> dump", correct: true },
            { text: "sbd -d <device> list", correct: true },
            { text: "sbd -d <device> verify-quorum", correct: false },
            { text: "crm stonith dump-sbd", correct: false },
            { text: "corosync-sbdtool -l", correct: false }
        ],
        rationale: "`sbd -d <device> dump` displays the SBD metadata header and timeouts; `sbd -d <device> list` shows each node's slot index, hostname, and last message."
    },
    {
        type: "MULTI",
        text: "Which two log sources are primary locations to inspect when troubleshooting Pacemaker and Corosync events on SLES 15 HA? (Select 2 options)",
        options: [
            { text: "/var/log/pacemaker/pacemaker.log", correct: true },
            { text: "systemd journal (`journalctl -u pacemaker -u corosync`)", correct: true },
            { text: "/etc/pacemaker/events.log", correct: false },
            { text: "/var/lib/corosync/cib-errors.log", correct: false },
            { text: "/var/log/sbd/poison-pill.log", correct: false }
        ],
        rationale: "Pacemaker writes detailed logs to `/var/log/pacemaker/pacemaker.log`, and both `pacemaker.service` and `corosync.service` log operational messages to the systemd journal."
    },
    {
        type: "MULTI",
        text: "What are two common reasons a resource appears as `(unmanaged)` in `crm status`? (Select 2 options)",
        options: [
            { text: "An administrator explicitly enabled `maintenance-mode=true`, node maintenance, resource maintenance, or `is-managed=false`", correct: true },
            { text: "A resource `stop` operation failed while STONITH was disabled or `on-fail=block` was configured", correct: true },
            { text: "The resource successfully migrated to a standby node", correct: false },
            { text: "The `hawk.service` daemon was restarted on the DC", correct: false },
            { text: "The `resource-stickiness` value was set higher than 100", correct: false }
        ],
        rationale: "Resources become `(unmanaged)` either intentionally through maintenance/unmanage settings or automatically when a stop failure cannot be resolved via fencing (`on-fail=block` or STONITH disabled)."
    },
    {
        type: "MULTI",
        text: "Which three `crm history` subcommands are useful during interactive post-mortem incident analysis? (Select 3 options)",
        options: [
            { text: "transition", correct: true },
            { text: "resource", correct: true },
            { text: "node", correct: true },
            { text: "fence-now", correct: false },
            { text: "commit", correct: false }
        ],
        rationale: "`crm history` provides read-only forensic commands including `source`, `timeframe`, `info`, `latest`, `transition`, `peinputs`, `resource`, `node`, `log`, and `diff`."
    },
    {
        type: "MULTI",
        text: "Before taking a cluster out of global `maintenance-mode=true`, which two checks should an administrator complete? (Select 2 options)",
        options: [
            { text: "Confirm that all cluster resources are running in their expected state on the exact nodes Pacemaker expects", correct: true },
            { text: "Verify that no shared filesystem or database resource is accidentally active on two nodes simultaneously", correct: true },
            { text: "Delete all location and colocation constraints from the CIB", correct: false },
            { text: "Put every node into standby mode before setting `maintenance-mode=false`", correct: false },
            { text: "Reformat the SBD partition with `sbd create`", correct: false }
        ],
        rationale: "Because Pacemaker immediately probes every resource upon exiting maintenance mode, verifying that resources are clean, in the expected state, and not double-mounted prevents unexpected fencing or service disruption."
    },

    // --- FILL (47-54) ---
    {
        type: "FILL",
        text: "Enter the exact Pacemaker cluster property (key=value) used to place the entire cluster into global maintenance mode.",
        answer: "maintenance-mode=true",
        validAnswers: ["maintenance-mode=true", "maintenance-mode=\"true\""],
        rationale: "Setting `maintenance-mode=true` (`crm configure property maintenance-mode=true`) puts all cluster resources into unmanaged mode and suspends monitoring."
    },
    {
        type: "FILL",
        text: "Enter the exact TCP port number used by `pacemaker_remote` for connections from full cluster nodes.",
        answer: "3121",
        validAnswers: ["3121", "tcp/3121"],
        rationale: "The `pacemaker_remote` daemon listens on TCP port 3121 by default."
    },
    {
        type: "FILL",
        text: "Enter the full absolute file path of the shared authentication key required by Pacemaker Remote.",
        answer: "/etc/pacemaker/authkey",
        validAnswers: ["/etc/pacemaker/authkey"],
        rationale: "`/etc/pacemaker/authkey` holds the shared secret used for TLS PSK authentication between full cluster nodes and `pacemaker_remote` nodes."
    },
    {
        type: "FILL",
        text: "Enter the exact command (including flags) to validate the live CIB with verbose output.",
        answer: "crm_verify -L -V",
        validAnswers: ["crm_verify -L -V", "crm_verify -LV", "crm_verify -VL", "crm_verify -V -L"],
        rationale: "`crm_verify -L -V` checks the live CIB (`-L`) and prints verbose diagnostic warnings and errors (`-V`)."
    },
    {
        type: "FILL",
        text: "Enter the exact command (including flags) to display live Pacemaker resource allocation scores.",
        answer: "crm_simulate -Ls",
        validAnswers: ["crm_simulate -Ls", "crm_simulate -L -s", "crm_simulate -s -L"],
        rationale: "`crm_simulate -Ls` queries the live CIB (`-L`) and prints all resource placement scores (`-s`)."
    },
    {
        type: "FILL",
        text: "Enter the full absolute path to Pacemaker's default detailed log file on SLES 15 HA.",
        answer: "/var/log/pacemaker/pacemaker.log",
        validAnswers: ["/var/log/pacemaker/pacemaker.log"],
        rationale: "Pacemaker writes its detailed daemon and transition logs to `/var/log/pacemaker/pacemaker.log` on SLES 15."
    },
    {
        type: "FILL",
        text: "Enter the exact `crmsh` command used to check overall cluster health across nodes before or after an upgrade.",
        answer: "crm cluster health",
        validAnswers: ["crm cluster health"],
        rationale: "`crm cluster health` runs the built-in cluster health verification script across all nodes."
    },
    {
        type: "FILL",
        text: "Enter the exact command to display Corosync votequorum status including expected votes and quorum state.",
        answer: "corosync-quorumtool -s",
        validAnswers: ["corosync-quorumtool -s", "corosync-quorumtool"],
        rationale: "`corosync-quorumtool -s` reports the live Corosync quorum status, expected votes, and total votes."
    },

    // --- ORDER (55-58) ---
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to perform a safe rolling upgrade on `node1` in a multi-node SLE HA 15 cluster.",
        items: [
            "Place `node1` into standby mode (`crm node standby node1`) and verify all resources migrated cleanly",
            "Stop cluster services on `node1` (`crm cluster stop`)",
            "Apply SLES/HA updates on `node1` (`zypper patch` / migration) and reboot if required",
            "Start cluster services on `node1`, verify quorum, and return it to online mode (`crm node online node1`)"
        ],
        correct: [
            "Place `node1` into standby mode (`crm node standby node1`) and verify all resources migrated cleanly",
            "Stop cluster services on `node1` (`crm cluster stop`)",
            "Apply SLES/HA updates on `node1` (`zypper patch` / migration) and reboot if required",
            "Start cluster services on `node1`, verify quorum, and return it to online mode (`crm node online node1`)"
        ],
        rationale: "A rolling upgrade evacuates resources first (`standby`), stops the cluster stack on the target node, upgrades and reboots it, and finally rejoins and re-enables scheduling (`online`)."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to safely execute a global maintenance window and return the cluster to normal operation.",
        items: [
            "Enable global maintenance mode with `crm configure property maintenance-mode=true`",
            "Confirm all resources show `(unmanaged)` in `crm status` before starting maintenance",
            "Perform the planned maintenance tasks and verify all services are back in their expected state",
            "Disable maintenance mode with `crm configure property maintenance-mode=false` and verify healthy probes"
        ],
        correct: [
            "Enable global maintenance mode with `crm configure property maintenance-mode=true`",
            "Confirm all resources show `(unmanaged)` in `crm status` before starting maintenance",
            "Perform the planned maintenance tasks and verify all services are back in their expected state",
            "Disable maintenance mode with `crm configure property maintenance-mode=false` and verify healthy probes"
        ],
        rationale: "Always verify resources are unmanaged before touching them, verify they are healthy and properly placed before exiting maintenance mode, and then monitor the post-exit probes."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to integrate a standalone physical server as a Pacemaker Remote Node.",
        items: [
            "Copy `/etc/pacemaker/authkey` from a cluster node to the remote server with `root:haclient` ownership and `0640` permissions",
            "Open TCP port 3121 in the firewall on the remote server",
            "Enable and start `pacemaker_remote.service` on the remote server",
            "Create an `ocf:pacemaker:remote` primitive in the CIB pointing to the remote server"
        ],
        correct: [
            "Copy `/etc/pacemaker/authkey` from a cluster node to the remote server with `root:haclient` ownership and `0640` permissions",
            "Open TCP port 3121 in the firewall on the remote server",
            "Enable and start `pacemaker_remote.service` on the remote server",
            "Create an `ocf:pacemaker:remote` primitive in the CIB pointing to the remote server"
        ],
        rationale: "The remote host must have the matching `/etc/pacemaker/authkey`, TCP 3121 open, and `pacemaker_remote.service` running before Pacemaker starts the `ocf:pacemaker:remote` connection resource."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct sequence to investigate and resolve a resource that failed its monitor action and is blocked by `fail-count=INFINITY` on `node1`.",
        items: [
            "Inspect `crm status` and `/var/log/pacemaker/pacemaker.log` to identify the exact failed action and OCF exit code",
            "Fix the underlying service, configuration, or storage issue on `node1`",
            "Reset the resource's failcount and trigger a re-probe with `crm resource cleanup <rsc> node1`",
            "Verify the resource is healthy and eligible to run on `node1` using `crm_simulate -Ls` and `crm status`"
        ],
        correct: [
            "Inspect `crm status` and `/var/log/pacemaker/pacemaker.log` to identify the exact failed action and OCF exit code",
            "Fix the underlying service, configuration, or storage issue on `node1`",
            "Reset the resource's failcount and trigger a re-probe with `crm resource cleanup <rsc> node1`",
            "Verify the resource is healthy and eligible to run on `node1` using `crm_simulate -Ls` and `crm status`"
        ],
        rationale: "Always diagnose the root cause in logs first, remediate the underlying problem, clear the failure history with `cleanup`, and confirm normal eligibility and health."
    },

    // --- MATCHING (59-63) ---
    {
        type: "MATCHING",
        text: "Match each troubleshooting command with its primary diagnostic output.",
        pairs: [
            { term: "crm report", def: "Collects synchronized logs, CIBs, and PE inputs from all nodes into an archive" },
            { term: "crm_verify -L -V", def: "Validates the live CIB schema and reports configuration warnings or errors" },
            { term: "crm_simulate -Ls", def: "Displays live Policy Engine resource allocation scores and transitions" },
            { term: "corosync-quorumtool -s", def: "Reports Corosync vote counts, expected votes, and current quorum state" }
        ],
        rationale: "These four utilities form the core CLI diagnostic toolkit for SLES HA troubleshooting: archive collection, CIB validation, score simulation, and quorum inspection."
    },
    {
        type: "MATCHING",
        text: "Match each maintenance setting with its exact operational scope.",
        pairs: [
            { term: "maintenance-mode=true", def: "Suspends management and monitoring for all resources across the entire cluster" },
            { term: "crm node maintenance", def: "Suspends management and monitoring only for resources hosted on one node" },
            { term: "crm resource maintenance", def: "Suspends management and monitoring for a single specified resource" },
            { term: "crm resource unmanage", def: "Stops Pacemaker recovery actions on a resource while keeping monitors active" }
        ],
        rationale: "Choosing the narrowest appropriate maintenance scope minimizes risk while keeping unaffected cluster services protected."
    },
    {
        type: "MATCHING",
        text: "Match each SBD or Corosync diagnostic command with what it inspects.",
        pairs: [
            { term: "sbd -d <dev> dump", def: "Prints SBD device header metadata including watchdog and msgwait timeouts" },
            { term: "sbd -d <dev> list", def: "Lists allocated node slots and the last poison-pill message for each node" },
            { term: "corosync-cfgtool -s", def: "Shows active or faulty status of configured Corosync communication rings" },
            { term: "journalctl -u pacemaker -u corosync", def: "Displays chronologically interleaved systemd logs for both cluster daemons" }
        ],
        rationale: "Combining SBD device inspection (`dump`/`list`), Corosync ring checks (`cfgtool`), and systemd journal correlation isolates fencing and network root causes quickly."
    },
    {
        type: "MATCHING",
        text: "Match each Pacemaker Remote component with its role in the architecture.",
        pairs: [
            { term: "pacemaker_remote", def: "Lightweight daemon enabling resource management without full Corosync" },
            { term: "/etc/pacemaker/authkey", def: "Shared TLS PSK secret authenticating cluster-to-remote connections" },
            { term: "TCP port 3121", def: "Default network port used by full cluster nodes to reach remote nodes" },
            { term: "ocf:pacemaker:remote", def: "Resource agent used to define a standalone Remote Node in the CIB" }
        ],
        rationale: "Pacemaker Remote combines the `pacemaker_remote` daemon, `/etc/pacemaker/authkey`, TCP port 3121, and the `ocf:pacemaker:remote` resource agent (or VM meta-attributes for Guest Nodes)."
    },
    {
        type: "MATCHING",
        text: "Match each common HA failure symptom with its most likely root cause.",
        pairs: [
            { term: "Resource stuck Stopped with -INFINITY on all nodes", def: "Active location ban, broken colocation constraint, or unmet rule" },
            { term: "Resource marked unmanaged after failed stop", def: "STONITH is disabled or on-fail=block prevented fencing recovery" },
            { term: "Nodes repeatedly rebooting each other after startup", def: "Fencing loop caused by split network and auto-start without delay" },
            { term: "All resources cleanly stopped on surviving minority node", def: "Quorum lost with default no-quorum-policy=stop in effect" }
        ],
        rationale: "Recognizing these four classic Pacemaker failure signatures immediately points to the correct remediation path."
    }
]);
