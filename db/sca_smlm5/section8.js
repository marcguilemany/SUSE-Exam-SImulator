// =============================================================================
// 📚 SECTION 8: AUDITING, MONITORING & TROUBLESHOOTING
// =============================================================================
// [💡 Topic Overview]
// This section covers vulnerability auditing (CVE Audit), OpenSCAP security
// compliance scanning, Subscription Matching, Prometheus & Grafana monitoring,
// Reporting Database and Inter-Server Sync v2, troubleshooting containerized
// SUSE Multi-Linux Manager 5, and backup & recovery strategies.
// -----------------------------------------------------------------------------
//
// 🛡️ Security & Compliance Auditing
//    ├─ CVE Audit (Statuses, Channels, CLM & Taskomatic Jobs)
//    ├─ OpenSCAP Compliance Scanning (XCCDF, OVAL/SDS, Reports)
//    └─ Subscription Matching (VHM, Gatherer, Pins & Reports)
//
// 📊 Monitoring & Reporting
//    ├─ Prometheus & Grafana Formulas, Exporters & Alertmanager
//    ├─ Reporting Database (reportdb) & spacewalk-report
//    └─ Inter-Server Sync v2 (inter-server-sync)
//
// 🔧 Troubleshooting & Recovery
//    ├─ Containerized SMLM 5 Diagnostics (mgradm, mgrctl, Logs)
//    ├─ Taskomatic, Salt Master & Salt-API Troubleshooting
//    └─ Backup & Recovery Strategies (Podman Volumes & PostgreSQL)
//
// =============================================================================
window.loadTopic("Auditing, Monitoring & Troubleshooting", [
    // --- 1. CVE AUDIT (4 SINGLE, 1 MULTI, 1 FILL, 1 MATCHING) ---
    {
        type: "SINGLE",
        text: "When searching for a specific CVE identifier in 'Audit -> CVE Audit' in SUSE Multi-Linux Manager 5, what does the status 'Affected, patches available in channels which are not assigned' indicate for a managed system?",
        options: [
            { text: "The system is vulnerable and SMLM 5 has the remediation patch in a synced channel (such as a parent or newer CLM environment), but that channel is not currently assigned to the system", correct: true },
            { text: "The system is not vulnerable because the affected package is not installed", correct: false },
            { text: "No vendor patch has been released anywhere yet", correct: false },
            { text: "The system has already applied the patch and only requires a reboot", correct: false }
        ],
        rationale: "This status means SMLM 5 knows about a fixing patch in another channel on the server (for example, an unpromoted CLM stage or an unassigned child channel), so assigning or promoting that channel will make the patch installable."
    },
    {
        type: "SINGLE",
        text: "How does Content Lifecycle Management (CLM) interact with 'Audit -> CVE Audit' in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "If a security patch exists in the synced vendor channel or Dev CLM environment but has not yet been promoted to Prod, Prod systems appear as 'Affected, patches available in channels which are not assigned'", correct: true },
            { text: "CLM completely disables CVE Audit for all systems assigned to lifecycle environments", correct: false },
            { text: "CVE Audit automatically promotes CLM environments to Production whenever a high-severity CVE is found", correct: false },
            { text: "CLM channels are excluded from Taskomatic's CVE indexing job", correct: false }
        ],
        rationale: "Because CLM creates separate frozen channels per environment (Dev, Test, Prod), CVE Audit accurately detects when a patch is already present in an upstream or Dev channel even though a Prod system does not yet have it assigned."
    },
    {
        type: "SINGLE",
        text: "In 'Audit -> CVE Audit', you select a CVE identifier and see a system listed with the status 'Affected, patches are not available'. What does this mean?",
        options: [
            { text: "The vulnerable package is installed on the system, and no channel currently synced on the SMLM 5 server contains a patch that resolves this CVE", correct: true },
            { text: "The system's Salt minion is offline and cannot be audited", correct: false },
            { text: "The patch is already installed, but the system has not updated its package profile", correct: false },
            { text: "The CVE identifier does not exist in the NVD database", correct: false }
        ],
        rationale: "'Affected, patches are not available' indicates that SMLM 5 has identified a vulnerable package/version on the system, but no synced channel on the server currently provides a fixing patch (either not yet released or not yet synced)."
    },
    {
        type: "SINGLE",
        text: "An administrator has just synced new security channels and wants 'Audit -> CVE Audit' to reflect the new patches immediately instead of waiting for the nightly schedule. How can this be triggered from the SUSE Multi-Linux Manager 5 Web UI?",
        options: [
            { text: "Navigate to Admin -> Task Schedules -> cve-server-channels-default -> cve-server-channels-bunch and click 'Single Run Schedule'", correct: true },
            { text: "Restart the PostgreSQL database container with podman kill", correct: false },
            { text: "Delete all Activation Keys and recreate them", correct: false },
            { text: "Run an OpenSCAP scan on the SMLM 5 server", correct: false }
        ],
        rationale: "Under Admin -> Task Schedules, administrators can manually trigger a single run of the 'cve-server-channels-bunch' Taskomatic bunch to refresh CVE audit tables immediately."
    },
    {
        type: "MULTI",
        text: "Which capabilities are provided directly within the 'Audit -> CVE Audit' view in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Filtering results by patch status (e.g., Affected, Patched, Not Affected) and exporting the report to CSV", correct: true },
            { text: "Selecting affected systems and adding them to the System Set Manager (SSM) for bulk patching", correct: true },
            { text: "Automatically editing /etc/ssh/sshd_config on all affected clients", correct: false },
            { text: "Compiling kernel source tarballs directly inside the browser", correct: false }
        ],
        rationale: "CVE Audit supports filtering by patch status, exporting results to CSV, and adding affected systems to the System Set Manager (SSM) to schedule patch installations across multiple hosts."
    },
    {
        type: "FILL",
        text: "What is the standard format prefix used when entering a vulnerability identifier into the 'Audit -> CVE Audit' search field (for example, for vulnerability 2024-3094)?",
        answer: "CVE-",
        validAnswers: ["CVE-", "CVE-2024-3094", "CVE"],
        rationale: "CVE identifiers follow the CVE-YYYY-NNNN format (prefixed with CVE-), which SMLM 5 uses to query its precomputed CVE audit database."
    },
    {
        type: "MATCHING",
        text: "Match each 'Audit -> CVE Audit' status in SUSE Multi-Linux Manager 5 with its exact meaning.",
        pairs: [
            { term: "Affected, patches available in assigned channels", def: "Vulnerable system can be remediated immediately using its currently subscribed channels" },
            { term: "Affected, patches available in channels which are not assigned", def: "Fixing patch exists on the SMLM 5 server in an unassigned or unpromoted channel" },
            { term: "Patched", def: "A fixing patch for the specified CVE is already installed on the system" },
            { term: "Not affected", def: "System does not have any packages vulnerable to the queried CVE" }
        ],
        rationale: "CVE Audit categorizes every system and image into clear remediation states so administrators can immediately distinguish actionable patches from unpromoted channels or unaffected hosts."
    },

    // --- 2. OPENSCAP SECURITY COMPLIANCE SCANNING (5 SINGLE, 2 MULTI, 1 FILL, 1 ORDER) ---
    {
        type: "SINGLE",
        text: "Which two packages must be installed on a managed SLES 15 Salt client before it can execute OpenSCAP security compliance scans scheduled by SUSE Multi-Linux Manager 5?",
        options: [
            { text: "openscap-utils and scap-security-guide", correct: true },
            { text: "prometheus-node_exporter and grafana", correct: false },
            { text: "kiwi-ng and libvirt-daemon", correct: false },
            { text: "spacewalk-reports and inter-server-sync", correct: false }
        ],
        rationale: "The 'openscap-utils' package provides the `oscap` scanning binary, while 'scap-security-guide' supplies the SCAP Source DataStream (SDS) and XCCDF/OVAL compliance benchmark XML files."
    },
    {
        type: "SINGLE",
        text: "When scheduling an OpenSCAP scan in SUSE Multi-Linux Manager 5 (System -> Audit -> Schedule), what must be specified in the 'Path to XCCDF Document' field?",
        options: [
            { text: "The absolute path to the XCCDF or SCAP Source DataStream XML file located on the target client system (e.g., /usr/share/xml/scap/ssg/content/ssg-sle15-ds.xml)", correct: true },
            { text: "A URL pointing to the SUSE Customer Center web portal", correct: false },
            { text: "The path to /etc/rhn/rhn.conf on the SMLM 5 server", correct: false },
            { text: "The Docker Registry URI of an Image Store", correct: false }
        ],
        rationale: "OpenSCAP scans execute locally on the target client via `oscap`, so the 'Path to XCCDF Document' must reference the XML benchmark file path present on that client."
    },
    {
        type: "SINGLE",
        text: "When scheduling an OpenSCAP scan in SUSE Multi-Linux Manager 5, which command-line argument is typically passed in the 'Command-line Arguments' field to select a specific security baseline such as CIS or DISA STIG?",
        options: [
            { text: "--profile <profile_id>", correct: true },
            { text: "--channel <channel_label>", correct: false },
            { text: "--cve <cve_id>", correct: false },
            { text: "--formula <formula_name>", correct: false }
        ],
        rationale: "SCAP DataStream files contain multiple compliance profiles (e.g., xccdf_org.ssgproject.content_profile_cis). The `--profile <profile_id>` argument tells `oscap xccdf eval` which profile to evaluate."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, how can an administrator inspect the detailed HTML or ARF (Asset Reporting Format) report files generated by an OpenSCAP scan?",
        options: [
            { text: "Enable 'Enable Upload of Detailed SCAP Files' in Admin -> Organizations -> Organization Configuration, then download the files from the completed scan's results page", correct: true },
            { text: "OpenSCAP HTML reports are always emailed automatically to root@localhost without configuration", correct: false },
            { text: "Run mgradm support sql to render HTML reports in PostgreSQL", correct: false },
            { text: "Detailed ARF files can only be viewed inside Grafana dashboards", correct: false }
        ],
        rationale: "By default, only summary XCCDF results are stored to save space. Enabling detailed SCAP file uploads in Organization Configuration allows clients to upload full HTML, ARF, and XCCDF result files for download in the Web UI."
    },
    {
        type: "SINGLE",
        text: "In the SUSE Multi-Linux Manager 5 Web UI under 'Audit -> OpenSCAP', what does the 'Diff' (Compare) functionality allow you to do?",
        options: [
            { text: "Compare the pass/fail rule results between two OpenSCAP scans to track security drift or verify remediation progress", correct: true },
            { text: "Compare RPM versions between two different software channels", correct: false },
            { text: "Compare PostgreSQL schemas between two SMLM 5 servers", correct: false },
            { text: "Compare two Kiwi config.xml files in Git", correct: false }
        ],
        rationale: "The OpenSCAP scan comparison (Diff) highlights rule-by-rule differences between two scans, making it easy to verify whether hardening changes resolved previous failures or introduced compliance drift."
    },
    {
        type: "MULTI",
        text: "Which result states can appear for individual rules in an OpenSCAP compliance report inside SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "pass", correct: true },
            { text: "fail", correct: true },
            { text: "notapplicable", correct: true },
            { text: "promoted", correct: false },
            { text: "rebuilding", correct: false }
        ],
        rationale: "Standard XCCDF/OpenSCAP rule evaluation states displayed in SMLM 5 include pass, fail, error, unknown, notapplicable, notchecked, notselected, informational, and fixed."
    },
    {
        type: "MULTI",
        text: "How can an administrator schedule OpenSCAP compliance scans across 200 SLES 15 clients simultaneously in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "Select the 200 systems into the System Set Manager (SSM) and navigate to SSM -> Audit -> Schedule", correct: true },
            { text: "Use the SMLM 5 XML-RPC / HTTP API (system.scap.scheduleXccdfScan) or spacecmd to automate batch scheduling", correct: true },
            { text: "Add all 200 hostnames to /etc/hosts inside the Grafana container", correct: false },
            { text: "Enable the Container Build Host entitlement on all 200 systems", correct: false }
        ],
        rationale: "Bulk OpenSCAP scanning is supported via the System Set Manager (SSM -> Audit -> Schedule) in the Web UI or programmatically via the SMLM API / `spacecmd`."
    },
    {
        type: "FILL",
        text: "Which command-line utility installed by the `openscap-utils` package is invoked on a managed client to evaluate XCCDF and OVAL compliance benchmarks?",
        answer: "oscap",
        validAnswers: ["oscap", "/usr/bin/oscap"],
        rationale: "SMLM 5 invokes the `oscap` CLI tool on the managed client to evaluate XCCDF/SDS benchmarks and return compliance results to the server."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to run and review a detailed OpenSCAP compliance scan on a SLES 15 Salt client in SUSE Multi-Linux Manager 5.",
        items: [
            "Install openscap-utils and scap-security-guide on the target SLES 15 client",
            "Enable detailed SCAP file uploads in Admin -> Organizations -> Organization Configuration if HTML/ARF reports are needed",
            "Schedule the scan under System -> Audit -> Schedule with the DataStream XML path and --profile argument",
            "Review pass/fail rule results and download reports under Audit -> OpenSCAP -> All Scans"
        ],
        correct: [
            "Install openscap-utils and scap-security-guide on the target SLES 15 client",
            "Enable detailed SCAP file uploads in Admin -> Organizations -> Organization Configuration if HTML/ARF reports are needed",
            "Schedule the scan under System -> Audit -> Schedule with the DataStream XML path and --profile argument",
            "Review pass/fail rule results and download reports under Audit -> OpenSCAP -> All Scans"
        ],
        rationale: "You must first ensure the scanning tools and benchmarks exist on the client, optionally enable detailed report uploads, schedule the scan with the XML path and profile, and finally review results under Audit -> OpenSCAP."
    },

    // --- 3. SUBSCRIPTION MATCHING (4 SINGLE, 1 MULTI, 1 FILL) ---
    {
        type: "SINGLE",
        text: "What is the primary purpose of the 'Audit -> Subscription Matching' feature in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "To correlate SUSE subscriptions synced from SUSE Customer Center (SCC) against managed physical hosts and virtual guests to verify license compliance", correct: true },
            { text: "To automatically purchase new SUSE subscriptions using a corporate credit card", correct: false },
            { text: "To match Prometheus alert rules with Grafana dashboard panels", correct: false },
            { text: "To match Salt minion public keys with SSL server certificates", correct: false }
        ],
        rationale: "Subscription Matching maps your available SUSE subscriptions (synced from SCC) to your physical and virtual managed systems, helping verify compliance and identify unmatched products."
    },
    {
        type: "SINGLE",
        text: "Why is configuring a Virtual Host Manager (VHM) important for accurate Subscription Matching in environments running VMware vSphere or Nutanix AHV?",
        options: [
            { text: "It allows SMLM 5 to map virtual guests to their underlying physical hypervisor hosts and socket counts so host-level SUSE subscriptions cover all guests on that host", correct: true },
            { text: "It installs a proprietary billing daemon inside every virtual machine", correct: false },
            { text: "It disables CPU socket counting for all virtualized workloads", correct: false },
            { text: "It converts VMware VMs into SUSE Linux Enterprise Micro containers", correct: false }
        ],
        rationale: "Many SUSE subscriptions are licensed per physical host socket pair (covering unlimited VMs on that host). Without VHM host-to-guest mapping, SMLM 5 cannot tell which physical host a VM runs on and may over-consume subscriptions."
    },
    {
        type: "SINGLE",
        text: "In 'Audit -> Subscription Matching', what is the purpose of the 'Pins' tab?",
        options: [
            { text: "To manually bind a specific SUSE subscription to a designated system so the matcher prioritizes that assignment", correct: true },
            { text: "To lock RPM package versions on a Salt minion", correct: false },
            { text: "To pin a Docker container image to a specific SHA256 digest", correct: false },
            { text: "To restrict Web UI login to specific IP addresses", correct: false }
        ],
        rationale: "Pins allow administrators to override the automated best-fit algorithm by pinning a particular subscription to a specific system (for example, assigning a dedicated SAP or Priority Support subscription to a critical production host)."
    },
    {
        type: "SINGLE",
        text: "Which Taskomatic schedule periodically gathers virtual host data and runs the subscription matcher engine in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "gatherer-matcher-default", correct: true },
            { text: "cve-server-channels-default", correct: false },
            { text: "errata-cache-default", correct: false },
            { text: "clean-old-openscap-default", correct: false }
        ],
        rationale: "The 'gatherer-matcher-default' Taskomatic job invokes `virtual-host-gatherer` and `subscription-matcher` nightly (or on demand) to update Subscription Matching reports."
    },
    {
        type: "MULTI",
        text: "Which tabs are displayed under 'Audit -> Subscription Matching' in the SUSE Multi-Linux Manager 5 Web UI? (Select 3 options)",
        options: [
            { text: "Subscriptions (overview of matched vs available subscription quantities)", correct: true },
            { text: "Unmatched Products (systems with installed products lacking a matched subscription)", correct: true },
            { text: "Pins and Messages (manual subscription bindings and matcher diagnostic warnings)", correct: true },
            { text: "Dockerfile Profiles", correct: false },
            { text: "Taskomatic Heap Memory", correct: false }
        ],
        rationale: "The Subscription Matching page provides four tabs: Subscriptions, Unmatched Products, Pins, and Messages, plus CSV export links for auditing."
    },
    {
        type: "FILL",
        text: "Which Taskomatic schedule name executes the virtual host gatherer and subscription matcher in SUSE Multi-Linux Manager 5?",
        answer: "gatherer-matcher-default",
        validAnswers: ["gatherer-matcher-default"],
        rationale: "The 'gatherer-matcher-default' schedule runs both the virtual host gatherer and the subscription-matcher engine to refresh Subscription Matching data."
    },

    // --- 4. MONITORING WITH PROMETHEUS & GRAFANA (5 SINGLE, 2 MULTI, 1 FILL, 1 ORDER, 1 MATCHING) ---
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, what is the recommended architectural approach for running Prometheus and Grafana to monitor both the SMLM 5 server and its managed clients?",
        options: [
            { text: "Deploy Prometheus and Grafana on a dedicated managed monitoring server using the SMLM Prometheus and Grafana Salt Formulas, while enabling metric exporters on the SMLM 5 server and clients", correct: true },
            { text: "Install Grafana directly inside the SMLM 5 PostgreSQL database container", correct: false },
            { text: "Disable Salt and push all metrics manually via cron and FTP", correct: false },
            { text: "Use OpenSCAP XML reports as a real-time time-series database", correct: false }
        ],
        rationale: "SUSE recommends running Prometheus and Grafana on a separate dedicated monitoring host (configured via SMLM's Salt Formulas) that scrapes exporters exposed by the SMLM 5 server and managed client systems."
    },
    {
        type: "SINGLE",
        text: "Which Salt Formula in SUSE Multi-Linux Manager 5 is assigned to managed Linux clients (or a System Group) to automatically install and configure Node Exporter, Apache Exporter, or Postgres Exporter?",
        options: [
            { text: "Prometheus Exporters Formula (prometheus-exporters)", correct: true },
            { text: "Grafana Formula (grafana)", correct: false },
            { text: "Saltboot Formula (saltboot)", correct: false },
            { text: "Locale Formula (locale)", correct: false }
        ],
        rationale: "The 'Prometheus Exporters' formula (provided by `prometheus-exporters-formula`) lets you toggle and configure Node Exporter, Apache Exporter, and Postgres Exporter on managed clients via Highstate."
    },
    {
        type: "SINGLE",
        text: "Which default TCP port does the Prometheus Node Exporter listen on when enabled on a managed client via the Prometheus Exporters Formula?",
        options: [
            { text: "9100", correct: true },
            { text: "9090", correct: false },
            { text: "3000", correct: false },
            { text: "5432", correct: false }
        ],
        rationale: "Node Exporter exposes host OS metrics (CPU, memory, disk, network) on TCP port 9100 by default (while Prometheus uses 9090 and Grafana uses 3000)."
    },
    {
        type: "SINGLE",
        text: "How does the Prometheus Formula in SUSE Multi-Linux Manager 5 automatically discover newly added managed clients that have the Prometheus Exporters Formula enabled?",
        options: [
            { text: "SMLM 5 dynamically populates Prometheus scrape targets using Salt/SMLM target discovery (file_sd_configs / uyuni_sd_configs) based on enabled exporters", correct: true },
            { text: "Administrators must manually edit /etc/prometheus/prometheus.yml on every client", correct: false },
            { text: "Prometheus broadcasts UDP discovery packets across the internet", correct: false },
            { text: "Clients push metrics directly into PostgreSQL via JDBC", correct: false }
        ],
        rationale: "The Prometheus Formula integrates with SMLM 5's service discovery (`uyuni_sd_configs` / Salt pillar target generation), automatically adding systems with enabled exporters to Prometheus scrape configs."
    },
    {
        type: "SINGLE",
        text: "Which component integrated with the Prometheus Formula is responsible for deduplicating, grouping, silencing, and routing firing monitoring alerts to email, Slack, or PagerDuty?",
        options: [
            { text: "Alertmanager", correct: true },
            { text: "Taskomatic", correct: false },
            { text: "Cobbler", correct: false },
            { text: "Virtual Host Gatherer", correct: false }
        ],
        rationale: "Prometheus Alertmanager receives firing alerts from Prometheus based on configured alert rules and handles grouping, inhibition, silencing, and delivery to notification receivers."
    },
    {
        type: "MULTI",
        text: "Which internal SUSE Multi-Linux Manager 5 server components expose Prometheus metrics when server monitoring is enabled? (Select 3 options)",
        options: [
            { text: "PostgreSQL database (via Postgres Exporter)", correct: true },
            { text: "Taskomatic and Tomcat JVM services (via JMX metrics)", correct: true },
            { text: "Host OS and Salt/Message Queue metrics (via Node Exporter / internal exporters)", correct: true },
            { text: "Client BIOS firmware voltages via IPMI over HTTP", correct: false },
            { text: "External GitHub repository star counts", correct: false }
        ],
        rationale: "Enabling monitoring on the SMLM 5 server exposes metrics for the host system, PostgreSQL database, Tomcat/Web UI JVM, Taskomatic JVM, and Salt/Message Queue components."
    },
    {
        type: "MULTI",
        text: "Which capabilities are automatically configured when you apply the 'Grafana' Formula to a dedicated monitoring server in SUSE Multi-Linux Manager 5? (Select 2 options)",
        options: [
            { text: "A pre-configured Prometheus data source pointing to your Prometheus server", correct: true },
            { text: "Pre-built SUSE Multi-Linux Manager dashboards (such as SUSE Manager Server, PostgreSQL Database, and Client System dashboards)", correct: true },
            { text: "Automatic installation of KVM libvirt virtualization pools", correct: false },
            { text: "Automatic replacement of the SMLM 5 Web UI on port 443", correct: false }
        ],
        rationale: "The Grafana Formula installs Grafana, configures the Prometheus data source, and provisions official SUSE dashboards for visualizing SMLM 5 server, PostgreSQL, and managed client metrics."
    },
    {
        type: "FILL",
        text: "Which default TCP port does the Prometheus Postgres Exporter listen on to expose PostgreSQL metrics?",
        answer: "9187",
        validAnswers: ["9187", "9187/tcp"],
        rationale: "The Prometheus Postgres Exporter listens on TCP port 9187 by default, whereas Node Exporter uses 9100 and Apache Exporter uses 9117."
    },
    {
        type: "ORDER",
        text: "Arrange the steps in the correct order to set up Prometheus and Grafana monitoring for SUSE Multi-Linux Manager 5 and its managed clients.",
        items: [
            "Enable monitoring on the SMLM 5 server (Admin -> Manager Configuration -> Monitoring or mgradm configuration)",
            "Assign the Prometheus and Grafana Formulas to a dedicated monitoring Salt client and apply Highstate",
            "Assign the Prometheus Exporters Formula to managed clients (or a System Group) and apply Highstate",
            "Log in to Grafana on port 3000 to inspect the pre-built SUSE Multi-Linux Manager and Client dashboards"
        ],
        correct: [
            "Enable monitoring on the SMLM 5 server (Admin -> Manager Configuration -> Monitoring or mgradm configuration)",
            "Assign the Prometheus and Grafana Formulas to a dedicated monitoring Salt client and apply Highstate",
            "Assign the Prometheus Exporters Formula to managed clients (or a System Group) and apply Highstate",
            "Log in to Grafana on port 3000 to inspect the pre-built SUSE Multi-Linux Manager and Client dashboards"
        ],
        rationale: "You enable server metrics, deploy Prometheus and Grafana on the monitoring server via Formulas, enable exporters on target clients via the Prometheus Exporters Formula, and then view the populated dashboards in Grafana."
    },
    {
        type: "MATCHING",
        text: "Match each Prometheus/Grafana monitoring component with its default TCP port in SUSE Multi-Linux Manager 5.",
        pairs: [
            { term: "Prometheus Server", def: "TCP port 9090" },
            { term: "Grafana Web UI", def: "TCP port 3000" },
            { term: "Node Exporter", def: "TCP port 9100" },
            { term: "Alertmanager", def: "TCP port 9093" }
        ],
        rationale: "Standard monitoring ports are 9090 for Prometheus, 3000 for Grafana, 9100 for Node Exporter, and 9093 for Alertmanager."
    },

    // --- 5. REPORTING DATABASE & INTER-SERVER SYNC V2 (5 SINGLE, 2 MULTI, 2 FILL, 1 MATCHING) ---
    {
        type: "SINGLE",
        text: "Why does SUSE Multi-Linux Manager 5 maintain a dedicated Reporting Database (`reportdb`) separate from the main transactional `susemanager` PostgreSQL database?",
        options: [
            { text: "To provide a clean, stable, read-only SQL schema optimized for reporting tools and `spacewalk-report` without impacting transactional server performance", correct: true },
            { text: "Because the main PostgreSQL database cannot store system hostnames", correct: false },
            { text: "To store raw RPM binary packages instead of /var/spacewalk", correct: false },
            { text: "To replace the Salt Master's pillar cache", correct: false }
        ],
        rationale: "The Reporting Database (`reportdb`) is updated periodically by Taskomatic and exposes simplified, documented views/tables so `spacewalk-report` and external BI/SQL tools can query inventory and compliance data safely."
    },
    {
        type: "SINGLE",
        text: "How do you run the `spacewalk-report` command on a containerized SUSE Multi-Linux Manager 5 server to generate a CSV inventory of all registered systems?",
        options: [
            { text: "mgrctl exec -- spacewalk-report inventory", correct: true },
            { text: "mgradm report --inventory", correct: false },
            { text: "podman build spacewalk-report inventory", correct: false },
            { text: "zypper report inventory", correct: false }
        ],
        rationale: "Because `spacewalk-report` lives inside the SMLM 5 server container, administrators invoke it from the host using `mgrctl exec -- spacewalk-report inventory` (or interactively inside `mgrctl term`)."
    },
    {
        type: "SINGLE",
        text: "Which `spacewalk-report` option displays all available column names for a given report (such as `inventory` or `errata-list`)?",
        options: [
            { text: "--list-fields", correct: true },
            { text: "--show-sql", correct: false },
            { text: "--describe-db", correct: false },
            { text: "--columns-only", correct: false }
        ],
        rationale: "Running `spacewalk-report <report_name> --list-fields` lists the exact fields/columns returned by that report, while `--list-fields-info` provides descriptions of each field."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of Inter-Server Sync v2 (`inter-server-sync`) in SUSE Multi-Linux Manager 5?",
        options: [
            { text: "To export software channels, repositories, packages, and errata from an upstream SMLM 5 server to a directory/archive and import them into a disconnected or air-gapped downstream SMLM 5 server", correct: true },
            { text: "To synchronize live KVM virtual machine RAM across two datacenters", correct: false },
            { text: "To replicate Prometheus time-series metrics to SUSE Customer Center", correct: false },
            { text: "To cluster two SMLM 5 PostgreSQL databases in active-active mode", correct: false }
        ],
        rationale: "Inter-Server Sync v2 (`inter-server-sync`) enables disconnected/air-gapped SMLM 5 deployments by exporting channel metadata and packages from a connected master server and importing them into an isolated downstream server."
    },
    {
        type: "SINGLE",
        text: "When exporting channels with `inter-server-sync export` in SUSE Multi-Linux Manager 5, which flag specifies the directory where the exported metadata and package data will be written?",
        options: [
            { text: "--outputDir", correct: true },
            { text: "--exportPath", correct: false },
            { text: "--targetStore", correct: false },
            { text: "--dumpFile", correct: false }
        ],
        rationale: "`inter-server-sync export --channels=<channel> --outputDir=<path>` writes the exported channel metadata and packages into the specified output directory for transfer to the downstream server."
    },
    {
        type: "MULTI",
        text: "Which built-in reports can be generated using `spacewalk-report` in SUSE Multi-Linux Manager 5? (Select 3 options)",
        options: [
            { text: "inventory (system hardware, OS, and registration details)", correct: true },
            { text: "errata-list / errata-systems (available patches and affected systems)", correct: true },
            { text: "scap-scan-results (OpenSCAP compliance scan outcomes)", correct: true },
            { text: "kvm-vnc-screenshots (PNG screenshots of VM consoles)", correct: false },
            { text: "grafana-dashboard-json (raw Grafana panel exports)", correct: false }
        ],
        rationale: "`spacewalk-report` provides a wide set of CSV reports querying `reportdb`, including `inventory`, `errata-list`, `errata-systems`, `packages-updates-all`, `channels`, `system-groups`, and `scap-scan-results`."
    },
    {
        type: "MULTI",
        text: "Which two primary subcommands are used with the `inter-server-sync` CLI tool to transfer channels between an upstream and an air-gapped downstream SUSE Multi-Linux Manager 5 server? (Select 2 options)",
        options: [
            { text: "inter-server-sync export", correct: true },
            { text: "inter-server-sync import", correct: true },
            { text: "inter-server-sync push-live", correct: false },
            { text: "inter-server-sync replicate-db", correct: false }
        ],
        rationale: "Inter-Server Sync v2 uses `inter-server-sync export` on the upstream server to dump channel content to disk and `inter-server-sync import` on the downstream server to ingest it."
    },
    {
        type: "FILL",
        text: "Which command-line tool inside the SUSE Multi-Linux Manager 5 container queries the Reporting Database (`reportdb`) to generate CSV reports such as `inventory` and `channels`?",
        answer: "spacewalk-report",
        validAnswers: ["spacewalk-report"],
        rationale: "`spacewalk-report` queries the Reporting Database (`reportdb`) and outputs structured CSV data for auditing, inventory, and compliance reporting."
    },
    {
        type: "FILL",
        text: "Which CLI tool replaces legacy ISS v1 in SUSE Multi-Linux Manager 5 for exporting and importing software channels across air-gapped SMLM servers?",
        answer: "inter-server-sync",
        validAnswers: ["inter-server-sync"],
        rationale: "The `inter-server-sync` command implements Inter-Server Sync v2, exporting and importing channels, packages, and errata via portable filesystem directories."
    },
    {
        type: "MATCHING",
        text: "Match each `spacewalk-report` or `inter-server-sync` feature with its purpose.",
        pairs: [
            { term: "spacewalk-report inventory", def: "Outputs CSV details of all registered systems including architecture and OS" },
            { term: "spacewalk-report --where-channel=...", def: "Filters report output rows to match a specific software channel" },
            { term: "inter-server-sync export --channels=...", def: "Exports specified software channels and packages to an output directory" },
            { term: "inter-server-sync import --importDir=...", def: "Ingests exported channel content into an air-gapped downstream SMLM 5 server" }
        ],
        rationale: "Both `spacewalk-report` and `inter-server-sync` provide structured CLI workflows for enterprise reporting and disconnected channel synchronization."
    },

    // --- 6. TROUBLESHOOTING CONTAINERIZED SMLM 5 (8 SINGLE, 2 MULTI, 1 FILL, 1 ORDER, 1 MATCHING) ---
    {
        type: "SINGLE",
        text: "On a containerized SUSE Multi-Linux Manager 5 server running on SLE Micro, which host-level command collects a comprehensive diagnostic archive (supportconfig) from both the host OS and the running SMLM 5 container for SUSE Support?",
        options: [
            { text: "mgradm support config", correct: true },
            { text: "mgrctl support bundle", correct: false },
            { text: "spacewalk-debug --container", correct: false },
            { text: "podman inspect --support", correct: false }
        ],
        rationale: "`mgradm support config` runs supportconfig on both the container host and inside the SMLM 5 server container, packaging all logs and configuration details for troubleshooting or SUSE Support."
    },
    {
        type: "SINGLE",
        text: "Which host command opens an interactive bash shell directly inside the running SUSE Multi-Linux Manager 5 server container?",
        options: [
            { text: "mgrctl term", correct: true },
            { text: "mgradm ssh", correct: false },
            { text: "salt-call shell", correct: false },
            { text: "systemctl enter uyuni-server", correct: false }
        ],
        rationale: "`mgrctl term` (or `mgrctl exec -ti -- bash`) opens an interactive terminal session inside the running SMLM 5 server container."
    },
    {
        type: "SINGLE",
        text: "Which command lets an administrator on the SUSE Multi-Linux Manager 5 container host open an interactive `psql` SQL session directly against the SMLM 5 PostgreSQL database?",
        options: [
            { text: "mgradm support sql", correct: true },
            { text: "mgrctl psql --root", correct: false },
            { text: "spacewalk-report --sql", correct: false },
            { text: "salt-master --db-console", correct: false }
        ],
        rationale: "`mgradm support sql` launches an interactive PostgreSQL (`psql`) console connected to the SMLM 5 database inside the container."
    },
    {
        type: "SINGLE",
        text: "Which systemd service on the container host manages the lifecycle of the SUSE Multi-Linux Manager 5 server Podman container?",
        options: [
            { text: "uyuni-server.service", correct: true },
            { text: "spacewalk-host.service", correct: false },
            { text: "suse-manager-docker.service", correct: false },
            { text: "taskomatic-host.service", correct: false }
        ],
        rationale: "On Podman-based SMLM 5 hosts, `uyuni-server.service` is the systemd unit controlling the SMLM 5 server container (also controllable via `mgradm start|stop|restart|status`)."
    },
    {
        type: "SINGLE",
        text: "Scheduled repository syncs, CVE audit updates, and recurring cleanup jobs have stopped running in SUSE Multi-Linux Manager 5. Which log file inside the container should you inspect first?",
        options: [
            { text: "/var/log/rhn/rhn_taskomatic_daemon.log", correct: true },
            { text: "/var/log/salt/minion", correct: false },
            { text: "/var/log/audit/openscap.log", correct: false },
            { text: "/var/log/kiwi/build.log", correct: false }
        ],
        rationale: "Taskomatic executes all scheduled background jobs in SMLM 5. Its runtime errors, Java exceptions, and out-of-memory events are recorded in `/var/log/rhn/rhn_taskomatic_daemon.log`."
    },
    {
        type: "SINGLE",
        text: "You notice `java.lang.OutOfMemoryError: Java heap space` entries in `/var/log/rhn/rhn_taskomatic_daemon.log` during large repository syncs. Which configuration parameter in `/etc/rhn/rhn.conf` should be increased to allocate more memory to Taskomatic?",
        options: [
            { text: "taskomatic.java.maxmemory", correct: true },
            { text: "tomcat.max_threads", correct: false },
            { text: "salt.master.max_ram", correct: false },
            { text: "pgsql.shared_buffers", correct: false }
        ],
        rationale: "Increasing `taskomatic.java.maxmemory` (in MB) in `/etc/rhn/rhn.conf` and restarting Taskomatic resolves Java heap exhaustion during heavy repository syncs or large-scale operations."
    },
    {
        type: "SINGLE",
        text: "A Salt minion fails to communicate with SUSE Multi-Linux Manager 5 after being rebuilt with the same hostname and FQDN. Running `salt-key -L` inside the container shows the old key under Accepted Keys and a new key under Denied Keys. What is the correct fix?",
        options: [
            { text: "Delete the old conflicting key with `salt-key -d <minion_id>` (or remove the old system profile in the Web UI) and accept the newly generated minion key", correct: true },
            { text: "Disable TLS encryption on the Salt Master", correct: false },
            { text: "Reinstall the SMLM 5 PostgreSQL database", correct: false },
            { text: "Run `mgradm upgrade podman` on the host", correct: false }
        ],
        rationale: "When a minion is rebuilt with the same ID, its newly generated RSA keypair conflicts with the previously accepted key, placing it in Denied Keys. Deleting the stale key and accepting the new key restores communication."
    },
    {
        type: "SINGLE",
        text: "In SUSE Multi-Linux Manager 5, the Web UI is accessible, but Salt state executions, remote commands, and minion key operations fail with HTTP 500 or connection refused errors to localhost:9080. Which service inside the container is most likely down or misconfigured?",
        options: [
            { text: "salt-api", correct: true },
            { text: "cobblerd", correct: false },
            { text: "tftp", correct: false },
            { text: "grafana-server", correct: false }
        ],
        rationale: "The SMLM 5 Java Web UI (Tomcat) communicates with Salt Master through `salt-api` (CherryPy REST interface listening on TCP port 9080). If `salt-api` is stopped or failing, all Salt operations from the Web UI fail."
    },
    {
        type: "MULTI",
        text: "Which log files inside the SUSE Multi-Linux Manager 5 server container are critical when troubleshooting Web UI, API, repository sync, and Salt Master issues? (Select 3 options)",
        options: [
            { text: "/var/log/rhn/rhn_web_ui.log and /var/log/rhn/rhn_web_api.log", correct: true },
            { text: "/var/log/rhn/reposync/<channel_label>.log", correct: true },
            { text: "/var/log/salt/master and /var/log/salt/api", correct: true },
            { text: "/etc/zypp/repos.d/susemanager.log", correct: false },
            { text: "/boot/grub2/susemanager.log", correct: false }
        ],
        rationale: "Core SMLM 5 container logs reside under `/var/log/rhn/` (Web UI, API, Taskomatic, reposync) and `/var/log/salt/` (Salt Master and Salt-API)."
    },
    {
        type: "MULTI",
        text: "Which administrative tasks can be performed directly with the `mgrctl` command from the SUSE Multi-Linux Manager 5 container host? (Select 2 options)",
        options: [
            { text: "Copying files between the container host and the SMLM 5 server container (`mgrctl cp`)", correct: true },
            { text: "Executing one-off commands inside the server container (`mgrctl exec -- <command>`)", correct: true },
            { text: "Partitioning bare-metal disks on remote PXE clients", correct: false },
            { text: "Editing BIOS boot order on KVM hosts", correct: false }
        ],
        rationale: "`mgrctl` provides container interaction utilities including `mgrctl exec`, `mgrctl term`, `mgrctl cp`, and `mgrctl api`."
    },
    {
        type: "FILL",
        text: "Which command executed on the SUSE Multi-Linux Manager 5 container host collects a complete supportconfig archive covering both the host and the server container?",
        answer: "mgradm support config",
        validAnswers: ["mgradm support config"],
        rationale: "`mgradm support config` gathers host and container logs, configurations, and system states into a single supportconfig tarball."
    },
    {
        type: "ORDER",
        text: "Order the troubleshooting steps to diagnose and resolve a stalled repository synchronization in SUSE Multi-Linux Manager 5.",
        items: [
            "Check container and service health using `mgradm status` on the host",
            "Inspect `/var/log/rhn/rhn_taskomatic_daemon.log` and `/var/log/rhn/reposync/<channel>.log` via `mgrctl exec`",
            "Verify Taskomatic service status and JVM heap settings (`taskomatic.java.maxmemory`) inside the container",
            "Restart Taskomatic (or `mgradm restart`) and re-trigger the repository sync to confirm completion"
        ],
        correct: [
            "Check container and service health using `mgradm status` on the host",
            "Inspect `/var/log/rhn/rhn_taskomatic_daemon.log` and `/var/log/rhn/reposync/<channel>.log` via `mgrctl exec`",
            "Verify Taskomatic service status and JVM heap settings (`taskomatic.java.maxmemory`) inside the container",
            "Restart Taskomatic (or `mgradm restart`) and re-trigger the repository sync to confirm completion"
        ],
        rationale: "Effective troubleshooting starts by verifying container health, inspecting Taskomatic and reposync logs, checking service/memory configuration, and restarting/re-testing the sync."
    },
    {
        type: "MATCHING",
        text: "Match each containerized SUSE Multi-Linux Manager 5 troubleshooting command with its exact function.",
        pairs: [
            { term: "mgradm status", def: "Displays the running status of the SMLM 5 server container and systemd unit" },
            { term: "mgradm support config", def: "Generates a combined host and container supportconfig diagnostic archive" },
            { term: "mgrctl exec -- salt-key -L", def: "Lists accepted, pending, rejected, and denied Salt minion keys inside the container" },
            { term: "mgrctl cp", def: "Transfers files between the host filesystem and the SMLM 5 server container" }
        ],
        rationale: "`mgradm` manages server lifecycle and support diagnostics, while `mgrctl` handles day-to-day execution and file transfer with the running container."
    },

    // --- 7. BACKUP & RECOVERY STRATEGIES (4 SINGLE, 1 MULTI, 1 FILL, 1 ORDER, 1 MATCHING) ---
    {
        type: "SINGLE",
        text: "In a Podman-based SUSE Multi-Linux Manager 5 deployment, where is persistent server state (PostgreSQL database, synced packages, Salt keys, SSL certificates, and `/etc/rhn` configs) stored?",
        options: [
            { text: "In dedicated persistent Podman volumes mounted into the container (e.g., var-pgsql, var-spacewalk, etc-rhn, etc-salt, var-salt, etc-pki)", correct: true },
            { text: "Inside the read-only OCI container image layers themselves", correct: false },
            { text: "Exclusively in volatile tmpfs memory inside /dev/shm", correct: false },
            { text: "On SUSE Customer Center cloud storage automatically", correct: false }
        ],
        rationale: "SMLM 5 separates stateless container images from stateful data using named Podman persistent volumes (located under `/var/lib/containers/storage/volumes/`), which must be included in backup strategies."
    },
    {
        type: "SINGLE",
        text: "Why is it critical to stop the SUSE Multi-Linux Manager 5 server (`mgradm stop` or `systemctl stop uyuni-server.service`) before taking a raw filesystem copy or snapshot of the `var-pgsql` Podman volume?",
        options: [
            { text: "To ensure PostgreSQL flushes all buffers and closes files cleanly, preventing a corrupted or inconsistent database backup", correct: true },
            { text: "Because Podman refuses to list volume directories while any container is running", correct: false },
            { text: "Because stopping the container automatically deletes old RPM packages", correct: false },
            { text: "To force all Salt minions to regenerate their RSA keys", correct: false }
        ],
        rationale: "Copying live PostgreSQL data files without quiescing or stopping the database risks torn pages and transaction log mismatches. Stopping SMLM 5 (or using proper PostgreSQL dump/basebackup tools) guarantees a crash-consistent backup."
    },
    {
        type: "SINGLE",
        text: "What is the key difference between a Snapper/Btrfs rollback on a SLE Micro container host and backing up SUSE Multi-Linux Manager 5 Podman volumes?",
        options: [
            { text: "SLE Micro Snapper snapshots protect the host operating system root filesystem, whereas SMLM 5 application data resides in separate persistent Podman volumes that require their own backup strategy", correct: true },
            { text: "Snapper automatically backs up all PostgreSQL tables to an external NFS server every hour", correct: false },
            { text: "Podman volumes are stored inside /boot and rolled back automatically by GRUB", correct: false },
            { text: "SLE Micro does not support Snapper snapshots", correct: false }
        ],
        rationale: "On SLE Micro, transactional updates and Snapper manage the immutable host OS root, while persistent container volumes (often mounted on dedicated XFS/Btrfs partitions under `/var/lib/containers/storage/volumes`) must be backed up separately."
    },
    {
        type: "SINGLE",
        text: "Which critical security artifacts MUST be included in every SUSE Multi-Linux Manager 5 backup to avoid having to re-register and re-key all managed Salt clients after a disaster recovery?",
        options: [
            { text: "The Salt Master keys and minion keys (`etc-salt` / `var-salt` volumes) and the SSL/CA certificates (`etc-pki` / `root` volumes)", correct: true },
            { text: "Only the `/var/log/rhn` log rotation archives", correct: false },
            { text: "Only the Grafana dashboard JSON templates", correct: false },
            { text: "Only the `/tmp` directory inside the container", correct: false }
        ],
        rationale: "If the Salt Master keypair, accepted minion keys, or SMLM CA/SSL certificates are lost during recovery, existing clients will reject TLS connections and Salt authentication, forcing mass re-onboarding."
    },
    {
        type: "MULTI",
        text: "Which persistent Podman volumes are essential to back up for a complete disaster recovery of a SUSE Multi-Linux Manager 5 server? (Select 3 options)",
        options: [
            { text: "var-pgsql (PostgreSQL main and reporting databases)", correct: true },
            { text: "etc-rhn, etc-salt, var-salt, and srv-salt (configuration, Salt keys, and states/pillars)", correct: true },
            { text: "var-spacewalk, srv-www, and etc-pki (synced packages, OS images, bootstrap repos, and SSL/CA certificates)", correct: true },
            { text: "tmp-cache-ephemeral (temporary browser session icons)", correct: false },
            { text: "dev-null-archive (discarded kernel ring buffers)", correct: false }
        ],
        rationale: "A full SMLM 5 recovery requires the PostgreSQL volume (`var-pgsql`), configuration and Salt volumes (`etc-rhn`, `etc-salt`, `var-salt`, `srv-salt`), package/web content volumes (`var-spacewalk`, `srv-www`), and PKI certificates (`etc-pki`, `root`)."
    },
    {
        type: "FILL",
        text: "Which host command cleanly stops the running SUSE Multi-Linux Manager 5 server container prior to performing a cold volume backup?",
        answer: "mgradm stop",
        validAnswers: ["mgradm stop", "systemctl stop uyuni-server.service", "systemctl stop uyuni-server"],
        rationale: "`mgradm stop` (which wraps `systemctl stop uyuni-server.service`) gracefully shuts down the SMLM 5 server container and PostgreSQL so persistent volumes can be safely backed up."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to perform a consistent offline backup of a containerized SUSE Multi-Linux Manager 5 server's persistent Podman volumes.",
        items: [
            "Notify administrators and ensure no critical repository syncs or patching jobs are in progress",
            "Stop the SMLM 5 server cleanly using `mgradm stop`",
            "Back up all persistent Podman volumes (including var-pgsql, etc-rhn, etc-salt, var-salt, srv-salt, var-spacewalk, srv-www, and etc-pki) to external off-host storage",
            "Start the SMLM 5 server with `mgradm start` and verify health with `mgradm status`"
        ],
        correct: [
            "Notify administrators and ensure no critical repository syncs or patching jobs are in progress",
            "Stop the SMLM 5 server cleanly using `mgradm stop`",
            "Back up all persistent Podman volumes (including var-pgsql, etc-rhn, etc-salt, var-salt, srv-salt, var-spacewalk, srv-www, and etc-pki) to external off-host storage",
            "Start the SMLM 5 server with `mgradm start` and verify health with `mgradm status`"
        ],
        rationale: "Stopping the container cleanly before archiving persistent volumes to off-host storage guarantees database and filesystem consistency across all stateful components."
    },
    {
        type: "MATCHING",
        text: "Match each SUSE Multi-Linux Manager 5 persistent Podman volume with the critical data it stores.",
        pairs: [
            { term: "var-pgsql", def: "PostgreSQL database files for SMLM 5 and Reporting Database" },
            { term: "var-spacewalk", def: "Synced RPM/DEB software channel packages and repository data" },
            { term: "etc-pki", def: "SSL server certificates and Certificate Authority trust files" },
            { term: "srv-salt", def: "Custom Salt states, pillars, and configuration management files" }
        ],
        rationale: "Understanding what each named Podman volume stores is essential for sizing storage, designing backup schedules, and executing clean disaster recovery restores."
    }
]);
