// =============================================================================
// SECTION 5: CONSTRAINTS & FAILOVER POLICIES
// =============================================================================
// [Topic Overview]
// This section covers Pacemaker constraint scoring, location, colocation, and
// order constraints, resource stickiness, migration thresholds, failure
// recovery, and node utilization placement strategies in SLE HA 15.
// -----------------------------------------------------------------------------
//
// * Pacemaker Constraint Scoring (INFINITY, -INFINITY, numeric scores)
// * Location Constraints (static, rule-based, pingd, time rules, crm_attribute)
// * Colocation Constraints (positive, anti-colocation, WITH semantics, sets, roles)
// * Order Constraints (Mandatory, Optional, Serialize, symmetrical, sets)
// * Resource Stickiness (resource-stickiness, preventing unnecessary failback)
// * Migration Threshold & Recovery (migration-threshold, failure-timeout, cleanup)
// * Node Utilization & Placement Strategies (placement-strategy, utilization)
//
// =============================================================================
window.loadTopic("Constraints & Failover Policies", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "In Pacemaker's scoring system, what is the resulting score when a resource has both a score of +INFINITY and a score of -INFINITY for the same node?",
        options: [
            { text: "-INFINITY (the resource is strictly prevented from running on that node)", correct: true },
            { text: "0 (the two infinite scores cancel each other out)", correct: false },
            { text: "+INFINITY (positive affinity always overrides negative affinity)", correct: false },
            { text: "The cluster ignores both constraints and falls back to default placement", correct: false }
        ],
        rationale: "In Pacemaker score arithmetic, -INFINITY always takes precedence over +INFINITY. Any addition involving -INFINITY evaluates to -INFINITY, ensuring mandatory bans are never overridden."
    },
    {
        type: "SINGLE",
        text: "What numeric value does Pacemaker internally treat as equivalent to INFINITY for constraint scoring?",
        options: [
            { text: "1,000,000", correct: true },
            { text: "100,000", correct: false },
            { text: "65,535", correct: false },
            { text: "2,147,483,647", correct: false }
        ],
        rationale: "Pacemaker defines INFINITY internally as 1,000,000 (and -INFINITY as -1,000,000). Any calculated score equal to or exceeding 1,000,000 is capped at INFINITY."
    },
    {
        type: "SINGLE",
        text: "In an opt-in cluster (symmetric-cluster=false), what happens to a newly created primitive resource if no location constraints are configured for it?",
        options: [
            { text: "The resource remains stopped because no node has a positive score for it", correct: true },
            { text: "The resource starts automatically on the Designated Coordinator (DC)", correct: false },
            { text: "The resource starts on the node with the lowest CPU utilization", correct: false },
            { text: "The resource starts on all nodes simultaneously as a clone", correct: false }
        ],
        rationale: "When symmetric-cluster is set to false (opt-in cluster), nodes cannot run any resource unless explicitly enabled via a location constraint with a positive score."
    },
    {
        type: "SINGLE",
        text: "Which cluster property controls whether a Pacemaker cluster operates in opt-out mode (all nodes can run resources by default) or opt-in mode?",
        options: [
            { text: "symmetric-cluster", correct: true },
            { text: "default-resource-stickiness", correct: false },
            { text: "placement-strategy", correct: false },
            { text: "cluster-recheck-interval", correct: false }
        ],
        rationale: "The symmetric-cluster property defaults to true (opt-out), allowing resources to run on any node unless banned. Setting it to false creates an opt-in cluster."
    },
    {
        type: "SINGLE",
        text: "Consider the crmsh command: 'colocation col_web_ip inf: apache_rsc vip_rsc'. Which resource's placement is decided first, and which resource follows it?",
        options: [
            { text: "vip_rsc is placed first, and apache_rsc is placed on the same node as vip_rsc", correct: true },
            { text: "apache_rsc is placed first, and vip_rsc is placed on the same node as apache_rsc", correct: false },
            { text: "Both resources are placed independently on the node with the highest RAM", correct: false },
            { text: "apache_rsc and vip_rsc are forced onto different nodes", correct: false }
        ],
        rationale: "In crmsh colocation syntax 'colocation <id> <score>: <rsc> <with-rsc>', the first resource (<rsc>) is colocated WITH the second resource (<with-rsc>). Therefore, vip_rsc is placed first and apache_rsc follows it."
    },
    {
        type: "SINGLE",
        text: "You want to ensure that two database instances, db_prod and db_dev, NEVER run on the same cluster node. Which crmsh colocation constraint achieves this?",
        options: [
            { text: "colocation anti_db -inf: db_dev db_prod", correct: true },
            { text: "colocation anti_db 0: db_dev db_prod", correct: false },
            { text: "colocation anti_db inf: db_dev !db_prod", correct: false },
            { text: "order anti_db -inf: db_dev db_prod", correct: false }
        ],
        rationale: "Anti-colocation is configured using a colocation constraint with a negative score. Using -inf (-INFINITY) makes it mandatory that db_dev never runs on the same node as db_prod."
    },
    {
        type: "SINGLE",
        text: "What happens if a mandatory positive colocation constraint ('inf: rscA rscB') is active and rscB cannot run on any node in the cluster?",
        options: [
            { text: "rscA is also stopped because it cannot run without rscB", correct: true },
            { text: "rscA continues running on its current node until rscB recovers", correct: false },
            { text: "rscA migrates to the Designated Coordinator node", correct: false },
            { text: "The cluster automatically lowers the colocation score to 0", correct: false }
        ],
        rationale: "With a mandatory (+INFINITY) colocation of rscA with rscB, rscA cannot run anywhere unless rscB is running on that same node. If rscB stops everywhere, rscA must also stop."
    },
    {
        type: "SINGLE",
        text: "In a Promotable Clone resource named 'ms_drbd', you want the filesystem resource 'fs_data' to run ONLY on the node where 'ms_drbd' is in the Promoted (Master) role. Which colocation syntax is correct in crmsh?",
        options: [
            { text: "colocation col_fs_drbd inf: fs_data ms_drbd:Master", correct: true },
            { text: "colocation col_fs_drbd inf: ms_drbd:Master fs_data", correct: false },
            { text: "colocation col_fs_drbd inf: fs_data:Master ms_drbd", correct: false },
            { text: "location col_fs_drbd inf: fs_data ms_drbd:Master", correct: false }
        ],
        rationale: "To colocate fs_data with the Promoted/Master instance of ms_drbd, fs_data must be listed first (the dependent resource) followed by ms_drbd:Master (or ms_drbd:Promoted in newer Pacemaker versions)."
    },
    {
        type: "SINGLE",
        text: "Which order constraint kind ensures that if the first resource starts, the second resource must start afterward, AND if the first resource stops or restarts, the second resource must also stop first (when symmetrical=true)?",
        options: [
            { text: "Mandatory", correct: true },
            { text: "Optional", correct: false },
            { text: "Serialize", correct: false },
            { text: "Advisory", correct: false }
        ],
        rationale: "A Mandatory order constraint enforces strict start/stop dependencies. When symmetrical=true (the default), stopping or restarting the first resource forces the dependent second resource to stop first."
    },
    {
        type: "SINGLE",
        text: "How does an 'Optional' order constraint behave when resource A and resource B are both scheduled to start in the same cluster transition?",
        options: [
            { text: "Resource A starts before resource B, but resource B can still run if resource A is stopped", correct: true },
            { text: "Resource B is strictly forbidden from starting unless resource A is already running", correct: false },
            { text: "Resource A and resource B are prevented from starting in parallel, in any order", correct: false },
            { text: "Pacemaker ignores the constraint unless resource-stickiness is 0", correct: false }
        ],
        rationale: "An Optional order constraint only enforces ordering if both resources are already scheduled to perform actions in the same transition. It does not require the first resource to be running for the second to run."
    },
    {
        type: "SINGLE",
        text: "When should you use the 'Serialize' kind in a Pacemaker order constraint?",
        options: [
            { text: "When multiple resources should not start or stop at the exact same time, regardless of which goes first", correct: true },
            { text: "When a database must always start strictly after a shared filesystem is mounted", correct: false },
            { text: "When a resource must migrate across nodes in alphabetical order", correct: false },
            { text: "When enforcing strict stop order without enforcing start order", correct: false }
        ],
        rationale: "The Serialize order kind prevents a set of resources from starting or stopping simultaneously (for example, to avoid boot storms or I/O contention), without dictating a strict dependency between them."
    },
    {
        type: "SINGLE",
        text: "In an order constraint, what is the effect of setting 'symmetrical=false'?",
        options: [
            { text: "Only the specified start/promote order is enforced; the reverse stop/demote order is not automatically enforced", correct: true },
            { text: "Resources are allowed to run on different nodes", correct: false },
            { text: "The constraint applies only to nodes with symmetric-cluster=false", correct: false },
            { text: "The cluster reverses the first and then resources during failover", correct: false }
        ],
        rationale: "By default, symmetrical=true means the inverse action happens in reverse order (stop B before stopping A). Setting symmetrical=false disables the automatic reverse ordering."
    },
    {
        type: "SINGLE",
        text: "Consider a resource currently running on node2. Its location constraint gives node1 a score of 100 and node2 a score of 50. The resource has 'resource-stickiness=100'. When node1 recovers and rejoins the cluster, what happens?",
        options: [
            { text: "The resource stays on node2 because node2's total score (150) exceeds node1's score (100)", correct: true },
            { text: "The resource fails back to node1 because node1 has a higher location score (100 vs 50)", correct: false },
            { text: "The resource stops because the scores are tied", correct: false },
            { text: "The resource migrates to node1 only after failure-timeout expires", correct: false }
        ],
        rationale: "Pacemaker adds resource-stickiness to the node where the resource is currently running. Node2 has 50 (location) + 100 (stickiness) = 150, while node1 has 100. Therefore, the resource remains on node2, preventing unnecessary failback."
    },
    {
        type: "SINGLE",
        text: "Where in the Pacemaker CIB is a cluster-wide default 'resource-stickiness' value configured in SLE HA 15?",
        options: [
            { text: "Under rsc_defaults (resource defaults)", correct: true },
            { text: "Under op_defaults (operation defaults)", correct: false },
            { text: "Under crm_config property stonith-enabled", correct: false },
            { text: "Inside /etc/corosync/corosync.conf", correct: false }
        ],
        rationale: "Default meta-attributes for all resources, such as resource-stickiness and migration-threshold, are set under rsc_defaults (e.g., 'crm configure rsc_defaults resource-stickiness=100')."
    },
    {
        type: "SINGLE",
        text: "A resource has 'migration-threshold=3' configured. After failing three times on node1, what action does Pacemaker take?",
        options: [
            { text: "It sets the resource's failcount to INFINITY on node1 and migrates the resource to another eligible node", correct: true },
            { text: "It immediately fences node1 via STONITH", correct: false },
            { text: "It permanently deletes the resource from the CIB", correct: false },
            { text: "It restarts the resource a fourth time on node1 after waiting 60 seconds", correct: false }
        ],
        rationale: "When a resource's failcount on a node reaches migration-threshold, Pacemaker prevents the resource from running on that node (effectively a -INFINITY score for that node) and moves it to another eligible node."
    },
    {
        type: "SINGLE",
        text: "What happens if 'migration-threshold' is NOT set (or set to 0) on a resource and a monitor operation fails?",
        options: [
            { text: "Pacemaker attempts to recover the resource on the same node indefinitely (until a stop failure occurs)", correct: true },
            { text: "Pacemaker migrates the resource after 1 failure by default", correct: false },
            { text: "Pacemaker stops the resource and leaves it unmanaged", correct: false },
            { text: "Pacemaker triggers an immediate cluster-wide reboot", correct: false }
        ],
        rationale: "By default, migration-threshold is 0 (meaning INFINITY/unlimited retries). Pacemaker will keep trying to restart the resource locally unless a stop action fails (triggering fencing) or migration-threshold is explicitly configured."
    },
    {
        type: "SINGLE",
        text: "A resource failed over from node1 to node2 because it hit 'migration-threshold=2'. You have fixed the underlying issue on node1, and 'failure-timeout' is not configured. Which command resets the failcount so node1 is eligible again?",
        options: [
            { text: "crm resource cleanup <resource_id>", correct: true },
            { text: "crm resource restart <resource_id>", correct: false },
            { text: "crm node online node1", correct: false },
            { text: "crm configure refresh", correct: false }
        ],
        rationale: "The 'crm resource cleanup <rsc>' (or 'crm_resource --cleanup') command clears the resource's failure history and failcounts, allowing it to run on previously failed nodes again."
    },
    {
        type: "SINGLE",
        text: "You configured 'failure-timeout=15m' on a resource, but notice that failcounts are not expiring promptly at the 15-minute mark when no other cluster events occur. Which cluster property controls how often Pacemaker re-evaluates time-based rules and failure timeouts?",
        options: [
            { text: "cluster-recheck-interval", correct: true },
            { text: "dc-deadtime", correct: false },
            { text: "batch-limit", correct: false },
            { text: "start-failure-is-fatal", correct: false }
        ],
        rationale: "Pacemaker is event-driven and only recalculates transitions on events or when cluster-recheck-interval (default 15m) expires. Time-based rules and failure-timeout expirations are checked at this interval."
    },
    {
        type: "SINGLE",
        text: "Which meta-attribute determines whether a failure during the initial 'start' operation of a resource immediately sets its failcount to INFINITY on that node?",
        options: [
            { text: "start-failure-is-fatal (cluster property)", correct: true },
            { text: "resource-stickiness", correct: false },
            { text: "allow-migrate", correct: false },
            { text: "multiple-active", correct: false }
        ],
        rationale: "The cluster property 'start-failure-is-fatal' defaults to true. When true, a single start failure sets the node's failcount to INFINITY immediately. Setting it to false causes start failures to increment failcount by 1 like monitor failures."
    },
    {
        type: "SINGLE",
        text: "You run 'crm resource move web_rsc node2'. Behind the scenes, what does Pacemaker create in the CIB to accomplish this move?",
        options: [
            { text: "A temporary location constraint with score INFINITY preferring node2 (or -INFINITY banning the current node)", correct: true },
            { text: "A colocation constraint tying web_rsc to node2's STONITH device", correct: false },
            { text: "A node utilization attribute on node2", correct: false },
            { text: "An order constraint forcing node1 to stop first", correct: false }
        ],
        rationale: "'crm resource move' inserts a CLI-generated location constraint (typically prefixed with cli-prefer- or cli-ban-) into the CIB. It remains in place until removed with 'crm resource clear' (or until its optional lifetime expires)."
    },
    {
        type: "SINGLE",
        text: "After using 'crm resource ban web_rsc node1' for maintenance, you want to remove the temporary constraint so web_rsc is allowed on node1 again. Which command should you run?",
        options: [
            { text: "crm resource clear web_rsc", correct: true },
            { text: "crm resource unban web_rsc", correct: false },
            { text: "crm resource cleanup web_rsc", correct: false },
            { text: "crm node clear node1", correct: false }
        ],
        rationale: "'crm resource clear <rsc>' (formerly 'unmove') removes CLI-generated cli-prefer- and cli-ban- location constraints created by 'move' or 'ban'."
    },
    {
        type: "SINGLE",
        text: "How does a Pacemaker cluster use the 'ocf:pacemaker:ping' resource agent to influence resource failover?",
        options: [
            { text: "It runs as a clone and sets a node attribute (e.g., pingd) based on reachable hosts, which a rule-based location constraint evaluates", correct: true },
            { text: "It directly modifies /etc/hosts to redirect client traffic during network outages", correct: false },
            { text: "It replaces Corosync ring heartbeats over ICMP", correct: false },
            { text: "It automatically fences any node that drops a single ICMP packet", correct: false }
        ],
        rationale: "The ocf:pacemaker:ping agent runs as a clone on all nodes, pings configured gateway/host targets, and updates a transient node attribute (default 'pingd'). A rule-based location constraint then moves resources away from nodes with low or zero connectivity."
    },
    {
        type: "SINGLE",
        text: "In a rule-based location constraint using the 'pingd' attribute, what does 'rule -inf: not_defined pingd or pingd lte 0' accomplish?",
        options: [
            { text: "It bans the resource from any node where pingd is undefined or less than or equal to 0", correct: true },
            { text: "It gives a score of 0 to nodes where pingd is undefined", correct: false },
            { text: "It forces the resource to run only on nodes with no network connectivity", correct: false },
            { text: "It restarts the pingd clone whenever a ping fails", correct: false }
        ],
        rationale: "The rule evaluates to true when the pingd node attribute is missing (not_defined) or <= 0 (lte 0), applying a -INFINITY score that bans the resource from disconnected nodes."
    },
    {
        type: "SINGLE",
        text: "Which command-line tool is used to query, update, or delete permanent or transient node attributes used by rule-based location constraints?",
        options: [
            { text: "crm_attribute", correct: true },
            { text: "crm_verify", correct: false },
            { text: "crm_ticket", correct: false },
            { text: "crm_diff", correct: false }
        ],
        rationale: "crm_attribute manages cluster options, node attributes (permanent with -t nodes or transient with -t status), and resource defaults."
    },
    {
        type: "SINGLE",
        text: "You want a resource to prefer node1 during business hours (Monday to Friday, 08:00 to 18:00) and allow it elsewhere outside those hours. Which Pacemaker feature supports this?",
        options: [
            { text: "A location constraint containing a rule with a date_expression", correct: true },
            { text: "A colocation constraint with a cron_schedule attribute", correct: false },
            { text: "An order constraint with symmetrical=false", correct: false },
            { text: "A resource-stickiness value set to a timestamp", correct: false }
        ],
        rationale: "Pacemaker location constraint rules support time-based expressions using date_expression (with operations such as in_range, gt, lt, or date_spec for days/hours)."
    },
    {
        type: "SINGLE",
        text: "When configuring Node Utilization in Pacemaker, which cluster property MUST be changed from its default value ('default') for utilization attributes to be enforced?",
        options: [
            { text: "placement-strategy", correct: true },
            { text: "symmetric-cluster", correct: false },
            { text: "enable-utilization", correct: false },
            { text: "load-threshold", correct: false }
        ],
        rationale: "By default, placement-strategy is set to 'default', which ignores utilization attributes completely. To enforce capacity limits, placement-strategy must be set to 'utilization', 'minimal', or 'balanced'."
    },
    {
        type: "SINGLE",
        text: "What is the difference between 'placement-strategy=minimal' and 'placement-strategy=balanced' in Pacemaker?",
        options: [
            { text: "minimal concentrates resources onto as few nodes as possible (saving power), while balanced spreads resources evenly across nodes to maximize remaining capacity", correct: true },
            { text: "minimal ignores resource-stickiness, while balanced ignores location constraints", correct: false },
            { text: "minimal only evaluates CPU utilization, while balanced only evaluates RAM", correct: false },
            { text: "minimal is for 2-node clusters only, while balanced requires at least 4 nodes", correct: false }
        ],
        rationale: "With 'minimal', Pacemaker packs resources onto fewer nodes (useful for power saving/consolidation). With 'balanced', Pacemaker distributes resources across nodes so each node retains balanced free capacity."
    },
    {
        type: "SINGLE",
        text: "In a cluster using 'placement-strategy=utilization', a resource requires 'memory=4096' and 'cpu=2'. Node1 has 2048 memory remaining, and Node2 has 8192 memory and 4 CPUs remaining. Even though Node1 has a higher location score (+500 vs +100), where does the resource run?",
        options: [
            { text: "On Node2, because Node1 lacks sufficient remaining capacity to host the resource", correct: true },
            { text: "On Node1, because location constraint scores always override utilization limits", correct: false },
            { text: "The resource remains stopped until Node1's capacity is increased", correct: false },
            { text: "The resource splits across Node1 and Node2", correct: false }
        ],
        rationale: "Utilization constraints act as hard capacity limits. A node cannot host a resource if its remaining capacity for any defined utilization attribute is less than the resource's requirement, regardless of location scores."
    },
    {
        type: "SINGLE",
        text: "In a Pacemaker resource group 'grp_app' containing members (rsc_ip, rsc_fs, rsc_db) in that exact order, what implicit constraints does the group automatically create?",
        options: [
            { text: "Start order rsc_ip -> rsc_fs -> rsc_db, and colocation of each resource with its predecessor", correct: true },
            { text: "Start order rsc_db -> rsc_fs -> rsc_ip, with anti-colocation between members", correct: false },
            { text: "Only colocation constraints; order constraints must still be configured manually", correct: false },
            { text: "Only optional order constraints with symmetrical=false", correct: false }
        ],
        rationale: "A Pacemaker resource group implicitly creates mandatory colocation and mandatory symmetrical order constraints: members start in listed order (stop in reverse order) and are colocated together."
    },
    {
        type: "SINGLE",
        text: "In a colocation resource set written in crmsh as 'colocation col_set inf: ( rscA rscB ) rscC', what do the parentheses around 'rscA rscB' signify?",
        options: [
            { text: "sequential=false: rscA and rscB do not depend on each other, but both depend on rscC", correct: true },
            { text: "sequential=true: rscA must colocate with rscB, and rscB with rscC", correct: false },
            { text: "rscA and rscB are anti-colocated with each other", correct: false },
            { text: "rscA and rscB are optional and may be skipped", correct: false }
        ],
        rationale: "In crmsh resource set syntax, parentheses '( rscA rscB )' denote a non-sequential set (sequential=false). Neither rscA nor rscB depends on the other, so if rscA fails, rscB can still run with rscC."
    },
    {
        type: "SINGLE",
        text: "In an order resource set written in crmsh as 'order ord_set Mandatory: rsc_fs ( rsc_web1 rsc_web2 )', how do the resources start?",
        options: [
            { text: "rsc_fs starts first; once it is started, rsc_web1 and rsc_web2 can start in parallel", correct: true },
            { text: "rsc_web1 and rsc_web2 start first, followed by rsc_fs", correct: false },
            { text: "rsc_fs starts, then rsc_web1 starts, and rsc_web2 only starts after rsc_web1 finishes", correct: false },
            { text: "All three resources start in parallel without waiting", correct: false }
        ],
        rationale: "The parentheses indicate sequential=false for rsc_web1 and rsc_web2. They both wait for rsc_fs to start, then start concurrently without depending on each other."
    },
    {
        type: "SINGLE",
        text: "You want to view the exact calculated placement scores for every resource on every node to troubleshoot why a resource is not running on node1. Which command displays the allocation score table?",
        options: [
            { text: "crm_simulate -sL", correct: true },
            { text: "crm_mon -r", correct: false },
            { text: "corosync-quorumtool -s", correct: false },
            { text: "crm configure show", correct: false }
        ],
        rationale: "'crm_simulate -sL' (live cluster simulation with scores) prints the exact allocation scores, promotion scores, and resulting actions for all resources across all nodes."
    },
    {
        type: "SINGLE",
        text: "What is the effect of setting 'on-fail=block' on a resource's monitor operation?",
        options: [
            { text: "If the monitor fails, Pacemaker stops managing the resource and leaves it in its current state for manual intervention", correct: true },
            { text: "If the monitor fails, Pacemaker immediately fences the node", correct: false },
            { text: "If the monitor fails, Pacemaker puts the node into standby mode", correct: false },
            { text: "If the monitor fails, Pacemaker restarts the resource on the same node", correct: false }
        ],
        rationale: "Setting on-fail=block instructs Pacemaker to do nothing further with the failed resource (leaving it as-is) so an administrator can investigate without automated restarts or failovers."
    },
    {
        type: "SINGLE",
        text: "Which 'on-fail' action on a resource's monitor operation causes Pacemaker to place the entire node into standby mode, migrating ALL resources off that node?",
        options: [
            { text: "standby", correct: true },
            { text: "fence", correct: false },
            { text: "demote", correct: false },
            { text: "stop", correct: false }
        ],
        rationale: "The on-fail=standby action moves all resources off the affected node by putting the node into standby mode, without fencing/rebooting the node."
    },
    {
        type: "SINGLE",
        text: "A resource has a colocation constraint with a score of 500 (not INFINITY): 'colocation col_pref 500: app_rsc db_rsc'. If db_rsc is running on node1, but app_rsc is banned from node1 (-INFINITY), what happens to app_rsc?",
        options: [
            { text: "app_rsc can still start on another eligible node (e.g., node2) because the colocation is advisory, not mandatory", correct: true },
            { text: "app_rsc is forced to stop everywhere because it cannot colocate with db_rsc", correct: false },
            { text: "db_rsc migrates to node2 to satisfy the colocation constraint", correct: false },
            { text: "Pacemaker ignores the -INFINITY ban on node1", correct: false }
        ],
        rationale: "A finite colocation score (like 500) represents a preference (advisory colocation), not a strict requirement. Since node1 is banned (-INFINITY) for app_rsc, app_rsc can still run on node2."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which two statements accurately describe Pacemaker constraint scoring rules? (Select 2 options)",
        options: [
            { text: "A score of +INFINITY plus any finite negative number still equals +INFINITY", correct: true },
            { text: "A score of -INFINITY plus +INFINITY equals -INFINITY", correct: true },
            { text: "A resource with a total score of 0 on a node is strictly banned from running on that node", correct: false },
            { text: "Location scores are multiplied rather than added when multiple constraints apply", correct: false },
            { text: "Finite scores greater than 100 are automatically rounded up to INFINITY", correct: false }
        ],
        rationale: "In Pacemaker, scores are summed. +INFINITY plus any finite value remains +INFINITY, while -INFINITY always wins over +INFINITY. A score of 0 is neutral (allowed in an opt-out cluster), and INFINITY is 1,000,000."
    },
    {
        type: "MULTI",
        text: "Which three valid values can be assigned to the 'placement-strategy' cluster property in SLE HA 15? (Select 3 options)",
        options: [
            { text: "default", correct: true },
            { text: "utilization", correct: true },
            { text: "balanced", correct: true },
            { text: "round-robin", correct: false },
            { text: "strict-affinity", correct: false }
        ],
        rationale: "The four valid values for placement-strategy are 'default', 'utilization', 'minimal', and 'balanced'. 'round-robin' and 'strict-affinity' are not valid Pacemaker placement strategies."
    },
    {
        type: "MULTI",
        text: "Which two conditions must be met for a resource to fail back automatically to its preferred node after that node recovers? (Select 2 options)",
        options: [
            { text: "The preferred node's total location score must be strictly greater than the current node's location score plus resource-stickiness", correct: true },
            { text: "The resource must not have a failcount equal to or exceeding migration-threshold on the preferred node", correct: true },
            { text: "symmetric-cluster must be set to false", correct: false },
            { text: "placement-strategy must be set to minimal", correct: false }
        ],
        rationale: "For automatic failback to occur, the preferred node must be eligible (failcount below migration-threshold and no -INFINITY ban) and its calculated score must beat the current node's score including resource-stickiness."
    },
    {
        type: "MULTI",
        text: "Which two commands can be used to inspect current resource failcounts and failure history on a SLE HA 15 cluster? (Select 2 options)",
        options: [
            { text: "crm_mon -f", correct: true },
            { text: "crm_failcount -G -r <rsc> -N <node>", correct: true },
            { text: "corosync-cfgtool -f", correct: false },
            { text: "crm_verify -L", correct: false }
        ],
        rationale: "'crm_mon -f' displays migration summary and failcounts for all resources, while 'crm_failcount -G -r <rsc> -N <node>' queries the specific failcount value for a resource on a given node."
    },
    {
        type: "MULTI",
        text: "Which two attributes are commonly used together to configure automatic failover after repeated failures and automatic recovery of node eligibility after a cooldown period? (Select 2 options)",
        options: [
            { text: "migration-threshold", correct: true },
            { text: "failure-timeout", correct: true },
            { text: "symmetrical", correct: false },
            { text: "interleave", correct: false }
        ],
        rationale: "migration-threshold defines how many failures trigger a failover away from a node, and failure-timeout specifies how long after the last failure the failcount automatically expires."
    },
    {
        type: "MULTI",
        text: "Which three valid 'kind' values can be used in a Pacemaker order constraint? (Select 3 options)",
        options: [
            { text: "Mandatory", correct: true },
            { text: "Optional", correct: true },
            { text: "Serialize", correct: true },
            { text: "Exclusive", correct: false },
            { text: "Strict", correct: false }
        ],
        rationale: "Pacemaker order constraints support three kinds: Mandatory (strict dependency), Optional (order only if both are acting), and Serialize (prevent simultaneous start/stop)."
    },
    {
        type: "MULTI",
        text: "Which two statements are true regarding colocation constraints and order constraints in Pacemaker? (Select 2 options)",
        options: [
            { text: "A colocation constraint by itself does NOT enforce any start or stop order between resources", correct: true },
            { text: "An order constraint by itself does NOT force resources to run on the same node", correct: true },
            { text: "Configuring a mandatory order constraint automatically creates a +INFINITY colocation constraint", correct: false },
            { text: "Colocation and order constraints cannot reference the same pair of resources", correct: false }
        ],
        rationale: "Colocation governs WHERE resources run relative to each other, while Order governs WHEN they start and stop relative to each other. They are completely independent unless combined via a resource group or separate constraints."
    },
    {
        type: "MULTI",
        text: "When configuring a rule-based location constraint in Pacemaker, which two types of expressions can be evaluated inside a rule? (Select 2 options)",
        options: [
            { text: "Node attribute expressions (e.g., #uname, pingd, or custom node attributes)", correct: true },
            { text: "Date/time expressions (date_expression)", correct: true },
            { text: "Packet payload inspection expressions", correct: false },
            { text: "SQL query expressions against external databases", correct: false }
        ],
        rationale: "Pacemaker rules evaluate node attributes (built-in like #uname/#id/#is_dc or custom/transient like pingd) and date/time expressions (date_expression)."
    },
    {
        type: "MULTI",
        text: "You want to prevent an application resource from running on any node that cannot reach at least one of two redundant gateways (10.0.0.1 and 10.0.0.2). Which two steps are required? (Select 2 options)",
        options: [
            { text: "Create a cloned ocf:pacemaker:ping primitive with host_list='10.0.0.1 10.0.0.2'", correct: true },
            { text: "Create a rule-based location constraint banning the application when pingd is not_defined or lte 0", correct: true },
            { text: "Configure an order constraint with kind=Serialize between the application and ping", correct: false },
            { text: "Set symmetric-cluster=false and remove all STONITH devices", correct: false }
        ],
        rationale: "Connectivity-based failover requires a cloned ocf:pacemaker:ping resource monitoring the target hosts and a rule-based location constraint that reacts to the resulting pingd node attribute."
    },
    {
        type: "MULTI",
        text: "Which two crmsh commands will create a temporary CLI location constraint in the CIB that must later be cleared with 'crm resource clear'? (Select 2 options)",
        options: [
            { text: "crm resource move <rsc> <node>", correct: true },
            { text: "crm resource ban <rsc> <node>", correct: true },
            { text: "crm resource restart <rsc>", correct: false },
            { text: "crm resource cleanup <rsc>", correct: false }
        ],
        rationale: "Both 'crm resource move' (creates a cli-prefer- or cli-ban- constraint) and 'crm resource ban' (creates a cli-ban- constraint) add location constraints to the CIB until cleared or expired."
    },
    {
        type: "MULTI",
        text: "When using Node Utilization ('placement-strategy=balanced'), which two configuration items must be defined for Pacemaker to calculate capacity? (Select 2 options)",
        options: [
            { text: "Utilization attributes on cluster nodes defining their total available capacity (e.g., cpu=8 memory=16384)", correct: true },
            { text: "Utilization attributes on resources defining their required capacity (e.g., cpu=2 memory=4096)", correct: true },
            { text: "Anti-colocation constraints between every pair of resources", correct: false },
            { text: "A dedicated ocf:pacemaker:SysInfo clone for static limits", correct: false }
        ],
        rationale: "Pacemaker matches node utilization attributes (available capacity) against resource utilization attributes (consumed capacity) when placement-strategy is set to utilization, minimal, or balanced."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "What Pacemaker resource meta-attribute prevents unnecessary failback by adding a preference score to the node where a resource is already running?",
        answer: "resource-stickiness",
        validAnswers: ["resource-stickiness", "default-resource-stickiness"],
        rationale: "The resource-stickiness meta-attribute adds its numeric value to the score of the node currently hosting the resource, discouraging unnecessary failback when a previously failed node returns."
    },
    {
        type: "FILL",
        text: "What Pacemaker resource meta-attribute specifies the number of failures on a node before the resource is forced to migrate to another node?",
        answer: "migration-threshold",
        validAnswers: ["migration-threshold"],
        rationale: "migration-threshold defines the maximum number of failures allowed on a single node before Pacemaker assigns a failcount of INFINITY and migrates the resource."
    },
    {
        type: "FILL",
        text: "What Pacemaker cluster property must be set to 'utilization', 'minimal', or 'balanced' to enable capacity-based resource placement?",
        answer: "placement-strategy",
        validAnswers: ["placement-strategy"],
        rationale: "The placement-strategy cluster property controls how Pacemaker evaluates utilization attributes. Its default value ('default') ignores utilization."
    },
    {
        type: "FILL",
        text: "What command clears all CLI-generated location constraints (such as cli-prefer- and cli-ban-) for a resource named 'web_rsc' using crmsh?",
        answer: "crm resource clear web_rsc",
        validAnswers: ["crm resource clear web_rsc", "crm resource unmove web_rsc"],
        rationale: "'crm resource clear web_rsc' removes temporary location constraints created by 'crm resource move' or 'crm resource ban'."
    },
    {
        type: "FILL",
        text: "What crmsh command resets the failure history and failcount for a resource named 'db_rsc' across the cluster?",
        answer: "crm resource cleanup db_rsc",
        validAnswers: ["crm resource cleanup db_rsc", "crm_resource --cleanup -r db_rsc", "crm_resource -C -r db_rsc"],
        rationale: "'crm resource cleanup db_rsc' clears recorded failures and resets failcounts so the resource can run on previously failed nodes."
    },
    {
        type: "FILL",
        text: "What Pacemaker cluster property controls how frequently time-based rules and failure-timeout expirations are re-evaluated when no other events occur?",
        answer: "cluster-recheck-interval",
        validAnswers: ["cluster-recheck-interval"],
        rationale: "cluster-recheck-interval (default 15 minutes) triggers periodic Policy Engine recalculations so time-based constraints and failure-timeout settings take effect."
    },
    {
        type: "FILL",
        text: "What Pacemaker cluster property determines whether a cluster operates in opt-out mode (true) or opt-in mode (false)?",
        answer: "symmetric-cluster",
        validAnswers: ["symmetric-cluster"],
        rationale: "symmetric-cluster=true (default) allows resources to run on any node unless banned. Setting symmetric-cluster=false requires explicit positive location constraints."
    },
    {
        type: "FILL",
        text: "What OCF resource agent (full provider:type format) is cloned across cluster nodes to monitor network reachability via ICMP and update the 'pingd' node attribute?",
        answer: "ocf:pacemaker:ping",
        validAnswers: ["ocf:pacemaker:ping", "pacemaker:ping"],
        rationale: "ocf:pacemaker:ping probes configured IP addresses and updates a node attribute (default pingd) used by rule-based location constraints."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Place the following steps in the correct logical sequence to configure connectivity-based failover for a resource 'web_rsc' using ocf:pacemaker:ping.",
        items: [
            "Define a primitive resource using ocf:pacemaker:ping with target gateway IPs in host_list",
            "Create a clone resource wrapping the ping primitive so it monitors connectivity on all nodes",
            "Create a rule-based location constraint for web_rsc referencing the pingd attribute",
            "Verify the pingd attribute values on each node using crm_attribute or crm_mon -A"
        ],
        correct: [
            "Define a primitive resource using ocf:pacemaker:ping with target gateway IPs in host_list",
            "Create a clone resource wrapping the ping primitive so it monitors connectivity on all nodes",
            "Create a rule-based location constraint for web_rsc referencing the pingd attribute",
            "Verify the pingd attribute values on each node using crm_attribute or crm_mon -A"
        ],
        rationale: "First define the ping primitive, then clone it across all nodes, attach the rule-based location constraint referencing pingd, and finally verify the live node attributes."
    },
    {
        type: "ORDER",
        text: "Order the steps Pacemaker follows when a resource with 'migration-threshold=2' experiences repeated monitor failures on node1.",
        items: [
            "First monitor failure occurs; failcount on node1 increments to 1 and Pacemaker restarts the resource on node1",
            "Second monitor failure occurs; failcount on node1 reaches 2 (equals migration-threshold)",
            "Pacemaker sets the effective score for the resource on node1 to -INFINITY and migrates it to node2",
            "Administrator resolves the root cause on node1 and runs crm resource cleanup to restore eligibility"
        ],
        correct: [
            "First monitor failure occurs; failcount on node1 increments to 1 and Pacemaker restarts the resource on node1",
            "Second monitor failure occurs; failcount on node1 reaches 2 (equals migration-threshold)",
            "Pacemaker sets the effective score for the resource on node1 to -INFINITY and migrates it to node2",
            "Administrator resolves the root cause on node1 and runs crm resource cleanup to restore eligibility"
        ],
        rationale: "Pacemaker recovers locally until failcount equals migration-threshold, then bans the failed node and migrates the resource until failure-timeout expires or an admin runs cleanup."
    },
    {
        type: "ORDER",
        text: "Place the following steps in the correct sequence to enable capacity-based placement using Node Utilization in Pacemaker.",
        items: [
            "Set the cluster property placement-strategy to utilization, minimal, or balanced",
            "Assign available capacity utilization attributes (such as cpu and memory) to each cluster node",
            "Assign required capacity utilization attributes to each managed primitive resource",
            "Run crm_simulate -sL to verify placement decisions and remaining node capacities"
        ],
        correct: [
            "Set the cluster property placement-strategy to utilization, minimal, or balanced",
            "Assign available capacity utilization attributes (such as cpu and memory) to each cluster node",
            "Assign required capacity utilization attributes to each managed primitive resource",
            "Run crm_simulate -sL to verify placement decisions and remaining node capacities"
        ],
        rationale: "Enable a non-default placement-strategy, define node capacities, define resource requirements, and validate the resulting allocation with crm_simulate -sL."
    },
    {
        type: "ORDER",
        text: "Given the mandatory symmetrical order constraint 'order ord_stack Mandatory: rsc_ip rsc_fs rsc_db', place the actions in the exact order they execute during a clean STOP of the entire stack.",
        items: [
            "Stop rsc_db",
            "Stop rsc_fs",
            "Stop rsc_ip",
            "Confirm all three resources report Stopped in crm_mon"
        ],
        correct: [
            "Stop rsc_db",
            "Stop rsc_fs",
            "Stop rsc_ip",
            "Confirm all three resources report Stopped in crm_mon"
        ],
        rationale: "Because order constraints default to symmetrical=true, the stop sequence is the exact reverse of the start sequence: rsc_db stops first, then rsc_fs, then rsc_ip."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Pacemaker constraint type with its primary purpose.",
        pairs: [
            { term: "Location constraint", def: "Determines which nodes a resource prefers or is prohibited from running on" },
            { term: "Colocation constraint", def: "Controls whether resources should run on the same node or on different nodes" },
            { term: "Order constraint", def: "Defines the sequence in which resources must start, stop, promote, or demote" },
            { term: "Resource stickiness", def: "Adds a score bonus to the node where a resource is currently active to prevent failback" }
        ],
        rationale: "Location controls node affinity, Colocation controls inter-resource placement, Order controls action sequencing, and Stickiness discourages unnecessary failback."
    },
    {
        type: "MATCHING",
        text: "Match each Pacemaker 'placement-strategy' value with its scheduling behavior.",
        pairs: [
            { term: "default", def: "Ignores all utilization attributes and places resources solely by scores and constraints" },
            { term: "utilization", def: "Respects node capacity limits while prioritizing resource scores and stickiness" },
            { term: "minimal", def: "Consolidates resources onto the fewest possible nodes to conserve hardware or power" },
            { term: "balanced", def: "Distributes resources across nodes to keep remaining free capacity as even as possible" }
        ],
        rationale: "Pacemaker offers four placement strategies: default (no utilization), utilization (capacity-aware), minimal (consolidation), and balanced (load spreading)."
    },
    {
        type: "MATCHING",
        text: "Match each Pacemaker order constraint 'kind' or attribute with its behavior.",
        pairs: [
            { term: "Mandatory", def: "Strictly requires the first resource to be running before the second can start" },
            { term: "Optional", def: "Orders two resources only if both are already scheduled to act in the same transition" },
            { term: "Serialize", def: "Prevents resources from starting or stopping concurrently without dictating which goes first" },
            { term: "symmetrical=false", def: "Disables automatic reverse-order enforcement when stopping or demoting resources" }
        ],
        rationale: "Understanding Mandatory, Optional, Serialize, and symmetrical=false is essential for designing accurate multi-tier startup and shutdown workflows."
    },
    {
        type: "MATCHING",
        text: "Match each resource failure handling parameter with its exact function.",
        pairs: [
            { term: "migration-threshold", def: "Maximum failures allowed on a node before forcing failover to another node" },
            { term: "failure-timeout", def: "Duration after which a recorded failure automatically expires and resets failcount" },
            { term: "on-fail=block", def: "Leaves a failed resource untouched in its current state for manual administrator recovery" },
            { term: "on-fail=standby", def: "Moves all resources away from the affected node without fencing or rebooting it" }
        ],
        rationale: "Pacemaker provides granular failure recovery controls via migration-threshold, failure-timeout, and operation-specific on-fail policies."
    },
    {
        type: "MATCHING",
        text: "Match each Pacemaker CLI command with its administrative purpose.",
        pairs: [
            { term: "crm resource move", def: "Creates a temporary location constraint to migrate a resource to a target node" },
            { term: "crm resource clear", def: "Removes CLI-generated cli-prefer and cli-ban location constraints from the CIB" },
            { term: "crm resource cleanup", def: "Resets failcounts and clears past operation failure records for a resource" },
            { term: "crm_simulate -sL", def: "Displays detailed placement scores and simulated actions for the live cluster" }
        ],
        rationale: "Distinguishing between move, clear, cleanup, and crm_simulate is critical for day-to-day Pacemaker administration and exam troubleshooting."
    }
]);
