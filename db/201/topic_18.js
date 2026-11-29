window.loadTopic("18 System Logging", [

   // -------------------------------------------------------------------------
    // 18 System Logging
    // -------------------------------------------------------------------------
    { 
        type: "FILL", 
        text: "Enter the command used to generate a log message manually to the syslog system.", 
        validAnswers: ["logger"], 
        rationale: "The command is 'logger'. 'log' does not exist." 
    },
    { 
        type: "SINGLE", 
        text: "What mechanism triggers logrotate in SLES 15?", 
        options: [
            {text: "Cron daily script", correct: false},
            {text: "Systemd Timer", correct: true},
            {text: "Manual execution only", correct: false}
        ], 
        rationale: "SLES 15 uses a systemd timer (logrotate.timer) instead of a cron job." 
    },
    { 
        type: "SINGLE", 
        text: "What is the primary purpose of systemd-journald?", 
        options: [
            {text: "Storing binary files", correct: false},
            {text: "Collecting and storing logging data", correct: true},
            {text: "Managing system processes", correct: false},
            {text: "Running system services", correct: false}
        ], 
        rationale: "The <b>`systemd-journald`</b> daemon is the core systemd component responsible for <b>collecting and storing system logging data</b>. It intercepts log messages from the Linux kernel, system services, standard output error streams, and PAM authentication modules. Unlike traditional syslog daemons that write messages to plain text files, `systemd-journald` writes logs into structured, indexed <b>binary files</b> (stored by default in volatile memory at `/run/log/journal/` or persistently at `/var/log/journal/`), which must be queried using the `journalctl` utility.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-log.html#sec-log-journald' target='_blank'>📚 SUSE Docs: systemd-journald Architecture</a>" 
    },
    { 
        type: "SINGLE", 
        text: "What is the primary purpose of the supportconfig tool?", 
        options: [
            {text: "Configuring firewall settings", correct: false},
            {text: "Monitoring network traffic", correct: false},
            {text: "Installing system updates", correct: false},
            {text: "Gathering system information for troubleshooting", correct: true}
        ], 
        rationale: "The primary purpose of the <b>`supportconfig`</b> utility is to <b>gather comprehensive system configuration, logs, and hardware status info for troubleshooting purposes</b>. When executed, it runs a series of diagnostic scripts to analyze memory allocation, storage partitions, active network settings, systemd status, and kernel parameters, packaging everything into a compressed tarball archive inside `/var/log/`. This archive is the standard baseline document required by SUSE Level 2 and Level 3 engineers to resolve official support tickets.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-adm-support.html#sec-adm-support-supportconfig' target='_blank'>📚 SUSE Docs: Gathering Diagnostics with supportconfig</a>" 
    },
    { 
        type: "SINGLE", 
        text: "What does the term 'action' mean when referring to system logging (rsyslog/syslog-ng)?", 
        options: [
            {text: "An action defines where a log message ends up (file, db, remote).", correct: true},
            {text: "An action defines the severity.", correct: false},
            {text: "An action is used to filter out messages.", correct: false},
            {text: "An action is a process facility.", correct: false}
        ], 
        rationale: "In logging config, the selector filters the message, and the action defines where to write it." 
    },
    { 
        type: "SINGLE", 
        text: "What is the name of the system logging facility in SUSE Linux Enterprise?", 
        options: [
            {text: "mail-log", correct: false},
            {text: "syslog", correct: false},
            {text: "syslog-ng", correct: false},
            {text: "rsyslog / syslog-ng", correct: true} 
        ], 
        rationale: "SLES uses rsyslog or syslog-ng (depending on version/config), but syslog-ng is the traditional robust answer for SLES." 
    },

    {
        type: "MATCHING",
        text: "Match the logging component to its primary role.",
        pairs: [
            {term: "journald", def: "Captures structured logs from the kernel and services"},
            {term: "rsyslog", def: "Processes and forwards traditional syslog messages"},
            {term: "logrotate", def: "Manages log file rotation and retention"},
            {term: "supportconfig", def: "Collects system configuration and logs for support"}
        ],
        rationale: "journald is systemd native. rsyslog handles syslog format. logrotate rotates logs. supportconfig packages info for SUSE support."
    },

    {
        type: "MATCHING",
        text: "Match the log file type with its typical location.",
        pairs: [
            {term: "Kernel logs", def: "/var/log/messages"},
            {term: "Service logs (systemd)", def: "Accessed via journalctl"},
            {term: "Rotated logs", def: "/var/log/*.gz"},
            {term: "Support archive", def: "/var/tmp/supportconfig/"}
        ],
        rationale: "Kernel and messages go to /var/log, rotated logs are compressed, supportconfig generates archives."
    },

    {
        type: "MATCHING",
        text: "Match the logging concept to its meaning.",
        pairs: [
            {term: "Forwarding", def: "Sending logs to a remote server"},
            {term: "Filtering", def: "Selecting messages based on priority or facility"},
            {term: "Persistence", def: "Whether logs survive a reboot"},
            {term: "Compression", def: "Reducing size of old logs"}
        ],
        rationale: "journald can filter, compress via logrotate, forward via rsyslog, and store persistent logs."
    },

    {
        type: "MATCHING",
        text: "Match the systemd logging option with its effect.",
        pairs: [
            {term: "Storage=persistent", def: "Logs are saved across reboots"},
            {term: "Storage=volatile", def: "Logs are kept in memory only"},
            {term: "ForwardToSyslog=yes", def: "Sends logs to traditional syslog daemon"},
            {term: "Compress=yes", def: "Compresses old journal files"}
        ],
        rationale: "Persistent/volatile controls disk vs RAM, ForwardToSyslog links to rsyslog, Compress handles journal size."
    },

    {
        type: "MATCHING",
        text: "Match supportconfig options with their purpose.",
        pairs: [
            {term: "-f", def: "Force overwrite existing archive"},
            {term: "-t", def: "Test archive creation without sending"},
            {term: "-o", def: "Specify output file name"},
            {term: "-r", def: "Include only recent logs"}
        ],
        rationale: "supportconfig uses these flags to control archive creation and contents."
    },
    {
        type: "SINGLE",
        text: "On a SUSE Linux Enterprise Server 15 SP5 system, you are investigating a disk space issue caused by large log files. The <code>/etc/logrotate.conf</code> is configured with 'weekly' and 'rotate 4', but <code>/etc/logrotate.d/syslog</code> specifies 'daily' and 'rotate 7' for <code>/var/log/messages</code>.<br><br>A recent spike in logging activity caused <code>/var/log/messages</code> to grow to 2GB before rotation. Which command would you run to manually trigger log rotation for <code>/var/log/messages</code> and verify the rotation occurred?",
        options: [
            { text: "logrotate -f /etc/logrotate.conf", correct: false },
            { text: "systemctl restart logrotate", correct: false },
            { text: "logrotate -v /etc/logrotate.d/syslog", correct: true },
            { text: "logrotate -d /etc/logrotate.d/syslog", correct: false }
        ],
        rationale: "<b>Why C is correct:</b><br>1. <b>Target Specificity:</b> Running logrotate against the specific config file (<code>/etc/logrotate.d/syslog</code>) isolates the action to the problematic log, avoiding side effects on the rest of the system (unlike Option A).<br>2. <b>Verification:</b> The <code>-v</code> (verbose) flag prints the actions taken, satisfying the requirement to 'verify the rotation occurred'.<br><br><b>Why others are incorrect:</b><br>- <b>D:</b> The <code>-d</code> flag is 'debug' or 'dry-run'; it simulates the rotation but <b>does not</b> actually perform it.<br>- <b>B:</b> <code>logrotate</code> is not a daemon service; it is triggered by a timer/cron, so restarting it doesn't trigger an immediate rotation logic."
    },
    {
        type: "SINGLE",
        text: "You are managing a SUSE Linux Enterprise Server 15 SP6 system hosting a web application. The application logs are managed by rsyslog, and you need to ensure that all logs with a priority of 'warning' or higher from the application (facility local0) are sent to a dedicated file /var/log/webapp.log, while other logs continue to /var/log/messages.<br><br>Which configuration snippet should you add to /etc/rsyslog.conf to achieve this without disrupting existing logging?",
        options: [
            { text: "local0.warning /var/log/webapp.log<br>*.* /var/log/messages", correct: false },
            { text: "local0.>=warning /var/log/webapp.log<br>*.*;local0.none /var/log/messages", correct: true },
            { text: "local0.* /var/log/webapp.log<br>*.* /var/log/messages", correct: false },
            { text: "local0.warning /var/log/webapp.log<br>stop", correct: false }
        ],
        rationale: "<b>Why B is correct:</b><br>1. <b>Capture:</b> <code>local0.>=warning</code> (or simply <code>local0.warning</code>) captures messages of priority warning and higher.<br>2. <b>Exclusion (Crucial):</b> The second line <code>*.*;local0.none</code> directs all other logs to <code>/var/log/messages</code> but explicitly <b>excludes</b> <code>local0</code> (using <code>.none</code>). Without this exclusion, your application logs would appear in BOTH files (duplication), which is generally not desired when asking for a 'dedicated' log file."
    },
    {
        type: "SINGLE",
        text: "On a SUSE Linux Enterprise Server 15 SP6 system, you are tasked with ensuring that systemd-journald logs are forwarded to a remote rsyslog server at 192.168.1.200 over UDP port 514. The journald configuration must remain persistent, and local journal logs should also be retained on disk.<br><br>Which configuration changes should you make to <code>/etc/systemd/journald.conf</code> and <code>/etc/rsyslog.conf</code> to achieve this?",
        options: [
            { text: "<b>journald.conf:</b> ForwardToSyslog=yes, Storage=persistent<br><b>rsyslog.conf:</b> *.* @192.168.1.200:514", correct: true },
            { text: "<b>journald.conf:</b> ForwardToSyslog=no, Storage=persistent<br><b>rsyslog.conf:</b> *.* @192.168.1.200:514", correct: false },
            { text: "<b>journald.conf:</b> ForwardToSyslog=yes, Storage=volatile<br><b>rsyslog.conf:</b> *.* @192.168.1.200:514", correct: false },
            { text: "<b>journald.conf:</b> ForwardToSyslog=yes, Storage=persistent<br><b>rsyslog.conf:</b> *.* @@192.168.1.200:514", correct: false }
        ],
        rationale: "<b>Why A is correct:</b><br>1. <b>ForwardToSyslog=yes:</b> Ensures journald passes its data to the rsyslog daemon (local socket).<br>2. <b>Storage=persistent:</b> Ensures logs are saved to disk in <code>/var/log/journal</code> (surviving reboots), satisfying the retention requirement.<br>3. <b>@192...:</b> In rsyslog syntax, a single <code>@</code> denotes <b>UDP</b> forwarding. (Double <code>@@</code> is used for TCP).<br><br><b>Why others are incorrect:</b><br>- <b>B:</b> Stops journald from talking to rsyslog.<br>- <b>C:</b> <code>volatile</code> stores logs only in RAM (tmpfs), so they vanish on reboot.<br>- <b>D:</b> Uses <code>@@</code> which forces TCP, contradicting the UDP requirement."
    },
    { 
        type: "SINGLE", 
        text: "You are investigating an intermittent application crash that occurred yesterday between 14:00 and 15:30. Which exact journalctl command filters log data for that precise timeline?", 
        options: [
            {text: "journalctl --since \"yesterday 14:00\" --until \"yesterday 15:30\"", correct: true},
            {text: "journalctl -t 14:00-15:30", correct: false},
            {text: "journalctl --time-window 14:00 15:30", correct: false},
            {text: "journalctl -u application --date \"14:00-15:30\"", correct: false}
        ], 
        rationale: "`journalctl` parses descriptive string parameters natively using the `--since` and `--until` switches, allowing administrators to target specific forensic timelines.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-log.html' target='_blank'>📚 SUSE Docs: Querying systemd Journal</a>" 
    },
    {
        type: "SINGLE",
        text: "Which journalctl command displays only log entries from the current system boot that have a severity level of 'err' (priority 3) or higher?",
        options: [
            {text: "journalctl -b -p err", correct: true},
            {text: "journalctl -c -l err", correct: false},
            {text: "journalctl --boot --level=error-only", correct: false},
            {text: "journalctl -u err -b", correct: false}
        ],
        rationale: "The <b>-b</b> flag limits output to the current boot, and <b>-p err</b> (or <b>-p 3</b>) filters messages to priority 3 (err) through 0 (emerg)."
    },
    {
        type: "SINGLE",
        text: "Which command forces logrotate to execute immediately using /etc/logrotate.conf even if the configured rotation interval has not yet elapsed?",
        options: [
            {text: "logrotate -f /etc/logrotate.conf", correct: true},
            {text: "logrotate -d /etc/logrotate.conf", correct: false},
            {text: "systemctl force logrotate.service", correct: false},
            {text: "logrotate --now /etc/logrotate.conf", correct: false}
        ],
        rationale: "Passing <b>-f</b> (<b>--force</b>) forces immediate rotation of all configured logs. By contrast, <b>-d</b> runs in dry-run debug mode without making changes."
    },
    {
        type: "MULTI",
        text: "Which two actions enable persistent on-disk storage for systemd-journald logs across reboots on SLES 15? (Select 2 options)",
        options: [
            {text: "Create the directory /var/log/journal or set Storage=persistent in /etc/systemd/journald.conf", correct: true},
            {text: "Restart systemd-journald.service so the daemon flushes runtime logs to persistent storage", correct: true},
            {text: "Disable logrotate.timer to prevent journal deletion", correct: false},
            {text: "Format /var/log/journal with swapfs", correct: false}
        ],
        rationale: "With default <b>Storage=auto</b>, <b>systemd-journald</b> stores logs persistently once <b>/var/log/journal</b> exists (or when <b>Storage=persistent</b> is configured in <b>/etc/systemd/journald.conf</b>) and the daemon is restarted or signaled."
    },
    {
        type: "MATCHING",
        text: "Match each syslog priority (severity) keyword to its numeric level and meaning.",
        pairs: [
            {term: "emerg (0)", def: "System is unusable and requires immediate emergency attention"},
            {term: "err (3)", def: "Error conditions indicating an operational failure in a service or subsystem"},
            {term: "warning (4)", def: "Warning conditions indicating a potential problem that is not yet an error"},
            {term: "info (6)", def: "Informational messages reporting normal operational events"}
        ],
        rationale: "Syslog severities run from 0 (highest, <b>emerg</b>) to 7 (lowest, <b>debug</b>). Knowing these keywords and numbers is required for configuring <b>rsyslog</b> rules and filtering with <b>journalctl -p</b>."
    }
]);
