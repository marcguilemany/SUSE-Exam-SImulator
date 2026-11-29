window.loadTopic("10 Task Scheduling", [

       // -------------------------------------------------------------------------
    // 10 Task Scheduling
    // -------------------------------------------------------------------------
    { 
        type: "FILL", 
        text: "Enter the crontab line to run a script at 10:35, on the 28th of every month, AND every Friday.", 
        validAnswers: ["35 10 28 * 5"], 
        rationale: "Min(35) Hour(10) Dom(28) Month(*) Dow(5). Note: Day of Month and Day of Week is an OR (Union) condition." 
    },
    { 
        type: "SINGLE", 
        text: "How often is a script in /etc/cron.weekly executed?", 
        options: [
            {text: "Once a day", correct: false},
            {text: "Once a week", correct: true},
            {text: "Once a month", correct: false}
        ], 
        rationale: "As the name suggests, it runs once every 7 days." 
    },
    { 
        type: "FILL", 
        text: "Command to edit the current user's crontab?", 
        validAnswers: ["crontab -e"], 
        rationale: "crontab -e opens the editor defined in $EDITOR." 
    },
    {
        type: "SINGLE",
        text: "Which field is the third in a standard crontab entry?",
        options: [
            {text: "Minute", correct: false},
            {text: "Hour", correct: false},
            {text: "Day of Month", correct: true},
            {text: "Month", correct: false}
        ],
        rationale: "Crontab fields: minute, hour, day of month, month, day of week."
    },
    {
        type: "MULTI",
        text: "Select valid crontab shortcuts. (Select 3)",
        options: [
            {text: "@reboot", correct: true},
            {text: "@daily", correct: true},
            {text: "@weekly", correct: true},
            {text: "@hourlyy", correct: false},
            {text: "@monthy", correct: false}
        ],
        rationale: "Valid shortcuts: @reboot, @daily, @weekly, @monthly, @yearly. Typos are invalid. https://linux.die.net/man/5/crontab"
    },
    {
        type: "MATCHING",
        text: "Match the scheduler command to its description.",
        pairs: [
            {term: "cron", def: "Schedules recurring tasks"},
            {term: "at", def: "Schedules one-time tasks"},
            {term: "systemd timers", def: "Schedules tasks with systemd integration"}
        ],
        rationale: "cron=recurring, at=one-shot, systemd timers=modern alternative integrated with systemd."
    },
    {
        type: "SINGLE",
        text: "Where is a user's personal crontab stored?",
        options: [
            {text: "/etc/crontab", correct: false},
            {text: "/var/spool/cron/tabs/<username>", correct: true},
            {text: "~/.cron", correct: false},
            {text: "/usr/local/crontab", correct: false}
        ],
        rationale: "User crontabs are stored in /var/spool/cron/tabs/<username>."
    },
    {
        type: "MULTI",
        text: "Which special characters can be used in crontab entries? (Select 3)",
        options: [
            {text: "*", correct: true},
            {text: "/", correct: true},
            {text: ",", correct: true},
            {text: "?", correct: false},
            {text: "&", correct: false}
        ],
        rationale: "* for any, / for step, , for multiple values."
    },
    {
        type: "HOTSPOT",
        text: "Based on the current system time shown by 'date', click on the next scheduled job in the crontab output.",
        image: "assets/img/crontab_output.svg",
        target: { xMin: 1, xMax: 65, yMin: 60, yMax: 72 },
        rationale: "Since the current time is 10:00 on Friday, the 08:00 job already ran and the next scheduled execution is '15 10 * * * /usr/bin/rsync -av /var/log /mnt/backup' at 10:15."
    },
    {
        type: "SINGLE",
        text: "Which command schedules a job using 'at' to run at 6 PM today?",
        options: [
            {text: "at 18:00 today", correct: true},
            {text: "at 6pm", correct: false},
            {text: "at now + 18h", correct: false},
            {text: "at 18", correct: false}
        ],
        rationale: "'at 18:00 today' schedules a one-time job for 6 PM."
    },
    {
        type: "MULTI",
        text: "Select valid systemd timer types. (Select 2)",
        options: [
            {text: "OnBootSec", correct: true},
            {text: "OnCalendar", correct: true},
            {text: "OnStartup", correct: false},
            {text: "EveryMinute", correct: false}
        ],
        rationale: "Valid timer options include OnBootSec, OnCalendar, OnUnitActiveSec, OnUnitInactiveSec."
    },
    {
        type: "MATCHING",
        text: "Match cron fields to systemd timer equivalents.",
        pairs: [
            {term: "Minute", def: "OnCalendar='*-*-* *:MM:00'"},
            {term: "Hour", def: "OnCalendar='*-*-* HH:*:00'"},
            {term: "Day of Month", def: "OnCalendar='*-*-DD 00:00:00'"}
        ],
        rationale: "systemd timers can replicate cron schedules using OnCalendar format."
    },
    {
        type: "SINGLE",
        text: "How can you disable a user's cron job without deleting it?",
        options: [
            {text: "Rename crontab file", correct: false},
            {text: "Comment the line in crontab", correct: true},
            {text: "Move cron job to /tmp", correct: false},
            {text: "Use cron disable command", correct: false}
        ],
        rationale: "Prepending '#' to the line comments it out without deleting it."
    },
    {
        type: "MULTI",
        text: "Which commands show currently scheduled jobs? (Select 2)",
        options: [
            {text: "crontab -l", correct: true},
            {text: "atq", correct: true},
            {text: "cron status", correct: false},
            {text: "systemctl status cron", correct: false}
        ],
        rationale: "crontab -l lists user cron jobs; atq lists queued at jobs."
    },
    {
        type: "HOTSPOT",
        text: "Click on the next activation timestamp (NEXT column) for the earliest upcoming systemd timer (snapper-timeline.timer).",
        image: "assets/img/systemd_timers.svg",
        target: { xMin: 1, xMax: 24, yMin: 40, yMax: 52 },
        rationale: "In 'systemctl list-timers', the NEXT column displays the exact date and time of the next scheduled activation; snapper-timeline.timer triggers next at Fri 2023-12-22 10:30:00 CET."
    },
    {
        type: "SINGLE",
        text: "How do you schedule a job with 'at' for 3 PM on December 31?",
        options: [
            {text: "at 15:00 Dec 31", correct: true},
            {text: "at 3pm 31/12", correct: false},
            {text: "at 15 Dec 31", correct: false},
            {text: "at 15:00 31-12", correct: false}
        ],
        rationale: "The 'at' command uses 'at HH:MM Month Day' syntax."
    },
    {
        type: "MULTI",
        text: "Which environment variables are commonly set in a cron job? (Select 3)",
        options: [
            {text: "SHELL", correct: true},
            {text: "PATH", correct: true},
            {text: "HOME", correct: true},
            {text: "USERID", correct: false}
        ],
        rationale: "SHELL, PATH, and HOME are standard environment variables for cron jobs."
    },
    {
        type: "MATCHING",
        text: "Match 'at' command job states to their meaning.",
        pairs: [
            {term: "queued", def: "Job waiting to run"},
            {term: "running", def: "Job currently executing"},
            {term: "completed", def: "Job finished successfully"},
            {term: "failed", def: "Job encountered an error"}
        ],
        rationale: "at jobs can be queued, running, completed, or failed."
    },
    {
        type: "SINGLE",
        text: "Which of the following cron lines will run at 5:30 PM every Friday?",
        options: [
            {text: "30 17 * * 5 /path/to/command", correct: true},
            {text: "17 30 * * 5 /path/to/command", correct: false},
            {text: "30 5 * * 5 /path/to/command", correct: false},
            {text: "30 17 5 * * /path/to/command", correct: false}
        ],
        rationale: "Cron syntax: minute hour day month day-of-week command."
    },

    // MULTI: disabling systemd timer
    {
        type: "MULTI",
        text: "Which commands disable a systemd timer? (Select 2)",
        options: [
            {text: "systemctl disable mytimer.timer", correct: true},
            {text: "systemctl stop mytimer.timer", correct: true},
            {text: "systemctl mask mytimer.timer", correct: true},
            {text: "systemctl remove mytimer.timer", correct: false}
        ],
        rationale: "disable prevents auto-start, stop halts running instance, mask prevents manual start."
    },
    {
        type: "SINGLE",
        text: "Where are cron logs typically stored in SLES 15?",
        options: [
            {text: "/var/log/cron", correct: true},
            {text: "/var/log/messages", correct: false},
            {text: "/etc/cron/log", correct: false},
            {text: "/tmp/cron.log", correct: false}
        ],
        rationale: "Cron logs are stored in /var/log/cron."
    },
    { 
        type: "SINGLE", 
        text: "If both the /etc/cron.allow and /etc/cron.deny files exist on a SLES 15 system, how does the system evaluate user access to the crontab command?", 
        options: [
            {text: "The system only checks /etc/cron.allow; the user must be listed there to use cron.", correct: true},
            {text: "The system allows access to anyone unless explicitly listed inside /etc/cron.deny.", correct: false},
            {text: "The configuration is considered conflicted, and all cron capabilities are blocked for non-root users.", correct: false},
            {text: "The system merges both files and prioritizes the restrictions inside /etc/cron.deny.", correct: false}
        ], 
        rationale: "If `cron.allow` exists, the system checks it exclusively. If a user is not inside it, access is denied, regardless of whether `cron.deny` exists or not.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-cron.html' target='_blank'>📚 SUSE Docs: Cron Access Control</a>" 
    },
    { 
        type: "SINGLE", 
        text: "Which command is used to show the timer unit named logrotate?", 
        options: [
            {text: "systemctl read logrotate.timer", correct: false},
            {text: "systemctl list logrotate.timer", correct: false},
            {text: "systemctl start logrotate.timer", correct: false},
            {text: "systemctl cat logrotate.timer", correct: true}
        ], 
        rationale: "The <b>`systemctl cat`</b> command is used to inspect and display the raw text contents of a systemd unit file (such as services, targets, or timers) directly from its source location on disk without needing to look up its installation path. In SLES 15, `logrotate` is triggered natively by a systemd timer component rather than old legacy cron jobs, making `systemctl cat logrotate.timer` the proper administrative method to review its scheduling metadata and trigger conditions.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-systemd.html' target='_blank'>📚 SUSE Docs: Inspecting systemd Units</a>" 
    },
    { 
        type: "SINGLE", 
        text: "Which file contains the names of the users allowed to use the crontab command?", 
        options: [
            {text: "/etc/user/crontab", correct: false},
            {text: "/etc/crontab", correct: false},
            {text: "/etc/crontab/user", correct: false},
            {text: "/etc/cron.allow", correct: true}
        ], 
        rationale: "The <b>`/etc/cron.allow`</b> configuration file acts as an explicit whitelist specifying exactly which local user accounts are authorized to execute the `crontab` command to schedule personal tasks. If this file exists, a user must be explicitly listed inside it to use cron privileges. If it does not exist, the system then checks `/etc/cron.deny` to block specific entries; however, when managing strict system security profiles, `/etc/cron.allow` is the primary authoritative allowlist parsed by the cron daemon.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-cron.html' target='_blank'>📚 SUSE Docs: Cron Access Security</a>" 
    },
    {
        type: "SINGLE",
        text: "Which command removes the current user's personal crontab completely?",
        options: [
            {text: "crontab -r", correct: true},
            {text: "crontab -d", correct: false},
            {text: "crontab --flush", correct: false},
            {text: "rm -f /etc/crontab", correct: false}
        ],
        rationale: "<b>crontab -r</b> removes the invoking user's crontab file from <b>/var/spool/cron/tabs/</b>. Adding <b>-i</b> (<b>crontab -ri</b>) prompts for confirmation before deletion."
    },
    {
        type: "SINGLE",
        text: "In a systemd .timer unit file, which directive schedules a realtime timer based on wall-clock calendar dates and times (similar to cron)?",
        options: [
            {text: "OnCalendar=", correct: true},
            {text: "OnBootSec=", correct: false},
            {text: "OnUnitActiveSec=", correct: false},
            {text: "OnStartupSec=", correct: false}
        ],
        rationale: "<b>OnCalendar=</b> defines realtime (wall-clock) calendar event schedules such as <b>OnCalendar=daily</b> or <b>OnCalendar=Mon *-*-* 03:00:00</b>. The other options define monotonic timers relative to boot or unit activation."
    },
    {
        type: "MULTI",
        text: "Which two commands can be used to remove a pending 'at' job with job ID 12 from the queue? (Select 2 options)",
        options: [
            {text: "atrm 12", correct: true},
            {text: "at -r 12", correct: true},
            {text: "atq -d 12", correct: false},
            {text: "crontab -r 12", correct: false}
        ],
        rationale: "Both <b>atrm 12</b> and <b>at -r 12</b> (or <b>at -d 12</b>) delete the scheduled job with ID 12 from the <b>atd</b> spool queue."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct order to create and activate a new custom systemd timer named backup.timer.",
        items: [
            "Create /etc/systemd/system/backup.service defining the task",
            "Create /etc/systemd/system/backup.timer defining the schedule",
            "Reload the systemd manager configuration with systemctl daemon-reload",
            "Enable and start the timer with systemctl enable --now backup.timer"
        ],
        correct: [
            "Create /etc/systemd/system/backup.service defining the task",
            "Create /etc/systemd/system/backup.timer defining the schedule",
            "Reload the systemd manager configuration with systemctl daemon-reload",
            "Enable and start the timer with systemctl enable --now backup.timer"
        ],
        rationale: "A systemd timer requires a matching service unit first, followed by the timer unit, a <b>systemctl daemon-reload</b> so systemd discovers the new unit files, and finally enabling and starting the timer unit."
    }
]);
