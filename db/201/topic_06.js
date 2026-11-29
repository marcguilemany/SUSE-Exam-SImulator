// -------------------------------------------------------------------------
// 06 Users and Groups
// -------------------------------------------------------------------------
window.loadTopic("06 Users and Groups", [

    { 
        type: "SINGLE", 
        text: "Which file stores the system-wide list of users on a SLES system?", 
        options: [
            {text: "/etc/group", correct: false},
            {text: "/etc/passwd", correct: true},
            {text: "/etc/shadow", correct: false},
            {text: "/etc/login.defs", correct: false}
        ], 
        rationale: "/etc/passwd contains the list of all user accounts along with basic info.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-adm-users.html#sec-adm-users-file' target='_blank'>📚 SUSE Docs: /etc/passwd</a>" 
    },

    { 
        type: "SINGLE", 
        text: "Which command is used to add a new user interactively in SLES?", 
        options: [
            {text: "useradd", correct: false},
            {text: "adduser", correct: true},
            {text: "usermod", correct: false},
            {text: "passwd", correct: false}
        ], 
        rationale: "`adduser` provides an interactive way to create a user account and set a password." 
    },

    { 
        type: "MULTI", 
        text: "Which of the following are valid ways to assign a user to a secondary group? (Select 2)", 
        options: [
            {text: "usermod -G groupname username", correct: true},
            {text: "adduser username groupname", correct: false},
            {text: "usermod -aG groupname username", correct: true},
            {text: "groupadd -u username groupname", correct: false}
        ], 
        rationale: "usermod -G sets secondary groups (overwrites), while -aG appends to existing groups." 
    },

    { 
        type: "MATCHING", 
        text: "Match the user management files to their purpose.", 
        pairs: [
            {term: "/etc/passwd", def: "Contains user account information"},
            {term: "/etc/shadow", def: "Stores hashed passwords"},
            {term: "/etc/group", def: "Contains group definitions"},
            {term: "/etc/gshadow", def: "Stores group passwords and admin info"}
        ], 
        rationale: "These files manage users and groups: passwd and shadow for accounts, group and gshadow for groups." 
    },

    { 
        type: "SINGLE", 
        text: "What does the 'id' command display for a user?", 
        options: [
            {text: "UID, GID, and secondary groups", correct: true},
            {text: "Only the primary group", correct: false},
            {text: "All users in the system", correct: false},
            {text: "Password expiration info", correct: false}
        ], 
        rationale: "'id' shows the user ID, primary group ID, and any secondary groups." 
    },

    { 
        type: "FILL", 
        text: "What command would you use to change a user's login shell to /bin/bash?", 
        validAnswers: ["chsh -s /bin/bash username"], 
        rationale: "`chsh -s /bin/bash username` changes the login shell of a user." 
    },

    { 
        type: "SINGLE", 
        text: "Which file defines the default settings for new users, like default shell and home directory?", 
        options: [
            {text: "/etc/login.defs", correct: true},
            {text: "/etc/profile", correct: false},
            {text: "/etc/skel/.bashrc", correct: false},
            {text: "/etc/default/useradd", correct: false}
        ], 
        rationale: "/etc/login.defs configures defaults for user creation, e.g., UID range, password aging." 
    },

    { 
        type: "SINGLE", 
        text: "If a user is deleted using 'userdel', which option keeps their home directory?", 
        options: [
            {text: "-r", correct: false},
            {text: "-f", correct: false},
            {text: "-h", correct: false},
            {text: "No option (default keeps home)", correct: true}
        ], 
        rationale: "By default, userdel does not remove the home directory unless -r is specified." 
    },

    { 
        type: "MULTI", 
        text: "Select valid statements regarding primary and secondary groups. (Select 2)", 
        options: [
            {text: "A user can have multiple primary groups", correct: false},
            {text: "A user has exactly one primary group", correct: true},
            {text: "Secondary groups are optional", correct: true},
            {text: "Secondary groups override the primary group", correct: false}
        ], 
        rationale: "Every user has exactly one primary group. Secondary groups are additional and optional." 
    },

    { 
        type: "SINGLE", 
        text: "Which command lists all members of a specific group?", 
        options: [
            {text: "getent group groupname", correct: true},
            {text: "groups groupname", correct: false},
            {text: "cat /etc/passwd | grep groupname", correct: false},
            {text: "id groupname", correct: false}
        ], 
        rationale: "`getent group groupname` queries the group database and shows all members." 
    },

    { 
        type: "SINGLE", 
        text: "What does the '/etc/skel' directory contain?", 
        options: [
            {text: "System-wide configuration files for all users", correct: false},
            {text: "Template files copied to a new user's home directory", correct: true},
            {text: "User logs", correct: false},
            {text: "Binaries for user commands", correct: false}
        ], 
        rationale: "Files in /etc/skel are copied to a new user's home directory upon creation." 
    },

    { 
        type: "FILL", 
        text: "Command to lock a user account to prevent login?", 
        validAnswers: ["passwd -l username"], 
        rationale: "`passwd -l username` locks the password, preventing login." 
    },

    { 
        type: "FILL", 
        text: "Command to unlock a previously locked user account?", 
        validAnswers: ["passwd -u username"], 
        rationale: "`passwd -u username` unlocks the password and allows login." 
    },

    { 
        type: "MULTI", 
        text: "Which of the following are valid fields in /etc/passwd? (Select 4)", 
        options: [
            {text: "Username", correct: true},
            {text: "UID", correct: true},
            {text: "GID", correct: true},
            {text: "Password hash", correct: false},
            {text: "Shell", correct: true},
            {text: "Group members", correct: false}
        ], 
        rationale: "Fields: username, password placeholder (x in modern systems), UID, GID, comment, home dir, shell." 
    },

    { 
        type: "MULTI", 
        text: "Which commands show the groups the current user belongs to? (Select 2 options)", 
        options: [
            {text: "id", correct: true},
            {text: "groups", correct: true},
            {text: "getent group", correct: false},
            {text: "whoami", correct: false}
        ], 
        rationale: "`id` and `groups` both show current user's group membership." 
    },

    { 
        type: "MULTI", 
        text: "Which commands can modify group memberships for a user? (Select 2)", 
        options: [
            {text: "usermod", correct: true},
            {text: "groupmod", correct: false},
            {text: "gpasswd", correct: true},
            {text: "groupadd", correct: false}
        ], 
        rationale: "usermod can change groups, gpasswd can manage group membership. groupmod only changes group properties." 
    },

    { 
        type: "SINGLE", 
        text: "What does 'getent passwd username' do?", 
        options: [
            {text: "Displays the UID only", correct: false},
            {text: "Shows user info from system and NIS/LDAP databases", correct: true},
            {text: "Adds a user", correct: false},
            {text: "Deletes a user", correct: false}
        ], 
        rationale: "getent queries the Name Service Switch databases (passwd, group, hosts, etc)." 
    },

    { 
        type: "HOTSPOT", 
        text: "Click on the part of the 'id' command output that shows the user's groups list (primary and secondary groups).", 
        image: "assets/img/id_command_output.svg", 
        target: { xMin: 38, xMax: 93, yMin: 55, yMax: 80 }, 
        rationale: "All group memberships (including secondary groups such as video and docker) are listed after 'groups=' at the end of the 'id' output." 
    },

    { 
        type: "SINGLE", 
        text: "Which of the following commands removes a group?", 
        options: [
            {text: "groupdel groupname", correct: true},
            {text: "delgroup groupname", correct: false},
            {text: "groupremove groupname", correct: false},
            {text: "userdel groupname", correct: false}
        ], 
        rationale: "groupdel deletes an existing group." 
    },

    { 
        type: "MULTI", 
        text: "Which are true about the root user? (Select 3)", 
        options: [
            {text: "UID is 0", correct: true},
            {text: "Cannot be deleted", correct: true},
            {text: "Has unlimited privileges", correct: true},
            {text: "Uses /bin/sh exclusively", correct: false},
            {text: "Cannot belong to secondary groups", correct: false}
        ], 
        rationale: "Root has UID 0, unlimited privileges, cannot be deleted. Shell is configurable, can have secondary groups." 
    },
    {
        type: "MULTI",
        text: "Which statements are true regarding a daemon? (Choose three)",
        options: [
            { text: "A daemon process is associated to the system terminal.", correct: false },
            { text: "A daemon process is associated to the user that launched the process.", correct: false },
            { text: "A daemon will wait for some event to occur to trigger action on the part of the daemon.", correct: true },
            { text: "A daemon process is launched by the system.", correct: true },
            { text: "A daemon process is not associated with a terminal or a graphical environment.", correct: true },
            { text: "The user that launched the daemon will control what the daemon does based on the user's input.", correct: false }
        ],
        rationale: "<b>Daemons</b> are background processes that usually start at boot time (launched by the system, e.g., via systemd). <br>Key characteristics:<br>1. They are <b>not</b> associated with a terminal (TTY).<br>2. They run in the background waiting for specific events or requests (like a web server waiting for a connection).<br>3. They do not accept direct user input from a shell."
    },
    {
        type: "SINGLE",
        text: "Which file contains information about secondary groups on the system?",
        options: [
            { text: "/etc/second.grp", correct: false },
            { text: "/var/share/group", correct: false },
            { text: "etc/sysconflg/group", correct: false },
            { text: "/etc/group", correct: true },
            { text: "/var/lib/group", correct: false }
        ],
        rationale: "<b>Why D is correct:</b> The <code>/etc/group</code> file defines the groups on the system. Each line contains the group name, password placeholder, GID, and a comma-separated list of users who are members of this group (which constitutes their <b>secondary</b> group membership).<br><br><b>Why others are incorrect:</b><br>- <b>A, B, E:</b> These paths do not exist in a standard Linux FHS (Filesystem Hierarchy Standard).<br>- <b>C:</b> Contains a typo ('sysconflg') and refers to a non-standard location."
    },
    { 
        type: "SINGLE", 
        text: "Which configuration file defines the system-wide default values for shadow password suites, such as password aging limits and minimum UID parameters?", 
        options: [
            {text: "/etc/login.defs", correct: true},
            {text: "/etc/default/useradd", correct: false},
            {text: "/etc/security/limits.conf", correct: false},
            {text: "/etc/shadow.defaults", correct: false}
        ], 
        rationale: "`/etc/login.defs` configures the shadow password suite parameters applied during account creation.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-adm-users.html' target='_blank'>📚 SUSE Docs: User Defaults</a>" 
    },
    { 
        type: "SINGLE", 
        text: "What command should an administrator use to enforce a password change policy that forces a specific user to change their password upon their next login attempt?", 
        options: [
            {text: "chage -d 0 <username>", correct: true},
            {text: "passwd -l <username>", correct: false},
            {text: "usermod -e 0 <username>", correct: false},
            {text: "chage -M 0 <username>", correct: false}
        ], 
        rationale: "Setting the 'last password change' date to 0 with `chage -d 0` tells the PAM system that the password has expired, forcing an immediate reset on login.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-adm-users.html' target='_blank'>📚 SUSE Docs: Password Aging</a>" 
    },
    {
        type: "MULTI",
        text: "Which commands can display the groups of which a user is a member? (Choose two)",
        options: [
            {text: "groups", correct: true},
            {text: "whoami -g", correct: false},
            {text: "whoami", correct: false},
            {text: "finger", correct: false},
            {text: "id", correct: true}
        ],
        rationale: "The correct answers are <b>groups</b> and <b>id</b> (listed as 'id' or with a typo 'id_d' in some dumps).<br><br>In SLES 15, both utilities are standard coretools used to verify group membership:<br>• <b>groups:</b> Directly prints the names of all groups the current or specified user belongs to.<br>• <b>id:</b> Displays specific identification numbers, including the User ID (UID), primary Group ID (GID), and all supplementary groups names and numerical IDs.<br><br>The `whoami` command only displays the current username, and `whoami -g` is an invalid syntax option.<br><br><a href='https://documentation.suse.com/sles/15-SP5/html/SLES-all/cha-adm-users.html' target='_blank'>📚 SUSE Docs: User and Group Administration</a>"
    },
    {
        type: "SINGLE",
        text: "Which file stores encrypted user password hashes and password aging parameters on SLES 15?",
        options: [
            {text: "/etc/shadow", correct: true},
            {text: "/etc/passwd", correct: false},
            {text: "/etc/login.defs", correct: false},
            {text: "/etc/security/passwd.conf", correct: false}
        ],
        rationale: "On SLES 15, <b>/etc/passwd</b> is world-readable and contains an 'x' placeholder in the password field, while actual salted password hashes and aging attributes are restricted to root in <b>/etc/shadow</b>."
    },
    {
        type: "SINGLE",
        text: "Which command adds the existing user 'tux' to the supplementary group 'wheel' without removing 'tux' from any other supplementary groups?",
        options: [
            {text: "usermod -aG wheel tux", correct: true},
            {text: "usermod -G wheel tux", correct: false},
            {text: "usermod -g wheel tux", correct: false},
            {text: "groupmod -a wheel tux", correct: false}
        ],
        rationale: "The <b>-a</b> (append) option must be combined with <b>-G</b> so that <b>usermod</b> appends the new group to the user's existing supplementary groups instead of overwriting them."
    },
    {
        type: "MULTI",
        text: "Which two fields are stored in /etc/shadow for each local user account? (Select 2 options)",
        options: [
            {text: "Maximum number of days a password remains valid", correct: true},
            {text: "Date of the last password change in days since January 1, 1970", correct: true},
            {text: "Path to the user's default login shell", correct: false},
            {text: "Path to the user's home directory", correct: false}
        ],
        rationale: "<b>/etc/shadow</b> stores password hashes, the last password change date (epoch days), minimum/maximum password age, warning days, inactivity period, and account expiration date. Home directory and login shell are stored in <b>/etc/passwd</b>."
    },
    {
        type: "ORDER",
        text: "Place the steps in the recommended order to safely offboard a departing user's local account (jdoe) while preserving audit data.",
        items: [
            "Lock the account with usermod -L jdoe",
            "Terminate active processes owned by jdoe",
            "Archive and back up /home/jdoe",
            "Remove the account and home directory with userdel -r jdoe"
        ],
        correct: [
            "Lock the account with usermod -L jdoe",
            "Terminate active processes owned by jdoe",
            "Archive and back up /home/jdoe",
            "Remove the account and home directory with userdel -r jdoe"
        ],
        rationale: "Best practice is to first lock the account to prevent new logins, terminate any running sessions/processes, archive the user's home directory for compliance, and finally remove the account and home directory with <b>userdel -r</b>."
    }
]);
