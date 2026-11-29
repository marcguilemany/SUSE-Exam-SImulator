// =============================================================================
// 🔐 SECTION 2: ENCRYPTION
// =============================================================================
// [💡 Topic Overview] 
// This section covers cryptographic protocols, secure network communications,
// and advanced data integrity via symmetric/asymmetric key orchestration.
// -----------------------------------------------------------------------------
//
// 🌐 SSL / TLS
//    └─ Understand SSL/TLS Concepts (Handshakes, Certificates & CAs)
//
// 🛠️ OpenSSL
//    └─ Practical implementation, certificate signing requests (CSR) & hashing
//
// 🔑 GPG (GNU Privacy Guard)
//    ├─ Understand GPG Concepts (Public/Private keypair mechanics)
//    ├─ Perform GPG Key Creation and Management
//    └─ Perform GPG Key Distribution (Keyservers & Web of Trust)
//
// =============================================================================
window.loadTopic("Encryption", [
    {
        type: "SINGLE",
        text: "Why does TLS combine asymmetric cryptography with symmetric cryptography during a secure network session?",
        options: [
            { text: "Asymmetric cryptography securely authenticates peers and exchanges session keys, while symmetric cryptography encrypts bulk application data efficiently", correct: true },
            { text: "Symmetric cryptography authenticates X.509 certificates, while asymmetric cryptography compresses HTTP payloads", correct: false },
            { text: "Asymmetric cryptography encrypts all payload bytes faster than AES-GCM, while symmetric cryptography hashes certificates", correct: false },
            { text: "TLS uses symmetric keys only for TLS 1.2 and exclusively asymmetric keys for TLS 1.3", correct: false }
        ],
        rationale: "Asymmetric algorithms (RSA, ECDHE) are computationally expensive and are used during the handshake for authentication and key agreement. Once a shared symmetric session key is derived, fast symmetric ciphers (such as AES-GCM or ChaCha20) protect bulk traffic."
    },
    {
        type: "SINGLE",
        text: "Which major security and performance enhancement was introduced by TLS 1.3 compared to TLS 1.2?",
        options: [
            { text: "Reduced handshake latency to 1-RTT and mandatory Perfect Forward Secrecy by removing static RSA key transport", correct: true },
            { text: "Re-introduction of RC4 and SHA-1 cipher suites for legacy IoT compatibility", correct: false },
            { text: "Elimination of X.509 certificates in favor of pre-shared GPG keyrings", correct: false },
            { text: "Mandatory unencrypted ServerHello and Certificate messages to simplify packet inspection", correct: false }
        ],
        rationale: "TLS 1.3 streamlines the full handshake to a single round-trip (1-RTT), encrypts the server certificate message, removes weak legacy ciphers and static RSA key exchange, and enforces Perfect Forward Secrecy via ephemeral Diffie-Hellman."
    },
    {
        type: "SINGLE",
        text: "On a SLES 15 server, you receive an internal enterprise Root CA certificate in PEM format (corp-root-ca.pem) that must be trusted system-wide by curl, zypper, and OpenSSL. Where should you copy this file before updating the trust store?",
        options: [
            { text: "/etc/pki/trust/anchors/", correct: true },
            { text: "/etc/ssl/private/", correct: false },
            { text: "/usr/share/ca-certificates/blacklist/", correct: false },
            { text: "/var/lib/ca-certificates/pem/", correct: false }
        ],
        rationale: "On SLES 15, local trusted CA anchor certificates are placed in '/etc/pki/trust/anchors/' and then integrated into the system trust bundles by running 'update-ca-certificates'."
    },
    {
        type: "SINGLE",
        text: "After copying a new corporate CA certificate into /etc/pki/trust/anchors/ on SLES 15, which command rebuilds the system-wide certificate trust store?",
        options: [
            { text: "update-ca-certificates", correct: true },
            { text: "openssl rehash-ca", correct: false },
            { text: "systemctl restart ca-trust", correct: false },
            { text: "zypper refresh-certs", correct: false }
        ],
        rationale: "The 'update-ca-certificates' utility reads anchor certificates from /etc/pki/trust/anchors/ (and system defaults) and regenerates the trust bundles under /var/lib/ca-certificates/."
    },
    {
        type: "SINGLE",
        text: "In an X.509 server certificate used by modern web browsers and TLS clients, which extension is required to specify the valid DNS hostnames and IP addresses for the server?",
        options: [
            { text: "Subject Alternative Name (SAN)", correct: true },
            { text: "Authority Key Identifier (AKI)", correct: false },
            { text: "Certificate Policies", correct: false },
            { text: "CRL Distribution Points", correct: false }
        ],
        rationale: "Modern TLS clients validate hostnames against the Subject Alternative Name (SAN) extension rather than relying solely on the deprecated Common Name (CN) field."
    },
    {
        type: "SINGLE",
        text: "What is the primary advantage of OCSP Stapling over standard Certificate Revocation Lists (CRLs) during a TLS connection?",
        options: [
            { text: "The server attaches a time-stamped, CA-signed revocation status directly in the TLS handshake, avoiding client lookups to external CA servers", correct: true },
            { text: "It allows clients to bypass X.509 signature verification when the CA is unreachable", correct: false },
            { text: "It embeds the server private key inside the certificate chain for faster decryption", correct: false },
            { text: "It replaces intermediate CAs so only self-signed certificates are needed", correct: false }
        ],
        rationale: "With OCSP Stapling, the web server periodically queries the CA's OCSP responder and staples the signed response to the TLS handshake, improving client latency and privacy."
    },
    {
        type: "SINGLE",
        text: "What role does Server Name Indication (SNI) perform during a TLS handshake?",
        options: [
            { text: "It allows the client to specify the target hostname in ClientHello so a single IP address can host multiple TLS certificates", correct: true },
            { text: "It encrypts the DNS A-record query before TCP port 443 is opened", correct: false },
            { text: "It instructs the server to verify the client's X.509 certificate before sending its own", correct: false },
            { text: "It negotiates the maximum TLS record compression ratio", correct: false }
        ],
        rationale: "SNI is a TLS extension sent in the ClientHello message that conveys the requested hostname, enabling name-based virtual hosting over HTTPS on a shared IP address and port."
    },
    {
        type: "SINGLE",
        text: "In a Public Key Infrastructure (PKI) hierarchy, why do enterprises typically sign end-entity server certificates using an Intermediate CA rather than directly with the Root CA?",
        options: [
            { text: "The Root CA private key can remain offline and protected while compromised Intermediate CAs can be revoked without replacing the Root CA on every client", correct: true },
            { text: "Root CAs cannot cryptographically sign X.509 v3 certificates with SAN extensions", correct: false },
            { text: "Intermediate CAs double the symmetric key length negotiated in TLS 1.3", correct: false },
            { text: "OpenSSL refuses to verify chains shorter than three certificates", correct: false }
        ],
        rationale: "Keeping the Root CA offline minimizes exposure of the highest-trust private key. Intermediate CAs handle day-to-day issuance and can be revoked and replaced if compromised."
    },
    {
        type: "SINGLE",
        text: "Which OpenSSL command inspects the human-readable details (Subject, Issuer, validity dates, SANs, and public key) of a PEM-encoded certificate named server.crt without printing the Base64 block?",
        options: [
            { text: "openssl x509 -in server.crt -text -noout", correct: true },
            { text: "openssl req -in server.crt -inspect -noout", correct: false },
            { text: "openssl verify -text server.crt", correct: false },
            { text: "openssl dgst -x509 server.crt", correct: false }
        ],
        rationale: "The 'openssl x509 -in <file> -text -noout' command decodes and displays all X.509 certificate fields in readable text while suppressing the encoded PEM output."
    },
    {
        type: "SINGLE",
        text: "You need to test a remote HTTPS endpoint (app.example.com:443) from a SLES 15 shell, verify the certificate chain it presents, and send the correct SNI hostname. Which OpenSSL command should you execute?",
        options: [
            { text: "openssl s_client -connect app.example.com:443 -servername app.example.com -showcerts", correct: true },
            { text: "openssl x509 -connect app.example.com:443 -sni app.example.com", correct: false },
            { text: "openssl verify -host app.example.com:443 -showcerts", correct: false },
            { text: "openssl tls_test -target app.example.com:443", correct: false }
        ],
        rationale: "The 'openssl s_client' tool acts as a diagnostic TLS client. Specifying '-connect', '-servername' (for SNI), and '-showcerts' displays the complete certificate chain and handshake details."
    },
    {
        type: "SINGLE",
        text: "Which OpenSSL command generates a new 4096-bit RSA private key and a matching Certificate Signing Request (CSR) in a single step, leaving the private key unencrypted for unattended daemon startup?",
        options: [
            { text: "openssl req -new -newkey rsa:4096 -nodes -keyout server.key -out server.csr", correct: true },
            { text: "openssl genrsa -csr 4096 -keyout server.key -out server.csr", correct: false },
            { text: "openssl x509 -newkey rsa:4096 -nodes -keyout server.key -out server.csr", correct: false },
            { text: "openssl req -x509 -newkey rsa:4096 -keyout server.key -out server.csr", correct: false }
        ],
        rationale: "The 'openssl req -new -newkey rsa:4096 -nodes' command creates a CSR and a new 4096-bit RSA keypair without encrypting the private key (-nodes / -noenc). Adding '-x509' would output a self-signed certificate instead of a CSR."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to verify that a server certificate (web.crt) was legitimately signed by a specific CA bundle (ca-chain.pem) using OpenSSL. Which command performs this validation?",
        options: [
            { text: "openssl verify -CAfile ca-chain.pem web.crt", correct: true },
            { text: "openssl x509 -verify ca-chain.pem -in web.crt", correct: false },
            { text: "openssl s_client -CAfile ca-chain.pem -in web.crt", correct: false },
            { text: "openssl pkcs12 -verify ca-chain.pem web.crt", correct: false }
        ],
        rationale: "The 'openssl verify -CAfile <ca_bundle> <cert>' command validates the cryptographic signature and trust chain of the certificate against the specified CA bundle."
    },
    {
        type: "SINGLE",
        text: "Which OpenSSL command computes the SHA-256 cryptographic digest of a software archive named backup.tar.gz?",
        options: [
            { text: "openssl dgst -sha256 backup.tar.gz", correct: true },
            { text: "openssl enc -sha256 backup.tar.gz", correct: false },
            { text: "openssl hash -alg sha256 backup.tar.gz", correct: false },
            { text: "openssl x509 -sha256 backup.tar.gz", correct: false }
        ],
        rationale: "The 'openssl dgst -sha256 <file>' command calculates and prints the SHA-256 message digest of the specified file for integrity verification."
    },
    {
        type: "SINGLE",
        text: "You need to bundle a server certificate (app.crt), its private key (app.key), and the intermediate CA chain (chain.crt) into a single password-protected PKCS#12 archive (app.p12) for import into an application server. Which command accomplishes this?",
        options: [
            { text: "openssl pkcs12 -export -in app.crt -inkey app.key -certfile chain.crt -out app.p12", correct: true },
            { text: "openssl x509 -export -in app.crt -key app.key -out app.p12", correct: false },
            { text: "openssl enc -pkcs12 -in app.crt -inkey app.key -out app.p12", correct: false },
            { text: "openssl req -bundle -in app.crt -key app.key -out app.p12", correct: false }
        ],
        rationale: "The 'openssl pkcs12 -export' subcommand packages a certificate, its matching private key, and optional CA chain certificates into an encrypted PKCS#12 (.p12/.pfx) container."
    },
    {
        type: "SINGLE",
        text: "Which OpenSSL command converts a binary DER-encoded certificate (cert.der) into a Base64 ASCII PEM-encoded certificate (cert.pem)?",
        options: [
            { text: "openssl x509 -inform DER -in cert.der -outform PEM -out cert.pem", correct: true },
            { text: "openssl enc -base64 -in cert.der -out cert.pem", correct: false },
            { text: "openssl req -inform DER -in cert.der -out cert.pem", correct: false },
            { text: "openssl dgst -der2pem cert.der -out cert.pem", correct: false }
        ],
        rationale: "The 'openssl x509' subcommand converts between certificate encodings using '-inform DER' and '-outform PEM'."
    },
    {
        type: "SINGLE",
        text: "You want to symmetrically encrypt a sensitive configuration file (secrets.conf) using AES-256-CBC with PBKDF2 key derivation via OpenSSL. Which command is correct?",
        options: [
            { text: "openssl enc -aes-256-cbc -pbkdf2 -salt -in secrets.conf -out secrets.conf.enc", correct: true },
            { text: "openssl dgst -aes-256-cbc -in secrets.conf -out secrets.conf.enc", correct: false },
            { text: "openssl genpkey -aes256 -in secrets.conf -out secrets.conf.enc", correct: false },
            { text: "openssl x509 -aes-256-cbc -in secrets.conf -out secrets.conf.enc", correct: false }
        ],
        rationale: "The 'openssl enc' command performs symmetric cipher encryption and decryption. Including '-pbkdf2' and '-salt' ensures strong passphrase-based key derivation."
    },
    {
        type: "SINGLE",
        text: "An administrator suspects that an Apache server certificate (web.crt) does not match its configured private key (web.key). How can you verify whether an RSA certificate and RSA private key belong to the same keypair using OpenSSL?",
        options: [
            { text: "Compare the SHA-256 hash of the modulus from 'openssl x509 -noout -modulus -in web.crt' with 'openssl rsa -noout -modulus -in web.key'", correct: true },
            { text: "Run 'openssl verify -key web.key web.crt' to check key equivalence", correct: false },
            { text: "Compare the file sizes in bytes of web.crt and web.key", correct: false },
            { text: "Check if both files contain the exact same Base64 header string", correct: false }
        ],
        rationale: "For an RSA keypair, the public key embedded in the certificate and the private key share the exact same modulus. Comparing the hashed modulus output of both files confirms whether they match."
    },
    {
        type: "SINGLE",
        text: "Which command checks only the start and expiration dates of an X.509 certificate named api.crt using OpenSSL?",
        options: [
            { text: "openssl x509 -in api.crt -noout -dates", correct: true },
            { text: "openssl x509 -in api.crt -noout -ttl", correct: false },
            { text: "openssl req -in api.crt -noout -dates", correct: false },
            { text: "openssl verify -dates api.crt", correct: false }
        ],
        rationale: "Passing '-noout -dates' to 'openssl x509' prints only the 'notBefore' and 'notAfter' validity timestamps."
    },
    {
        type: "SINGLE",
        text: "When Alice sends an encrypted file to Bob using GNU Privacy Guard (GPG) asymmetric encryption, which key does Alice use to encrypt the file, and which key does Bob use to decrypt it?",
        options: [
            { text: "Alice encrypts with Bob's public key; Bob decrypts with Bob's private key", correct: true },
            { text: "Alice encrypts with Alice's private key; Bob decrypts with Alice's public key", correct: false },
            { text: "Alice encrypts with Alice's public key; Bob decrypts with Bob's public key", correct: false },
            { text: "Alice encrypts with Bob's private key; Bob decrypts with Alice's private key", correct: false }
        ],
        rationale: "Asymmetric encryption for confidentiality uses the recipient's public key to encrypt data so that only the recipient holding the corresponding private key can decrypt it."
    },
    {
        type: "SINGLE",
        text: "When a SUSE package maintainer digitally signs a release file with GPG so anyone can verify its authenticity and integrity, which key is used to create the signature?",
        options: [
            { text: "The maintainer's private key", correct: true },
            { text: "The maintainer's public key", correct: false },
            { text: "The recipient's public key", correct: false },
            { text: "A symmetric passphrase shared via a keyserver", correct: false }
        ],
        rationale: "Digital signatures are generated using the signer's private key. Anyone possessing the signer's public key can mathematically verify that the file was signed by that key and has not been altered."
    },
    {
        type: "SINGLE",
        text: "Which GPG command starts an interactive prompt allowing you to choose the key algorithm, key size, expiration period, and user ID details when creating a new keypair?",
        options: [
            { text: "gpg --full-generate-key", correct: true },
            { text: "gpg --create-pair", correct: false },
            { text: "gpg --init-keyring", correct: false },
            { text: "gpg --new-secret", correct: false }
        ],
        rationale: "In modern GnuPG (GPG 2.x on SLES 15), 'gpg --full-generate-key' provides full control over key type, bit length, expiration date, and identity attributes, whereas '--generate-key' uses streamlined defaults."
    },
    {
        type: "SINGLE",
        text: "You want to export your GPG public key in plain ASCII text format so it can be pasted into an email or web page. Which command should you run?",
        options: [
            { text: "gpg --armor --export alice@example.com", correct: true },
            { text: "gpg --text --dump alice@example.com", correct: false },
            { text: "gpg --export-secret-keys alice@example.com", correct: false },
            { text: "gpg --list-keys --armor alice@example.com", correct: false }
        ],
        rationale: "The '--armor' (or '-a') flag encodes GPG output in ASCII-armored Base64 text, and '--export' outputs the public key block."
    },
    {
        type: "SINGLE",
        text: "Why should a GPG user generate a revocation certificate immediately after creating a new GPG keypair?",
        options: [
            { text: "To be able to publicly invalidate the key if the private key is lost, forgotten, or compromised in the future", correct: true },
            { text: "Because GPG refuses to sign or encrypt files until a revocation certificate is imported", correct: false },
            { text: "To automatically renew the key expiration date every 12 months", correct: false },
            { text: "To convert an RSA keypair into an elliptic-curve keypair", correct: false }
        ],
        rationale: "Generating a revocation certificate requires the private key and passphrase. Creating and storing it securely offline right away ensures you can still revoke your public key if you later lose access to the private key."
    },
    {
        type: "SINGLE",
        text: "Which GPG command creates a separate detached signature file (release.tar.gz.sig) for an archive named release.tar.gz without modifying or embedding the original archive?",
        options: [
            { text: "gpg --detach-sign release.tar.gz", correct: true },
            { text: "gpg --clearsign release.tar.gz", correct: false },
            { text: "gpg --sign release.tar.gz", correct: false },
            { text: "gpg --encrypt --sign release.tar.gz", correct: false }
        ],
        rationale: "The '--detach-sign' (or '-b') option creates a standalone signature file (.sig or .asc with -a), which is standard for binary archives and software packages."
    },
    {
        type: "SINGLE",
        text: "You downloaded a binary tarball (app.tar.xz) and its detached GPG signature (app.tar.xz.asc), and you have already imported the vendor's public key. Which command verifies the signature?",
        options: [
            { text: "gpg --verify app.tar.xz.asc app.tar.xz", correct: true },
            { text: "gpg --check-sig app.tar.xz", correct: false },
            { text: "gpg --decrypt --verify app.tar.xz.asc", correct: false },
            { text: "gpg --validate app.tar.xz app.tar.xz.asc", correct: false }
        ],
        rationale: "The 'gpg --verify <signature_file> <data_file>' command validates a detached signature against the target file using the signer's public key in your keyring."
    },
    {
        type: "SINGLE",
        text: "Which GPG command encrypts a local file (notes.txt) using only a shared symmetric passphrase without requiring any public or private keypair?",
        options: [
            { text: "gpg --symmetric notes.txt", correct: true },
            { text: "gpg --encrypt notes.txt", correct: false },
            { text: "gpg --clearsign notes.txt", correct: false },
            { text: "gpg --passphrase-only notes.txt", correct: false }
        ],
        rationale: "The '--symmetric' (or '-c') flag instructs GPG to encrypt the file with a symmetric cipher derived from a user-supplied passphrase."
    },
    {
        type: "SINGLE",
        text: "In the GPG Web of Trust model, what does signing another user's public key (gpg --sign-key) signify?",
        options: [
            { text: "You have verified that the public key fingerprint genuinely belongs to the person named in its User ID", correct: true },
            { text: "You are granting that user administrative access to your private key", correct: false },
            { text: "You are revoking that user's previous subkeys on public keyservers", correct: false },
            { text: "You are converting their key into a trusted X.509 Root CA certificate", correct: false }
        ],
        rationale: "Key signing is the foundation of the decentralized Web of Trust: by signing someone's public key, you cryptographically attest that you verified their identity and key fingerprint."
    },
    {
        type: "SINGLE",
        text: "What is the difference between 'key validity' and 'ownertrust' in the GPG Web of Trust?",
        options: [
            { text: "Key validity indicates confidence that a key belongs to its claimed owner, whereas ownertrust indicates how much you trust that owner to verify and sign third-party keys", correct: true },
            { text: "Key validity checks if a passphrase is strong, whereas ownertrust checks if the key has expired", correct: false },
            { text: "Key validity applies only to secret keys, whereas ownertrust applies only to symmetric files", correct: false },
            { text: "They are identical terms used interchangeably in gpg --list-keys", correct: false }
        ],
        rationale: "Trusting a key's authenticity (validity) is distinct from trusting its owner's judgment when certifying other people's keys (ownertrust: unknown, never, marginal, full, ultimate)."
    },
    {
        type: "SINGLE",
        text: "Which GPG command displays all private (secret) keys stored in your current user's keyring along with their key IDs and subkeys?",
        options: [
            { text: "gpg --list-secret-keys", correct: true },
            { text: "gpg --list-keys", correct: false },
            { text: "gpg --show-private", correct: false },
            { text: "gpg --export-secret-keys", correct: false }
        ],
        rationale: "The 'gpg --list-secret-keys' (or '-K') command lists all secret keys available in the user's ~/.gnupg/ keyring."
    },
    {
        type: "SINGLE",
        text: "Which GPG command downloads a colleague's public key directly from a specified OpenPGP keyserver using its key ID or fingerprint?",
        options: [
            { text: "gpg --keyserver hkps://keys.openpgp.org --recv-keys <KEY_ID>", correct: true },
            { text: "gpg --keyserver hkps://keys.openpgp.org --send-keys <KEY_ID>", correct: false },
            { text: "gpg --import-server hkps://keys.openpgp.org <KEY_ID>", correct: false },
            { text: "gpg --fetch-public <KEY_ID>", correct: false }
        ],
        rationale: "The '--recv-keys' option retrieves one or more public keys from the specified keyserver and imports them into the local keyring."
    },
    {
        type: "SINGLE",
        text: "What directory permissions should be maintained on a user's ~/.gnupg directory to prevent GPG from issuing unsafe permission warnings or refusing operations?",
        options: [
            { text: "0700 (rwx------)", correct: true },
            { text: "0755 (rwxr-xr-x)", correct: false },
            { text: "0644 (rw-r--r--)", correct: false },
            { text: "0770 (rwxrwx---)", correct: false }
        ],
        rationale: "GPG requires ~/.gnupg to be accessible exclusively by its owner (mode 0700) to protect secret key material, trust databases, and agent sockets."
    },
    {
        type: "MULTI",
        text: "Which three components are typically defined inside a TLS 1.2 cipher suite name such as TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384? (Select 3 options)",
        options: [
            { text: "Key exchange algorithm (ECDHE)", correct: true },
            { text: "Authentication algorithm (RSA)", correct: true },
            { text: "Bulk symmetric encryption algorithm and mode (AES_256_GCM)", correct: true },
            { text: "DNS resolver timeout interval", correct: false },
            { text: "TCP congestion control algorithm", correct: false }
        ],
        rationale: "A TLS 1.2 cipher suite specifies the key exchange mechanism, peer authentication algorithm, symmetric bulk encryption cipher/mode, and hash/PRF function."
    },
    {
        type: "MULTI",
        text: "Which two cryptographic algorithms provide asymmetric (public-key) cryptography rather than symmetric encryption? (Select 2 options)",
        options: [
            { text: "RSA", correct: true },
            { text: "ECDSA", correct: true },
            { text: "AES-256", correct: false },
            { text: "ChaCha20", correct: false }
        ],
        rationale: "RSA and ECDSA (Elliptic Curve Digital Signature Algorithm) are asymmetric public-key algorithms, whereas AES-256 and ChaCha20 are symmetric ciphers."
    },
    {
        type: "MULTI",
        text: "Which two statements accurately describe PEM and DER certificate file formats? (Select 2 options)",
        options: [
            { text: "PEM files are Base64-encoded ASCII text delimited by BEGIN and END header lines", correct: true },
            { text: "DER files store certificate data in compact raw binary format", correct: true },
            { text: "DER files can contain multiple concatenated certificates and private keys in a single plain-text file", correct: false },
            { text: "PEM files can only be read by Windows servers and are unsupported by OpenSSL on Linux", correct: false }
        ],
        rationale: "PEM is Base64-encoded ASCII text commonly used on Linux/OpenSSL and supports concatenating certificate chains. DER is the raw binary ASN.1 encoding."
    },
    {
        type: "MULTI",
        text: "Which two items are included inside a Certificate Signing Request (CSR) submitted to a Certificate Authority? (Select 2 options)",
        options: [
            { text: "The applicant's public key and Subject/SAN identity details", correct: true },
            { text: "A digital signature created with the applicant's private key proving possession of that key", correct: true },
            { text: "The applicant's raw private key so the CA can back it up", correct: false },
            { text: "The Root CA's expiration timestamp", correct: false }
        ],
        rationale: "A CSR contains the public key, identity attributes (Subject/SAN), and a self-signature made with the corresponding private key. The private key itself is never included in a CSR."
    },
    {
        type: "MULTI",
        text: "Which two OpenSSL commands can be used to generate a new private key? (Select 2 options)",
        options: [
            { text: "openssl genpkey -algorithm RSA -out key.pem", correct: true },
            { text: "openssl genrsa -out key.pem 4096", correct: true },
            { text: "openssl verify -newkey key.pem", correct: false },
            { text: "openssl dgst -genkey key.pem", correct: false }
        ],
        rationale: "'openssl genpkey' is the modern algorithm-agnostic private key generator (supporting RSA, EC, Ed25519), while 'openssl genrsa' specifically generates RSA private keys."
    },
    {
        type: "MULTI",
        text: "When encrypting a file named report.pdf for recipient bob@example.com in ASCII-armored format using GPG, which two flags are required in the gpg command? (Select 2 options)",
        options: [
            { text: "--encrypt (or -e)", correct: true },
            { text: "--armor (or -a)", correct: true },
            { text: "--clearsign", correct: false },
            { text: "--gen-revoke", correct: false }
        ],
        rationale: "Using 'gpg -e -a -r bob@example.com report.pdf' encrypts the file for the specified recipient (-r) and outputs an ASCII-armored (.asc) file."
    },
    {
        type: "MULTI",
        text: "Which three signing modes are supported by GPG for signing text messages or binary files? (Select 3 options)",
        options: [
            { text: "Standard compressed binary signature (--sign / -s)", correct: true },
            { text: "Cleartext inline signature preserving readable text (--clearsign)", correct: true },
            { text: "Detached signature stored in a separate file (--detach-sign / -b)", correct: true },
            { text: "Symmetric-only signature without a keypair (--sym-sign)", correct: false },
            { text: "X.509 CRL signature (--crl-sign)", correct: false }
        ],
        rationale: "GPG provides three signing styles: '--sign' (compressed binary), '--clearsign' (human-readable text with ASCII signature block), and '--detach-sign' (separate signature file)."
    },
    {
        type: "MULTI",
        text: "Which two actions are required to formally revoke a compromised GPG key and inform other users who downloaded it from a keyserver? (Select 2 options)",
        options: [
            { text: "Import the previously generated revocation certificate into your local GPG keyring", correct: true },
            { text: "Publish the updated revoked public key to the keyserver using gpg --send-keys", correct: true },
            { text: "Delete ~/.gnupg/pubring.kbx so the keyserver automatically expires the key", correct: false },
            { text: "Run update-ca-certificates on your local SLES 15 host", correct: false }
        ],
        rationale: "Revoking a GPG key requires importing the revocation certificate into your keyring (which attaches the revocation signature to the public key) and then uploading the revoked public key to keyservers."
    },
    {
        type: "MULTI",
        text: "Which two GPG commands allow you to inspect a key's full cryptographic fingerprint before verifying it out-of-band with its owner? (Select 2 options)",
        options: [
            { text: "gpg --fingerprint <user_id>", correct: true },
            { text: "gpg --list-keys --with-fingerprint <user_id>", correct: true },
            { text: "gpg --export-fingerprint <user_id>", correct: false },
            { text: "gpg --show-hash <user_id>", correct: false }
        ],
        rationale: "Both 'gpg --fingerprint' and 'gpg --list-keys --with-fingerprint' print the full hexadecimal fingerprint of the specified public key for out-of-band identity verification."
    },
    {
        type: "MULTI",
        text: "Which two mechanisms are used in TLS/PKI to check whether an X.509 certificate has been revoked prior to its natural expiration date? (Select 2 options)",
        options: [
            { text: "Certificate Revocation List (CRL)", correct: true },
            { text: "Online Certificate Status Protocol (OCSP)", correct: true },
            { text: "Server Name Indication (SNI)", correct: false },
            { text: "Diffie-Hellman Ephemeral (DHE)", correct: false }
        ],
        rationale: "CRLs (periodic signed lists of revoked serial numbers) and OCSP (real-time status queries or stapled responses) are the two standard X.509 revocation mechanisms."
    },
    {
        type: "FILL",
        text: "Enter the absolute directory path on SLES 15 where administrators place local trusted CA anchor certificates before running update-ca-certificates:",
        answer: "/etc/pki/trust/anchors",
        validAnswers: ["/etc/pki/trust/anchors", "/etc/pki/trust/anchors/"],
        rationale: "SLES 15 uses '/etc/pki/trust/anchors/' as the canonical location for locally added trusted CA root and intermediate certificates."
    },
    {
        type: "FILL",
        text: "Enter the exact OpenSSL subcommand used to test and diagnose live TLS/SSL server connections from the command line:",
        answer: "s_client",
        validAnswers: ["s_client", "openssl s_client"],
        rationale: "The 'openssl s_client' subcommand connects to a remote TLS/SSL service and prints certificate chains, negotiated protocol versions, and cipher suites."
    },
    {
        type: "FILL",
        text: "Enter the exact OpenSSL command flag added to 'openssl req -newkey rsa:4096' to create a self-signed X.509 certificate instead of a CSR:",
        answer: "-x509",
        validAnswers: ["-x509", "x509"],
        rationale: "Adding '-x509' to 'openssl req' outputs a self-signed X.509 certificate rather than a Certificate Signing Request."
    },
    {
        type: "FILL",
        text: "Enter the exact GPG command option used to generate a revocation certificate for an existing keypair:",
        answer: "--gen-revoke",
        validAnswers: ["--gen-revoke", "gpg --gen-revoke", "--generate-revocation"],
        rationale: "The 'gpg --gen-revoke <key_id>' command creates an ASCII-armored revocation certificate that should be backed up securely offline."
    },
    {
        type: "FILL",
        text: "Enter the exact GPG command option used to import a colleague's public key file (for example, bob.asc) into your local keyring:",
        answer: "--import",
        validAnswers: ["--import", "gpg --import"],
        rationale: "The 'gpg --import <file>' command adds public keys, secret keys, or revocation certificates into the local GPG keyring."
    },
    {
        type: "FILL",
        text: "Enter the default hidden directory inside a user's home directory where GnuPG stores keyrings, trust databases, and configuration files:",
        answer: "~/.gnupg",
        validAnswers: ["~/.gnupg", "~/.gnupg/", ".gnupg", "$HOME/.gnupg"],
        rationale: "GnuPG stores all per-user keyrings (pubring.kbx), private keys (private-keys-v1.d/), trustdb.gpg, and gpg.conf inside '~/.gnupg/'."
    },
    {
        type: "FILL",
        text: "Enter the exact OpenSSL subcommand used to compute cryptographic file hashes such as SHA-256 or SHA-512:",
        answer: "dgst",
        validAnswers: ["dgst", "openssl dgst"],
        rationale: "The 'openssl dgst' subcommand computes cryptographic message digests (such as -sha256 or -sha512) and can also create/verify raw signatures."
    },
    {
        type: "ORDER",
        text: "Place the core phases of a standard TLS handshake between a client and an HTTPS server in the correct chronological order:",
        items: [
            "Client sends ClientHello with supported TLS versions, cipher suites, and SNI",
            "Server responds with ServerHello, selected cipher suite, and its X.509 certificate chain",
            "Client validates the server certificate chain against trusted CAs and completes key exchange",
            "Both peers derive symmetric session keys, exchange Finished messages, and begin encrypted application traffic"
        ],
        correct: [
            "Client sends ClientHello with supported TLS versions, cipher suites, and SNI",
            "Server responds with ServerHello, selected cipher suite, and its X.509 certificate chain",
            "Client validates the server certificate chain against trusted CAs and completes key exchange",
            "Both peers derive symmetric session keys, exchange Finished messages, and begin encrypted application traffic"
        ],
        rationale: "A TLS handshake starts with ClientHello, followed by ServerHello and certificate delivery, client verification and key agreement, and finally Finished messages transitioning to symmetric encrypted data."
    },
    {
        type: "ORDER",
        text: "Place the steps to obtain and install a CA-signed TLS certificate for a SLES 15 web server in the correct order:",
        items: [
            "Generate a strong private key and restrict its permissions to 0600",
            "Create a Certificate Signing Request (CSR) containing the server CN and SAN entries",
            "Submit the CSR to the Certificate Authority and receive the signed server certificate and intermediate chain",
            "Configure the web server to use the private key and certificate chain, then verify with openssl s_client"
        ],
        correct: [
            "Generate a strong private key and restrict its permissions to 0600",
            "Create a Certificate Signing Request (CSR) containing the server CN and SAN entries",
            "Submit the CSR to the Certificate Authority and receive the signed server certificate and intermediate chain",
            "Configure the web server to use the private key and certificate chain, then verify with openssl s_client"
        ],
        rationale: "You first generate and secure the private key, build a CSR from it, have the CA sign the CSR, and finally deploy and test the certificate chain on the server."
    },
    {
        type: "ORDER",
        text: "Place the steps to trust a new internal Root CA certificate system-wide on SLES 15 in the correct order:",
        items: [
            "Obtain the internal Root CA certificate in PEM format and verify its fingerprint",
            "Copy the CA certificate file into /etc/pki/trust/anchors/",
            "Run update-ca-certificates as root to rebuild the system trust bundles",
            "Verify trust by connecting to an internal HTTPS service with curl or openssl s_client"
        ],
        correct: [
            "Obtain the internal Root CA certificate in PEM format and verify its fingerprint",
            "Copy the CA certificate file into /etc/pki/trust/anchors/",
            "Run update-ca-certificates as root to rebuild the system trust bundles",
            "Verify trust by connecting to an internal HTTPS service with curl or openssl s_client"
        ],
        rationale: "Adding a trusted CA on SLES 15 involves verifying the PEM file, placing it in /etc/pki/trust/anchors/, running update-ca-certificates, and testing TLS verification."
    },
    {
        type: "ORDER",
        text: "Place the steps to establish a new GPG identity and participate in the Web of Trust in the correct order:",
        items: [
            "Generate a new keypair using gpg --full-generate-key with a strong passphrase",
            "Create a revocation certificate with gpg --gen-revoke and store it securely offline",
            "Export your public key in ASCII armor or publish it to a keyserver with gpg --send-keys",
            "Verify a colleague's key fingerprint out-of-band and certify it using gpg --sign-key"
        ],
        correct: [
            "Generate a new keypair using gpg --full-generate-key with a strong passphrase",
            "Create a revocation certificate with gpg --gen-revoke and store it securely offline",
            "Export your public key in ASCII armor or publish it to a keyserver with gpg --send-keys",
            "Verify a colleague's key fingerprint out-of-band and certify it using gpg --sign-key"
        ],
        rationale: "Best practice is to generate the keypair, immediately create an offline revocation certificate, distribute the public key, and sign verified peers' keys."
    },
    {
        type: "MATCHING",
        text: "Match each OpenSSL subcommand with its primary administrative task:",
        pairs: [
            { term: "openssl req", def: "Creates and inspects Certificate Signing Requests and self-signed certificates" },
            { term: "openssl x509", def: "Displays, converts, and signs X.509 digital certificates" },
            { term: "openssl s_client", def: "Connects to remote TLS services to inspect handshakes and certificate chains" },
            { term: "openssl pkcs12", def: "Bundles or extracts certificates and private keys in encrypted P12 containers" }
        ],
        rationale: "Each OpenSSL subcommand handles a specific PKI workflow: req (CSRs), x509 (certificates), s_client (live TLS testing), and pkcs12 (bundled containers)."
    },
    {
        type: "MATCHING",
        text: "Match each GPG command option with its exact operation:",
        pairs: [
            { term: "--encrypt (-e)", def: "Encrypts data using one or more recipients public keys" },
            { term: "--symmetric (-c)", def: "Encrypts data using only a shared passphrase without asymmetric keys" },
            { term: "--detach-sign (-b)", def: "Produces a separate signature file without modifying the original file" },
            { term: "--clearsign", def: "Wraps plain readable text with an inline ASCII digital signature" }
        ],
        rationale: "GPG supports asymmetric encryption (-e), passphrase-only symmetric encryption (-c), detached signatures (-b), and inline cleartext signatures (--clearsign)."
    },
    {
        type: "MATCHING",
        text: "Match each certificate or key file format with its defining characteristic:",
        pairs: [
            { term: "PEM", def: "Base64-encoded ASCII text with BEGIN and END header boundaries" },
            { term: "DER", def: "Raw binary ASN.1 encoding commonly used in Java and Windows environments" },
            { term: "PKCS#12 (.p12)", def: "Password-protected binary archive holding certificate, chain, and private key" },
            { term: "CSR (.csr)", def: "Unsigned identity and public key request submitted to a Certificate Authority" }
        ],
        rationale: "Understanding PEM, DER, PKCS#12, and CSR formats is essential for deploying and converting TLS assets across Linux and enterprise platforms."
    },
    {
        type: "MATCHING",
        text: "Match each cryptographic concept with its primary security guarantee:",
        pairs: [
            { term: "Confidentiality", def: "Ensures encrypted data can only be read by authorized key holders" },
            { term: "Integrity", def: "Detects any unauthorized modification of data via cryptographic hashes" },
            { term: "Authentication", def: "Proves the identity of a server or signer through digital certificates or signatures" },
            { term: "Perfect Forward Secrecy", def: "Protects past recorded sessions even if the server long-term private key is later compromised" }
        ],
        rationale: "Modern TLS and GPG combine confidentiality, integrity, authentication, and ephemeral key exchange (Perfect Forward Secrecy) to secure enterprise communications."
    }
]);
