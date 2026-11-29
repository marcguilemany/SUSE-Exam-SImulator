// =============================================================================
// SECTION 1: RANCHER ARCHITECTURE, RKE2 & K3S FUNDAMENTALS
// =============================================================================
// [Topic Overview]
// This section covers SUSE Rancher Prime management architecture, upstream and
// downstream cluster communication, RKE2 security-focused architecture, K3s
// lightweight edge deployments, and Kubernetes core control plane components.
// -----------------------------------------------------------------------------
//
// Rancher Server Architecture
//    ├─ Local (Upstream) Cluster vs. Downstream Clusters
//    ├─ Rancher API Server, Authentication Proxy & Cluster Controllers
//    └─ cattle-cluster-agent, cattle-node-agent & Authorized Cluster Endpoint
//
// RKE2 (Rancher Kubernetes Engine 2)
//    ├─ CIS Hardening, FIPS 140-2 & Static Pod Control Plane
//    ├─ rke2-server, rke2-agent & /etc/rancher/rke2/config.yaml
//    └─ Networking (Canal, Calico, Cilium) & Packaged Helm Components
//
// K3s Lightweight Kubernetes
//    ├─ Single-Binary Architecture for Edge & Resource-Constrained Nodes
//    ├─ Datastores (SQLite, Embedded etcd, External SQL via Kine)
//    └─ Default Add-ons (Flannel, Traefik, ServiceLB, local-path-provisioner)
//
// Kubernetes Core Components
//    ├─ Control Plane (kube-apiserver, etcd, kube-scheduler, controller-manager)
//    └─ Node Components (kubelet, kube-proxy, containerd CRI)
//
// =============================================================================
window.loadTopic("Rancher Architecture, RKE2 & K3s Fundamentals", [
    // =========================================================================
    // SINGLE CHOICE (35 Questions)
    // =========================================================================
    {
        type: "SINGLE",
        text: "In a SUSE Rancher Prime deployment, what is the primary purpose of the 'local' Kubernetes cluster?",
        options: [
            { text: "It hosts the Rancher Server workloads, controllers, and management state stored in its etcd datastore.", correct: true },
            { text: "It is dedicated exclusively to running production customer applications and business workloads.", correct: false },
            { text: "It acts solely as an external container image registry mirror for downstream clusters.", correct: false },
            { text: "It functions as a temporary bootstrap cluster that is deleted once the first downstream cluster is created.", correct: false }
        ],
        rationale: "The local (upstream) cluster runs Rancher itself inside the cattle-system namespace and stores all Rancher configuration, cluster definitions, users, and RBAC policies as Kubernetes CRDs in its etcd datastore. Best practice is to keep user workloads off the local cluster."
    },
    {
        type: "SINGLE",
        text: "Which component runs inside every downstream Kubernetes cluster to establish a secure outbound WebSocket tunnel back to the Rancher Server?",
        options: [
            { text: "cattle-cluster-agent", correct: true },
            { text: "rancher-webhook-proxy", correct: false },
            { text: "kube-apiserver-tunnel", correct: false },
            { text: "rke2-supervisor-agent", correct: false }
        ],
        rationale: "The cattle-cluster-agent runs as a Deployment in the cattle-system namespace of each downstream cluster. It initiates a persistent outbound TLS/WebSocket connection to the Rancher Server, enabling management even when the downstream cluster is behind a firewall or NAT."
    },
    {
        type: "SINGLE",
        text: "How does the Rancher Authentication Proxy handle kubectl requests sent by a user to a downstream cluster through Rancher?",
        options: [
            { text: "It authenticates the user against the configured identity provider, validates Rancher RBAC, and forwards the request over the cluster agent tunnel using Kubernetes user impersonation.", correct: true },
            { text: "It issues a permanent cluster-admin X.509 client certificate directly from the downstream cluster's CA on every request.", correct: false },
            { text: "It bypasses the downstream kube-apiserver and writes directly to the downstream etcd database.", correct: false },
            { text: "It requires SSH port forwarding to a downstream control plane node for every kubectl command.", correct: false }
        ],
        rationale: "Rancher's Authentication Proxy authenticates incoming API calls, checks permissions, and proxies them through the cattle-cluster-agent tunnel using Kubernetes impersonation headers so the downstream kube-apiserver enforces the user's effective RBAC policies."
    },
    {
        type: "SINGLE",
        text: "What is the role of the Authorized Cluster Endpoint (ACE) in SUSE Rancher?",
        options: [
            { text: "It allows users to connect with kubectl directly to a downstream RKE/RKE2 cluster's Kubernetes API server even if the Rancher Server is temporarily unavailable.", correct: true },
            { text: "It automatically exposes all NodePort services in a downstream cluster to the public internet.", correct: false },
            { text: "It replaces etcd with an external relational database on RKE2 clusters.", correct: false },
            { text: "It disables TLS verification between the Rancher Server and downstream clusters for troubleshooting.", correct: false }
        ],
        rationale: "The Authorized Cluster Endpoint (ACE) runs kube-api-auth pods on downstream control plane nodes so kubectl clients can authenticate and communicate directly with the downstream cluster's API server without routing traffic through the Rancher Server."
    },
    {
        type: "SINGLE",
        text: "Where does Rancher Server persist its management state, including user accounts, global roles, and downstream cluster configurations?",
        options: [
            { text: "As Kubernetes Custom Resource Definitions (CRDs) stored in the local cluster's etcd datastore", correct: true },
            { text: "In a standalone PostgreSQL database installed outside the local Kubernetes cluster", correct: false },
            { text: "In flat JSON files under /var/lib/rancher/state on each downstream worker node", correct: false },
            { text: "In an embedded Redis cache that synchronizes across downstream clusters", correct: false }
        ],
        rationale: "Rancher 2.x is built natively on Kubernetes. All Rancher management objects (clusters, projects, users, role templates, provisioning state) are stored as Kubernetes custom resources inside the local cluster's etcd."
    },
    {
        type: "SINGLE",
        text: "Which component is deployed as a DaemonSet on downstream RKE1/node-driver clusters to perform node-level tasks such as etcd snapshots, certificate rotation, and node plan execution?",
        options: [
            { text: "cattle-node-agent", correct: true },
            { text: "cattle-cluster-agent", correct: false },
            { text: "rancher-fleet-agent", correct: false },
            { text: "kube-node-controller", correct: false }
        ],
        rationale: "The cattle-node-agent runs on cluster nodes (whereas cattle-cluster-agent runs as a Deployment for cluster-level API communication). In RKE2/K3s clusters provisioned by Rancher, the rancher-system-agent handles host-level provisioning plans."
    },
    {
        type: "SINGLE",
        text: "What architectural difference distinguishes RKE2 (RKE Government) from its predecessor RKE1?",
        options: [
            { text: "RKE2 uses containerd and launches Kubernetes control plane components as static pods managed by the kubelet instead of relying on Docker containers orchestrated over SSH.", correct: true },
            { text: "RKE2 requires Docker Engine to be pre-installed on every node and uses docker-shim as its CRI.", correct: false },
            { text: "RKE2 removes etcd completely and supports only SQLite for control plane storage.", correct: false },
            { text: "RKE2 is designed exclusively for single-node developer laptops and does not support high availability.", correct: false }
        ],
        rationale: "RKE2 combines the best of RKE1 and K3s: it removes the Docker dependency in favor of containerd, runs control plane components as static pods managed by kubelet, and uses an embedded supervisor process rather than SSH-based Docker orchestration."
    },
    {
        type: "SINGLE",
        text: "Which cryptographic compliance standard is RKE2 specifically engineered to support out of the box using BoringCrypto?",
        options: [
            { text: "FIPS 140-2", correct: true },
            { text: "PCI-DSS Level 4", correct: false },
            { text: "ISO 27018", correct: false },
            { text: "HIPAA-Lite", correct: false }
        ],
        rationale: "RKE2 compiles its Go-based binaries (including Kubernetes components and containerd) with BoringCrypto to meet U.S. Federal FIPS 140-2 cryptographic module requirements."
    },
    {
        type: "SINGLE",
        text: "Which CNI plugin is deployed by default when installing an RKE2 cluster without specifying an alternative 'cni' parameter?",
        options: [
            { text: "Canal (Flannel for networking + Calico for NetworkPolicy enforcement)", correct: true },
            { text: "Cilium with eBPF kube-proxy replacement", correct: false },
            { text: "Flannel without NetworkPolicy support", correct: false },
            { text: "Weave Net", correct: false }
        ],
        rationale: "RKE2 defaults to Canal, which combines Flannel for VXLAN pod networking and Calico for Kubernetes NetworkPolicy enforcement. Administrators can override this in config.yaml to use calico, cilium, or multus."
    },
    {
        type: "SINGLE",
        text: "On an RKE2 server node, which TCP port is used by the RKE2 supervisor API for node registration and agent-to-server communication?",
        options: [
            { text: "9345", correct: true },
            { text: "6443", correct: false },
            { text: "2379", correct: false },
            { text: "10250", correct: false }
        ],
        rationale: "RKE2 agents and joining server nodes connect to the RKE2 supervisor API on TCP port 9345 to register and download cluster configuration, while standard Kubernetes API traffic uses TCP port 6443."
    },
    {
        type: "SINGLE",
        text: "Which systemd service is enabled and started on an RKE2 worker-only node?",
        options: [
            { text: "rke2-agent.service", correct: true },
            { text: "rke2-server.service", correct: false },
            { text: "rke2-worker.service", correct: false },
            { text: "rke2-kubelet.service", correct: false }
        ],
        rationale: "RKE2 uses rke2-server.service on control-plane/etcd nodes and rke2-agent.service on worker-only nodes."
    },
    {
        type: "SINGLE",
        text: "Where does RKE2 automatically generate and store the cluster join token on the initial server node?",
        options: [
            { text: "/var/lib/rancher/rke2/server/node-token", correct: true },
            { text: "/etc/rancher/rke2/join.key", correct: false },
            { text: "/var/run/rke2/cluster-secret", correct: false },
            { text: "/opt/rke2/tokens/bootstrap.token", correct: false }
        ],
        rationale: "When the first RKE2 server initializes without a pre-defined token in config.yaml, it writes the generated join token to /var/lib/rancher/rke2/server/node-token."
    },
    {
        type: "SINGLE",
        text: "How does RKE2 manage packaged add-on components such as CoreDNS, NGINX Ingress Controller, and the CNI plugin?",
        options: [
            { text: "Via HelmChart custom resources automatically reconciled by the built-in Helm Controller from /var/lib/rancher/rke2/server/manifests", correct: true },
            { text: "By running Ansible playbooks from /etc/rancher/rke2/playbooks at every node reboot", correct: false },
            { text: "Through RPM packages installed directly onto the host operating system via zypper", correct: false },
            { text: "By manually executing kubectl apply scripts stored in the user's home directory", correct: false }
        ],
        rationale: "RKE2 embeds the Rancher Helm Controller, which watches HelmChart and HelmChartConfig manifests in /var/lib/rancher/rke2/server/manifests and automatically installs or updates packaged charts."
    },
    {
        type: "SINGLE",
        text: "To customize the configuration of a default packaged component in RKE2 (such as rke2-ingress-nginx) so that changes persist across upgrades, which Kubernetes resource should you create?",
        options: [
            { text: "A HelmChartConfig resource in the kube-system namespace", correct: true },
            { text: "A modified copy of the default HelmChart YAML edited directly in place", correct: false },
            { text: "A KubeletConfiguration object in the default namespace", correct: false },
            { text: "A PodSecurityPolicy in the cattle-system namespace", correct: false }
        ],
        rationale: "Directly editing default HelmChart manifests in /var/lib/rancher/rke2/server/manifests is discouraged because RKE2 overwrites them on restart or upgrade. Creating a HelmChartConfig resource safely overrides valuesContent and persists across upgrades."
    },
    {
        type: "SINGLE",
        text: "Which configuration setting in /etc/rancher/rke2/config.yaml enables CIS Kubernetes Benchmark hardening mode in RKE2?",
        options: [
            { text: "profile: cis", correct: true },
            { text: "security-mode: strict-cis", correct: false },
            { text: "hardening: enabled", correct: false },
            { text: "benchmark: cis-default", correct: false }
        ],
        rationale: "Setting 'profile: cis' (or a versioned profile such as 'profile: cis-1.23' on older releases) instructs RKE2 to validate kernel parameters, etcd user ownership, Pod Security Admission, and strict permissions required by the CIS Kubernetes Benchmark."
    },
    {
        type: "SINGLE",
        text: "When CIS hardening ('profile: cis') is enabled on an RKE2 server node, what host-level prerequisite must be satisfied before rke2-server will start?",
        options: [
            { text: "An 'etcd' system user must exist and required kernel sysctl parameters (such as vm.panic_on_oom=0 and kernel.panic=10) must be configured.", correct: true },
            { text: "SELinux and AppArmor must both be permanently disabled on the host OS.", correct: false },
            { text: "All firewall rules must be flushed and port 2379 opened to 0.0.0.0/0.", correct: false },
            { text: "Swap space must be doubled to match the node's physical RAM.", correct: false }
        ],
        rationale: "In CIS profile mode, RKE2 refuses to start unless the host meets CIS host-level requirements: the etcd user must exist so etcd does not run as root, and CIS-compliant sysctl parameters must be applied (e.g., via /usr/local/share/rke2/rke2-cis-sysctl.conf)."
    },
    {
        type: "SINGLE",
        text: "Which Ingress Controller is installed by default in a standard RKE2 cluster?",
        options: [
            { text: "NGINX Ingress Controller (rke2-ingress-nginx)", correct: true },
            { text: "Traefik Ingress Controller", correct: false },
            { text: "HAProxy Ingress Controller", correct: false },
            { text: "Envoy Gateway", correct: false }
        ],
        rationale: "RKE2 deploys rke2-ingress-nginx by default as a DaemonSet, whereas K3s deploys Traefik by default."
    },
    {
        type: "SINGLE",
        text: "In an RKE2 cluster, where are the static pod manifests for kube-apiserver, kube-controller-manager, kube-scheduler, and etcd located on a server node?",
        options: [
            { text: "/var/lib/rancher/rke2/agent/pod-manifests/", correct: true },
            { text: "/etc/kubernetes/manifests/", correct: false },
            { text: "/var/lib/rancher/rke2/server/static-pods/", correct: false },
            { text: "/usr/share/rke2/controlplane/", correct: false }
        ],
        rationale: "RKE2 writes the static pod YAML definitions for the control plane components into /var/lib/rancher/rke2/agent/pod-manifests/, which the RKE2-managed kubelet watches and runs via containerd."
    },
    {
        type: "SINGLE",
        text: "What is the primary use case for K3s in the SUSE Rancher ecosystem?",
        options: [
            { text: "Lightweight, CNCF-certified Kubernetes packaged as a single binary for edge, IoT, branch offices, ARM devices, and resource-constrained environments.", correct: true },
            { text: "Replacing containerd with full virtual machines on mainframe hardware.", correct: false },
            { text: "Providing a proprietary, non-CNCF container orchestrator incompatible with standard kubectl.", correct: false },
            { text: "Managing only Windows Server containers without Linux control plane nodes.", correct: false }
        ],
        rationale: "K3s is a lightweight, fully CNCF-certified Kubernetes distribution packaged in a single binary under 100 MB with reduced memory footprint, making it ideal for edge, IoT, CI pipelines, and small clusters."
    },
    {
        type: "SINGLE",
        text: "Which datastore is used by default when installing a single-server K3s cluster without extra flags?",
        options: [
            { text: "Embedded SQLite", correct: true },
            { text: "Embedded etcd", correct: false },
            { text: "External PostgreSQL", correct: false },
            { text: "In-memory tmpfs", correct: false }
        ],
        rationale: "A standalone K3s server defaults to an embedded SQLite database accessed through Kine (Kine is not etcd), minimizing memory and CPU usage on single-node edge installations."
    },
    {
        type: "SINGLE",
        text: "Which component enables K3s to use SQLite, PostgreSQL, MySQL, or MariaDB as a drop-in replacement for etcd?",
        options: [
            { text: "Kine (Kine is not etcd)", correct: true },
            { text: "Klipper-lb", correct: false },
            { text: "Flanneld", correct: false },
            { text: "Helm-controller", correct: false }
        ],
        rationale: "Kine is a lightweight etcdshim built into K3s that translates etcd v3 gRPC API calls from kube-apiserver into SQL queries for SQLite, PostgreSQL, MySQL, or MariaDB."
    },
    {
        type: "SINGLE",
        text: "Which flag must be passed to the first K3s server node to initialize a High-Availability cluster using embedded etcd?",
        options: [
            { text: "--cluster-init", correct: true },
            { text: "--enable-ha-sqlite", correct: false },
            { text: "--etcd-bootstrap-master", correct: false },
            { text: "--kine-cluster-mode", correct: false }
        ],
        rationale: "Passing --cluster-init (or setting 'cluster-init: true' in /etc/rancher/k3s/config.yaml) initializes the first K3s server with an embedded etcd datastore so additional server nodes can join in HA mode."
    },
    {
        type: "SINGLE",
        text: "Which CNI networking plugin is bundled by default in K3s?",
        options: [
            { text: "Flannel", correct: true },
            { text: "Cilium", correct: false },
            { text: "Calico", correct: false },
            { text: "Canal", correct: false }
        ],
        rationale: "K3s embeds Flannel (with VXLAN backend by default) for lightweight pod networking. It can be disabled with '--flannel-backend=none' when deploying an alternative CNI like Calico or Cilium."
    },
    {
        type: "SINGLE",
        text: "What is the function of ServiceLB (formerly Klipper-lb) in a default K3s installation?",
        options: [
            { text: "It satisfies Kubernetes LoadBalancer Service objects on bare-metal or edge clusters by binding host ports on cluster nodes using DaemonSet pods.", correct: true },
            { text: "It automatically provisions AWS Elastic Load Balancers in air-gapped data centers.", correct: false },
            { text: "It manages persistent volume snapshots across NFS storage servers.", correct: false },
            { text: "It encrypts inter-node etcd Raft traffic with IPsec.", correct: false }
        ],
        rationale: "ServiceLB allows Service resources of type LoadBalancer to work out of the box without a cloud provider by scheduling lightweight svclb pods on nodes and forwarding traffic from the node's IP/port to the target pods."
    },
    {
        type: "SINGLE",
        text: "Which Ingress Controller is deployed by default in K3s?",
        options: [
            { text: "Traefik", correct: true },
            { text: "NGINX Ingress Controller", correct: false },
            { text: "Contour", correct: false },
            { text: "Kong", correct: false }
        ],
        rationale: "K3s ships with Traefik as its default Ingress Controller (packaged as a HelmChart in /var/lib/rancher/k3s/server/manifests). It can be disabled using '--disable traefik'."
    },
    {
        type: "SINGLE",
        text: "Which default storage provisioner is included in K3s to dynamically satisfy PersistentVolumeClaims using local node storage?",
        options: [
            { text: "local-path-provisioner", correct: true },
            { text: "longhorn-csi-driver", correct: false },
            { text: "ceph-rbd-provisioner", correct: false },
            { text: "nfs-subdir-external-provisioner", correct: false }
        ],
        rationale: "K3s includes Rancher's local-path-provisioner by default, creating a 'local-path' StorageClass that provisions hostPath-backed PersistentVolumes under /var/lib/rancher/k3s/storage."
    },
    {
        type: "SINGLE",
        text: "In Kubernetes architecture, which control plane component is the only component that communicates directly with etcd?",
        options: [
            { text: "kube-apiserver", correct: true },
            { text: "kube-scheduler", correct: false },
            { text: "kube-controller-manager", correct: false },
            { text: "kubelet", correct: false }
        ],
        rationale: "The kube-apiserver serves as the central hub and front end for the Kubernetes control plane. All other components (kube-scheduler, kube-controller-manager, kubelet, kubectl) read and write state exclusively through kube-apiserver, never directly to etcd."
    },
    {
        type: "SINGLE",
        text: "Why should a production etcd cluster always contain an odd number of voting members (such as 3 or 5)?",
        options: [
            { text: "Because etcd uses the Raft consensus algorithm, and an odd count maximizes fault tolerance while preventing split-brain ties without adding unnecessary write latency.", correct: true },
            { text: "Because etcd refuses to start if an even number of nodes is ever configured.", correct: false },
            { text: "Because Kubernetes requires one etcd member per worker node in the cluster.", correct: false },
            { text: "Because Raft requires an odd number of nodes to encrypt data at rest.", correct: false }
        ],
        rationale: "Raft requires a strict majority quorum of (N/2)+1 members. A 4-node cluster has the same fault tolerance (1 failure) as a 3-node cluster while requiring a larger quorum (3 vs. 2), so odd numbers (3, 5, or 7) are standard practice."
    },
    {
        type: "SINGLE",
        text: "A 5-node etcd cluster experiences node failures. What is the maximum number of etcd nodes that can fail simultaneously while the cluster still maintains quorum and accepts writes?",
        options: [
            { text: "2 nodes", correct: true },
            { text: "1 node", correct: false },
            { text: "3 nodes", correct: false },
            { text: "4 nodes", correct: false }
        ],
        rationale: "Quorum for N=5 is floor(5/2) + 1 = 3 healthy members. Therefore, a 5-node etcd cluster can tolerate at most 2 simultaneous node failures."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes control plane component watches for newly created Pods with no assigned node and selects the most suitable node based on resource requests, taints, tolerations, and affinity rules?",
        options: [
            { text: "kube-scheduler", correct: true },
            { text: "kube-controller-manager", correct: false },
            { text: "kube-proxy", correct: false },
            { text: "kubelet", correct: false }
        ],
        rationale: "The kube-scheduler filters and scores candidate nodes for unscheduled Pods and binds each Pod to the optimal node by updating the Pod's spec.nodeName field via kube-apiserver."
    },
    {
        type: "SINGLE",
        text: "Which component runs on every Kubernetes node and is responsible for ensuring that the containers described in assigned PodSpecs are running and healthy via the Container Runtime Interface (CRI)?",
        options: [
            { text: "kubelet", correct: true },
            { text: "kube-proxy", correct: false },
            { text: "kube-controller-manager", correct: false },
            { text: "etcd", correct: false }
        ],
        rationale: "The kubelet is the primary node agent. It watches the API server for Pods scheduled to its node, interacts with containerd via CRI to start/stop containers, executes liveness/readiness probes, and reports node/Pod status."
    },
    {
        type: "SINGLE",
        text: "What is the primary responsibility of kube-proxy on a Kubernetes node?",
        options: [
            { text: "Maintaining network rules (such as iptables or IPVS) to route traffic destined for Kubernetes Service ClusterIPs and NodePorts to healthy backend Pod endpoints.", correct: true },
            { text: "Terminating external HTTPS TLS certificates for Kubernetes Ingress resources.", correct: false },
            { text: "Pulling container images from private registries before starting containers.", correct: false },
            { text: "Assigning Pod CIDR IP addresses to container network interfaces.", correct: false }
        ],
        rationale: "kube-proxy watches Service and EndpointSlice objects from kube-apiserver and programs host network rules (iptables/IPVS) so virtual Service IPs load-balance traffic across backend Pods."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes control plane component runs background reconciliation loops such as the Node Controller, ReplicaSet Controller, and Job Controller to drive current cluster state toward desired state?",
        options: [
            { text: "kube-controller-manager", correct: true },
            { text: "kube-scheduler", correct: false },
            { text: "kube-apiserver", correct: false },
            { text: "CoreDNS", correct: false }
        ],
        rationale: "The kube-controller-manager bundles core Kubernetes controllers that continuously watch cluster resources via kube-apiserver and take corrective actions when observed state diverges from desired state."
    },
    {
        type: "SINGLE",
        text: "In SUSE Rancher, what is the difference between a 'Downstream' cluster provisioned by Rancher (RKE2/K3s) and an 'Imported' cluster?",
        options: [
            { text: "For Rancher-provisioned clusters, Rancher manages the full Kubernetes lifecycle (upgrades, node scaling, etcd snapshots); for Imported clusters, Rancher connects via cattle-cluster-agent for RBAC, apps, and monitoring without managing OS/node provisioning.", correct: true },
            { text: "Imported clusters cannot deploy Helm charts or use Rancher Projects and Namespaces.", correct: false },
            { text: "Rancher-provisioned clusters do not run cattle-cluster-agent.", correct: false },
            { text: "Imported clusters must run exclusively on SLES 15 and cannot be EKS, AKS, or GKE clusters.", correct: false }
        ],
        rationale: "Imported clusters retain their external lifecycle management (such as existing on-prem clusters or third-party managed Kubernetes), while Rancher installs cattle-cluster-agent to provide centralized authentication, RBAC, catalog apps, and observability."
    },
    {
        type: "SINGLE",
        text: "When troubleshooting a running RKE2 node, which container runtime CLI tool is shipped with RKE2 to inspect running pods and containers directly via the containerd CRI socket?",
        options: [
            { text: "crictl (located in /var/lib/rancher/rke2/bin/crictl)", correct: true },
            { text: "docker ps", correct: false },
            { text: "podman-rke2", correct: false },
            { text: "rke2-docker-cli", correct: false }
        ],
        rationale: "Because RKE2 uses containerd instead of Docker, administrators use crictl (configured with CRI_CONFIG_FILE=/var/lib/rancher/rke2/agent/etc/crictl.yaml) to inspect pods, containers, and logs directly on the node."
    },

    // =========================================================================
    // MULTIPLE CHOICE (11 Questions)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which of the following components are part of the Kubernetes control plane? (Select 3 options)",
        options: [
            { text: "kube-apiserver", correct: true },
            { text: "kube-scheduler", correct: true },
            { text: "kube-controller-manager", correct: true },
            { text: "kubelet", correct: false },
            { text: "kube-proxy", correct: false }
        ],
        rationale: "The Kubernetes control plane consists of kube-apiserver, etcd, kube-scheduler, kube-controller-manager (and optionally cloud-controller-manager). kubelet and kube-proxy are node-level components."
    },
    {
        type: "MULTI",
        text: "Which of the following are valid datastore options supported by K3s? (Select 3 options)",
        options: [
            { text: "Embedded SQLite (default for single server)", correct: true },
            { text: "Embedded etcd (enabled via --cluster-init for HA)", correct: true },
            { text: "External PostgreSQL, MySQL, or MariaDB via Kine", correct: true },
            { text: "MongoDB Atlas document store", correct: false },
            { text: "Amazon S3 object buckets", correct: false }
        ],
        rationale: "K3s supports embedded SQLite, embedded etcd for HA, and external datastores (PostgreSQL, MySQL, MariaDB, or external etcd) via Kine. NoSQL document stores and object storage are not supported."
    },
    {
        type: "MULTI",
        text: "Which of the following CNI plugins can be natively selected via the 'cni' parameter in /etc/rancher/rke2/config.yaml? (Select 3 options)",
        options: [
            { text: "canal", correct: true },
            { text: "calico", correct: true },
            { text: "cilium", correct: true },
            { text: "docker-overlay", correct: false },
            { text: "openstack-neutron", correct: false }
        ],
        rationale: "RKE2 natively packages Canal (default), Calico, and Cilium (and supports Multus as a meta-plugin alongside one of them) via the 'cni' configuration option."
    },
    {
        type: "MULTI",
        text: "Which of the following security features are built into RKE2 by design? (Select 3 options)",
        options: [
            { text: "FIPS 140-2 validated cryptographic modules (BoringCrypto)", correct: true },
            { text: "Built-in CIS Kubernetes Benchmark hardening profile", correct: true },
            { text: "Continuous CVE scanning of images and binaries during the RKE2 build pipeline", correct: true },
            { text: "Disabling TLS encryption on kube-apiserver to improve throughput", correct: false },
            { text: "Running all control plane components as root Docker containers", correct: false }
        ],
        rationale: "RKE2 was built for U.S. Federal and enterprise compliance: it features FIPS 140-2 crypto, a CIS hardening profile, containerd static pods, SELinux policies, and automated CVE scanning in its build process."
    },
    {
        type: "MULTI",
        text: "Which components are installed by default in a standard K3s installation unless explicitly disabled with '--disable'? (Select 3 options)",
        options: [
            { text: "Traefik Ingress Controller", correct: true },
            { text: "ServiceLB (Klipper-lb)", correct: true },
            { text: "CoreDNS", correct: true },
            { text: "Istio Service Mesh", correct: false },
            { text: "NGINX Ingress Controller", correct: false }
        ],
        rationale: "K3s bundles CoreDNS, Traefik, ServiceLB, Flannel, local-path-provisioner, metrics-server, and Helm Controller by default. NGINX Ingress is the default for RKE2, not K3s."
    },
    {
        type: "MULTI",
        text: "Which statements accurately describe the communication architecture between SUSE Rancher Server and downstream clusters? (Select 2 options)",
        options: [
            { text: "The cattle-cluster-agent initiates an outbound TLS/WebSocket connection to the Rancher Server.", correct: true },
            { text: "Rancher uses a separate Cluster Controller loop for each downstream cluster to reconcile desired state.", correct: true },
            { text: "Rancher Server must have direct inbound SSH access to every worker node in imported clusters.", correct: false },
            { text: "Downstream clusters stop running application pods immediately if the Rancher Server goes offline.", correct: false }
        ],
        rationale: "Downstream clusters connect outbound via cattle-cluster-agent, and Rancher runs per-cluster controllers to reconcile state. Downstream workloads continue running normally even if Rancher Server is temporarily unreachable."
    },
    {
        type: "MULTI",
        text: "Which TCP ports must be open between RKE2 server nodes in a High-Availability cluster with embedded etcd? (Select 3 options)",
        options: [
            { text: "TCP 2379 (etcd client requests)", correct: true },
            { text: "TCP 2380 (etcd peer communication)", correct: true },
            { text: "TCP 9345 (RKE2 supervisor API)", correct: true },
            { text: "TCP 3306 (MySQL database)", correct: false },
            { text: "TCP 25 (SMTP mail relay)", correct: false }
        ],
        rationale: "RKE2 HA server nodes require TCP 2379/2380 for etcd client and peer traffic, TCP 9345 for the RKE2 supervisor API, and TCP 6443 for the Kubernetes API server (plus CNI and kubelet 10250 ports)."
    },
    {
        type: "MULTI",
        text: "Which of the following node roles can be assigned to nodes in a Rancher-managed RKE2 cluster? (Select 3 options)",
        options: [
            { text: "etcd", correct: true },
            { text: "controlplane", correct: true },
            { text: "worker", correct: true },
            { text: "ingress-only", correct: false },
            { text: "storage-master", correct: false }
        ],
        rationale: "Kubernetes clusters provisioned by Rancher separate node responsibilities into three core roles: etcd (state storage), controlplane (API/scheduler/controllers), and worker (application workloads)."
    },
    {
        type: "MULTI",
        text: "Why is it considered a best practice to separate the Rancher management ('local') cluster from production application workloads? (Select 2 options)",
        options: [
            { text: "Resource contention or misconfigured user workloads cannot starve or crash the Rancher management plane.", correct: true },
            { text: "It enforces strict security and RBAC isolation so application developers do not require access to the management cluster.", correct: true },
            { text: "Kubernetes technically prohibits deploying Pods in any namespace other than cattle-system on the local cluster.", correct: false },
            { text: "Rancher licenses automatically expire if more than 10 Pods run on the local cluster.", correct: false }
        ],
        rationale: "Isolating the local cluster protects the availability, stability, and security of the Rancher control plane from noisy-neighbor workloads and minimizes the blast radius of compromised application containers."
    },
    {
        type: "MULTI",
        text: "Which statements are true regarding the RKE2 embedded containerd runtime and static pods? (Select 2 options)",
        options: [
            { text: "RKE2 bundles and manages its own containerd binary without requiring a separate host containerd package.", correct: true },
            { text: "Control plane components (kube-apiserver, kube-scheduler, kube-controller-manager, etcd) run as static pods started by kubelet.", correct: true },
            { text: "RKE2 requires dockerd.service to be active on all server nodes.", correct: false },
            { text: "Static pods in RKE2 are scheduled dynamically by kube-scheduler across worker nodes.", correct: false }
        ],
        rationale: "RKE2 ships its own containerd runtime and runs control plane components as static pods managed directly by kubelet on server nodes (not scheduled by kube-scheduler)."
    },
    {
        type: "MULTI",
        text: "Which two scripts are installed with RKE2 to stop all RKE2 containers/processes or completely uninstall RKE2 from a Linux host? (Select 2 options)",
        options: [
            { text: "rke2-killall.sh", correct: true },
            { text: "rke2-uninstall.sh", correct: true },
            { text: "rke2-purge-etcd.sh", correct: false },
            { text: "rke2-reset-cluster.sh", correct: false }
        ],
        rationale: "RKE2 installs rke2-killall.sh (which stops services, kills containers, and cleans up network interfaces) and rke2-uninstall.sh (which removes RKE2 binaries, data directories, and systemd units)."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK (8 Questions)
    // =========================================================================
    {
        type: "FILL",
        text: "Enter the full absolute path to the default configuration file read by RKE2 server and agent services on Linux.",
        answer: "/etc/rancher/rke2/config.yaml",
        validAnswers: [
            "/etc/rancher/rke2/config.yaml"
        ],
        rationale: "Both rke2-server and rke2-agent read their YAML configuration parameters (such as token, server URL, tls-san, cni, and profile) from /etc/rancher/rke2/config.yaml."
    },
    {
        type: "FILL",
        text: "Enter the full absolute path to the kubeconfig file automatically generated on an RKE2 server node.",
        answer: "/etc/rancher/rke2/rke2.yaml",
        validAnswers: [
            "/etc/rancher/rke2/rke2.yaml"
        ],
        rationale: "RKE2 writes the cluster administrator kubeconfig file to /etc/rancher/rke2/rke2.yaml on server nodes."
    },
    {
        type: "FILL",
        text: "Enter the full absolute path to the default kubeconfig file generated on a K3s server node.",
        answer: "/etc/rancher/k3s/k3s.yaml",
        validAnswers: [
            "/etc/rancher/k3s/k3s.yaml"
        ],
        rationale: "K3s generates its default administrator kubeconfig file at /etc/rancher/k3s/k3s.yaml."
    },
    {
        type: "FILL",
        text: "Enter the full absolute path to the default YAML configuration file used by K3s.",
        answer: "/etc/rancher/k3s/config.yaml",
        validAnswers: [
            "/etc/rancher/k3s/config.yaml"
        ],
        rationale: "K3s loads persistent startup configuration options from /etc/rancher/k3s/config.yaml (and optional drop-in files under /etc/rancher/k3s/config.yaml.d/)."
    },
    {
        type: "FILL",
        text: "Enter the exact name of the Kubernetes namespace in which Rancher Server and the cattle-cluster-agent are deployed.",
        answer: "cattle-system",
        validAnswers: [
            "cattle-system"
        ],
        rationale: "Both the Rancher Server pods in the local cluster and the cattle-cluster-agent pods in downstream clusters reside in the cattle-system namespace."
    },
    {
        type: "FILL",
        text: "Enter the full absolute path on an RKE2 server node where auto-deploying manifests and HelmChartConfig files are placed for automatic reconciliation.",
        answer: "/var/lib/rancher/rke2/server/manifests",
        validAnswers: [
            "/var/lib/rancher/rke2/server/manifests",
            "/var/lib/rancher/rke2/server/manifests/"
        ],
        rationale: "Any Kubernetes YAML manifests, HelmChart, or HelmChartConfig files placed in /var/lib/rancher/rke2/server/manifests are automatically applied and reconciled by RKE2."
    },
    {
        type: "FILL",
        text: "Enter the exact K3s CLI flag used during installation to prevent K3s from deploying the default Traefik Ingress Controller.",
        answer: "--disable traefik",
        validAnswers: [
            "--disable traefik",
            "--disable=traefik"
        ],
        rationale: "Passing '--disable traefik' (or 'disable: [traefik]' in config.yaml) prevents K3s from deploying the bundled Traefik Helm chart so another Ingress Controller such as NGINX can be used."
    },
    {
        type: "FILL",
        text: "Enter the exact TCP port number used by the standard Kubernetes API server (kube-apiserver) in RKE2 and K3s.",
        answer: "6443",
        validAnswers: [
            "6443",
            "TCP 6443"
        ],
        rationale: "The Kubernetes kube-apiserver listens securely over HTTPS on TCP port 6443 by default in both RKE2 and K3s."
    },

    // =========================================================================
    // ORDERING (4 Questions)
    // =========================================================================
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to bootstrap a 3-node High-Availability RKE2 server cluster from scratch.",
        items: [
            "Configure /etc/rancher/rke2/config.yaml on Server 1 with tls-san and start rke2-server.service",
            "Retrieve the generated join token from /var/lib/rancher/rke2/server/node-token on Server 1",
            "Configure /etc/rancher/rke2/config.yaml on Servers 2 and 3 with the server URL (https://<lb>:9345) and token",
            "Enable and start rke2-server.service on Servers 2 and 3 and verify all three nodes are Ready with kubectl get nodes"
        ],
        correct: [
            "Configure /etc/rancher/rke2/config.yaml on Server 1 with tls-san and start rke2-server.service",
            "Retrieve the generated join token from /var/lib/rancher/rke2/server/node-token on Server 1",
            "Configure /etc/rancher/rke2/config.yaml on Servers 2 and 3 with the server URL (https://<lb>:9345) and token",
            "Enable and start rke2-server.service on Servers 2 and 3 and verify all three nodes are Ready with kubectl get nodes"
        ],
        rationale: "The first RKE2 server initializes etcd and generates the node-token. Subsequent server nodes then point to port 9345 with that token to join the etcd cluster and control plane."
    },
    {
        type: "ORDER",
        text: "Order the request flow when an administrator runs 'kubectl get pods' against a downstream cluster through the Rancher Server.",
        items: [
            "The user's kubectl client sends an authenticated HTTPS request to the Rancher Server endpoint",
            "The Rancher Authentication Proxy validates the bearer token and verifies the user's Rancher RBAC permissions",
            "Rancher forwards the request over the persistent WebSocket tunnel to the downstream cattle-cluster-agent",
            "The cattle-cluster-agent sends the impersonated request to the downstream kube-apiserver and returns the Pod list"
        ],
        correct: [
            "The user's kubectl client sends an authenticated HTTPS request to the Rancher Server endpoint",
            "The Rancher Authentication Proxy validates the bearer token and verifies the user's Rancher RBAC permissions",
            "Rancher forwards the request over the persistent WebSocket tunnel to the downstream cattle-cluster-agent",
            "The cattle-cluster-agent sends the impersonated request to the downstream kube-apiserver and returns the Pod list"
        ],
        rationale: "All proxied kubectl requests pass through Rancher's Authentication Proxy, traverse the outbound WebSocket tunnel established by cattle-cluster-agent, and are executed against the downstream kube-apiserver via Kubernetes impersonation."
    },
    {
        type: "ORDER",
        text: "Order the Kubernetes lifecycle events that occur from the moment a Deployment is created until a container starts running on a worker node.",
        items: [
            "kubectl submits the Deployment manifest to kube-apiserver, which validates and persists it in etcd",
            "kube-controller-manager reconciles the Deployment into a ReplicaSet and creates unscheduled Pod objects",
            "kube-scheduler evaluates available nodes and binds each Pod to a suitable worker node",
            "The kubelet on the assigned worker node instructs containerd via CRI to pull the image and start the container"
        ],
        correct: [
            "kubectl submits the Deployment manifest to kube-apiserver, which validates and persists it in etcd",
            "kube-controller-manager reconciles the Deployment into a ReplicaSet and creates unscheduled Pod objects",
            "kube-scheduler evaluates available nodes and binds each Pod to a suitable worker node",
            "The kubelet on the assigned worker node instructs containerd via CRI to pull the image and start the container"
        ],
        rationale: "Kubernetes follows a declarative watch-and-reconcile pipeline: kube-apiserver persists the Deployment in etcd, kube-controller-manager creates ReplicaSets and Pods, kube-scheduler assigns nodes, and kubelet starts containers through containerd."
    },
    {
        type: "ORDER",
        text: "Place the steps in the correct sequence to deploy a High-Availability K3s cluster using embedded etcd.",
        items: [
            "Install K3s on the first server node using the --cluster-init flag and a shared --token",
            "Wait for the first server node to initialize embedded etcd and become Ready",
            "Install K3s on the second and third server nodes pointing --server to https://<server1-or-lb>:6443 with the same token",
            "Verify that all three control-plane/etcd nodes appear as Ready and form an etcd quorum"
        ],
        correct: [
            "Install K3s on the first server node using the --cluster-init flag and a shared --token",
            "Wait for the first server node to initialize embedded etcd and become Ready",
            "Install K3s on the second and third server nodes pointing --server to https://<server1-or-lb>:6443 with the same token",
            "Verify that all three control-plane/etcd nodes appear as Ready and form an etcd quorum"
        ],
        rationale: "In K3s embedded etcd HA mode, the initial node must bootstrap etcd with --cluster-init before additional server nodes join over port 6443 using the shared cluster token."
    },

    // =========================================================================
    // MATCHING (5 Questions)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Rancher architectural component to its primary responsibility.",
        pairs: [
            { term: "cattle-cluster-agent", def: "Maintains the outbound WebSocket tunnel from a downstream cluster to Rancher Server" },
            { term: "Authentication Proxy", def: "Validates user tokens and forwards proxied Kubernetes API calls with impersonation" },
            { term: "Authorized Cluster Endpoint", def: "Provides direct kubectl access to a downstream cluster API server bypassing Rancher Server" },
            { term: "Local Cluster", def: "Upstream Kubernetes cluster hosting Rancher Server pods and storing management CRDs in etcd" }
        ],
        rationale: "Understanding the distinct responsibilities of the local cluster, Authentication Proxy, cattle-cluster-agent, and Authorized Cluster Endpoint is essential for designing and troubleshooting Rancher deployments."
    },
    {
        type: "MATCHING",
        text: "Match each Kubernetes core component to its primary function.",
        pairs: [
            { term: "etcd", def: "Distributed key-value store using Raft consensus to persist all cluster state" },
            { term: "kube-scheduler", def: "Assigns newly created unscheduled Pods to optimal cluster nodes" },
            { term: "kube-controller-manager", def: "Runs reconciliation loops to drive current cluster state toward desired state" },
            { term: "kube-proxy", def: "Configures node network rules to route Service traffic to backend Pod endpoints" }
        ],
        rationale: "Each core Kubernetes component has a cleanly separated responsibility within the control plane and node architecture."
    },
    {
        type: "MATCHING",
        text: "Match each RKE2 default component or path to its purpose.",
        pairs: [
            { term: "Canal", def: "Default RKE2 CNI combining Flannel networking with Calico NetworkPolicy" },
            { term: "rke2-ingress-nginx", def: "Default Ingress Controller packaged as a Helm chart in RKE2" },
            { term: "TCP Port 9345", def: "RKE2 supervisor API port used by joining nodes for registration" },
            { term: "/etc/rancher/rke2/config.yaml", def: "Primary configuration file for RKE2 server and agent parameters" }
        ],
        rationale: "RKE2 uses Canal as default CNI, NGINX as default Ingress, port 9345 for its supervisor API, and /etc/rancher/rke2/config.yaml for persistent configuration."
    },
    {
        type: "MATCHING",
        text: "Match each K3s bundled component to its role.",
        pairs: [
            { term: "Kine", def: "Translation layer enabling SQLite, PostgreSQL, or MySQL to act as an etcd datastore" },
            { term: "Traefik", def: "Default lightweight Ingress Controller deployed by K3s" },
            { term: "ServiceLB", def: "Built-in bare-metal LoadBalancer controller that exposes Services on node ports" },
            { term: "local-path-provisioner", def: "Default StorageClass provisioner creating hostPath-backed PersistentVolumes" }
        ],
        rationale: "K3s bundles lightweight, edge-ready defaults including Kine, Traefik, ServiceLB, and local-path-provisioner so clusters work immediately out of the box."
    },
    {
        type: "MATCHING",
        text: "Match each RKE2 file path or tool to its administrative purpose.",
        pairs: [
            { term: "/var/lib/rancher/rke2/server/node-token", def: "Stores the cluster secret token used to join additional RKE2 nodes" },
            { term: "/var/lib/rancher/rke2/agent/pod-manifests/", def: "Directory containing static pod YAML manifests for RKE2 control plane components" },
            { term: "crictl", def: "Command-line utility for inspecting containerd pods and containers on an RKE2 node" },
            { term: "HelmChartConfig", def: "Kubernetes custom resource used to persistently override values of RKE2 packaged charts" }
        ],
        rationale: "Administrators rely on node-token for cluster expansion, pod-manifests for static control plane troubleshooting, crictl for containerd inspection, and HelmChartConfig for upgrade-safe add-on customization."
    }
]);
