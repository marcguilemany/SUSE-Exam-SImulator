// =============================================================================
// SECTION 6: SYSTEM GROUPS, SSM & ACTION CHAINS
// =============================================================================
// [Topic Overview]
// This section covers fleet-scale administration in SUSE Multi-Linux Manager 5,
// including System Groups and delegated permissions, System Set Manager (SSM)
// bulk operations, sequential Action Chains, automated Recurring Actions, and
// iCalendar-driven Maintenance Windows and Schedules.
// -----------------------------------------------------------------------------
//
// - System Groups (Creation, Membership, Formulas, State Channels, Permissions)
// - System Set Manager (SSM) Workflows (Selection, Bulk Ops, Remote Commands)
// - Action Chains (Multi-step Workflows, Reordering, Failure Handling)
// - Recurring Actions (Highstate, Custom States, Schedules, Quartz Cron, Scopes)
// - Maintenance Windows (iCal .ics Calendars, Single vs Multi Schedules, Impact)
//
// =============================================================================
window.loadTopic("System Groups, SSM & Action Chains", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, can a single managed SLES 15 system be a member of more than one System Group at the same time?",
        options: [
            { text: "Yes, a system can belong to multiple System Groups simultaneously, enabling logical grouping by role, location, and environment", correct: true },
            { text: "No, a system can belong to only one System Group per organization", correct: false },
            { text: "Yes, but only if the groups do not have any Salt Formulas enabled", correct: false },
            { text: "No, unless the system is registered with multiple Activation Keys", correct: false }
        ],
        rationale: "Systems in SUSE Multi-Linux Manager 5 can belong to multiple System Groups simultaneously (for example, 'Production', 'Web-Servers', and 'EMEA-Datacenter'), allowing flexible organization, delegated permissions, and layered state assignment."
    },
    {
        type: "SINGLE",
        text: "You want newly bootstrapped web servers to automatically join the 'Production-Web' System Group upon registration with SUSE Multi-Linux Manager 5. Which mechanism automates this?",
        options: [
            { text: "Assign the 'Production-Web' group in the Groups tab of the Activation Key used during onboarding", correct: true },
            { text: "Configure a Maintenance Schedule named 'Production-Web' and link it to the Salt master", correct: false },
            { text: "Add the group name to /etc/salt/minion_id on each server", correct: false },
            { text: "Create a Recurring Action that moves all newly registered systems into SSM", correct: false }
        ],
        rationale: "Activation Keys include a Groups tab where administrators specify one or more System Groups that any system registering with that key will automatically join."
    },
    {
        type: "SINGLE",
        text: "An Organization Administrator wants a junior Linux engineer to manage ONLY the servers in the 'Dev-AppServers' System Group without granting access to production servers. How should this be configured in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "Grant the user access to 'Dev-AppServers' under Users -> User List -> [User] -> System Groups without assigning the Organization Administrator role", correct: true },
            { text: "Assign the System Group Administrator role and move all production servers into SSM", correct: false },
            { text: "Create a State Channel that hides production servers from the user's Web UI", correct: false },
            { text: "Assign the user a Read-Only Maintenance Calendar for production servers", correct: false }
        ],
        rationale: "Granular delegation is achieved by keeping the user as a non-Org-Admin and granting explicit membership/administration permissions only to specific System Groups under the user's System Groups tab."
    },
    {
        type: "SINGLE",
        text: "What happens when you enable a Salt Formula and assign a State Channel at the System Group level in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "All current and future members of that System Group inherit the formula and State Channel when Highstate is applied", correct: true },
            { text: "Only systems already in the group at the moment of saving inherit the formula; new members must be configured manually", correct: false },
            { text: "The formula is immediately executed on all group members without requiring Highstate", correct: false },
            { text: "All individual system-level formulas on group members are permanently deleted", correct: false }
        ],
        rationale: "Group-level Salt Formulas and Configuration/State Channels are dynamically inherited by all current and future members of the System Group and enforced whenever Highstate is applied."
    },
    {
        type: "SINGLE",
        text: "From the System Groups list in SUSE Multi-Linux Manager 5, what does clicking the 'Work with Group' button on a group's details page do?",
        options: [
            { text: "It clears the current System Set Manager (SSM) selection and loads all systems from that group into SSM", correct: true },
            { text: "It immediately applies Highstate to every system in the group", correct: false },
            { text: "It opens an interactive SSH terminal to the first system in the group", correct: false },
            { text: "It converts the System Group into an Action Chain", correct: false }
        ],
        rationale: "'Work with Group' replaces the current SSM selection with the members of that System Group, allowing immediate bulk actions on the group."
    },
    {
        type: "SINGLE",
        text: "You have two System Groups: 'EMEA-Servers' and 'Database-Nodes'. You want to select ONLY the systems that belong to BOTH groups into the System Set Manager (SSM). Which System Groups page button performs this?",
        options: [
            { text: "Select both groups and click 'Work with Intersection'", correct: true },
            { text: "Select both groups and click 'Work with Union'", correct: false },
            { text: "Select both groups and click 'Merge Groups'", correct: false },
            { text: "Select both groups and click 'Create Action Chain'", correct: false }
        ],
        rationale: "'Work with Intersection' loads into SSM only the systems that are members of all selected System Groups, whereas 'Work with Union' loads systems belonging to at least one of the selected groups."
    },
    {
        type: "SINGLE",
        text: "What is the primary purpose of the System Set Manager (SSM) in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "To temporarily collect a working set of systems so an administrator can perform bulk management operations across all selected systems at once", correct: true },
            { text: "To permanently replace System Groups for role-based access control", correct: false },
            { text: "To automatically balance Salt master CPU load across multiple Podman containers", correct: false },
            { text: "To store historical audit logs of completed Maintenance Windows", correct: false }
        ],
        rationale: "SSM is a per-user temporary working set (displayed in the top navigation bar) that enables bulk operations such as patching, package installs, channel changes, remote commands, and group assignments."
    },
    {
        type: "SINGLE",
        text: "An administrator selects 25 systems in the System Set Manager (SSM) and logs out. Another administrator logs into the same SUSE Multi-Linux Manager 5 organization from a different workstation. What does the second administrator see in their SSM counter?",
        options: [
            { text: "Their own independent SSM selection (0 systems if they have not selected any), because SSM selections are per-user", correct: true },
            { text: "The same 25 systems, because SSM is shared globally across the organization", correct: false },
            { text: "An error stating that SSM is locked by another administrator", correct: false },
            { text: "Only the systems currently inside an active Maintenance Window", correct: false }
        ],
        rationale: "Each user account maintains its own independent System Set Manager selection, preventing administrators from interfering with each other's bulk working sets."
    },
    {
        type: "SINGLE",
        text: "You need to quickly check the output of 'uptime' across 40 managed SLES 15 minions currently loaded in your System Set Manager (SSM). Which SSM tab allows you to run an ad-hoc shell script across all selected systems?",
        options: [
            { text: "SSM -> Provisioning -> Remote Command", correct: true },
            { text: "SSM -> Packages -> Verify", correct: false },
            { text: "SSM -> Misc -> Custom System Info", correct: false },
            { text: "SSM -> Channels -> Run Script", correct: false }
        ],
        rationale: "Under SSM -> Provisioning -> Remote Command, administrators can specify a user, group, timeout, and shell script to execute across all systems currently selected in SSM."
    },
    {
        type: "SINGLE",
        text: "Using the System Set Manager (SSM), you need to move 30 SLES 15 minions from their current Development Content Lifecycle environment channels to the Production environment channels in a single bulk operation. Which SSM tab provides this capability?",
        options: [
            { text: "SSM -> Channels -> Channel Memberships", correct: true },
            { text: "SSM -> Patches -> Migrate Channels", correct: false },
            { text: "SSM -> Provisioning -> Autoinstallation", correct: false },
            { text: "SSM -> Configuration -> Deploy Files", correct: false }
        ],
        rationale: "SSM -> Channels -> Channel Memberships allows bulk reassignment of Base Channels and Child Channels across all systems selected in SSM."
    },
    {
        type: "SINGLE",
        text: "After finishing a bulk patching operation on 50 web servers using the System Set Manager (SSM), what is the best practice before starting an unrelated bulk reboot task on 5 database servers?",
        options: [
            { text: "Click 'Clear' in the SSM top bar to empty the previous selection before selecting the 5 database servers", correct: true },
            { text: "Delete the System Group containing the 50 web servers", correct: false },
            { text: "Restart Taskomatic so the SSM cache resets", correct: false },
            { text: "Log out and wait 30 minutes for the SSM session to expire", correct: false }
        ],
        rationale: "Because SSM retains selected systems across page navigations, always click 'Clear' in the SSM bar after finishing a task to avoid accidentally targeting leftover systems in a subsequent bulk action."
    },
    {
        type: "SINGLE",
        text: "You have 15 physical servers configured with IPMI/Redfish credentials in SUSE Multi-Linux Manager 5 and loaded into SSM. Where in SSM can you issue a bulk power-cycle or shutdown?",
        options: [
            { text: "SSM -> Provisioning -> Power Management Configuration / Power Management Operations", correct: true },
            { text: "SSM -> Misc -> Reboot Systems", correct: false },
            { text: "SSM -> Groups -> Power Control", correct: false },
            { text: "SSM -> Audit -> Hardware Control", correct: false }
        ],
        rationale: "SSM -> Provisioning -> Power Management Operations allows bulk IPMI/Redfish power on, power off, and reboot actions on systems with configured power management settings."
    },
    {
        type: "SINGLE",
        text: "Which SUSE Multi-Linux Manager 5 feature allows you to combine multiple dependent tasks—such as applying security patches, rebooting the server, and then running a post-boot validation script—so they execute in strict sequential order?",
        options: [
            { text: "Action Chains", correct: true },
            { text: "Recurring Actions", correct: false },
            { text: "System Groups", correct: false },
            { text: "Package Profiles", correct: false }
        ],
        rationale: "Action Chains let administrators assemble an ordered sequence of actions (e.g., patch -> reboot -> remote command -> Highstate) and schedule them to run sequentially on target systems."
    },
    {
        type: "SINGLE",
        text: "While scheduling a patch update for a system in SUSE Multi-Linux Manager 5, how do you add that task to a new or existing Action Chain instead of executing it immediately?",
        options: [
            { text: "Select the 'Add to:' radio button on the scheduling confirmation page and choose or type the Action Chain name", correct: true },
            { text: "Check the 'Test mode' box and enter the chain name in the Reason field", correct: false },
            { text: "Navigate to Schedule -> Pending Actions and drag the completed action into a chain", correct: false },
            { text: "Enable the 'action-chain-formula' on the target minion first", correct: false }
        ],
        rationale: "Every chain-compatible action confirmation page offers 'Schedule no sooner than' or 'Add to:' (Action Chain). Selecting 'Add to:' lets you pick an existing chain or create a new one by typing its label."
    },
    {
        type: "SINGLE",
        text: "An Action Chain has 3 steps: (1) Install Security Patches, (2) Reboot System, (3) Run Validation Script. If Step 1 fails on minion 'app-01' due to a repository error, what happens to Steps 2 and 3 on 'app-01'?",
        options: [
            { text: "Steps 2 and 3 are aborted/failed for 'app-01' and will not execute", correct: true },
            { text: "Step 2 still reboots 'app-01', and Step 3 executes after boot", correct: false },
            { text: "Step 1 is retried indefinitely every 5 minutes until it succeeds", correct: false },
            { text: "The entire Action Chain is rolled back on all other healthy minions in the same chain", correct: false }
        ],
        rationale: "Action Chains enforce strict sequential dependency per minion: if an earlier step fails on a minion, all subsequent steps in that chain are aborted for that minion, while other minions continue independently."
    },
    {
        type: "SINGLE",
        text: "An Action Chain targets two minions: 'web-01' and 'web-02'. Step 1 fails on 'web-01' but succeeds on 'web-02'. What happens to Step 2 on 'web-02'?",
        options: [
            { text: "Step 2 proceeds normally on 'web-02' because Action Chain execution is tracked independently per minion", correct: true },
            { text: "Step 2 is cancelled on 'web-02' because any failure halts the entire fleet", correct: false },
            { text: "Step 2 pauses on 'web-02' until an administrator manually approves continuation", correct: false },
            { text: "'web-02' is automatically removed from its System Group", correct: false }
        ],
        rationale: "Although an Action Chain can target multiple systems, each minion executes its chain independently; a failure on 'web-01' does not stop 'web-02' from completing its steps."
    },
    {
        type: "SINGLE",
        text: "Where in the SUSE Multi-Linux Manager 5 Web UI do you go to inspect, reorder steps, remove entries, or finally execute a saved Action Chain?",
        options: [
            { text: "Schedule -> Action Chains", correct: true },
            { text: "Systems -> System Set Manager -> Chains", correct: false },
            { text: "Admin -> Task Engine Status -> Action Chains", correct: false },
            { text: "Configuration -> Channels -> Chain Editor", correct: false }
        ],
        rationale: "All unscheduled Action Chains are managed under Schedule -> Action Chains, where you can rename the chain, drag-and-drop steps to reorder them, delete steps, or click 'Save and Schedule'."
    },
    {
        type: "SINGLE",
        text: "You have added three actions to a new Action Chain named 'Monthly-Patch-Cycle' via the Web UI. When will those actions begin executing on the target systems?",
        options: [
            { text: "Only after you open Schedule -> Action Chains -> Monthly-Patch-Cycle and click 'Save and Schedule'", correct: true },
            { text: "Immediately after the third action is added to the chain", correct: false },
            { text: "Automatically at midnight UTC on the next day", correct: false },
            { text: "As soon as the Salt minion checks in with the Salt master", correct: false }
        ],
        rationale: "Adding tasks to an Action Chain only stages them. The chain remains unscheduled until an administrator opens it under Schedule -> Action Chains and explicitly clicks 'Save and Schedule'."
    },
    {
        type: "SINGLE",
        text: "Which SUSE Multi-Linux Manager 5 feature lets you automatically apply Highstate or specific custom Salt states every Sunday at 02:00 AM across an entire System Group?",
        options: [
            { text: "Recurring Actions", correct: true },
            { text: "Action Chains", correct: false },
            { text: "System Set Manager (SSM)", correct: false },
            { text: "Package Profiles", correct: false }
        ],
        rationale: "Recurring Actions (Schedule -> Recurring Actions or Group -> States -> Recurring Actions) automate periodic execution of Highstate or custom Salt states on Hourly, Daily, Weekly, Monthly, or custom Quartz Cron schedules."
    },
    {
        type: "SINGLE",
        text: "When creating a Recurring Action of type 'Custom state' in SUSE Multi-Linux Manager 5, what can you select to execute on the schedule?",
        options: [
            { text: "Specific Configuration Channels, State Channels, or Internal States arranged in a chosen execution order", correct: true },
            { text: "An arbitrary Bash script uploaded from the administrator's workstation", correct: false },
            { text: "A Service Pack Migration target channel", correct: false },
            { text: "An IPMI power-cycle sequence", correct: false }
        ],
        rationale: "Recurring Actions support two action types: 'Highstate' (full Highstate) and 'Custom state' (where you select and order specific Configuration/State Channels or internal states to run)."
    },
    {
        type: "SINGLE",
        text: "Which backend scheduler service in SUSE Multi-Linux Manager 5 is responsible for triggering Recurring Actions according to their configured Quartz Cron expressions?",
        options: [
            { text: "Taskomatic", correct: true },
            { text: "Salt-API", correct: false },
            { text: "Cobbler", correct: false },
            { text: "systemd-timesyncd", correct: false }
        ],
        rationale: "Taskomatic (which embeds the Quartz job scheduler) executes background scheduled jobs in SUSE Multi-Linux Manager 5, including Recurring Actions."
    },
    {
        type: "SINGLE",
        text: "You want to temporarily pause a weekly Recurring Highstate schedule for a System Group during a holiday change freeze without losing its configuration. What should you do?",
        options: [
            { text: "Toggle the schedule's status to Disabled (inactive) under Schedule -> Recurring Actions", correct: true },
            { text: "Delete the Recurring Action and recreate it after the freeze", correct: false },
            { text: "Stop the salt-minion service on every server in the group", correct: false },
            { text: "Remove all systems from the System Group", correct: false }
        ],
        rationale: "Recurring Actions include an active/enabled toggle so administrators can pause and resume schedules cleanly without deleting them."
    },
    {
        type: "SINGLE",
        text: "When configuring a custom cron schedule for a Recurring Action in SUSE Multi-Linux Manager 5, which cron format is required?",
        options: [
            { text: "Quartz Cron format (6 fields: seconds, minutes, hours, day-of-month, month, day-of-week)", correct: true },
            { text: "Standard 5-field Vixie cron format (minutes, hours, day-of-month, month, day-of-week)", correct: false },
            { text: "systemd OnCalendar format (e.g., Mon..Fri *-*-* 02:00:00)", correct: false },
            { text: "iCalendar RRULE syntax (e.g., FREQ=WEEKLY;BYDAY=SU)", correct: false }
        ],
        rationale: "Because Taskomatic uses the Quartz scheduler, custom cron expressions in Recurring Actions require 6-field Quartz Cron syntax (starting with seconds, e.g., '0 0 2 ? * SUN')."
    },
    {
        type: "SINGLE",
        text: "What is the primary purpose of Maintenance Windows in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "To restrict disruptive system-modifying actions so they can only be scheduled during pre-approved time intervals", correct: true },
            { text: "To automatically patch and reboot all systems whenever an iCalendar event starts", correct: false },
            { text: "To block users from logging into the SMLM 5 Web UI outside business hours", correct: false },
            { text: "To pause repository synchronization with SUSE Customer Center (SCC)", correct: false }
        ],
        rationale: "Maintenance Windows act as scheduling guardrails: once a Maintenance Schedule is assigned to a system, disruptive actions (patching, packages, Highstate, reboots) can only be scheduled inside an active window."
    },
    {
        type: "SINGLE",
        text: "Which standardized calendar file format is required when creating or importing a Maintenance Calendar in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "iCalendar (.ics)", correct: true },
            { text: "Comma-Separated Values (.csv)", correct: false },
            { text: "YAML Schedule (.yml)", correct: false },
            { text: "vCard (.vcf)", correct: false }
        ],
        rationale: "SMLM 5 Maintenance Calendars consume standard RFC 5545 iCalendar (.ics) files, either uploaded directly or fetched/refreshed from a remote HTTP/HTTPS URL."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5 Maintenance Windows, what is the difference between a 'Single' Maintenance Schedule and a 'Multi' Maintenance Schedule?",
        options: [
            { text: "A 'Single' schedule matches only calendar events whose SUMMARY equals the schedule name, whereas a 'Multi' schedule matches all events in the assigned calendar", correct: true },
            { text: "A 'Single' schedule can be assigned to only one system, whereas a 'Multi' schedule can be assigned to multiple systems", correct: false },
            { text: "A 'Single' schedule allows only one action per window, whereas a 'Multi' schedule allows unlimited Action Chains", correct: false },
            { text: "A 'Single' schedule uses local time, whereas a 'Multi' schedule uses UTC only", correct: false }
        ],
        rationale: "When creating a Maintenance Schedule linked to a Calendar, 'Single' filters the .ics file to use only VEVENTs whose SUMMARY matches the schedule name, while 'Multi' uses all events in that calendar as valid maintenance periods."
    },
    {
        type: "SINGLE",
        text: "A production database server has an assigned Maintenance Schedule allowing changes only on Sundays from 01:00 to 05:00. On Tuesday afternoon, an administrator attempts to schedule a package installation on this server. What does SUSE Multi-Linux Manager 5 do?",
        options: [
            { text: "It presents a dropdown of upcoming valid Maintenance Windows instead of allowing an arbitrary immediate timestamp", correct: true },
            { text: "It allows immediate execution but sends a warning email to the Organization Administrator", correct: false },
            { text: "It silently drops the action after clicking Confirm", correct: false },
            { text: "It automatically removes the Maintenance Schedule from the server", correct: false }
        ],
        rationale: "For systems bound to a Maintenance Schedule, the scheduling UI replaces the free-form date/time picker with a selector of upcoming valid Maintenance Windows for any maintenance-restricted action."
    },
    {
        type: "SINGLE",
        text: "A server is assigned a strict Maintenance Schedule that only permits changes on Saturday nights. On Wednesday morning, an administrator needs to run a Hardware Refresh and a Package List Refresh on that server. Will SUSE Multi-Linux Manager 5 allow these actions immediately?",
        options: [
            { text: "Yes, because read-only/non-disruptive actions such as hardware and package list refreshes are permitted outside Maintenance Windows", correct: true },
            { text: "No, all actions of any type are strictly blocked outside Maintenance Windows", correct: false },
            { text: "Only if the administrator temporarily disables the Salt minion", correct: false },
            { text: "Only if the actions are wrapped inside an Action Chain", correct: false }
        ],
        rationale: "Maintenance Windows restrict disruptive/state-changing actions (patching, packages, Highstate, SP migration, reboots, remote commands), while non-disruptive read-only actions (like hardware/package list refresh or OpenSCAP scans) remain allowed at any time."
    },
    {
        type: "SINGLE",
        text: "You update a Maintenance Calendar (.ics) in SUSE Multi-Linux Manager 5, shifting Sunday's maintenance window from 02:00 to 04:00. Several systems already have patch actions scheduled for 02:00. What happens if you enable 'Cancel affected actions' when saving the updated calendar?",
        options: [
            { text: "Any previously scheduled actions that now fall outside the updated Maintenance Windows are automatically cancelled", correct: true },
            { text: "All pending actions are automatically shifted forward to 04:00", correct: false },
            { text: "All systems using that calendar are unassigned from the Maintenance Schedule", correct: false },
            { text: "The calendar update is rejected until an administrator manually deletes every pending action", correct: false }
        ],
        rationale: "Checking 'Cancel affected actions' when updating a Maintenance Calendar or changing a system's Maintenance Schedule automatically cancels pending actions that no longer fall inside a valid window."
    },
    {
        type: "SINGLE",
        text: "Where in the SUSE Multi-Linux Manager 5 Web UI do you assign a Maintenance Schedule to 50 systems at once?",
        options: [
            { text: "Load the 50 systems into SSM and navigate to SSM -> Misc -> Maintenance Schedules", correct: true },
            { text: "Navigate to Schedule -> Maintenance Windows -> Bulk Assign", correct: false },
            { text: "Navigate to Configuration -> Channels -> Maintenance Assignment", correct: false },
            { text: "Navigate to Admin -> Organizations -> Default Maintenance Schedule", correct: false }
        ],
        rationale: "Bulk assignment or unassignment of Maintenance Schedules is performed through the System Set Manager under SSM -> Misc -> Maintenance Schedules."
    },
    {
        type: "SINGLE",
        text: "A system has an active Maintenance Schedule assigned AND a daily Recurring Highstate action scheduled for 03:00 AM every day, while its Maintenance Window is only on Sundays 02:00-04:00. What happens on Monday at 03:00 AM?",
        options: [
            { text: "The Recurring Highstate is skipped/not executed on Monday because Monday 03:00 AM is outside the system's Maintenance Window", correct: true },
            { text: "The Recurring Highstate overrides the Maintenance Window and executes on Monday", correct: false },
            { text: "The Recurring Highstate runs in Test mode on Monday and applies changes on Sunday", correct: false },
            { text: "Taskomatic permanently deletes the Recurring Action after the first conflict", correct: false }
        ],
        rationale: "Maintenance Windows are enforced against Recurring Actions as well; if a recurring execution time falls outside an active Maintenance Window for a system, that system is not modified outside its window."
    },
    {
        type: "SINGLE",
        text: "When assigning a Maintenance Schedule to a system that is currently included in an Action Chain, how does SUSE Multi-Linux Manager 5 validate the Action Chain scheduling?",
        options: [
            { text: "The Action Chain can only be scheduled to start within a Maintenance Window that is valid for all maintenance-restricted systems in the chain", correct: true },
            { text: "Action Chains bypass Maintenance Windows completely", correct: false },
            { text: "Systems with Maintenance Schedules cannot be added to Action Chains", correct: false },
            { text: "Each step of the Action Chain must be scheduled in a separate Maintenance Calendar", correct: false }
        ],
        rationale: "When scheduling an Action Chain containing systems with Maintenance Schedules, SMLM 5 validates the start time against the Maintenance Windows of the targeted systems."
    },
    {
        type: "SINGLE",
        text: "In an iCalendar (.ics) file imported into SUSE Multi-Linux Manager 5 for a 'Single' Maintenance Schedule named 'DB-Sunday-Window', which iCalendar property must match 'DB-Sunday-Window'?",
        options: [
            { text: "SUMMARY", correct: true },
            { text: "LOCATION", correct: false },
            { text: "ORGANIZER", correct: false },
            { text: "UID", correct: false }
        ],
        rationale: "For a 'Single' type Maintenance Schedule, SMLM 5 matches VEVENT blocks in the .ics calendar whose SUMMARY property exactly matches the name of the Maintenance Schedule."
    },
    {
        type: "SINGLE",
        text: "You configured a Maintenance Calendar in SUSE Multi-Linux Manager 5 by providing a remote HTTPS URL pointing to a corporate calendar server. After the operations team adds new quarterly maintenance dates to that remote .ics file, how do you pull the updated dates into SMLM 5?",
        options: [
            { text: "Open Schedule -> Maintenance Windows -> Calendars, select the calendar, and click 'Refresh'", correct: true },
            { text: "Delete the calendar and recreate all Maintenance Schedules from scratch", correct: false },
            { text: "Run 'mgr-sync refresh' on the SMLM 5 server container", correct: false },
            { text: "Apply Highstate to all systems assigned to the calendar", correct: false }
        ],
        rationale: "Calendars imported via URL include a 'Refresh' button under Schedule -> Maintenance Windows -> Calendars to fetch the latest .ics file from the remote server."
    },
    {
        type: "SINGLE",
        text: "Which SUSE Multi-Linux Manager 5 SSM operation allows you to add or remove all currently selected systems from one or more System Groups in a single step?",
        options: [
            { text: "SSM -> Groups", correct: true },
            { text: "SSM -> Misc -> Custom System Info", correct: false },
            { text: "SSM -> Provisioning -> Group Sync", correct: false },
            { text: "SSM -> Channels -> Group Subscriptions", correct: false }
        ],
        rationale: "The SSM -> Groups tab lets administrators bulk-add or bulk-remove all systems currently selected in SSM to or from existing System Groups."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which three management tasks can be performed directly at the System Group level in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Assigning Salt Formulas and configuring group-level Formula Pillar parameters", correct: true },
            { text: "Subscribing the group to Configuration Channels and State Channels", correct: true },
            { text: "Delegating management permissions to specific non-Organization-Administrator users", correct: true },
            { text: "Uploading an iCalendar (.ics) Maintenance Calendar file directly to the group", correct: false },
            { text: "Defining a custom PostgreSQL retention policy for the group", correct: false }
        ],
        rationale: "System Groups support group-level Salt Formulas, Configuration/State Channels, Recurring Actions, and delegated user permissions. Maintenance Calendars are managed globally under Schedule -> Maintenance Windows."
    },
    {
        type: "MULTI",
        text: "Which three bulk operations can be executed through the System Set Manager (SSM) in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Applying Patches (Errata) and installing, upgrading, or removing RPM packages", correct: true },
            { text: "Changing Base and Child Software Channel memberships", correct: true },
            { text: "Executing Remote Commands and Power Management operations", correct: true },
            { text: "Creating new SUSE Customer Center (SCC) organization credentials", correct: false },
            { text: "Editing /etc/salt/master inside the SMLM 5 container", correct: false }
        ],
        rationale: "SSM provides bulk workflows for patches, packages, software/configuration channels, groups, remote commands, power management, and maintenance schedule assignments."
    },
    {
        type: "MULTI",
        text: "Which two set-operation buttons on the System Groups page allow you to combine multiple System Groups into the System Set Manager (SSM)? (Select 2 options)",
        options: [
            { text: "Work with Union (systems belonging to at least one of the selected groups)", correct: true },
            { text: "Work with Intersection (systems belonging to all of the selected groups)", correct: true },
            { text: "Work with Exclusion (systems not belonging to any group)", correct: false },
            { text: "Work with Difference (systems with pending patches only)", correct: false }
        ],
        rationale: "The System Groups overview page provides 'Work with Union' and 'Work with Intersection' to populate SSM based on multi-group membership logic."
    },
    {
        type: "MULTI",
        text: "Which three action types can be combined inside a SUSE Multi-Linux Manager 5 Action Chain? (Select 3 options)",
        options: [
            { text: "Installing packages or applying security patches", correct: true },
            { text: "Rebooting managed systems", correct: true },
            { text: "Running a Remote Command or applying Highstate", correct: true },
            { text: "Creating a new SMLM user account", correct: false },
            { text: "Importing an iCalendar (.ics) file into Maintenance Calendars", correct: false }
        ],
        rationale: "Action Chains orchestrate target-system actions such as package/patch operations, configuration deployments, Highstate, remote commands, and system reboots."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe Action Chain execution behavior in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "If a step fails on a minion, all subsequent steps in the chain are aborted for that minion", correct: true },
            { text: "Steps in an unscheduled Action Chain can be reordered or deleted before clicking 'Save and Schedule'", correct: true },
            { text: "Once an Action Chain is created, its first step begins executing immediately without scheduling", correct: false },
            { text: "A failure on one minion automatically cancels the Action Chain on all other healthy minions", correct: false }
        ],
        rationale: "Action Chains remain editable until 'Save and Schedule' is clicked, and execution is tracked per minion so a failure halts remaining steps only for the failed minion."
    },
    {
        type: "MULTI",
        text: "At which three scopes can Recurring Actions be defined in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "Organization level", correct: true },
            { text: "System Group level", correct: true },
            { text: "Individual System level", correct: true },
            { text: "Software Channel level", correct: false },
            { text: "Activation Key level", correct: false }
        ],
        rationale: "Recurring Actions can be scoped to an entire Organization, a specific System Group, or an individual System."
    },
    {
        type: "MULTI",
        text: "Which two action types are supported when creating a Recurring Action in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Highstate", correct: true },
            { text: "Custom state (selected Configuration Channels, State Channels, or internal states)", correct: true },
            { text: "Service Pack Migration", correct: false },
            { text: "Automated PXE Reinstallation", correct: false }
        ],
        rationale: "Recurring Actions automate periodic Salt state enforcement via either full 'Highstate' or ordered 'Custom state' selections."
    },
    {
        type: "MULTI",
        text: "Which two scheduling options are available when configuring the frequency of a Recurring Action in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Predefined intervals such as Hourly, Daily, Weekly, or Monthly", correct: true },
            { text: "Custom Quartz Cron expressions", correct: true },
            { text: "Event-driven triggers on every SSH login", correct: false },
            { text: "Random intervals generated by the minion's kernel", correct: false }
        ],
        rationale: "Recurring Actions support standard Hourly/Daily/Weekly/Monthly presets as well as custom 6-field Quartz Cron expressions."
    },
    {
        type: "MULTI",
        text: "Which two methods can be used to supply an iCalendar (.ics) file when creating a Maintenance Calendar in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Uploading a local .ics file directly through the Web UI", correct: true },
            { text: "Providing a remote URL (HTTP/HTTPS) pointing to a hosted .ics calendar", correct: true },
            { text: "Pasting raw Quartz Cron lines into the calendar body", correct: false },
            { text: "Syncing directly from SUSE Customer Center (SCC) repositories", correct: false }
        ],
        rationale: "Maintenance Calendars accept either an uploaded .ics file or a URL to an external .ics calendar that can be refreshed on demand."
    },
    {
        type: "MULTI",
        text: "Which three actions are restricted by an assigned Maintenance Schedule and can only be scheduled inside an active Maintenance Window? (Select 3 options)",
        options: [
            { text: "Installing, upgrading, or removing packages and applying patches", correct: true },
            { text: "Applying Salt Highstate or deploying Configuration Channel files", correct: true },
            { text: "Rebooting the system or executing a Service Pack Migration", correct: true },
            { text: "Refreshing the system's Hardware Profile", correct: false },
            { text: "Refreshing the system's installed Package List", correct: false }
        ],
        rationale: "Disruptive/state-changing actions (packages, patches, Highstate, config deploy, SP migration, reboots, remote commands) require an active Maintenance Window, whereas read-only refreshes do not."
    },
    {
        type: "MULTI",
        text: "Which two Maintenance Schedule types exist in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Single (matches only calendar events whose SUMMARY equals the schedule name)", correct: true },
            { text: "Multi (uses all events in the assigned Maintenance Calendar)", correct: true },
            { text: "Dynamic (auto-generates windows based on CPU idle percentage)", correct: false },
            { text: "Emergency (bypasses all iCalendar rules permanently)", correct: false }
        ],
        rationale: "Maintenance Schedules are configured as either 'Single' (single named event series via SUMMARY) or 'Multi' (all events in the linked Maintenance Calendar)."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "What three-letter abbreviation refers to the per-user temporary working set in SUSE Multi-Linux Manager 5 used to perform bulk operations across multiple selected systems?",
        answer: "SSM",
        validAnswers: ["SSM", "System Set Manager"],
        rationale: "The System Set Manager (SSM) is the built-in bulk operations workspace in SUSE Multi-Linux Manager 5."
    },
    {
        type: "FILL",
        text: "What file extension is required for iCalendar files imported into SUSE Multi-Linux Manager 5 Maintenance Calendars?",
        answer: ".ics",
        validAnswers: [".ics", "ics"],
        rationale: "Maintenance Calendars in SUSE Multi-Linux Manager 5 use standard iCalendar (.ics) files."
    },
    {
        type: "FILL",
        text: "Which iCalendar VEVENT property must match the Maintenance Schedule name when configuring a 'Single' type Maintenance Schedule?",
        answer: "SUMMARY",
        validAnswers: ["SUMMARY", "summary"],
        rationale: "A 'Single' Maintenance Schedule filters the iCalendar file by matching the VEVENT SUMMARY property to the schedule's name."
    },
    {
        type: "FILL",
        text: "Which background Java scheduling daemon in SUSE Multi-Linux Manager 5 triggers Recurring Actions using the Quartz scheduler?",
        answer: "Taskomatic",
        validAnswers: ["Taskomatic", "taskomatic"],
        rationale: "Taskomatic runs scheduled background tasks in SUSE Multi-Linux Manager 5, including Quartz-driven Recurring Actions."
    },
    {
        type: "FILL",
        text: "On the System Groups page, what is the name of the set-operation button that loads into SSM ONLY systems belonging to ALL selected groups?",
        answer: "Work with Intersection",
        validAnswers: ["Work with Intersection", "Intersection"],
        rationale: "'Work with Intersection' computes the logical AND of the selected System Groups and places the resulting systems into SSM."
    },
    {
        type: "FILL",
        text: "Which SUSE Multi-Linux Manager 5 feature lets you sequence dependent operations (such as patch -> reboot -> remote command) so they execute in strict order per minion?",
        answer: "Action Chains",
        validAnswers: ["Action Chains", "Action Chain"],
        rationale: "Action Chains group multiple actions into a sequential workflow where each step depends on the success of the previous step."
    },
    {
        type: "FILL",
        text: "Which two-word Maintenance Schedule type uses ALL events contained in the linked iCalendar (.ics) file as valid maintenance periods? (Enter the single word type name)",
        answer: "Multi",
        validAnswers: ["Multi", "multi"],
        rationale: "A 'Multi' Maintenance Schedule treats every event in the associated Maintenance Calendar as an active maintenance period."
    },
    {
        type: "FILL",
        text: "Which checkbox option in a Recurring Action allows you to simulate scheduled Highstate runs without applying actual changes to minions?",
        answer: "Test mode",
        validAnswers: ["Test mode", "test mode", "Test Mode"],
        rationale: "Enabling 'Test mode' on a Recurring Action executes Salt with test=True so administrators can audit drift on a schedule without altering production systems."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Arrange the steps to build and execute a multi-step Action Chain (Patch -> Reboot -> Remote Command) in SUSE Multi-Linux Manager 5.",
        items: [
            "Select the target systems and schedule Patch installation using 'Add to:' to create a new Action Chain",
            "Schedule a System Reboot and add it to the same Action Chain",
            "Schedule a post-boot Remote Command and add it to the same Action Chain",
            "Open Schedule -> Action Chains, verify step order, and click 'Save and Schedule'"
        ],
        correct: [
            "Select the target systems and schedule Patch installation using 'Add to:' to create a new Action Chain",
            "Schedule a System Reboot and add it to the same Action Chain",
            "Schedule a post-boot Remote Command and add it to the same Action Chain",
            "Open Schedule -> Action Chains, verify step order, and click 'Save and Schedule'"
        ],
        rationale: "Each step is staged into the Action Chain using the 'Add to:' option; the chain only begins executing after you review and click 'Save and Schedule' under Schedule -> Action Chains."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to enforce Maintenance Windows on a group of production servers in SUSE Multi-Linux Manager 5.",
        items: [
            "Create a Maintenance Calendar under Schedule -> Maintenance Windows -> Calendars by uploading or linking an .ics file",
            "Create a Single or Multi Maintenance Schedule linked to that Maintenance Calendar",
            "Load the production servers into SSM and assign the Maintenance Schedule under SSM -> Misc -> Maintenance Schedules",
            "Schedule disruptive patching actions by selecting an upcoming Maintenance Window from the scheduling dropdown"
        ],
        correct: [
            "Create a Maintenance Calendar under Schedule -> Maintenance Windows -> Calendars by uploading or linking an .ics file",
            "Create a Single or Multi Maintenance Schedule linked to that Maintenance Calendar",
            "Load the production servers into SSM and assign the Maintenance Schedule under SSM -> Misc -> Maintenance Schedules",
            "Schedule disruptive patching actions by selecting an upcoming Maintenance Window from the scheduling dropdown"
        ],
        rationale: "Maintenance Windows follow a strict hierarchy: Calendar (.ics) -> Schedule (Single/Multi) -> System assignment (individual or via SSM) -> Window-constrained action scheduling."
    },
    {
        type: "ORDER",
        text: "Arrange the recommended workflow for performing a bulk Software Channel migration across 20 systems using the System Set Manager (SSM).",
        items: [
            "Click 'Clear' in the SSM top bar to remove any previously selected systems",
            "Select the 20 target systems from the Systems list (or via 'Work with Group')",
            "Open SSM -> Channels -> Channel Memberships and choose the new Base and Child channels",
            "Confirm and schedule the channel change, then verify completion under Schedule -> Completed Actions"
        ],
        correct: [
            "Click 'Clear' in the SSM top bar to remove any previously selected systems",
            "Select the 20 target systems from the Systems list (or via 'Work with Group')",
            "Open SSM -> Channels -> Channel Memberships and choose the new Base and Child channels",
            "Confirm and schedule the channel change, then verify completion under Schedule -> Completed Actions"
        ],
        rationale: "Clearing SSM first prevents accidental bulk modifications to leftover systems; you then select targets, configure the channel change in SSM, and verify results."
    },
    {
        type: "ORDER",
        text: "Arrange the steps to configure a weekly automated Recurring Highstate for a System Group in SUSE Multi-Linux Manager 5.",
        items: [
            "Navigate to Systems -> System Groups and select the target System Group",
            "Open the group's States -> Recurring Actions tab and click 'Create'",
            "Provide a schedule name, choose Action Type 'Highstate', and set the Weekly frequency and time",
            "Save the Recurring Action and ensure it is enabled so Taskomatic triggers it on schedule"
        ],
        correct: [
            "Navigate to Systems -> System Groups and select the target System Group",
            "Open the group's States -> Recurring Actions tab and click 'Create'",
            "Provide a schedule name, choose Action Type 'Highstate', and set the Weekly frequency and time",
            "Save the Recurring Action and ensure it is enabled so Taskomatic triggers it on schedule"
        ],
        rationale: "Group-level Recurring Actions are created under the System Group's States -> Recurring Actions tab, configured with action type and schedule, and executed automatically by Taskomatic."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5 fleet orchestration feature with its primary purpose.",
        pairs: [
            { term: "System Groups", def: "Persistent logical groupings supporting delegated permissions, formulas, and state channels" },
            { term: "System Set Manager (SSM)", def: "Temporary per-user working set for executing bulk management operations" },
            { term: "Action Chains", def: "Ordered multi-step workflows that execute sequentially per minion and stop on failure" },
            { term: "Recurring Actions", def: "Automated periodic execution of Highstate or custom Salt states via Taskomatic" }
        ],
        rationale: "Each orchestration tool addresses a distinct operational need: persistent grouping (System Groups), ad-hoc bulk tasks (SSM), sequential dependencies (Action Chains), and scheduled drift enforcement (Recurring Actions)."
    },
    {
        type: "MATCHING",
        text: "Match each Maintenance Windows component in SUSE Multi-Linux Manager 5 with its exact function.",
        pairs: [
            { term: "Maintenance Calendar", def: "Stores time periods imported from an uploaded or URL-linked iCalendar .ics file" },
            { term: "Single Schedule", def: "Uses only calendar VEVENT entries whose SUMMARY matches the schedule name" },
            { term: "Multi Schedule", def: "Uses all VEVENT entries inside the linked Maintenance Calendar as valid windows" },
            { term: "Cancel affected actions", def: "Automatically cancels pending actions that fall outside a modified window schedule" }
        ],
        rationale: "Calendars define raw iCal intervals, Single/Multi Schedules map those intervals to systems, and 'Cancel affected actions' protects systems when schedules change."
    },
    {
        type: "MATCHING",
        text: "Match each System Set Manager (SSM) tab with the bulk operation it performs.",
        pairs: [
            { term: "SSM -> Channels", def: "Bulk reassignment of Base and Child Software Channel memberships" },
            { term: "SSM -> Provisioning", def: "Bulk execution of Remote Commands and IPMI or Redfish Power Management" },
            { term: "SSM -> Groups", def: "Bulk addition or removal of selected systems across System Groups" },
            { term: "SSM -> Misc", def: "Bulk assignment of Maintenance Schedules, custom system info, and system profiles" }
        ],
        rationale: "Navigating the SSM tabs efficiently speeds up fleet-wide changes across channels, provisioning/remote commands, group memberships, and maintenance schedules."
    },
    {
        type: "MATCHING",
        text: "Match each System Groups set-operation action with the resulting SSM selection.",
        pairs: [
            { term: "Work with Group", def: "Replaces SSM contents with all members of a single chosen System Group" },
            { term: "Work with Union", def: "Loads systems that belong to at least one of the selected System Groups" },
            { term: "Work with Intersection", def: "Loads only systems that belong to every one of the selected System Groups" },
            { term: "Clear (SSM bar)", def: "Empties the current user's System Set Manager selection completely" }
        ],
        rationale: "Combining System Groups with Union and Intersection makes it easy to target exact cross-sections of infrastructure (such as Production AND Database servers)."
    },
    {
        type: "MATCHING",
        text: "Match each Maintenance Window scenario with the expected SUSE Multi-Linux Manager 5 behavior.",
        pairs: [
            { term: "Schedule package install", def: "Restricted to upcoming valid Maintenance Windows selected from a dropdown" },
            { term: "Schedule hardware refresh", def: "Permitted immediately at any time because it is a non-disruptive read-only action" },
            { term: "Recurring Highstate outside window", def: "Skipped for systems whose assigned Maintenance Window is not currently active" },
            { term: "Refresh URL-based calendar", def: "Fetches updated iCalendar VEVENT dates from the configured remote server" }
        ],
        rationale: "Understanding which actions are restricted versus permitted ensures predictable patching and compliance workflows under strict change-control policies."
    }
]);
