// =============================================================================
// SECTION 2: RANCHER INSTALLATION, HELM & HIGH AVAILABILITY
// =============================================================================
// [Topic Overview]
// This section covers High-Availability SUSE Rancher Prime installation on RKE2
// and K3s using Helm, TLS certificate strategies, air-gapped deployments,
// single-node Docker testing setups, upgrades, and the support matrix.
// -----------------------------------------------------------------------------
//
// High-Availability Helm Installation
//    ├─ RKE2/K3s Local Cluster Prerequisites & Load Balancer Configuration
//    ├─ Helm Chart Repositories (rancher-prime, rancher-stable, rancher-latest)
//    └─ Core Helm Values (hostname, bootstrapPassword, replicas, cattle-system)
//
// TLS Certificate Management
//    ├─ Rancher-Generated Self-Signed & Let's Encrypt (with cert-manager)
//    ├─ Bring Your Own Certificates (tls-rancher-ingress, tls-ca, privateCA)
//    └─ External Load Balancer TLS Termination (tls=external)
//
// Air-Gapped & Offline Installations
//    ├─ Image Mirroring (rancher-images.txt, save/load scripts, registries.yaml)
//    └─ Offline Helm Parameters (rancherImage, systemDefaultRegistry, bundled charts)
//
// Single-Node Docker, Upgrades & Support Matrix
//    ├─ Single-Node Docker (Dev/Test Only & Persistent /var/lib/rancher)
//    └─ Safe Rancher Upgrades, Pre-Upgrade Backups & K8s Version Matrix
//
// =============================================================================
window.loadTopic("Rancher Installation, Helm & High Availability", [
    // =========================================================================
    // SINGLE CHOICE (35 Questions)
    // =========================================================================
    {
        type: "SINGLE",
        text: "What is the recommended installation method for deploying SUSE Rancher Prime in a production environment?",
        options: [
            { text: "A High-Availability Helm chart installation on a dedicated 3-node (or more) RKE2 or K3s Kubernetes cluster.", correct: true },
            { text: "A single-node Docker container running on a developer workstation with a local bind mount.", correct: false },
            { text: "Installing Rancher RPM packages directly onto a bare-metal SLES 15 server without Kubernetes.", correct: false },
            { text: "Deploying Rancher inside the same cluster that runs all production customer databases and web applications.", correct: false }
        ],
        rationale: "SUSE supports production Rancher deployments exclusively as a High-Availability Helm installation on a dedicated local Kubernetes cluster (such as RKE2 or K3s) with at least three server nodes for etcd quorum."
    },
    {
        type: "SINGLE",
        text: "Which Helm repository URL provides the enterprise-supported SUSE Rancher Prime server charts?",
        options: [
            { text: "https://charts.rancher.com/server-charts/prime", correct: true },
            { text: "https://releases.rancher.com/server-charts/alpha", correct: false },
            { text: "https://charts.suse.com/rancher-docker/dev", correct: false },
            { text: "https://github.com/rancher/rancher-nightly", correct: false }
        ],
        rationale: "SUSE Rancher Prime customers use the 'rancher-prime' Helm repository at https://charts.rancher.com/server-charts/prime, whereas community users typically use 'rancher-stable' at https://releases.rancher.com/server-charts/stable."
    },
    {
        type: "SINGLE",
        text: "When installing Rancher via Helm, what is the default value of the 'replicas' parameter in the Rancher chart?",
        options: [
            { text: "3", correct: true },
            { text: "1", correct: false },
            { text: "5", correct: false },
            { text: "0", correct: false }
        ],
        rationale: "The Rancher Helm chart defaults to 'replicas=3' to provide High Availability across a 3-node local Kubernetes cluster."
    },
    {
        type: "SINGLE",
        text: "Which Helm parameter specifies the Fully Qualified Domain Name (FQDN) that users and downstream cluster agents use to access the Rancher Server?",
        options: [
            { text: "hostname", correct: true },
            { text: "serverUrl", correct: false },
            { text: "rancherDomain", correct: false },
            { text: "ingressFqdn", correct: false }
        ],
        rationale: "The mandatory '--set hostname=rancher.example.com' Helm value configures the Ingress host rule and sets the primary server-url used by users and downstream cattle-cluster-agent connections."
    },
    {
        type: "SINGLE",
        text: "During a fresh Rancher installation via Helm, what is the purpose of the '--set bootstrapPassword=<password>' parameter?",
        options: [
            { text: "It sets the initial password for the built-in 'admin' user on first login instead of generating a random password.", correct: true },
            { text: "It sets the root SSH password for all RKE2 server nodes in the local cluster.", correct: false },
            { text: "It encrypts the etcd snapshot storage bucket in Amazon S3.", correct: false },
            { text: "It configures the TLS private key passphrase for cert-manager.", correct: false }
        ],
        rationale: "The bootstrapPassword value defines the initial admin password used to sign in to the Rancher UI for the first time. If omitted, Rancher generates a random bootstrap password stored in the bootstrap-secret Secret in cattle-system."
    },
    {
        type: "SINGLE",
        text: "If you install Rancher without specifying '--set bootstrapPassword', how can you retrieve the auto-generated initial admin password?",
        options: [
            { text: "By decoding the 'bootstrapPassword' key from the 'bootstrap-secret' Kubernetes Secret in the cattle-system namespace.", correct: true },
            { text: "By reading /etc/rancher/rke2/admin-password.txt on the first worker node.", correct: false },
            { text: "By running 'helm password get rancher -n cattle-system'.", correct: false },
            { text: "By logging in with the default password 'admin' and leaving the username blank.", correct: false }
        ],
        rationale: "Rancher stores the randomly generated bootstrap password in the Secret named 'bootstrap-secret' inside the cattle-system namespace (retrievable via kubectl get secret --namespace cattle-system bootstrap-secret -o go-template='{{.data.bootstrapPassword|base64decode}}')."
    },
    {
        type: "SINGLE",
        text: "Which third-party Kubernetes add-on MUST be installed in the local cluster BEFORE installing Rancher when using either Rancher-generated self-signed certificates or Let's Encrypt certificates?",
        options: [
            { text: "cert-manager", correct: true },
            { text: "external-dns", correct: false },
            { text: "metallb", correct: false },
            { text: "vault-agent-injector", correct: false }
        ],
        rationale: "Both 'ingress.tls.source=rancher' (default) and 'ingress.tls.source=letsEncrypt' rely on cert-manager to issue, sign, and renew the TLS certificate used by the Rancher Ingress."
    },
    {
        type: "SINGLE",
        text: "When installing cert-manager via Helm prior to a Rancher installation, what happens if you forget to install the cert-manager Custom Resource Definitions (CRDs)?",
        options: [
            { text: "The Rancher Helm installation will fail when attempting to create Issuer and Certificate custom resources.", correct: true },
            { text: "Rancher will automatically fall back to unencrypted HTTP on port 80.", correct: false },
            { text: "Kubernetes will automatically download the missing CRDs from Docker Hub.", correct: false },
            { text: "Rancher will disable TLS and switch to SSH tunneling for the UI.", correct: false }
        ],
        rationale: "Rancher's chart creates cert-manager Issuer and Certificate objects when ingress.tls.source is 'rancher' or 'letsEncrypt'. Without cert-manager CRDs installed (via --set crds.enabled=true / --set installCRDs=true or kubectl apply), Helm fails with unknown resource errors."
    },
    {
        type: "SINGLE",
        text: "You are installing Rancher using your organization's existing TLS certificate signed by a trusted public Certificate Authority. Which Helm value should you set for 'ingress.tls.source'?",
        options: [
            { text: "secret", correct: true },
            { text: "rancher", correct: false },
            { text: "letsEncrypt", correct: false },
            { text: "publicCA", correct: false }
        ],
        rationale: "Setting '--set ingress.tls.source=secret' instructs Rancher to use a pre-created Kubernetes TLS Secret (tls-rancher-ingress) instead of requesting a certificate through cert-manager."
    },
    {
        type: "SINGLE",
        text: "When configuring Rancher with 'ingress.tls.source=secret', is cert-manager required on the local Kubernetes cluster?",
        options: [
            { text: "No, cert-manager is not required because you manage and provide the TLS Secret manually.", correct: true },
            { text: "Yes, cert-manager is always mandatory for every Rancher installation regardless of TLS source.", correct: false },
            { text: "Yes, cert-manager is required solely to validate the bootstrapPassword.", correct: false },
            { text: "No, but only if you disable HTTPS completely on the Ingress Controller.", correct: false }
        ],
        rationale: "When bringing your own certificates via 'ingress.tls.source=secret', Rancher reads the certificate and key directly from the tls-rancher-ingress Secret, eliminating the dependency on cert-manager."
    },
    {
        type: "SINGLE",
        text: "When using 'ingress.tls.source=secret' with a certificate signed by an internal corporate (private) Certificate Authority, what additional Kubernetes Secret and Helm flag are required?",
        options: [
            { text: "Create a generic Secret named 'tls-ca' (with key 'cacerts.pem') in cattle-system and set '--set privateCA=true'.", correct: true },
            { text: "Create a ConfigMap named 'rancher-root-ca' in kube-system and set '--set skipTlsVerify=true'.", correct: false },
            { text: "Mount the CA certificate into /etc/ssl/certs on every downstream worker node and set '--set ingress.tls.source=rancher'.", correct: false },
            { text: "Store the private CA key inside the 'bootstrap-secret' Secret and set '--set letsEncrypt.environment=staging'.", correct: false }
        ],
        rationale: "Rancher must distribute the private CA certificate to downstream cattle-cluster-agent pods so they trust Rancher's TLS certificate. Creating the 'tls-ca' Secret containing 'cacerts.pem' and passing '--set privateCA=true' enables this trust chain."
    },
    {
        type: "SINGLE",
        text: "What exact filename/key MUST be used inside the 'tls-ca' Secret in the cattle-system namespace when configuring a private CA for Rancher?",
        options: [
            { text: "cacerts.pem", correct: true },
            { text: "ca.crt", correct: false },
            { text: "root-ca.cer", correct: false },
            { text: "tls.pem", correct: false }
        ],
        rationale: "Rancher mounts the 'tls-ca' Secret looking specifically for the key 'cacerts.pem' (e.g., kubectl -n cattle-system create secret generic tls-ca --from-file=cacerts.pem=./cacerts.pem)."
    },
    {
        type: "SINGLE",
        text: "Which prerequisite must be met to successfully issue a production TLS certificate using Let's Encrypt ('ingress.tls.source=letsEncrypt') with default HTTP-01 validation?",
        options: [
            { text: "The Rancher FQDN must resolve publicly in DNS and TCP port 80 must be reachable from the internet so Let's Encrypt can validate domain ownership.", correct: true },
            { text: "The cluster must be completely air-gapped with no internet connectivity.", correct: false },
            { text: "You must manually upload a private CA certificate to the tls-ca Secret.", correct: false },
            { text: "TCP port 2379 must be exposed publicly on the load balancer.", correct: false }
        ],
        rationale: "Let's Encrypt HTTP-01 challenges require public DNS resolution for the hostname and inbound HTTP access on TCP port 80 from Let's Encrypt validation servers."
    },
    {
        type: "SINGLE",
        text: "When configuring an external Layer 7 load balancer (such as an enterprise F5 or AWS ALB) to terminate TLS in front of Rancher, which Helm parameter tells Rancher that TLS is terminated externally?",
        options: [
            { text: "--set tls=external", correct: true },
            { text: "--set ingress.tls.source=none", correct: false },
            { text: "--set externalLbTls=enabled", correct: false },
            { text: "--set httpOnly=true", correct: false }
        ],
        rationale: "Setting '--set tls=external' configures the Rancher Ingress to accept unencrypted HTTP traffic from the external TLS-terminating load balancer while expecting proper X-Forwarded-Proto and WebSocket forwarding headers."
    },
    {
        type: "SINGLE",
        text: "Why is a Layer 4 (TCP passthrough) load balancer generally recommended over a Layer 7 load balancer in front of a High-Availability Rancher RKE2 cluster?",
        options: [
            { text: "A Layer 4 load balancer forwards raw TCP connections on ports 80 and 443 directly to the cluster's Ingress Controller without interfering with TLS termination or long-lived WebSocket tunnels.", correct: true },
            { text: "Layer 7 load balancers are completely incapable of routing HTTPS traffic on port 443.", correct: false },
            { text: "Rancher requires UDP port 53 to be terminated on the Ingress Controller.", correct: false },
            { text: "Layer 4 load balancers automatically install cert-manager inside the local cluster.", correct: false }
        ],
        rationale: "Layer 4 TCP load balancers simplify HA Rancher architecture because the Ingress Controller inside RKE2/K3s handles TLS termination and WebSocket upgrades natively without extra proxy header or idle-timeout tuning."
    },
    {
        type: "SINGLE",
        text: "In an air-gapped (offline) Rancher installation, what is the purpose of the 'rancher-images.txt' file published with each Rancher release?",
        options: [
            { text: "It lists every container image and tag required by that specific Rancher version so administrators can mirror them into a private registry.", correct: true },
            { text: "It contains the raw binary executable for the RKE2 kube-apiserver.", correct: false },
            { text: "It defines the firewall iptables rules for all downstream worker nodes.", correct: false },
            { text: "It stores the encrypted TLS private keys for the private container registry.", correct: false }
        ],
        rationale: "Each Rancher release publishes rancher-images.txt alongside helper scripts (rancher-save-images.sh and rancher-load-images.sh) so operators can pull, archive, transfer, and push all required container images to an offline registry."
    },
    {
        type: "SINGLE",
        text: "Which Helm value instructs Rancher in an air-gapped environment to pull all system and downstream agent/tooling container images from a private container registry by default?",
        options: [
            { text: "systemDefaultRegistry", correct: true },
            { text: "airgapMirrorHost", correct: false },
            { text: "privateImageRepo", correct: false },
            { text: "offlineRegistryUrl", correct: false }
        ],
        rationale: "Setting '--set systemDefaultRegistry=<REGISTRY.DOMAIN>' configures Rancher's global system-default-registry setting so system pods, agents, and managed charts pull images from the internal registry."
    },
    {
        type: "SINGLE",
        text: "When installing Rancher in an air-gapped environment via Helm, why must you pass '--set useBundledSystemChart=true'?",
        options: [
            { text: "It directs Rancher to use the system Helm charts packaged directly inside the Rancher server container image instead of attempting to clone them from GitHub over the internet.", correct: true },
            { text: "It disables the Rancher UI and enables a text-only CLI mode.", correct: false },
            { text: "It forces RKE2 to replace containerd with Docker Engine.", correct: false },
            { text: "It skips TLS certificate verification when pulling images from Docker Hub.", correct: false }
        ],
        rationale: "Without internet access, Rancher cannot fetch system charts (such as fleet, monitoring, or webhook charts) from GitHub. Enabling 'useBundledSystemChart=true' uses the charts embedded within the Rancher container image."
    },
    {
        type: "SINGLE",
        text: "Which configuration file on RKE2 nodes allows containerd to mirror public registries (such as docker.io) to a private air-gapped registry and configure custom TLS CA certificates for that registry?",
        options: [
            { text: "/etc/rancher/rke2/registries.yaml", correct: true },
            { text: "/etc/rancher/rke2/airgap-mirrors.conf", correct: false },
            { text: "/etc/docker/daemon.json", correct: false },
            { text: "/var/lib/rancher/rke2/registry-auth.ini", correct: false }
        ],
        rationale: "RKE2 (and K3s via /etc/rancher/k3s/registries.yaml) reads registries.yaml to configure containerd registry mirrors, authentication credentials, and private registry CA certificates."
    },
    {
        type: "SINGLE",
        text: "What is the official SUSE support policy regarding the single-node Docker installation of Rancher ('docker run ... rancher/rancher')?",
        options: [
            { text: "It is intended strictly for development, testing, and proof-of-concept environments and is not supported for production workloads.", correct: true },
            { text: "It is the primary recommended deployment architecture for enterprise multi-region production clusters.", correct: false },
            { text: "It automatically scales to three HA replicas across neighboring hosts using Docker Swarm.", correct: false },
            { text: "It is required as a permanent proxy in front of every RKE2 HA Rancher installation.", correct: false }
        ],
        rationale: "The single-node Docker installation embeds K3s inside a single container with no high availability or multi-node etcd redundancy. It is strictly for non-production evaluation, development, and lab testing."
    },
    {
        type: "SINGLE",
        text: "When running a single-node Docker installation of Rancher for lab testing, why should you bind-mount or attach a persistent volume to '/var/lib/rancher'?",
        options: [
            { text: "To preserve Rancher's embedded K3s datastore, certificates, and state across container upgrades and recreations.", correct: true },
            { text: "To expose the host's /etc/shadow file to downstream clusters.", correct: false },
            { text: "To allow Docker to automatically convert the container into a 3-node RKE2 cluster.", correct: false },
            { text: "Because Rancher refuses to start unless /var/lib/rancher is mounted over NFS.", correct: false }
        ],
        rationale: "Persisting /var/lib/rancher on the host or a Docker volume ensures that Rancher's internal state is retained when stopping, backing up, or upgrading the single-node Rancher container."
    },
    {
        type: "SINGLE",
        text: "Before performing a Helm upgrade of SUSE Rancher Prime to a newer minor version, what is the most critical preparatory action an administrator must take?",
        options: [
            { text: "Take a verified backup of the local cluster's etcd datastore (or a Rancher Backup Operator snapshot) and review the Rancher/Kubernetes version support matrix.", correct: true },
            { text: "Delete the cattle-system namespace so Helm can recreate all CRDs from scratch.", correct: false },
            { text: "Scale the Rancher Deployment to 0 replicas and delete all downstream cattle-cluster-agent pods.", correct: false },
            { text: "Uninstall cert-manager before running helm upgrade.", correct: false }
        ],
        rationale: "Rancher upgrades perform forward-only schema and CRD migrations in etcd. Taking a verified etcd/Rancher backup and checking the support matrix ensures you can safely recover if an upgrade encounters an issue."
    },
    {
        type: "SINGLE",
        text: "An upgrade of Rancher from v2.8.x to v2.9.x fails mid-way due to an environmental issue. Why should you NOT rely on 'helm rollback rancher' to revert to v2.8.x?",
        options: [
            { text: "Rancher upgrades modify Kubernetes CRDs and internal data schemas in etcd that are not backward-compatible; you must restore from a pre-upgrade etcd or Rancher Backup Operator snapshot.", correct: true },
            { text: "Helm v3 completely removed the 'helm rollback' subcommand from its CLI.", correct: false },
            { text: "Running 'helm rollback' automatically formats the worker node disks.", correct: false },
            { text: "Helm only tracks chart versions for cert-manager and ignores the rancher release.", correct: false }
        ],
        rationale: "Because Rancher performs irreversible controller and CRD migrations during upgrades, 'helm rollback' leaves incompatible data in etcd. Official SUSE procedure requires restoring the pre-upgrade backup."
    },
    {
        type: "SINGLE",
        text: "Which command preserves your existing Rancher Helm configuration values into a YAML file before running 'helm upgrade'?",
        options: [
            { text: "helm get values rancher -n cattle-system -o yaml > values.yaml", correct: true },
            { text: "helm export config rancher --all-namespaces > values.yaml", correct: false },
            { text: "kubectl dump helm rancher -n cattle-system > values.yaml", correct: false },
            { text: "rancher-cli values backup > values.yaml", correct: false }
        ],
        rationale: "Running 'helm get values rancher -n cattle-system -o yaml > values.yaml' extracts all user-supplied values from the current release so they can be passed cleanly with '-f values.yaml' during 'helm upgrade'."
    },
    {
        type: "SINGLE",
        text: "After executing 'helm upgrade' for Rancher in the cattle-system namespace, which command confirms that the new Rancher pods have completed their rolling update successfully?",
        options: [
            { text: "kubectl -n cattle-system rollout status deploy/rancher", correct: true },
            { text: "kubectl -n kube-system get daemonset/rancher-server", correct: false },
            { text: "helm verify-pods rancher -n cattle-system", correct: false },
            { text: "systemctl status rancher-helm.service", correct: false }
        ],
        rationale: "The 'kubectl -n cattle-system rollout status deploy/rancher' command watches the Deployment rollout until all updated Rancher replicas are Ready and available."
    },
    {
        type: "SINGLE",
        text: "When upgrading both Rancher and the local Kubernetes cluster (for example, moving to a newer Kubernetes minor version only supported by a newer Rancher release), what is the correct general order?",
        options: [
            { text: "Verify the SUSE Rancher Support Matrix, upgrade Rancher first to a version that supports both the current and target Kubernetes versions, and then upgrade Kubernetes one minor version at a time.", correct: true },
            { text: "Upgrade the local Kubernetes cluster by skipping two minor versions first, then install a fresh Rancher instance over it.", correct: false },
            { text: "Upgrade downstream worker nodes before upgrading the control plane or Rancher Server.", correct: false },
            { text: "Downgrade cert-manager to v0.10 before upgrading Kubernetes.", correct: false }
        ],
        rationale: "Rancher must always run on a Kubernetes version listed in its Support Matrix. Upgrading Rancher first to a release compatible with both current and target Kubernetes versions—and upgrading Kubernetes sequentially without skipping minor versions—prevents API deprecation breakage."
    },
    {
        type: "SINGLE",
        text: "Why must you NEVER skip minor versions when upgrading Kubernetes (for example, jumping directly from v1.27 to v1.29)?",
        options: [
            { text: "Kubernetes version skew policy only supports upgrading one minor version at a time so API migrations, etcd storage versions, and deprecations are handled safely.", correct: true },
            { text: "RKE2 binaries are only compiled for odd-numbered Kubernetes minor releases.", correct: false },
            { text: "Skipping a minor version automatically deletes all PersistentVolumes.", correct: false },
            { text: "Helm refuses to connect to any cluster running an even-numbered Kubernetes version.", correct: false }
        ],
        rationale: "Upstream Kubernetes and SUSE Rancher strictly require sequential minor upgrades (N -> N+1 -> N+2) to preserve API compatibility, storage schema conversions, and control-plane skew guarantees."
    },
    {
        type: "SINGLE",
        text: "What does setting '--set replicas=-1' in the Rancher Helm chart achieve?",
        options: [
            { text: "It configures the Rancher Deployment to match the number of schedulable nodes in the local cluster (typically used when running more or fewer than 3 nodes).", correct: true },
            { text: "It permanently scales Rancher down to zero pods for maintenance mode.", correct: false },
            { text: "It converts the Rancher Deployment into a Kubernetes CronJob.", correct: false },
            { text: "It disables High Availability and deletes the etcd cluster.", correct: false }
        ],
        rationale: "In the Rancher Helm chart, setting 'replicas=-1' instructs Rancher's pod anti-affinity and scaling logic to deploy one Rancher replica per eligible node in the local cluster."
    },
    {
        type: "SINGLE",
        text: "When deploying Rancher on a 3-node RKE2 local cluster with '--set hostname=rancher.corp.local', which DNS record must exist before installing Rancher?",
        options: [
            { text: "A DNS A (or CNAME) record resolving 'rancher.corp.local' to the IP address or hostname of the Layer 4 load balancer fronting the 3 RKE2 nodes.", correct: true },
            { text: "A DNS MX record pointing to the etcd peer port 2380.", correct: false },
            { text: "A DNS TXT record containing the base64-encoded bootstrapPassword.", correct: false },
            { text: "Three separate DNS PTR records pointing to 127.0.0.1.", correct: false }
        ],
        rationale: "Users and downstream cluster agents must resolve the Rancher hostname to the load balancer (or virtual IP) distributing TCP ports 80 and 443 across the local cluster's Ingress Controller nodes."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of the 'rancher-webhook' Deployment automatically installed in the cattle-system namespace alongside Rancher?",
        options: [
            { text: "It serves as a Kubernetes Validating and Mutating Admission Webhook that enforces Rancher security rules, RBAC validations, and resource defaults before objects are persisted in etcd.", correct: true },
            { text: "It sends Slack notifications whenever a container image is pushed to Docker Hub.", correct: false },
            { text: "It replaces kube-proxy on all downstream worker nodes.", correct: false },
            { text: "It automatically provisions bare-metal servers via PXE boot.", correct: false }
        ],
        rationale: "The rancher-webhook is a critical security and validation component that intercepts Kubernetes API requests for Rancher resources to prevent invalid configurations and privilege escalation."
    },
    {
        type: "SINGLE",
        text: "When using 'helm install' to deploy Rancher on a cluster with a custom Ingress Controller class (for example, Traefik on K3s instead of NGINX on RKE2) and Let's Encrypt, which Helm parameter specifies the Ingress class used for ACME HTTP-01 challenges?",
        options: [
            { text: "letsEncrypt.ingress.class", correct: true },
            { text: "certManager.traefik.enabled", correct: false },
            { text: "ingress.acme.provider", correct: false },
            { text: "rancher.lb.class", correct: false }
        ],
        rationale: "Setting '--set letsEncrypt.ingress.class=traefik' (or 'nginx' for RKE2) ensures cert-manager creates the temporary HTTP-01 solver Ingress using the cluster's active Ingress Controller."
    },
    {
        type: "SINGLE",
        text: "Which command retrieves the bootstrap password from a single-node Docker Rancher container named 'rancher-dev'?",
        options: [
            { text: "docker logs rancher-dev 2>&1 | grep \"Bootstrap Password:\"", correct: true },
            { text: "docker exec rancher-dev cat /etc/rancher/password", correct: false },
            { text: "docker inspect --format '{{.BootstrapPassword}}' rancher-dev", correct: false },
            { text: "kubectl get secret bootstrap-secret --docker=rancher-dev", correct: false }
        ],
        rationale: "When starting a single-node Rancher container without CATTLE_BOOTSTRAP_PASSWORD, Rancher prints the generated initial password to container logs with the prefix 'Bootstrap Password:'."
    },
    {
        type: "SINGLE",
        text: "In an air-gapped Helm installation, how do you install the Rancher Helm chart if the local cluster cannot reach https://charts.rancher.com?",
        options: [
            { text: "Download the chart tarball (.tgz) on an internet-connected workstation with 'helm fetch' or 'helm pull', transfer it to the air-gapped bastion, and install directly from the local .tgz file.", correct: true },
            { text: "Run 'helm install --offline-bypass' to download the chart over ICMP ping.", correct: false },
            { text: "Copy the Rancher Docker image into /etc/helm/charts/ and rename it to rancher.yaml.", correct: false },
            { text: "Helm cannot be used in air-gapped environments; only single-node Docker is supported.", correct: false }
        ],
        rationale: "Administrators fetch the Rancher and cert-manager chart tarballs on a connected host (helm pull rancher-prime/rancher --version <X.Y.Z>), transfer the .tgz files into the air-gapped network, and run 'helm install rancher ./rancher-<X.Y.Z>.tgz ...'."
    },
    {
        type: "SINGLE",
        text: "When rotating or replacing an expired custom TLS certificate on a Rancher deployment using 'ingress.tls.source=secret', what action is required after updating the 'tls-rancher-ingress' Secret in cattle-system?",
        options: [
            { text: "Verify the Ingress Controller picks up the updated Secret; if the CA certificate also changed, update 'tls-ca' and re-run 'helm upgrade' or update the 'cacerts' setting so downstream agents receive the new CA.", correct: true },
            { text: "Reformat all etcd disks and re-import every downstream cluster from scratch.", correct: false },
            { text: "Switch 'ingress.tls.source' to 'letsEncrypt' temporarily for 24 hours.", correct: false },
            { text: "Delete the local cluster's kube-apiserver static pod manifest.", correct: false }
        ],
        rationale: "Updating tls-rancher-ingress refreshes the leaf certificate served by the Ingress Controller. If the signing private CA also changed, updating tls-ca and triggering Rancher's CA sync ensures downstream cluster agents trust the new certificate chain."
    },
    {
        type: "SINGLE",
        text: "Which command updates the local Helm repository cache so 'helm search repo rancher-prime/rancher --versions' displays newly released SUSE Rancher Prime versions?",
        options: [
            { text: "helm repo update", correct: true },
            { text: "helm chart refresh --all", correct: false },
            { text: "helm sync rancher-prime", correct: false },
            { text: "kubectl rollout refresh helm/rancher-prime", correct: false }
        ],
        rationale: "Running 'helm repo update' fetches the latest index.yaml metadata from all configured Helm repositories."
    },

    // =========================================================================
    // MULTIPLE CHOICE (11 Questions)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which of the following are valid values for the 'ingress.tls.source' Helm parameter when installing SUSE Rancher? (Select 3 options)",
        options: [
            { text: "rancher", correct: true },
            { text: "letsEncrypt", correct: true },
            { text: "secret", correct: true },
            { text: "selfSignedStatic", correct: false },
            { text: "opensslLocal", correct: false }
        ],
        rationale: "Rancher supports three native Ingress TLS sources: 'rancher' (Rancher-generated self-signed via cert-manager), 'letsEncrypt' (ACME via cert-manager), and 'secret' (Bring Your Own Certificate via tls-rancher-ingress Secret)."
    },
    {
        type: "MULTI",
        text: "Which prerequisites must be in place before executing 'helm install rancher' for a High-Availability production deployment on RKE2? (Select 3 options)",
        options: [
            { text: "A healthy 3-node (or more) RKE2 local Kubernetes cluster with kubectl and Helm configured", correct: true },
            { text: "A DNS record pointing the Rancher FQDN to a load balancer forwarding TCP ports 80 and 443 to the RKE2 nodes", correct: true },
            { text: "The 'cattle-system' namespace created in the local cluster (or '--create-namespace' passed to Helm)", correct: true },
            { text: "Docker Engine installed and running on all RKE2 nodes", correct: false },
            { text: "At least one downstream EKS cluster already created", correct: false }
        ],
        rationale: "HA Rancher on RKE2 requires a healthy local RKE2 cluster, DNS + load balancer forwarding ports 80/443, and the cattle-system namespace. RKE2 uses containerd, not Docker."
    },
    {
        type: "MULTI",
        text: "Which Helm parameters are specifically required when installing Rancher in an air-gapped environment with a private container registry? (Select 3 options)",
        options: [
            { text: "--set rancherImage=<REGISTRY>/rancher/rancher", correct: true },
            { text: "--set systemDefaultRegistry=<REGISTRY>", correct: true },
            { text: "--set useBundledSystemChart=true", correct: true },
            { text: "--set letsEncrypt.environment=production", correct: false },
            { text: "--set internetProxy=auto", correct: false }
        ],
        rationale: "Air-gapped Rancher deployments point rancherImage and systemDefaultRegistry to the private registry and enable useBundledSystemChart=true so Rancher does not attempt to fetch charts or images from the internet."
    },
    {
        type: "MULTI",
        text: "Which two Kubernetes Secrets must be manually created in the 'cattle-system' namespace when installing Rancher with a custom TLS certificate signed by a private corporate CA? (Select 2 options)",
        options: [
            { text: "tls-rancher-ingress (containing tls.crt and tls.key)", correct: true },
            { text: "tls-ca (containing cacerts.pem)", correct: true },
            { text: "cert-manager-webhook-ca", correct: false },
            { text: "rancher-admin-certs", correct: false }
        ],
        rationale: "When using 'ingress.tls.source=secret' with '--set privateCA=true', you must create the TLS Secret 'tls-rancher-ingress' for the server cert/key and the generic Secret 'tls-ca' with 'cacerts.pem' for the private CA."
    },
    {
        type: "MULTI",
        text: "Which of the following are official Rancher Helm chart repository tracks maintained for Rancher Server installations? (Select 3 options)",
        options: [
            { text: "rancher-prime (enterprise SUSE Rancher Prime releases)", correct: true },
            { text: "rancher-stable (recommended community stable releases)", correct: true },
            { text: "rancher-latest (newest community releases for testing)", correct: true },
            { text: "rancher-deprecated", correct: false },
            { text: "rancher-kernel-lts", correct: false }
        ],
        rationale: "Rancher publishes charts in rancher-prime (SUSE enterprise), rancher-stable (stable community), and rancher-latest (latest community features)."
    },
    {
        type: "MULTI",
        text: "When configuring an external Layer 7 load balancer with TLS termination ('--set tls=external') in front of Rancher, which proxy capabilities or headers must the load balancer support? (Select 3 options)",
        options: [
            { text: "WebSocket connections (Upgrade / Connection headers)", correct: true },
            { text: "X-Forwarded-Proto: https header", correct: true },
            { text: "X-Forwarded-Port: 443 header", correct: true },
            { text: "FTP passive mode port translation", correct: false },
            { text: "SNMPv2 community string rewriting", correct: false }
        ],
        rationale: "Rancher relies heavily on WebSocket tunnels for the UI and downstream cluster agents, and needs X-Forwarded-Proto and X-Forwarded-Port headers to generate accurate HTTPS redirects and callback URLs."
    },
    {
        type: "MULTI",
        text: "Which steps are required to prepare container images for a fully air-gapped SUSE Rancher installation? (Select 3 options)",
        options: [
            { text: "Download rancher-images.txt, rancher-save-images.sh, and rancher-load-images.sh from the Rancher release page", correct: true },
            { text: "Run rancher-save-images.sh on an internet-connected host to pull and archive all images into rancher-images.tar.gz", correct: true },
            { text: "Transfer the archive to the air-gapped network and run rancher-load-images.sh to push images into the private registry", correct: true },
            { text: "Edit /etc/hosts on every node to redirect docker.io to 127.0.0.1", correct: false },
            { text: "Disable TLS on kube-apiserver across all local cluster nodes", correct: false }
        ],
        rationale: "The standard air-gap workflow uses rancher-images.txt with save/load scripts (or Hauler/Hangar) to mirror all required container images into the private registry."
    },
    {
        type: "MULTI",
        text: "Which statements accurately describe best practices for upgrading SUSE Rancher Prime? (Select 3 options)",
        options: [
            { text: "Always consult the SUSE Rancher Support Matrix to verify local cluster Kubernetes and cert-manager compatibility before upgrading.", correct: true },
            { text: "Back up the local cluster etcd database (or use Rancher Backup Operator) prior to running 'helm upgrade'.", correct: true },
            { text: "Export existing Helm values with 'helm get values' and pass them to 'helm upgrade' with an explicit '--version' flag.", correct: true },
            { text: "Use 'helm rollback' to downgrade Rancher to a previous minor version if an upgrade fails.", correct: false },
            { text: "Delete all downstream clusters before upgrading Rancher Server.", correct: false }
        ],
        rationale: "Safe upgrades require verifying the support matrix, taking a pre-upgrade backup, preserving existing Helm values, and pinning the target '--version'. Downgrading via 'helm rollback' is unsupported."
    },
    {
        type: "MULTI",
        text: "Which flags are typically included in the official single-node Docker command used to launch Rancher for quick testing or development? (Select 3 options)",
        options: [
            { text: "--privileged", correct: true },
            { text: "-p 80:80 -p 443:443", correct: true },
            { text: "--restart=unless-stopped", correct: true },
            { text: "--network=none", correct: false },
            { text: "--read-only", correct: false }
        ],
        rationale: "Because single-node Rancher runs an embedded K3s cluster inside the container, it requires '--privileged', port mappings 80 and 443, and '--restart=unless-stopped'."
    },
    {
        type: "MULTI",
        text: "Which statements about cert-manager and Rancher TLS options are true? (Select 2 options)",
        options: [
            { text: "cert-manager is required when 'ingress.tls.source' is set to 'rancher' or 'letsEncrypt'.", correct: true },
            { text: "cert-manager is optional and can be omitted when 'ingress.tls.source' is set to 'secret'.", correct: true },
            { text: "cert-manager must be installed in the 'cattle-system' namespace or Rancher will fail to start.", correct: false },
            { text: "Let's Encrypt certificates work in completely air-gapped environments without external DNS or internet access.", correct: false }
        ],
        rationale: "cert-manager is installed in its own 'cert-manager' namespace and is only required for 'rancher' and 'letsEncrypt' TLS sources, not for 'secret'."
    },
    {
        type: "MULTI",
        text: "When planning a High-Availability RKE2 cluster to host SUSE Rancher Prime, which hardware and topology practices should be followed? (Select 2 options)",
        options: [
            { text: "Deploy at least 3 RKE2 server nodes across separate failure domains (hosts/availability zones) to maintain etcd quorum.", correct: true },
            { text: "Use fast SSD/NVMe storage for etcd (/var/lib/rancher/rke2/server/db/etcd) to avoid Raft consensus timeouts.", correct: true },
            { text: "Deploy exactly 2 RKE2 server nodes so one node can fail without losing etcd quorum.", correct: false },
            { text: "Mount etcd data directories over a shared SMB/CIFS network share.", correct: false }
        ],
        rationale: "An HA etcd cluster requires at least 3 nodes (a 2-node cluster has quorum=2 and tolerates 0 failures) backed by low-latency local SSD/NVMe disks."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK (8 Questions)
    // =========================================================================
    {
        type: "FILL",
        text: "Enter the exact name of the Kubernetes TLS Secret that must be created in the cattle-system namespace when installing Rancher with 'ingress.tls.source=secret'.",
        answer: "tls-rancher-ingress",
        validAnswers: [
            "tls-rancher-ingress"
        ],
        rationale: "When using Bring Your Own Certificates ('ingress.tls.source=secret'), Rancher configures its Ingress to reference the Kubernetes TLS Secret named 'tls-rancher-ingress' in the cattle-system namespace."
    },
    {
        type: "FILL",
        text: "Enter the exact name of the Kubernetes generic Secret in cattle-system that stores 'cacerts.pem' when using a private Certificate Authority with Rancher.",
        answer: "tls-ca",
        validAnswers: [
            "tls-ca"
        ],
        rationale: "When '--set privateCA=true' is specified, Rancher loads the private root/intermediate CA bundle from the 'tls-ca' Secret in the cattle-system namespace."
    },
    {
        type: "FILL",
        text: "Enter the exact Helm value key (without '--set' or '=true') used to inform Rancher that its TLS certificate is signed by a private Certificate Authority.",
        answer: "privateCA",
        validAnswers: [
            "privateCA",
            "privateCA=true"
        ],
        rationale: "Passing '--set privateCA=true' instructs Rancher to mount the 'tls-ca' Secret and propagate the private CA certificate to downstream cluster agents."
    },
    {
        type: "FILL",
        text: "Enter the exact Helm value key used in air-gapped installations to configure the default private container registry for all Rancher system images.",
        answer: "systemDefaultRegistry",
        validAnswers: [
            "systemDefaultRegistry"
        ],
        rationale: "Setting '--set systemDefaultRegistry=<REGISTRY>' configures Rancher to pull system and agent images from the private registry by default."
    },
    {
        type: "FILL",
        text: "Enter the exact filename published with each Rancher release that lists all container images required for an air-gapped installation.",
        answer: "rancher-images.txt",
        validAnswers: [
            "rancher-images.txt"
        ],
        rationale: "The 'rancher-images.txt' manifest lists every container image and tag needed to mirror a specific Rancher release into a private air-gapped registry."
    },
    {
        type: "FILL",
        text: "Enter the exact Kubernetes namespace recommended by official SUSE documentation for installing cert-manager prior to deploying Rancher.",
        answer: "cert-manager",
        validAnswers: [
            "cert-manager"
        ],
        rationale: "cert-manager is installed in its own dedicated 'cert-manager' namespace before installing Rancher in 'cattle-system'."
    },
    {
        type: "FILL",
        text: "Enter the full path to the RKE2 configuration file used to configure private container registry mirrors and custom registry CA certificates.",
        answer: "/etc/rancher/rke2/registries.yaml",
        validAnswers: [
            "/etc/rancher/rke2/registries.yaml"
        ],
        rationale: "RKE2 reads /etc/rancher/rke2/registries.yaml to configure containerd mirror endpoints, authentication, and TLS settings for private registries."
    },
    {
        type: "FILL",
        text: "Enter the exact Helm command-line parameter (key=value) used to configure Rancher when TLS is terminated on an external Layer 7 load balancer.",
        answer: "tls=external",
        validAnswers: [
            "tls=external",
            "--set tls=external"
        ],
        rationale: "Setting '--set tls=external' configures Rancher's Ingress to accept HTTP traffic forwarded by an external TLS-terminating load balancer."
    },

    // =========================================================================
    // ORDERING (4 Questions)
    // =========================================================================
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to perform a High-Availability SUSE Rancher Prime installation on an existing 3-node RKE2 cluster using Rancher-generated TLS certificates.",
        items: [
            "Add the Jetstack and SUSE Rancher Prime Helm repositories and run helm repo update",
            "Install cert-manager in the cert-manager namespace with CRDs enabled and wait for its pods to become Ready",
            "Create the cattle-system namespace and run helm install rancher rancher-prime/rancher with hostname and bootstrapPassword",
            "Verify the deployment with kubectl -n cattle-system rollout status deploy/rancher and sign in to the Rancher UI"
        ],
        correct: [
            "Add the Jetstack and SUSE Rancher Prime Helm repositories and run helm repo update",
            "Install cert-manager in the cert-manager namespace with CRDs enabled and wait for its pods to become Ready",
            "Create the cattle-system namespace and run helm install rancher rancher-prime/rancher with hostname and bootstrapPassword",
            "Verify the deployment with kubectl -n cattle-system rollout status deploy/rancher and sign in to the Rancher UI"
        ],
        rationale: "For Rancher-generated certificates, cert-manager (with CRDs) must be running and healthy before Helm installs the Rancher chart into cattle-system."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to install SUSE Rancher using your own TLS certificate signed by an internal private Certificate Authority (without cert-manager).",
        items: [
            "Create the cattle-system namespace in the local Kubernetes cluster",
            "Create the tls-rancher-ingress TLS Secret and the tls-ca generic Secret (from cacerts.pem) in cattle-system",
            "Run helm install rancher with --set ingress.tls.source=secret and --set privateCA=true",
            "Verify rollout status of deploy/rancher and confirm the Rancher UI presents the private CA-signed certificate"
        ],
        correct: [
            "Create the cattle-system namespace in the local Kubernetes cluster",
            "Create the tls-rancher-ingress TLS Secret and the tls-ca generic Secret (from cacerts.pem) in cattle-system",
            "Run helm install rancher with --set ingress.tls.source=secret and --set privateCA=true",
            "Verify rollout status of deploy/rancher and confirm the Rancher UI presents the private CA-signed certificate"
        ],
        rationale: "When bringing your own private CA-signed certificates, both Secrets must exist in cattle-system before running helm install with ingress.tls.source=secret and privateCA=true."
    },
    {
        type: "ORDER",
        text: "Order the steps required to safely upgrade an existing High-Availability SUSE Rancher Prime deployment via Helm.",
        items: [
            "Review the SUSE Rancher Support Matrix to confirm Kubernetes and cert-manager compatibility",
            "Take a verified etcd snapshot or Rancher Backup Operator backup of the local cluster",
            "Run helm repo update and export existing release values using helm get values rancher -n cattle-system",
            "Execute helm upgrade rancher with the target --version and monitor kubectl -n cattle-system rollout status deploy/rancher"
        ],
        correct: [
            "Review the SUSE Rancher Support Matrix to confirm Kubernetes and cert-manager compatibility",
            "Take a verified etcd snapshot or Rancher Backup Operator backup of the local cluster",
            "Run helm repo update and export existing release values using helm get values rancher -n cattle-system",
            "Execute helm upgrade rancher with the target --version and monitor kubectl -n cattle-system rollout status deploy/rancher"
        ],
        rationale: "Always validate compatibility first, secure a verified backup second, refresh chart metadata and capture current values third, and finally run and verify the Helm upgrade."
    },
    {
        type: "ORDER",
        text: "Order the high-level workflow for deploying SUSE Rancher Prime in a completely air-gapped environment.",
        items: [
            "Download the Rancher Helm chart tarball, rancher-images.txt, and save/load scripts on an internet-connected host",
            "Pull and archive all required container images into a tarball and transfer the artifacts into the air-gapped network",
            "Load and push the container images into the private air-gapped registry and configure RKE2 registries.yaml",
            "Install Rancher from the local chart tarball with rancherImage, systemDefaultRegistry, and useBundledSystemChart=true"
        ],
        correct: [
            "Download the Rancher Helm chart tarball, rancher-images.txt, and save/load scripts on an internet-connected host",
            "Pull and archive all required container images into a tarball and transfer the artifacts into the air-gapped network",
            "Load and push the container images into the private air-gapped registry and configure RKE2 registries.yaml",
            "Install Rancher from the local chart tarball with rancherImage, systemDefaultRegistry, and useBundledSystemChart=true"
        ],
        rationale: "Air-gapped deployments follow a strict collect-transfer-mirror-install pipeline so every container image and Helm chart is served locally without internet access."
    },

    // =========================================================================
    // MATCHING (5 Questions)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Rancher Helm parameter to its exact purpose.",
        pairs: [
            { term: "hostname", def: "Sets the FQDN used for the Rancher Ingress and server-url" },
            { term: "bootstrapPassword", def: "Defines the initial admin password on a fresh Rancher installation" },
            { term: "systemDefaultRegistry", def: "Configures the default private registry for system and agent images" },
            { term: "useBundledSystemChart", def: "Uses system charts embedded inside the Rancher image for offline installs" }
        ],
        rationale: "These four Helm parameters control Rancher's external endpoint, initial authentication, private registry mirroring, and air-gapped chart loading."
    },
    {
        type: "MATCHING",
        text: "Match each Rancher TLS configuration mode to its requirement.",
        pairs: [
            { term: "ingress.tls.source=rancher", def: "Generates self-signed certificates automatically using cert-manager" },
            { term: "ingress.tls.source=letsEncrypt", def: "Issues publicly trusted ACME certificates via cert-manager and port 80" },
            { term: "ingress.tls.source=secret", def: "Uses a pre-created tls-rancher-ingress Secret without requiring cert-manager" },
            { term: "tls=external", def: "Offloads TLS termination to an external Layer 7 load balancer" }
        ],
        rationale: "Selecting the correct TLS mode depends on whether you have public internet access, an enterprise PKI, or an external TLS-terminating load balancer."
    },
    {
        type: "MATCHING",
        text: "Match each air-gapped installation artifact to its role.",
        pairs: [
            { term: "rancher-images.txt", def: "Plain-text list of all container images required for a Rancher release" },
            { term: "rancher-save-images.sh", def: "Pulls listed images on an online host and saves them to a tar.gz archive" },
            { term: "rancher-load-images.sh", def: "Extracts archived images and pushes them to a private container registry" },
            { term: "registries.yaml", def: "Configures containerd private registry mirrors and CA certificates on RKE2 nodes" }
        ],
        rationale: "Air-gapped Rancher installations coordinate image lists, save/load scripts, and node-level registries.yaml configuration to operate with zero internet access."
    },
    {
        type: "MATCHING",
        text: "Match each Kubernetes Secret or Helm repository to its role in Rancher deployment.",
        pairs: [
            { term: "bootstrap-secret", def: "Stores the auto-generated initial admin password in cattle-system" },
            { term: "tls-rancher-ingress", def: "Holds the server TLS certificate and private key for Bring Your Own Certificates" },
            { term: "tls-ca", def: "Stores cacerts.pem when Rancher uses a private corporate Certificate Authority" },
            { term: "rancher-prime", def: "Enterprise Helm repository providing SUSE-supported Rancher Server charts" }
        ],
        rationale: "Recognizing these exact Secret names and repository names is critical during Rancher installation, TLS troubleshooting, and upgrades."
    },
    {
        type: "MATCHING",
        text: "Match each Helm or kubectl command to its operational purpose during Rancher lifecycle management.",
        pairs: [
            { term: "helm repo update", def: "Refreshes local Helm repository index metadata for new chart versions" },
            { term: "helm get values rancher -n cattle-system", def: "Exports user-supplied Helm configuration values before an upgrade" },
            { term: "helm upgrade rancher", def: "Upgrades an existing Rancher Helm release to a newer target version" },
            { term: "kubectl -n cattle-system rollout status deploy/rancher", def: "Monitors the rolling update until all Rancher Server pods are Ready" }
        ],
        rationale: "These four commands form the core operational sequence for maintaining and upgrading High-Availability SUSE Rancher deployments."
    }
]);
