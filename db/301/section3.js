// =============================================================================
// 🐚 SECTION 3: SHELL SCRIPTING
// =============================================================================
// [💡 Topic Overview] 
// This section covers advanced automation, dynamic script orchestration,
// array processing, and robustness in data validation within enterprise bash environments.
// -----------------------------------------------------------------------------
//
// 🛠️ Basic Elements
//    └─ Use Basic Script Elements (Shebang, variables, exit codes)
//
// 🔀 Control Structures
//    └─ Use Control Structures (if/else, case, for/while loops)
//
// 📥 Input Handling
//    └─ Read User Input (Interactive scripts & environment variables)
//
// 🗃️ Data Structures
//    └─ Use Arrays (Indexed arrays, declaration, and iteration)
//
// 🧩 Modularity
//    └─ Use Shell Functions (Reusability, local variables, and scope)
//
// ⚙️ Script Arguments
//    └─ Use Command Options in Scripts (Parsing flags via getopts)
//
// 🔍 Data Validation
//    └─ Test File Types and Compare Values (String, integer, and file attribute testing)
//
// =============================================================================
window.loadTopic("Shell Scripting", [
    {
        type: "SINGLE",
        text: "What is the purpose of placing '#!/bin/bash' as the very first line of a Linux shell script?",
        options: [
            { text: "It instructs the kernel which interpreter binary should execute the script when invoked directly", correct: true },
            { text: "It automatically grants execute permissions (chmod +x) to the script file", correct: false },
            { text: "It forces the script to run with root privileges regardless of the calling user", correct: false },
            { text: "It is ignored by the kernel and only serves as a documentation comment for administrators", correct: false }
        ],
        rationale: "The shebang (#!) line is parsed by the Linux kernel's program loader to determine which interpreter (such as /bin/bash) should be launched to execute the script."
    },
    {
        type: "SINGLE",
        text: "In a Bash script, what is the critical difference between expanding \"$@\" and \"$*\" when passing positional arguments to another command?",
        options: [
            { text: "\"$@\" expands each positional parameter as a separate quoted word, whereas \"$*\" joins all parameters into a single string separated by the first character of IFS", correct: true },
            { text: "\"$@\" expands only numeric arguments, whereas \"$*\" expands only string arguments", correct: false },
            { text: "\"$@\" excludes $1, whereas \"$*\" includes $0 and all arguments", correct: false },
            { text: "There is no difference; both always split arguments on whitespace", correct: false }
        ],
        rationale: "Double-quoted \"$@\" preserves argument boundaries (including spaces inside arguments), making it the safe way to forward script arguments. Double-quoted \"$*\" collapses all arguments into a single string."
    },
    {
        type: "SINGLE",
        text: "A production automation script on SLES 15 begins with 'set -euo pipefail'. What behavior does the '-o pipefail' option enforce?",
        options: [
            { text: "A pipeline returns the exit status of the last command that exited with a non-zero status rather than only the rightmost command", correct: true },
            { text: "All stdout and stderr output from pipelines is automatically redirected to syslog", correct: false },
            { text: "Pipelines are disabled and replaced with temporary files in /tmp", correct: false },
            { text: "The script prints every pipeline command to stderr before executing it", correct: false }
        ],
        rationale: "By default, Bash returns only the exit status of the final command in a pipeline, masking earlier failures. Enabling 'pipefail' causes the pipeline to fail if any command in it fails."
    },
    {
        type: "SINGLE",
        text: "What is the result of the Bash parameter expansion '${LOG_DIR:-/var/log/custom}' if LOG_DIR is unset or empty?",
        options: [
            { text: "It evaluates to '/var/log/custom' without modifying the LOG_DIR variable", correct: true },
            { text: "It assigns '/var/log/custom' to LOG_DIR permanently for the rest of the script", correct: false },
            { text: "It exits the script immediately with an error message", correct: false },
            { text: "It removes '/var/log/custom' from the start of LOG_DIR", correct: false }
        ],
        rationale: "The ':-' operator supplies a default value when a parameter is unset or empty without assigning it. Using ':=' assigns the default value to the variable."
    },
    {
        type: "SINGLE",
        text: "Which command performs a Bash syntax check on a script named deploy.sh without actually executing any of the commands inside it?",
        options: [
            { text: "bash -n deploy.sh", correct: true },
            { text: "bash -x deploy.sh", correct: false },
            { text: "bash -e deploy.sh", correct: false },
            { text: "bash --dry-run deploy.sh", correct: false }
        ],
        rationale: "The '-n' (noexec) flag reads commands and verifies syntax (such as unclosed quotes or missing 'fi'/'done' keywords) without executing the script."
    },
    {
        type: "SINGLE",
        text: "In Bash quoting rules, what will the command `echo 'Host: $HOSTNAME'` print to standard output?",
        options: [
            { text: "Host: $HOSTNAME", correct: true },
            { text: "Host: sles15-node01", correct: false },
            { text: "Host: ", correct: false },
            { text: "A syntax error because $ is invalid inside single quotes", correct: false }
        ],
        rationale: "Single quotes preserve the literal value of every character within them; no variable expansion, command substitution, or backslash escaping occurs inside single quotes."
    },
    {
        type: "SINGLE",
        text: "Which special Bash variable holds the exit status (return code) of the most recently executed foreground pipeline?",
        options: [
            { text: "$?", correct: true },
            { text: "$#", correct: false },
            { text: "$$", correct: false },
            { text: "$!", correct: false }
        ],
        rationale: "'$?' stores the exit code (0 for success, 1-255 for errors) of the last foreground command. '$#' is the argument count, '$$' is the current shell PID, and '$!' is the last background PID."
    },
    {
        type: "SINGLE",
        text: "How does a Bash 'until' loop differ from a 'while' loop?",
        options: [
            { text: "An 'until' loop executes its body repeatedly while its test condition returns non-zero (false) and stops once the condition succeeds (returns 0)", correct: true },
            { text: "An 'until' loop always executes at least once before evaluating the condition, unlike a 'while' loop", correct: false },
            { text: "An 'until' loop can only iterate over numeric ranges, whereas 'while' iterates over strings", correct: false },
            { text: "An 'until' loop runs in a background subshell automatically", correct: false }
        ],
        rationale: "A 'while' loop continues as long as the condition exits with status 0 (true), whereas an 'until' loop continues as long as the condition exits non-zero (false) and terminates when it becomes true."
    },
    {
        type: "SINGLE",
        text: "In a Bash 'case' statement, which token terminates each individual pattern branch to prevent execution from falling through or causing a syntax error?",
        options: [
            { text: ";;", correct: true },
            { text: "break", correct: false },
            { text: "fi", correct: false },
            { text: "end", correct: false }
        ],
        rationale: "In Bash 'case' statements, each pattern clause is terminated with a double semicolon ';;', and the entire block ends with 'esac'."
    },
    {
        type: "SINGLE",
        text: "Inside a nested loop in Bash, what does the statement 'continue' do when triggered?",
        options: [
            { text: "Skips the remaining commands in the current iteration and jumps to the next iteration of the enclosing loop", correct: true },
            { text: "Exits the entire script immediately with exit code 0", correct: false },
            { text: "Terminates the loop completely and resumes execution after 'done'", correct: false },
            { text: "Pauses script execution until the user presses Enter", correct: false }
        ],
        rationale: "The 'continue' builtin skips the rest of the current loop iteration and proceeds to the next iteration, whereas 'break' exits the loop entirely."
    },
    {
        type: "SINGLE",
        text: "What does the conditional command chain `mkdir /srv/backup && cp /etc/hosts /srv/backup/` do in Bash?",
        options: [
            { text: "Executes the cp command only if the mkdir command exits with status 0 (success)", correct: true },
            { text: "Executes both commands simultaneously in parallel background jobs", correct: false },
            { text: "Executes the cp command only if the mkdir command fails with a non-zero exit code", correct: false },
            { text: "Pipes the standard output of mkdir into the standard input of cp", correct: false }
        ],
        rationale: "The logical AND operator '&&' short-circuits: the right-hand command runs only if the left-hand command succeeds (exit status 0)."
    },
    {
        type: "SINGLE",
        text: "You are writing an interactive Bash script that prompts an administrator for an API secret token. Which 'read' command displays a prompt and hides the characters typed by the user?",
        options: [
            { text: "read -rsp 'Enter API token: ' api_token", correct: true },
            { text: "read -hq 'Enter API token: ' api_token", correct: false },
            { text: "read -n 0 -p 'Enter API token: ' api_token", correct: false },
            { text: "read --hidden 'Enter API token: ' api_token", correct: false }
        ],
        rationale: "In Bash, '-r' prevents backslash escaping, '-s' (silent) suppresses terminal echo for sensitive input, and '-p' prints the prompt string."
    },
    {
        type: "SINGLE",
        text: "What is the safest, idiomatic Bash construct for reading a text file (/etc/hosts) line by line while preserving leading/trailing whitespace and literal backslashes?",
        options: [
            { text: "while IFS= read -r line; do echo \"$line\"; done < /etc/hosts", correct: true },
            { text: "for line in $(cat /etc/hosts); do echo \"$line\"; done", correct: false },
            { text: "while read line; do echo $line; done < /etc/hosts", correct: false },
            { text: "cat /etc/hosts | for line in; do echo \"$line\"; done", correct: false }
        ],
        rationale: "Setting 'IFS=' locally for 'read' prevents stripping leading and trailing whitespace, and '-r' disables backslash escape interpretation. Using 'for line in $(cat ...)' breaks on spaces."
    },
    {
        type: "SINGLE",
        text: "In a Bash script, you use a here-document written as `cat <<'EOF' > /tmp/config.txt`. What effect do the single quotes around 'EOF' have?",
        options: [
            { text: "They prevent all variable expansion, command substitution, and arithmetic expansion inside the here-document body", correct: true },
            { text: "They strip all leading spaces and tabs from every line of the here-document", correct: false },
            { text: "They force the file to be written with 0600 permissions", correct: false },
            { text: "They append to /tmp/config.txt instead of overwriting it", correct: false }
        ],
        rationale: "Quoting the delimiter (<<'EOF' or <<\"EOF\") treats the entire here-document body as literal text, disabling $var and $(cmd) expansion."
    },
    {
        type: "SINGLE",
        text: "Which redirection syntax sends both standard output (stdout) and standard error (stderr) of a command to the file /var/log/script.log in Bash?",
        options: [
            { text: "command > /var/log/script.log 2>&1", correct: true },
            { text: "command 2>&1 > /var/log/script.log", correct: false },
            { text: "command 1>2 /var/log/script.log", correct: false },
            { text: "command >> 2 /var/log/script.log", correct: false }
        ],
        rationale: "Redirections are evaluated left to right. '> /var/log/script.log 2>&1' (or Bash shorthand '&> /var/log/script.log') points FD 1 to the file first, then duplicates FD 2 to FD 1. Reversing them sends stderr to the original stdout (terminal)."
    },
    {
        type: "SINGLE",
        text: "You declare an indexed array in Bash: `servers=(web01 web02 db01 cache01)`. Which expression returns the total number of elements in the array?",
        options: [
            { text: "${#servers[@]}", correct: true },
            { text: "${servers[#]}", correct: false },
            { text: "${#servers}", correct: false },
            { text: "${!servers[@]}", correct: false }
        ],
        rationale: "'${#servers[@]}' evaluates to the number of elements in the array (4). '${#servers}' only returns the character length of the first element (servers[0]), and '${!servers[@]}' returns the array indices."
    },
    {
        type: "SINGLE",
        text: "How do you declare an associative array (key-value map) named 'ports' in Bash 4+ on SLES 15?",
        options: [
            { text: "declare -A ports", correct: true },
            { text: "declare -a ports", correct: false },
            { text: "typeset -i ports", correct: false },
            { text: "export -A ports", correct: false }
        ],
        rationale: "'declare -A' explicitly creates an associative array with string keys, whereas 'declare -a' creates a standard integer-indexed array."
    },
    {
        type: "SINGLE",
        text: "Given an existing Bash indexed array `disks=(sda sdb)`, which syntax correctly appends 'sdc' as a new element at the end of the array?",
        options: [
            { text: "disks+=(sdc)", correct: true },
            { text: "disks+=sdc", correct: false },
            { text: "disks.append(sdc)", correct: false },
            { text: "array_push disks sdc", correct: false }
        ],
        rationale: "Using 'disks+=(sdc)' appends one or more elements to an indexed array. Omitting the parentheses ('disks+=sdc') appends the string 'sdc' to element 0 instead."
    },
    {
        type: "SINGLE",
        text: "Given the associative array `declare -A role=([web]=nginx [db]=mariadb)`, which expansion lists all keys ('web' and 'db') of the array?",
        options: [
            { text: "${!role[@]}", correct: true },
            { text: "${role[@]}", correct: false },
            { text: "${#role[@]}", correct: false },
            { text: "${role[*]}", correct: false }
        ],
        rationale: "Prefixing the array name with an exclamation mark inside '${!role[@]}' expands to all keys (or indices for indexed arrays) rather than their values."
    },
    {
        type: "SINGLE",
        text: "In a Bash script, what happens to a variable assigned inside a shell function if the 'local' keyword is NOT used?",
        options: [
            { text: "The variable is created or modified in the global script scope and persists after the function returns", correct: true },
            { text: "The variable is automatically destroyed when the function exits", correct: false },
            { text: "Bash throws a fatal scope error when running with set -u", correct: false },
            { text: "The variable is exported automatically to all child processes", correct: false }
        ],
        rationale: "In Bash, all variables are global by default unless explicitly declared with the 'local' keyword inside a function."
    },
    {
        type: "SINGLE",
        text: "What is the valid numeric range for a Bash function's 'return' statement?",
        options: [
            { text: "0 to 255 (unsigned 8-bit exit status)", correct: true },
            { text: "-32768 to 32767 (signed 16-bit integer)", correct: false },
            { text: "Any arbitrary string or integer", correct: false },
            { text: "0 or 1 only (boolean)", correct: false }
        ],
        rationale: "A Bash function's 'return' statement sets the function's exit status ('$?'), which is an 8-bit integer from 0 to 255. To return text data, functions typically write to stdout and are captured via command substitution."
    },
    {
        type: "SINGLE",
        text: "What is the key difference between running `source /opt/scripts/lib.sh` versus executing `/opt/scripts/lib.sh` directly from a Bash script?",
        options: [
            { text: "'source' executes lib.sh in the current shell environment so its variables and functions become available to the caller, whereas direct execution runs in a separate subshell", correct: true },
            { text: "'source' compiles lib.sh into a binary cache, whereas direct execution interprets it line by line", correct: false },
            { text: "'source' requires lib.sh to have execute (x) permissions, whereas direct execution only requires read (r) permissions", correct: false },
            { text: "'source' runs lib.sh asynchronously in the background", correct: false }
        ],
        rationale: "Sourcing a script with 'source' (or '.') reads and executes commands in the current shell context, preserving variable assignments and function definitions. Direct execution forks a child process whose environment disappears on exit."
    },
    {
        type: "SINGLE",
        text: "You want a Bash script to automatically delete a temporary directory (/tmp/work.$$) whether the script finishes normally or is interrupted by Ctrl+C (SIGINT). Which builtin command registers this cleanup handler?",
        options: [
            { text: "trap 'rm -rf /tmp/work.$$' EXIT INT TERM", correct: true },
            { text: "finally 'rm -rf /tmp/work.$$'", correct: false },
            { text: "atexit 'rm -rf /tmp/work.$$'", correct: false },
            { text: "signal -c EXIT 'rm -rf /tmp/work.$$'", correct: false }
        ],
        rationale: "The 'trap' builtin binds a command or function to shell signals (such as INT, TERM) and the pseudo-signal EXIT to guarantee cleanup upon script termination."
    },
    {
        type: "SINGLE",
        text: "In a Bash script using `while getopts ':f:v' opt; do`, what does the colon immediately following 'f' indicate?",
        options: [
            { text: "The -f option requires a mandatory argument, which getopts stores in the OPTARG variable", correct: true },
            { text: "The -f option is optional and takes no argument", correct: false },
            { text: "The -f option must always be the last flag on the command line", correct: false },
            { text: "The -f option suppresses all stderr messages from the script", correct: false }
        ],
        rationale: "In a getopts optstring, a colon after an option letter (such as 'f:') specifies that the option requires an argument, which is placed in '$OPTARG'."
    },
    {
        type: "SINGLE",
        text: "In `while getopts ':f:v' opt; do`, what is the effect of placing a leading colon at the start of the optstring (':f:v')?",
        options: [
            { text: "It enables silent error reporting so getopts sets opt to '?' on invalid options and ':' on missing option arguments without printing default error messages", correct: true },
            { text: "It forces all options to require arguments automatically", correct: false },
            { text: "It enables GNU-style long options such as --file and --verbose", correct: false },
            { text: "It resets OPTIND to 0 after every loop iteration", correct: false }
        ],
        rationale: "A leading colon puts getopts into silent error mode, allowing the script to handle unknown flags ('?') and missing required arguments (':') cleanly with custom messages."
    },
    {
        type: "SINGLE",
        text: "After a 'getopts' loop finishes parsing command-line flags in a Bash script, which command discards the processed options so that '$1' refers to the first remaining positional operand?",
        options: [
            { text: "shift $((OPTIND - 1))", correct: true },
            { text: "shift $OPTARG", correct: false },
            { text: "unset OPTIND", correct: false },
            { text: "pop $OPTIND", correct: false }
        ],
        rationale: "OPTIND holds the index of the next argument to be processed by getopts. Running 'shift $((OPTIND - 1))' removes all parsed flags and their arguments from the positional parameters."
    },
    {
        type: "SINGLE",
        text: "Why is the Bash extended test construct `[[ ... ]]` generally preferred over the classic `[ ... ]` test command in Bash scripts?",
        options: [
            { text: "It avoids word splitting and pathname expansion on unquoted variables and natively supports &&, ||, and regex matching (=~)", correct: true },
            { text: "It is strictly required by POSIX /bin/sh scripts for cross-shell portability", correct: false },
            { text: "It executes comparisons in a separate subshell to prevent modifying variables", correct: false },
            { text: "It is the only construct that supports file test operators like -f and -d", correct: false }
        ],
        rationale: "Because '[[' is a Bash keyword rather than a builtin command, it prevents word splitting and globbing on variable expansions and adds native '&&', '||', pattern matching, and regex ('=~') support."
    },
    {
        type: "SINGLE",
        text: "Which Bash file test expression evaluates to true ONLY if '/var/log/app.log' exists AND has a file size greater than zero bytes?",
        options: [
            { text: "[[ -s /var/log/app.log ]]", correct: true },
            { text: "[[ -e /var/log/app.log ]]", correct: false },
            { text: "[[ -z /var/log/app.log ]]", correct: false },
            { text: "[[ -f /var/log/app.log ]]", correct: false }
        ],
        rationale: "The '-s' file test operator checks that a file exists and is non-empty (size > 0 bytes). '-e' only checks existence, '-f' checks for a regular file, and '-z' tests if a string is empty."
    },
    {
        type: "SINGLE",
        text: "A Bash script compares two integer variables using `if [[ $count -gt 10 ]]; then`. What happens if the author accidentally writes `if [[ $count > 10 ]]; then` instead?",
        options: [
            { text: "Bash performs a lexicographical (alphabetical) string comparison where '2' is considered greater than '10'", correct: true },
            { text: "Bash performs an identical numeric comparison with no difference in behavior", correct: false },
            { text: "Bash redirects stdout into a file named '10'", correct: false },
            { text: "Bash exits with a syntax error because '>' is invalid inside [[ ]]", correct: false }
        ],
        rationale: "Inside '[[ ... ]]', '>' performs string/lexicographical comparison (so '2' > '10' is true because '2' > '1'). Numeric comparisons must use '-gt', '-lt', '-eq', '-ne', '-ge', '-le' or arithmetic '(( count > 10 ))'."
    },
    {
        type: "SINGLE",
        text: "Which Bash test expression checks whether the path '/etc/mtab' is a symbolic link?",
        options: [
            { text: "[[ -L /etc/mtab ]]", correct: true },
            { text: "[[ -S /etc/mtab ]]", correct: false },
            { text: "[[ -d /etc/mtab ]]", correct: false },
            { text: "[[ -x /etc/mtab ]]", correct: false }
        ],
        rationale: "The '-L' (or '-h') file test operator returns true if the specified path exists and is a symbolic link. '-S' tests for a socket."
    },
    {
        type: "SINGLE",
        text: "Which Bash test expression evaluates to true if the string variable '$USER_INPUT' is completely empty (zero length)?",
        options: [
            { text: "[[ -z $USER_INPUT ]]", correct: true },
            { text: "[[ -n $USER_INPUT ]]", correct: false },
            { text: "[[ -s $USER_INPUT ]]", correct: false },
            { text: "[[ -e $USER_INPUT ]]", correct: false }
        ],
        rationale: "The '-z' string operator returns true if the length of the string is zero, whereas '-n' returns true if the string length is non-zero."
    },
    {
        type: "MULTI",
        text: "Which three defensive options are enabled when a Bash script runs `set -euo pipefail`? (Select 3 options)",
        options: [
            { text: "Exit immediately if a command exits with a non-zero status (-e)", correct: true },
            { text: "Treat unset variables as an error and exit immediately (-u)", correct: true },
            { text: "Propagate non-zero exit codes from any failing command inside a pipeline (-o pipefail)", correct: true },
            { text: "Print every executed command to stdout for tracing (-x)", correct: false },
            { text: "Disable filename globbing expansion (-f)", correct: false }
        ],
        rationale: "'set -euo pipefail' combines errexit (-e), nounset (-u), and pipefail (-o pipefail) to catch silent failures early in production scripts."
    },
    {
        type: "MULTI",
        text: "Which two Bash parameter expansions correctly compute the string length of the variable 'hostname' or remove a suffix '.conf' from 'file'? (Select 2 options)",
        options: [
            { text: "${#hostname} returns the character length of hostname", correct: true },
            { text: "${file%.conf} strips a trailing '.conf' suffix from file", correct: true },
            { text: "${file#.conf} strips a trailing '.conf' suffix from file", correct: false },
            { text: "${!hostname} returns the character length of hostname", correct: false }
        ],
        rationale: "'${#var}' gives string length, and '${var%pattern}' removes the shortest matching suffix. '#' removes prefixes, not suffixes."
    },
    {
        type: "MULTI",
        text: "Which two loop constructs are valid Bash syntax for iterating from 1 to 5? (Select 2 options)",
        options: [
            { text: "for i in {1..5}; do echo \"$i\"; done", correct: true },
            { text: "for ((i=1; i<=5; i++)); do echo \"$i\"; done", correct: true },
            { text: "for i in (1..5); do echo \"$i\"; done", correct: false },
            { text: "loop i from 1 to 5; do echo \"$i\"; done", correct: false }
        ],
        rationale: "Bash supports brace expansion ('{1..5}') in 'for ... in' loops as well as C-style arithmetic 'for ((init; cond; step))' loops."
    },
    {
        type: "MULTI",
        text: "Which two options to the Bash 'read' builtin are useful when prompting a user for interactive input with a 10-second timeout and custom prompt message? (Select 2 options)",
        options: [
            { text: "-t 10", correct: true },
            { text: "-p 'Continue? [y/n]: '", correct: true },
            { text: "-w 10", correct: false },
            { text: "-m 'Continue? [y/n]: '", correct: false }
        ],
        rationale: "The '-t <seconds>' flag sets a read timeout, and '-p <prompt>' displays a prompt string without a trailing newline before reading input."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe Bash indexed arrays? (Select 2 options)",
        options: [
            { text: "Array indices are zero-based, meaning the first element is accessed with ${arr[0]}", correct: true },
            { text: "Iterating safely over elements that may contain spaces requires quoting as \"${arr[@]}\"", correct: true },
            { text: "Bash indexed arrays must be declared with a fixed maximum size before storing elements", correct: false },
            { text: "Referencing $arr without brackets expands all elements separated by newlines", correct: false }
        ],
        rationale: "Bash indexed arrays start at index 0, grow dynamically, and should be expanded with \"${arr[@]}\" to preserve whitespace inside elements. Plain '$arr' only expands element 0."
    },
    {
        type: "MULTI",
        text: "Which two statements are true regarding Bash functions and modular script libraries? (Select 2 options)",
        options: [
            { text: "Positional parameters $1, $2, and $@ inside a function refer to the arguments passed to that function, not the main script", correct: true },
            { text: "Using '.' (dot) or 'source' loads functions from an external file into the current shell session", correct: true },
            { text: "A Bash function can return arbitrary multi-line strings directly using the 'return' keyword", correct: false },
            { text: "Variables declared with 'local' are automatically exported to child processes", correct: false }
        ],
        rationale: "Functions have their own positional parameter scope ($1, $2, $@) and can be imported from shared files using 'source' or '.'. The 'return' keyword only accepts 0-255 exit codes."
    },
    {
        type: "MULTI",
        text: "Which two variables are automatically managed by the Bash 'getopts' builtin during option parsing? (Select 2 options)",
        options: [
            { text: "OPTARG (holds the argument value for options requiring one)", correct: true },
            { text: "OPTIND (holds the index of the next command-line argument to parse)", correct: true },
            { text: "OPTERR_MSG (holds the formatted usage banner)", correct: false },
            { text: "OPTCOUNT (holds the total number of flags defined in optstring)", correct: false }
        ],
        rationale: "getopts updates 'OPTARG' with the current option's argument and increments 'OPTIND' to track the position in the argument list."
    },
    {
        type: "MULTI",
        text: "Which three file test operators are valid in Bash `[[ ... ]]` expressions? (Select 3 options)",
        options: [
            { text: "-d (true if path exists and is a directory)", correct: true },
            { text: "-r (true if file exists and is readable by the current user)", correct: true },
            { text: "-x (true if file exists and is executable by the current user)", correct: true },
            { text: "-dir (true if path is a directory)", correct: false },
            { text: "-exec (true if file is executable)", correct: false }
        ],
        rationale: "Standard single-letter file test operators include -e, -f, -d, -L, -r, -w, -x, and -s."
    },
    {
        type: "MULTI",
        text: "Which two expressions validly compare integers in Bash to check if variable 'num' is less than or equal to 100? (Select 2 options)",
        options: [
            { text: "[[ $num -le 100 ]]", correct: true },
            { text: "(( num <= 100 ))", correct: true },
            { text: "[[ $num <= 100 ]]", correct: false },
            { text: "[ $num -lte 100 ]", correct: false }
        ],
        rationale: "Inside '[[ ... ]]' or '[ ... ]', integer comparisons use '-le'. Inside arithmetic evaluation '(( ... ))', standard C-style operators like '<=' are used."
    },
    {
        type: "MULTI",
        text: "Which two techniques allow a parent script to pass data into a child Bash script? (Select 2 options)",
        options: [
            { text: "Exporting an environment variable with 'export VAR=value' before invoking the child script", correct: true },
            { text: "Passing values as command-line positional arguments to the child script", correct: true },
            { text: "Declaring a 'local' variable inside the parent script", correct: false },
            { text: "Setting a shell alias in the parent script without exporting", correct: false }
        ],
        rationale: "Child processes inherit exported environment variables and receive any command-line arguments passed on invocation; unexported local variables and aliases are not inherited."
    },
    {
        type: "FILL",
        text: "Enter the exact Bash special parameter that expands to the total number of positional arguments passed to a script or function:",
        answer: "$#",
        validAnswers: ["$#", "#"],
        rationale: "'$#' evaluates to the integer count of positional arguments currently set for the script or function."
    },
    {
        type: "FILL",
        text: "Enter the exact Bash option flag passed to 'set' (e.g., set -<flag>) to enable execution tracing that prints each expanded command before running it:",
        answer: "set -x",
        validAnswers: ["set -x", "-x", "x"],
        rationale: "'set -x' (xtrace) prints each command and its expanded arguments to stderr prefixed with '+' before execution, making it indispensable for debugging scripts."
    },
    {
        type: "FILL",
        text: "Enter the exact Bash keyword used inside a function to restrict a variable's scope strictly to that function:",
        answer: "local",
        validAnswers: ["local"],
        rationale: "Declaring a variable with 'local var=value' inside a function prevents it from leaking into or overwriting variables in the global scope."
    },
    {
        type: "FILL",
        text: "Enter the exact Bash builtin command used to parse short command-line flags (such as -f filename -v) inside a while loop:",
        answer: "getopts",
        validAnswers: ["getopts"],
        rationale: "The 'getopts' shell builtin parses short single-character options and their arguments reliably inside scripts."
    },
    {
        type: "FILL",
        text: "Enter the exact Bash file test operator (including leading hyphen) that returns true if a path exists and is a regular file (not a directory or device):",
        answer: "-f",
        validAnswers: ["-f"],
        rationale: "The '-f' operator checks whether a path exists and is a regular file (following symlinks)."
    },
    {
        type: "FILL",
        text: "Enter the exact Bash integer comparison operator (including leading hyphen) that tests whether two integers are NOT equal inside [[ ... ]]:",
        answer: "-ne",
        validAnswers: ["-ne"],
        rationale: "'-ne' (not equal) compares two integers inside '[ ... ]' or '[[ ... ]]' test expressions."
    },
    {
        type: "FILL",
        text: "Enter the exact Bash keyword that closes a 'case' conditional block:",
        answer: "esac",
        validAnswers: ["esac"],
        rationale: "A Bash 'case' statement is always terminated by 'esac' ('case' spelled backwards)."
    },
    {
        type: "ORDER",
        text: "Place the standard structural sections of a well-written, maintainable SLES 15 Bash automation script in the correct top-to-bottom order:",
        items: [
            "Shebang line (#!/bin/bash) and defensive shell options (set -euo pipefail)",
            "Global constants, default configuration variables, and usage/helper function definitions",
            "Command-line argument parsing loop using getopts followed by shift $((OPTIND - 1))",
            "Input validation checks and main execution logic with explicit exit status"
        ],
        correct: [
            "Shebang line (#!/bin/bash) and defensive shell options (set -euo pipefail)",
            "Global constants, default configuration variables, and usage/helper function definitions",
            "Command-line argument parsing loop using getopts followed by shift $((OPTIND - 1))",
            "Input validation checks and main execution logic with explicit exit status"
        ],
        rationale: "Bash scripts must begin with the shebang, define functions before calling them, parse CLI options with getopts, and then validate inputs before executing main logic."
    },
    {
        type: "ORDER",
        text: "Place the steps of parsing command-line flags with 'getopts' in a Bash script in the correct execution order:",
        items: [
            "Initialize default flag variables before entering the loop",
            "Iterate with while getopts ':f:v' opt; do and branch on $opt using a case statement",
            "Capture required option values from $OPTARG and handle '?' or ':' error cases",
            "Run shift $((OPTIND - 1)) after the loop to access remaining positional arguments"
        ],
        correct: [
            "Initialize default flag variables before entering the loop",
            "Iterate with while getopts ':f:v' opt; do and branch on $opt using a case statement",
            "Capture required option values from $OPTARG and handle '?' or ':' error cases",
            "Run shift $((OPTIND - 1)) after the loop to access remaining positional arguments"
        ],
        rationale: "Proper getopts usage initializes defaults, loops over flags with a case block, stores OPTARG / handles errors, and shifts processed options away."
    },
    {
        type: "ORDER",
        text: "Place the steps to safely create, test, and run a new executable Bash script on SLES 15 in the correct order:",
        items: [
            "Write the script file starting with #!/bin/bash and save it",
            "Validate script syntax without executing commands using bash -n script.sh",
            "Grant execute permission to the owner using chmod u+x script.sh",
            "Execute the script directly via ./script.sh and verify its exit code with echo $?"
        ],
        correct: [
            "Write the script file starting with #!/bin/bash and save it",
            "Validate script syntax without executing commands using bash -n script.sh",
            "Grant execute permission to the owner using chmod u+x script.sh",
            "Execute the script directly via ./script.sh and verify its exit code with echo $?"
        ],
        rationale: "Authoring a script safely involves writing it with a valid shebang, checking syntax with bash -n, setting execute permissions, and running/verifying the exit code."
    },
    {
        type: "ORDER",
        text: "Place the steps to build and iterate over an associative array mapping service names to ports in Bash in the correct order:",
        items: [
            "Declare the associative array explicitly with declare -A svc_ports",
            "Populate key-value entries such as svc_ports[http]=80 and svc_ports[https]=443",
            "Loop over all array keys using for svc in \"${!svc_ports[@]}\"; do",
            "Access each value inside the loop body with \"${svc_ports[$svc]}\" and close with done"
        ],
        correct: [
            "Declare the associative array explicitly with declare -A svc_ports",
            "Populate key-value entries such as svc_ports[http]=80 and svc_ports[https]=443",
            "Loop over all array keys using for svc in \"${!svc_ports[@]}\"; do",
            "Access each value inside the loop body with \"${svc_ports[$svc]}\" and close with done"
        ],
        rationale: "Associative arrays must be declared with declare -A first, populated with string keys, iterated via ${!array[@]}, and dereferenced via ${array[$key]}."
    },
    {
        type: "MATCHING",
        text: "Match each Bash special variable with the exact information it provides:",
        pairs: [
            { term: "$?", def: "Exit status code of the most recently executed foreground command" },
            { term: "$#", def: "Total count of positional arguments passed to the script or function" },
            { term: "$$", def: "Process ID (PID) of the currently running Bash shell instance" },
            { term: "$0", def: "Name or path used to invoke the current shell or script" }
        ],
        rationale: "Understanding $?, $#, $$, and $0 is fundamental for writing robust enterprise Bash scripts."
    },
    {
        type: "MATCHING",
        text: "Match each Bash file test operator with the condition it validates:",
        pairs: [
            { term: "-f", def: "Path exists and is a regular file" },
            { term: "-d", def: "Path exists and is a directory" },
            { term: "-L", def: "Path exists and is a symbolic link" },
            { term: "-s", def: "File exists and has a size greater than zero bytes" }
        ],
        rationale: "File test operators (-f, -d, -L, -s) allow scripts to validate paths before reading, writing, or archiving files."
    },
    {
        type: "MATCHING",
        text: "Match each Bash redirection operator with its exact I/O behavior:",
        pairs: [
            { term: ">>", def: "Appends standard output to the end of a file without truncating it" },
            { term: "2>", def: "Redirects standard error stream to a specified file" },
            { term: "&>", def: "Redirects both standard output and standard error to the same file" },
            { term: "<<<", def: "Supplies a single string directly to a command via standard input" }
        ],
        rationale: "Redirection operators control stdout (1), stderr (2), combined streams (&>), and here-strings (<<<) in Bash."
    },
    {
        type: "MATCHING",
        text: "Match each Bash array expansion expression with what it evaluates to for an array named items:",
        pairs: [
            { term: "${items[0]}", def: "The value stored at the first index of the array" },
            { term: "${items[@]}", def: "All element values in the array as separate words when double-quoted" },
            { term: "${#items[@]}", def: "The total number of elements currently stored in the array" },
            { term: "${!items[@]}", def: "The list of all active indices or keys defined in the array" }
        ],
        rationale: "Bash array syntax distinguishes between single elements ([0]), all values ([@]), element count (#), and keys/indices (!)."
    }
]);
