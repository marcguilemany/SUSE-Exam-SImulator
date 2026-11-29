// =============================================================================
// SECTION 3: CLUSTER PROVISIONING & DOWNSTREAM MANAGEMENT
// =============================================================================
// [Topic Overview]
// This section covers provisioning and managing downstream Kubernetes clusters
// in SUSE Rancher Prime, including cluster types, node roles, Machine Pools,
// Cloud Credentials, upgrades, node operations, etcd snapshots, and ACE.
// -----------------------------------------------------------------------------
//
// Downstream Cluster Types
//    - Imported/Registered, Custom, Infrastructure Provider (Node Driver), Hosted
//
// Node Roles & High Availability Sizing
//    - etcd, Control Plane, Worker roles, Quorum calculation, Machine Pools
//
// Cloud Credentials & Cluster Configuration
//    - Cloud Credentials, RKE2/K3s CNI, Private Registries, KDM
//
// Lifecycle & Day-2 Operations
//    - Kubernetes upgrades, Cordon/Drain/Delete, etcd Snapshots & Restore
//
// Authorized Cluster Endpoint (ACE)
//    - Direct downstream API access, kube-api-auth, resilient kubeconfig
//
// =============================================================================
window.loadTopic("Cluster Provisioning & Downstream Management", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "An organization already operates a self-managed upstream Kubernetes cluster and wants to bring it under SUSE Rancher Prime for centralized RBAC, monitoring, and catalog app deployments without Rancher managing its node infrastructure. Which cluster option should the administrator choose?",
        options: [
            { text: "Import Existing (Registered) Cluster", correct: true },
            { text: "Custom RKE2 Cluster", correct: false },
            { text: "Node Driver Provisioned Cluster", correct: false },
            { text: "Hosted Kubernetes Provider Cluster", correct: false }
        ],
        rationale: "Importing (registering) an existing Kubernetes cluster deploys the cattle-cluster-agent into the cluster so Rancher can manage RBAC, projects, workloads, and apps without taking over infrastructure provisioning or Kubernetes version upgrades."
    },
    {
        type: "SINGLE",
        text: "When provisioning a Custom RKE2 cluster in SUSE Rancher Prime, how are existing Linux hosts joined to the downstream cluster?",
        options: [
            { text: "By running a Rancher-generated registration command on each host with the selected node role flags", correct: true },
            { text: "By uploading each host's /etc/shadow file into a Rancher Cloud Credential", correct: false },
            { text: "By installing the cattle-cluster-agent Helm chart manually via kubectl on each bare-metal host", correct: false },
            { text: "By registering the hosts in an AWS Auto Scaling Group connected to Rancher", correct: false }
        ],
        rationale: "Custom clusters use existing bare-metal or VM Linux hosts. Rancher generates a curl-based registration command containing the cluster token, checksum, and role flags (--etcd, --controlplane, --worker) that installs rancher-system-agent on each host."
    },
    {
        type: "SINGLE",
        text: "Which downstream cluster provisioning method uses Rancher Node Drivers and Cluster API (CAPI) Machine Pools to automatically create, scale, and replace virtual machines on platforms such as VMware vSphere, AWS EC2, or SUSE Harvester?",
        options: [
            { text: "Infrastructure Provider (Node Driver) Cluster", correct: true },
            { text: "Imported Generic Cluster", correct: false },
            { text: "Custom Node Cluster", correct: false },
            { text: "Hosted EKS/AKS/GKE Cluster", correct: false }
        ],
        rationale: "Infrastructure Provider clusters rely on Rancher Node Drivers and CAPI Machine Pools to dynamically provision, scale, and heal underlying VM instances on supported cloud and virtualization providers."
    },
    {
        type: "SINGLE",
        text: "When managing a Hosted Kubernetes cluster such as Amazon EKS, Azure AKS, or Google GKE in SUSE Rancher Prime, which component remains managed by the public cloud provider?",
        options: [
            { text: "The Kubernetes control plane and etcd datastore", correct: true },
            { text: "The Rancher Server management plane", correct: false },
            { text: "Application container images inside private on-premises registries", correct: false },
            { text: "Rancher Global Roles and Project definitions", correct: false }
        ],
        rationale: "In hosted Kubernetes services (EKS, AKS, GKE), the cloud provider manages the control plane and etcd, while Rancher interfaces with the provider API to manage cluster creation, upgrades, node groups, and Kubernetes resources."
    },
    {
        type: "SINGLE",
        text: "A production downstream RKE2 cluster is configured with 5 dedicated etcd nodes. What is the maximum number of etcd nodes that can fail simultaneously while maintaining cluster quorum?",
        options: [
            { text: "2 nodes", correct: true },
            { text: "1 node", correct: false },
            { text: "3 nodes", correct: false },
            { text: "4 nodes", correct: false }
        ],
        rationale: "etcd uses the Raft consensus algorithm requiring a strict majority quorum of (N/2) + 1 nodes. For 5 nodes, quorum is 3, allowing up to 2 simultaneous node failures."
    },
    {
        type: "SINGLE",
        text: "Why does SUSE Rancher Prime strongly discourage deploying an even number of etcd nodes (such as 2 or 4) in a downstream cluster?",
        options: [
            { text: "Even numbers provide no additional fault tolerance over the next lower odd number while increasing split-brain risk and write overhead", correct: true },
            { text: "etcd refuses to start if an even number of members is configured in the cluster", correct: false },
            { text: "Rancher Machine Pools only allow odd replica counts for all node roles including workers", correct: false },
            { text: "Kubernetes API servers can only connect to odd-numbered etcd endpoints", correct: false }
        ],
        rationale: "A 4-node etcd cluster requires 3 nodes for quorum, tolerating only 1 failure—the same fault tolerance as a 3-node cluster—while adding Raft replication overhead and a higher probability of network partition loss of quorum."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes components run specifically on nodes assigned ONLY the Control Plane role in an RKE2 downstream cluster?",
        options: [
            { text: "kube-apiserver, kube-controller-manager, and kube-scheduler", correct: true },
            { text: "etcd and the distributed Raft storage engine only", correct: false },
            { text: "Application user workloads and Ingress controllers exclusively", correct: false },
            { text: "rancher-webhook and fleet-controller exclusively", correct: false }
        ],
        rationale: "Control Plane nodes run kube-apiserver, kube-controller-manager, and kube-scheduler (along with kubelet/kube-proxy). etcd runs on etcd-role nodes, and user workloads are scheduled onto worker nodes."
    },
    {
        type: "SINGLE",
        text: "What happens by default to application workloads on nodes that have ONLY the etcd and Control Plane roles assigned in a production RKE2 cluster?",
        options: [
            { text: "User workloads are not scheduled on them because Rancher applies NoExecute or NoSchedule taints to dedicated etcd and control plane nodes", correct: true },
            { text: "User workloads are prioritized on them to reduce API latency", correct: false },
            { text: "Only StatefulSets are allowed to run on etcd nodes", correct: false },
            { text: "kubelet is disabled completely on etcd and control plane nodes", correct: false }
        ],
        rationale: "To protect cluster stability and performance, dedicated etcd and control plane nodes are tainted (node-role.kubernetes.io/etcd:NoExecute and node-role.kubernetes.io/control-plane:NoSchedule) so standard workloads are scheduled on worker nodes."
    },
    {
        type: "SINGLE",
        text: "In SUSE Rancher Prime, what is the primary purpose of a Cloud Credential?",
        options: [
            { text: "To securely store provider authentication secrets (such as AWS keys or vSphere credentials) for reuse across cluster provisioning and node scaling", correct: true },
            { text: "To encrypt etcd traffic between control plane nodes inside a downstream cluster", correct: false },
            { text: "To authenticate end users logging into the Rancher UI via SAML", correct: false },
            { text: "To sign Helm charts stored in the Rancher Apps catalog", correct: false }
        ],
        rationale: "Cloud Credentials store infrastructure provider API keys or credentials as Kubernetes secrets in the local cluster so administrators can reuse them when provisioning Node Driver or Hosted clusters."
    },
    {
        type: "SINGLE",
        text: "Which agent runs on every node of a Rancher-provisioned RKE2/K3s downstream cluster to execute provisioning plans, install RKE2, and apply OS-level configuration?",
        options: [
            { text: "rancher-system-agent", correct: true },
            { text: "cattle-cluster-agent", correct: false },
            { text: "fleet-agent", correct: false },
            { text: "kube-api-auth", correct: false }
        ],
        rationale: "rancher-system-agent runs as a systemd service on each provisioned RKE2/K3s node to pull and execute provisioning plans from Rancher, whereas cattle-cluster-agent runs as a Kubernetes Deployment inside the cluster for cluster-level API communication."
    },
    {
        type: "SINGLE",
        text: "What is the role of the cattle-cluster-agent Deployment running in the cattle-system namespace of a downstream cluster?",
        options: [
            { text: "It establishes an outbound tunnel to Rancher Server so Rancher can communicate with the downstream Kubernetes API without requiring inbound firewall rules", correct: true },
            { text: "It formats local disks and provisions virtual machines in VMware vSphere", correct: false },
            { text: "It replaces kube-proxy for all pod-to-pod service routing", correct: false },
            { text: "It stores etcd snapshots in Amazon S3 buckets", correct: false }
        ],
        rationale: "cattle-cluster-agent maintains an authenticated outbound WebSocket/Remotedialer tunnel to Rancher Server, enabling Rancher to proxy kubectl requests, monitor health, and sync RBAC even when downstream clusters sit behind NAT or firewalls."
    },
    {
        type: "SINGLE",
        text: "Which Container Network Interface (CNI) plugin is selected by default when creating a new RKE2 downstream cluster in SUSE Rancher Prime?",
        options: [
            { text: "Canal", correct: true },
            { text: "Flannel only", correct: false },
            { text: "Weave Net", correct: false },
            { text: "Kube-router", correct: false }
        ],
        rationale: "RKE2 uses Canal (Flannel for VXLAN overlay networking combined with Calico for Kubernetes NetworkPolicy enforcement) as its default CNI, while also supporting Calico, Cilium, and Multus."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to enable eBPF-based networking and advanced L3/L4/L7 network security policies during RKE2 downstream cluster creation. Which CNI should they select?",
        options: [
            { text: "Cilium", correct: true },
            { text: "Canal", correct: false },
            { text: "Multus alone", correct: false },
            { text: "None", correct: false }
        ],
        rationale: "Cilium leverages Linux kernel eBPF to provide high-performance networking, kube-proxy replacement capabilities, and L3-L7 security policies in RKE2 clusters."
    },
    {
        type: "SINGLE",
        text: "In a Rancher-provisioned RKE2 cluster, what does Kontainer Driver Metadata (KDM) provide?",
        options: [
            { text: "A synchronized metadata catalog defining supported Kubernetes versions, RKE2/K3s release channels, and system image mappings", correct: true },
            { text: "A monitoring dashboard for container CPU and memory consumption", correct: false },
            { text: "A backup schedule for downstream persistent volumes", correct: false },
            { text: "A list of Active Directory users permitted to access downstream clusters", correct: false }
        ],
        rationale: "Kontainer Driver Metadata (KDM) supplies Rancher with up-to-date information on supported Kubernetes versions, RKE2/K3s releases, and component image tags without requiring a full Rancher Server upgrade."
    },
    {
        type: "SINGLE",
        text: "In an air-gapped SUSE Rancher Prime environment, why might new Kubernetes patch versions not appear automatically in the cluster creation dropdown?",
        options: [
            { text: "Rancher cannot reach the external KDM data URL and requires an updated local KDM file or Rancher upgrade", correct: true },
            { text: "Air-gapped environments only support importing existing clusters", correct: false },
            { text: "etcd snapshots block Kubernetes version discovery", correct: false },
            { text: "Cloud Credentials must be refreshed every 24 hours to list versions", correct: false }
        ],
        rationale: "In air-gapped deployments, Rancher cannot fetch external KDM updates from GitHub/SUSE endpoints. Administrators must host an updated KDM data.json internally or upgrade Rancher to get bundled KDM metadata."
    },
    {
        type: "SINGLE",
        text: "A downstream RKE2 cluster is currently running Kubernetes v1.28.9+rke2r1. The administrator wants to upgrade it to v1.30.2+rke2r1. What is the supported upgrade path?",
        options: [
            { text: "Upgrade sequentially one minor version at a time: v1.28 to v1.29, verify cluster health, then upgrade from v1.29 to v1.30", correct: true },
            { text: "Upgrade directly from v1.28 to v1.30 in a single step to minimize downtime", correct: false },
            { text: "Upgrade worker nodes to v1.30 first, then upgrade control plane nodes to v1.29", correct: false },
            { text: "Delete all worker Machine Pools before changing the Kubernetes version", correct: false }
        ],
        rationale: "Kubernetes and SUSE Rancher strictly support upgrading only one minor version at a time (e.g., 1.28 -> 1.29 -> 1.30) to prevent API skew incompatibilities and ensure safe etcd schema migrations."
    },
    {
        type: "SINGLE",
        text: "During a downstream RKE2 cluster upgrade managed by Rancher, what does the 'Worker Concurrency' setting control?",
        options: [
            { text: "The maximum number or percentage of worker nodes that Rancher upgrades simultaneously", correct: true },
            { text: "The maximum number of pods allowed to run on each worker node after the upgrade", correct: false },
            { text: "The number of simultaneous etcd snapshots taken before the upgrade starts", correct: false },
            { text: "The number of control plane API servers restarted in parallel", correct: false }
        ],
        rationale: "Worker Concurrency (specified as an integer like 1 or a percentage like 10%) limits how many worker nodes are cordoned, drained, and upgraded at the same time to preserve application availability."
    },
    {
        type: "SINGLE",
        text: "Which node operation marks a downstream Kubernetes node as unschedulable (SchedulingDisabled) while leaving all currently running pods untouched?",
        options: [
            { text: "Cordon", correct: true },
            { text: "Drain", correct: false },
            { text: "Delete", correct: false },
            { text: "Taint with NoExecute", correct: false }
        ],
        rationale: "Cordoning a node sets spec.unschedulable=true, preventing new pods from being scheduled onto it while allowing existing pods to continue running without disruption."
    },
    {
        type: "SINGLE",
        text: "Before performing physical hardware maintenance on a worker node, an administrator wants to prevent new pods from scheduling on the node AND gracefully evict existing workloads to other healthy nodes. Which action should they perform?",
        options: [
            { text: "Drain the node", correct: true },
            { text: "Cordon the node only", correct: false },
            { text: "Uncordon the node", correct: false },
            { text: "Take an etcd snapshot", correct: false }
        ],
        rationale: "Draining a node automatically cordons it first and then gracefully evicts running pods (respecting PodDisruptionBudgets and grace periods) so workloads reschedule onto other nodes."
    },
    {
        type: "SINGLE",
        text: "When draining a node in Rancher, why is the 'Ignore DaemonSets' option commonly enabled?",
        options: [
            { text: "Because DaemonSet-managed pods (such as CNI or log collectors) cannot be evicted by standard drain operations and would otherwise block the drain from completing", correct: true },
            { text: "Because DaemonSets are permanently deleted from the entire cluster during a drain", correct: false },
            { text: "Because ignoring DaemonSets disables kubelet on all worker nodes", correct: false },
            { text: "Because DaemonSets only run on the Rancher local cluster", correct: false }
        ],
        rationale: "DaemonSet pods are bound to every matching node by the DaemonSet controller. Ignoring them allows kubectl/Rancher drain to evict regular workloads without failing on DaemonSet pods."
    },
    {
        type: "SINGLE",
        text: "What is the key difference between deleting a node in an Infrastructure Provider (Node Driver) Machine Pool versus deleting a node in a Custom cluster?",
        options: [
            { text: "For a Node Driver Machine Pool, Rancher terminates the underlying VM via the cloud/hypervisor API; for a Custom cluster, Rancher only removes the node object from Kubernetes and the administrator must decommission the host manually", correct: true },
            { text: "For a Custom cluster, Rancher automatically powers off the physical server via IPMI", correct: false },
            { text: "For a Node Driver Machine Pool, the underlying VM is never terminated and must always be deleted manually", correct: false },
            { text: "Custom cluster nodes cannot be deleted from the Rancher UI", correct: false }
        ],
        rationale: "Because Node Driver clusters manage infrastructure via CAPI Machine Pools, scaling down or deleting a machine destroys the VM. In Custom clusters, Rancher does not control the host lifecycle, so deleting a node only removes it from the cluster."
    },
    {
        type: "SINGLE",
        text: "Where are local etcd snapshots stored by default on an RKE2 downstream cluster's etcd nodes?",
        options: [
            { text: "/var/lib/rancher/rke2/server/db/snapshots", correct: true },
            { text: "/etc/rancher/rke2/backups", correct: false },
            { text: "/var/log/rancher/etcd-snapshots", correct: false },
            { text: "/opt/rke2/snapshots/etcd", correct: false }
        ],
        rationale: "RKE2 stores local etcd snapshots in /var/lib/rancher/rke2/server/db/snapshots on each etcd node unless a custom snapshot directory is configured."
    },
    {
        type: "SINGLE",
        text: "Why is configuring an S3-compatible remote storage target strongly recommended for downstream RKE2 etcd snapshots in production?",
        options: [
            { text: "It ensures snapshots survive complete loss or corruption of all etcd nodes and simplifies disaster recovery across sites", correct: true },
            { text: "Local etcd snapshots cannot be restored through the Rancher UI", correct: false },
            { text: "S3 storage automatically backs up all PersistentVolumeClaims used by application pods", correct: false },
            { text: "RKE2 disables local snapshots whenever more than one etcd node exists", correct: false }
        ],
        rationale: "If all etcd nodes are lost or their local disks fail, local snapshots are lost with them. Storing snapshots in S3-compatible object storage ensures off-cluster durability for disaster recovery. Note that etcd snapshots back up cluster state, not application PV data."
    },
    {
        type: "SINGLE",
        text: "When restoring a downstream RKE2 cluster from an etcd snapshot in SUSE Rancher Prime, which restore mode restores the etcd database AND reverts both the Kubernetes version and cluster configuration to the state captured in the snapshot?",
        options: [
            { text: "Cluster config, Kubernetes version, and etcd", correct: true },
            { text: "Only etcd", correct: false },
            { text: "Kubernetes version and etcd", correct: false },
            { text: "Control plane manifests only", correct: false }
        ],
        rationale: "Rancher provides three snapshot restore modes for RKE2/K3s clusters: 'Only etcd', 'Kubernetes version and etcd', and 'Cluster config, Kubernetes version, and etcd' for a complete rollback after a failed upgrade or configuration change."
    },
    {
        type: "SINGLE",
        text: "What is the primary purpose of enabling the Authorized Cluster Endpoint (ACE) on a downstream RKE2 cluster?",
        options: [
            { text: "To allow users to access the downstream Kubernetes API directly with kubectl even if the Rancher Server management plane is unavailable", correct: true },
            { text: "To expose all NodePort services on the public internet without an Ingress controller", correct: false },
            { text: "To allow anonymous unauthenticated kubectl access to the downstream cluster", correct: false },
            { text: "To replace etcd with an external PostgreSQL database", correct: false }
        ],
        rationale: "ACE eliminates Rancher Server as a single point of failure for kubectl access by allowing direct connections to the downstream control plane while still authenticating Rancher tokens via the kube-api-auth webhook."
    },
    {
        type: "SINGLE",
        text: "When Authorized Cluster Endpoint (ACE) is enabled on a downstream cluster, which component deployed in the downstream cluster authenticates Rancher bearer tokens presented directly to the downstream kube-apiserver?",
        options: [
            { text: "kube-api-auth", correct: true },
            { text: "rancher-system-agent", correct: false },
            { text: "fleet-agent", correct: false },
            { text: "coredns", correct: false }
        ],
        rationale: "Rancher deploys the kube-api-auth DaemonSet/webhook on downstream control plane nodes so kube-apiserver can validate Rancher user tokens directly when traffic bypasses the Rancher proxy."
    },
    {
        type: "SINGLE",
        text: "When configuring Authorized Cluster Endpoint (ACE) for a multi-node HA downstream cluster, what should the ACE FQDN resolve to?",
        options: [
            { text: "A Layer 4 load balancer or DNS record fronting the downstream cluster's control plane nodes on TCP port 6443", correct: true },
            { text: "The Rancher Server Ingress URL on TCP port 443", correct: false },
            { text: "A single worker node's private IP address on TCP port 80", correct: false },
            { text: "The S3 bucket endpoint used for etcd snapshots", correct: false }
        ],
        rationale: "For HA ACE access, the FQDN must point to a load balancer (or round-robin DNS) routing TCP port 6443 directly to the downstream control plane nodes so kubectl remains available if a single control plane node or Rancher Server fails."
    },
    {
        type: "SINGLE",
        text: "When downloading a kubeconfig file from a downstream cluster that has Authorized Cluster Endpoint (ACE) enabled, what contexts are included in the kubeconfig?",
        options: [
            { text: "Both the default Rancher proxy context and one or more direct ACE contexts pointing to the downstream cluster endpoint", correct: true },
            { text: "Only a single context pointing to the Rancher local cluster", correct: false },
            { text: "Only an unauthenticated local loopback context", correct: false },
            { text: "Separate contexts for every worker node in the cluster", correct: false }
        ],
        rationale: "A kubeconfig downloaded from an ACE-enabled cluster includes the standard Rancher-proxied context plus direct ACE context(s) so operators can switch contexts seamlessly if Rancher Server is offline."
    },
    {
        type: "SINGLE",
        text: "In Rancher's Cluster Management UI, what does the 'Machine Auto Replace' (Unhealthy Node Timeout) setting on a Node Driver Machine Pool do?",
        options: [
            { text: "Automatically deletes and reprovisions a VM in the Machine Pool if its Kubernetes node remains in a NotReady/unhealthy state past the configured duration", correct: true },
            { text: "Automatically upgrades the host OS kernel every night at midnight", correct: false },
            { text: "Replaces the Rancher Server local cluster if a downstream worker fails", correct: false },
            { text: "Moves etcd snapshots from local disk to S3 when disk usage exceeds 80%", correct: false }
        ],
        rationale: "Unhealthy Node Timeout / Machine Auto Replace leverages Cluster API MachineHealthChecks to automatically remediate failed VMs in a Machine Pool by replacing them with fresh instances."
    },
    {
        type: "SINGLE",
        text: "In SUSE Rancher Prime's v2 provisioning framework for RKE2 and K3s clusters, which Kubernetes API group defines the declarative Cluster resource stored in the Rancher local cluster?",
        options: [
            { text: "provisioning.cattle.io/v1", correct: true },
            { text: "apps/v1", correct: false },
            { text: "networking.k8s.io/v1", correct: false },
            { text: "storage.k8s.io/v1", correct: false }
        ],
        rationale: "Rancher's v2 provisioning engine represents RKE2 and K3s downstream clusters as Cluster objects under the provisioning.cattle.io/v1 API group (backed by Cluster API), enabling GitOps and declarative YAML cluster management."
    },
    {
        type: "SINGLE",
        text: "An administrator needs to configure a downstream RKE2 cluster to pull all system and workload container images from an internal Harbor registry using a self-signed TLS certificate. Where in the RKE2 cluster configuration is this set?",
        options: [
            { text: "Under Cluster Configuration -> Registries (specifying the mirror/endpoint, credentials, and custom CA certificate)", correct: true },
            { text: "Under Authorized Cluster Endpoint -> CA Certificates", correct: false },
            { text: "Under etcd -> S3 Configuration", correct: false },
            { text: "Under Machine Pools -> Node Taints", correct: false }
        ],
        rationale: "Rancher's RKE2 Cluster Configuration includes a Registries section that generates /etc/rancher/rke2/registries.yaml on every node with registry mirrors, authentication secrets, and custom CA certificates for containerd."
    },
    {
        type: "SINGLE",
        text: "What is the effect of enabling 'Drain Before Delete' on a Machine Pool in a downstream RKE2 cluster?",
        options: [
            { text: "Rancher gracefully evicts pods from a node before terminating the underlying machine during scale-down or replacement", correct: true },
            { text: "Rancher deletes all PersistentVolumes in the cluster before removing the Machine Pool", correct: false },
            { text: "Rancher empties the etcd snapshot directory before scaling up", correct: false },
            { text: "Rancher shuts down the control plane before draining worker nodes", correct: false }
        ],
        rationale: "Drain Before Delete ensures workloads running on a machine targeted for scale-down or replacement are gracefully evicted to healthy nodes before the VM is terminated."
    },
    {
        type: "SINGLE",
        text: "A downstream cluster was imported into SUSE Rancher Prime rather than provisioned by Rancher. Which operation is NOT available from the Rancher UI for a generic imported cluster?",
        options: [
            { text: "Automated etcd snapshot scheduling and infrastructure-level node scaling via Machine Pools", correct: true },
            { text: "Deploying Helm charts from Rancher Apps & Marketplace", correct: false },
            { text: "Managing Rancher Projects, Namespaces, and RBAC bindings", correct: false },
            { text: "Viewing cluster workloads, pods, and logs through the Cluster Explorer", correct: false }
        ],
        rationale: "Generic imported clusters do not give Rancher control over the underlying nodes, OS, or Kubernetes lifecycle, so automated etcd snapshots, Kubernetes upgrades, and Machine Pool scaling are unavailable (whereas RBAC, Projects, Workloads, and Apps work normally)."
    },
    {
        type: "SINGLE",
        text: "When provisioning a downstream RKE2 cluster on VMware vSphere using Rancher's built-in Node Driver, what is required in vSphere before creating the Machine Pool?",
        options: [
            { text: "A Cloud Credential with vCenter access plus a VM template or cloud-init enabled OS image (ISO/template) in vSphere", correct: true },
            { text: "Installing Rancher Server directly inside the ESXi hypervisor kernel", correct: false },
            { text: "Configuring AWS IAM roles inside vCenter", correct: false },
            { text: "Disabling DHCP and DNS across the entire datacenter", correct: false }
        ],
        rationale: "The vSphere Node Driver connects to vCenter using a Cloud Credential and clones VMs from a cloud-init compatible VM template, Content Library item, or ISO image."
    },
    {
        type: "SINGLE",
        text: "If an administrator adds a node label (for example, workload=gpu) directly inside a Machine Pool definition in Rancher, when is that label applied?",
        options: [
            { text: "Automatically to every Kubernetes node provisioned by that Machine Pool", correct: true },
            { text: "Only to pods running in the default namespace", correct: false },
            { text: "Only to the Rancher local cluster nodes", correct: false },
            { text: "Only after manually running kubectl label on each node", correct: false }
        ],
        rationale: "Labels and taints defined on a Machine Pool are automatically reconciled onto all Kubernetes nodes created by that pool, ensuring consistent workload placement."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which of the following are valid downstream cluster categories supported by SUSE Rancher Prime? (Select 3 options)",
        options: [
            { text: "Infrastructure Provider (Node Driver) clusters provisioned on vSphere, AWS EC2, or Harvester", correct: true },
            { text: "Hosted Kubernetes clusters such as Amazon EKS, Azure AKS, and Google GKE", correct: true },
            { text: "Custom clusters built on existing Linux hosts and Imported (Registered) existing clusters", correct: true },
            { text: "Docker Swarm clusters managed natively via RKE2 Machine Pools", correct: false },
            { text: "OpenStack Nova standalone hypervisor clusters without Kubernetes", correct: false }
        ],
        rationale: "Rancher manages four downstream cluster categories: Infrastructure Provider (Node Driver), Hosted Kubernetes (EKS/AKS/GKE), Custom (existing nodes), and Imported/Registered Kubernetes clusters."
    },
    {
        type: "MULTI",
        text: "When designing a highly available production RKE2 downstream cluster with separated node roles, which TWO practices follow SUSE Rancher best practices? (Select 2 options)",
        options: [
            { text: "Deploy an odd number of etcd nodes (3 or 5) to maintain Raft quorum during node failures", correct: true },
            { text: "Deploy at least 2 Control Plane nodes behind a load balancer and separate Worker nodes for application workloads", correct: true },
            { text: "Deploy 2 etcd nodes to save resources while maintaining HA failover", correct: false },
            { text: "Run all production workloads exclusively on etcd nodes to minimize network hops", correct: false }
        ],
        rationale: "Production HA architecture requires an odd number of etcd nodes (3 or 5) for quorum, at least 2 control plane nodes for API redundancy, and dedicated worker nodes for user workloads."
    },
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe differences between the etcd role and the Control Plane role in an RKE2 downstream cluster? (Select 2 options)",
        options: [
            { text: "The etcd role runs the distributed key-value datastore that persists all Kubernetes cluster state", correct: true },
            { text: "The Control Plane role runs stateless Kubernetes master components including kube-apiserver, kube-controller-manager, and kube-scheduler", correct: true },
            { text: "The Control Plane role requires an odd number of nodes to maintain Raft quorum", correct: false },
            { text: "The etcd role is responsible for scheduling pods onto worker nodes", correct: false }
        ],
        rationale: "etcd is stateful and requires an odd number of nodes for Raft quorum, while Control Plane components (kube-apiserver, controller-manager, scheduler) are stateless and can be scaled to 2 or more nodes."
    },
    {
        type: "MULTI",
        text: "Which TWO configuration parameters can be specified directly within a Rancher Machine Pool when provisioning an RKE2 cluster? (Select 2 options)",
        options: [
            { text: "Node roles (etcd, Control Plane, Worker) and replica quantity", correct: true },
            { text: "Node labels, taints, and Drain Before Delete / Auto Replace behavior", correct: true },
            { text: "Active Directory LDAP search filters for Rancher UI login", correct: false },
            { text: "Global Role templates for Rancher administrators", correct: false }
        ],
        rationale: "Machine Pools define the VM count, assigned Kubernetes roles (etcd/control-plane/worker), provider instance sizing, node labels/taints, and lifecycle settings like Drain Before Delete and Unhealthy Node Timeout."
    },
    {
        type: "MULTI",
        text: "Which TWO capabilities are gained when configuring S3-compatible storage for downstream RKE2 etcd snapshots? (Select 2 options)",
        options: [
            { text: "Snapshots are stored off-cluster, protecting cluster state against total loss of etcd nodes", correct: true },
            { text: "Snapshots can be scheduled automatically with configurable cron intervals and retention counts", correct: true },
            { text: "Application PersistentVolumes on worker nodes are automatically replicated to S3", correct: false },
            { text: "Rancher automatically migrates running containers to AWS ECS during an outage", correct: false }
        ],
        rationale: "S3 etcd snapshots provide durable off-cluster backups of Kubernetes cluster state with automated scheduling and retention, though application PersistentVolume data requires separate backup tools such as Velero or Longhorn backups."
    },
    {
        type: "MULTI",
        text: "Before initiating a minor Kubernetes version upgrade on a production downstream RKE2 cluster, which TWO preparatory steps should an administrator perform? (Select 2 options)",
        options: [
            { text: "Take an on-demand etcd snapshot (preferably verified in S3) to enable rollback if needed", correct: true },
            { text: "Review Kubernetes release notes for deprecated APIs and verify compatibility with the target minor version", correct: true },
            { text: "Delete the cattle-cluster-agent deployment in the cattle-system namespace", correct: false },
            { text: "Disable PodDisruptionBudgets permanently across all production workloads", correct: false }
        ],
        rationale: "Taking a manual etcd snapshot and checking for deprecated Kubernetes APIs (e.g., removed v1beta1 APIs) are essential pre-upgrade checks before upgrading a downstream cluster."
    },
    {
        type: "MULTI",
        text: "Which TWO prerequisites are required for Authorized Cluster Endpoint (ACE) to function reliably on an HA downstream RKE2 cluster? (Select 2 options)",
        options: [
            { text: "Direct network connectivity from the user's kubectl workstation to the downstream cluster's control plane endpoint (TCP 6443)", correct: true },
            { text: "An FQDN (and optional CA certificate if using a custom certificate) configured on the downstream cluster pointing to the control plane load balancer", correct: true },
            { text: "Disabling TLS encryption on kube-apiserver", correct: false },
            { text: "Running Rancher Server inside the same downstream cluster", correct: false }
        ],
        rationale: "ACE routes kubectl traffic directly to the downstream control plane load balancer over TCP 6443 using the configured FQDN and CA certificate, bypassing Rancher Server."
    },
    {
        type: "MULTI",
        text: "Which TWO statements are true regarding Custom RKE2 clusters in SUSE Rancher Prime? (Select 2 options)",
        options: [
            { text: "Administrators provision and maintain the underlying Linux OS and virtual/physical machines themselves", correct: true },
            { text: "Rancher manages the Kubernetes lifecycle, including RKE2 installation, upgrades, and etcd snapshots on the registered nodes", correct: true },
            { text: "Rancher automatically creates new VMs in VMware vSphere when scaling up a Custom cluster", correct: false },
            { text: "Custom clusters cannot enable Authorized Cluster Endpoint (ACE)", correct: false }
        ],
        rationale: "In Custom clusters, the user supplies the hosts, while Rancher manages RKE2 provisioning, Kubernetes upgrades, etcd snapshots, and ACE via rancher-system-agent."
    },
    {
        type: "MULTI",
        text: "When configuring a downstream RKE2 cluster to operate in a private or air-gapped network, which TWO registry settings can be configured in Rancher? (Select 2 options)",
        options: [
            { text: "Private registry endpoint URL and authentication credentials (HTTP Basic Auth or TLS client certs)", correct: true },
            { text: "Registry mirror rewrites and custom CA certificates for containerd", correct: true },
            { text: "Automatic public Docker Hub credential sharing across all anonymous users", correct: false },
            { text: "Replacing containerd with Podman as the RKE2 runtime", correct: false }
        ],
        rationale: "Rancher's RKE2 Registries configuration writes registries.yaml on downstream nodes to configure mirror endpoints, authentication credentials, and custom CA certificates for containerd."
    },
    {
        type: "MULTI",
        text: "Which TWO behaviors occur when you drain a worker node in SUSE Rancher Prime? (Select 2 options)",
        options: [
            { text: "The node is first cordoned so no new pods are scheduled onto it", correct: true },
            { text: "Non-DaemonSet pods are gracefully evicted respecting PodDisruptionBudgets unless Force is enabled", correct: true },
            { text: "The underlying virtual machine is immediately destroyed in the cloud provider", correct: false },
            { text: "The node is permanently removed from the Kubernetes cluster object list", correct: false }
        ],
        rationale: "Draining cordons the node and evicts pods gracefully, leaving the node registered and running (in SchedulingDisabled state) until you uncordon it or explicitly delete it."
    },
    {
        type: "MULTI",
        text: "Which TWO infrastructure providers can SUSE Rancher Prime provision downstream RKE2 clusters on using built-in Node Drivers? (Select 2 options)",
        options: [
            { text: "SUSE Harvester (HCI)", correct: true },
            { text: "VMware vSphere and Amazon EC2", correct: true },
            { text: "IBM Mainframe z/OS", correct: false },
            { text: "Cisco IOS routers", correct: false }
        ],
        rationale: "SUSE Rancher Prime includes built-in Node Drivers for platforms including SUSE Harvester, VMware vSphere, Amazon EC2, Microsoft Azure, DigitalOcean, and Linode."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "What is the minimum number of etcd nodes required in a downstream RKE2 cluster to tolerate a single etcd node failure without losing quorum? (Enter a single integer)",
        answer: "3",
        validAnswers: ["3", "three"],
        rationale: "A 3-node etcd cluster has a quorum of 2 ((3/2)+1 = 2), which is the minimum count required to tolerate 1 node failure."
    },
    {
        type: "FILL",
        text: "Name the default CNI plugin selected by SUSE Rancher Prime when provisioning a new RKE2 downstream cluster.",
        answer: "Canal",
        validAnswers: ["Canal", "canal"],
        rationale: "Canal (combining Flannel networking and Calico network policy) is the default CNI plugin for RKE2 clusters provisioned by Rancher."
    },
    {
        type: "FILL",
        text: "Enter the exact default filesystem path on an RKE2 server node where local etcd snapshots are stored.",
        answer: "/var/lib/rancher/rke2/server/db/snapshots",
        validAnswers: ["/var/lib/rancher/rke2/server/db/snapshots", "/var/lib/rancher/rke2/server/db/snapshots/"],
        rationale: "RKE2 writes local etcd snapshots to /var/lib/rancher/rke2/server/db/snapshots by default."
    },
    {
        type: "FILL",
        text: "What is the exact name of the Kubernetes Deployment running in the cattle-system namespace of a downstream cluster that maintains the management tunnel back to Rancher Server?",
        answer: "cattle-cluster-agent",
        validAnswers: ["cattle-cluster-agent"],
        rationale: "cattle-cluster-agent establishes and maintains the outbound WebSocket tunnel from the downstream cluster to Rancher Server."
    },
    {
        type: "FILL",
        text: "What is the name of the systemd service installed on Custom and Node Driver RKE2 nodes that executes provisioning plans sent by Rancher?",
        answer: "rancher-system-agent",
        validAnswers: ["rancher-system-agent", "rancher-system-agent.service"],
        rationale: "rancher-system-agent runs on each node of a Rancher-provisioned RKE2/K3s cluster to install RKE2, apply configuration updates, and perform upgrades."
    },
    {
        type: "FILL",
        text: "What is the standard acronym for the Rancher feature that allows direct kubectl connections to a downstream cluster's kube-apiserver without proxying through Rancher Server?",
        answer: "ACE",
        validAnswers: ["ACE", "ace", "Authorized Cluster Endpoint"],
        rationale: "Authorized Cluster Endpoint (ACE) enables direct, authenticated kubectl access to a downstream cluster even when Rancher Server is unreachable."
    },
    {
        type: "FILL",
        text: "Which kubectl subcommand marks a node as unschedulable (SchedulingDisabled) without evicting any pods currently running on it?",
        answer: "cordon",
        validAnswers: ["cordon", "kubectl cordon"],
        rationale: "kubectl cordon marks a node as unschedulable while leaving existing pods running."
    },
    {
        type: "FILL",
        text: "What is the exact name of the authentication webhook component deployed on downstream control plane nodes to validate Rancher tokens when ACE is enabled?",
        answer: "kube-api-auth",
        validAnswers: ["kube-api-auth"],
        rationale: "kube-api-auth runs on downstream control plane nodes so kube-apiserver can authenticate Rancher bearer tokens directly when ACE is used."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Order the steps to provision a new downstream RKE2 cluster on VMware vSphere using Rancher's Node Driver.",
        items: [
            "Create a vSphere Cloud Credential in Rancher with vCenter API credentials",
            "Define Machine Pools specifying vSphere template, CPU/RAM, quantity, and etcd/Control Plane/Worker roles",
            "Configure RKE2 Kubernetes version, CNI plugin, and etcd snapshot settings",
            "Click Create and monitor provisioning until the cluster reaches Active state"
        ],
        correct: [
            "Create a vSphere Cloud Credential in Rancher with vCenter API credentials",
            "Define Machine Pools specifying vSphere template, CPU/RAM, quantity, and etcd/Control Plane/Worker roles",
            "Configure RKE2 Kubernetes version, CNI plugin, and etcd snapshot settings",
            "Click Create and monitor provisioning until the cluster reaches Active state"
        ],
        rationale: "Provisioning a Node Driver cluster starts with creating a Cloud Credential, configuring Machine Pools and node roles, setting RKE2 cluster options (version, CNI, snapshots), and launching provisioning."
    },
    {
        type: "ORDER",
        text: "Order the recommended procedure for safely performing hardware maintenance on a downstream Kubernetes worker node and returning it to service.",
        items: [
            "Drain the worker node (cordoning it and gracefully evicting workloads)",
            "Verify that all non-DaemonSet workloads have rescheduled onto healthy nodes",
            "Perform the required OS or hardware maintenance and reboot the node",
            "Uncordon the worker node so new pods can be scheduled onto it again"
        ],
        correct: [
            "Drain the worker node (cordoning it and gracefully evicting workloads)",
            "Verify that all non-DaemonSet workloads have rescheduled onto healthy nodes",
            "Perform the required OS or hardware maintenance and reboot the node",
            "Uncordon the worker node so new pods can be scheduled onto it again"
        ],
        rationale: "Safe node maintenance requires draining the node, verifying workload evacuation, executing maintenance, and finally uncordoning the node to resume scheduling."
    },
    {
        type: "ORDER",
        text: "Order the sequence in which SUSE Rancher Prime upgrades components during a downstream RKE2 Kubernetes version upgrade.",
        items: [
            "Administrator triggers an on-demand etcd snapshot and selects the next minor Kubernetes version",
            "Rancher upgrades etcd and Control Plane nodes sequentially while preserving quorum",
            "Rancher cordons, drains, and upgrades Worker nodes according to Worker Concurrency settings",
            "Rancher reconciles system charts (CNI, CoreDNS, Ingress) and returns the cluster to Active state"
        ],
        correct: [
            "Administrator triggers an on-demand etcd snapshot and selects the next minor Kubernetes version",
            "Rancher upgrades etcd and Control Plane nodes sequentially while preserving quorum",
            "Rancher cordons, drains, and upgrades Worker nodes according to Worker Concurrency settings",
            "Rancher reconciles system charts (CNI, CoreDNS, Ingress) and returns the cluster to Active state"
        ],
        rationale: "Kubernetes upgrades always back up etcd first, upgrade etcd and control plane nodes before worker nodes, then roll through worker nodes respecting concurrency limits, and finalize system add-ons."
    },
    {
        type: "ORDER",
        text: "Order the workflow for importing (registering) an existing external Kubernetes cluster into SUSE Rancher Prime.",
        items: [
            "Navigate to Cluster Management -> Import Existing -> Generic and enter a cluster name",
            "Copy the Rancher-generated kubectl apply manifest URL command",
            "Run the kubectl apply command against the existing cluster with cluster-admin privileges",
            "Wait for cattle-cluster-agent to deploy and connect back to Rancher until status is Active"
        ],
        correct: [
            "Navigate to Cluster Management -> Import Existing -> Generic and enter a cluster name",
            "Copy the Rancher-generated kubectl apply manifest URL command",
            "Run the kubectl apply command against the existing cluster with cluster-admin privileges",
            "Wait for cattle-cluster-agent to deploy and connect back to Rancher until status is Active"
        ],
        rationale: "Importing a cluster creates a registration record in Rancher, generates a manifest command, applies it to the target cluster to deploy cattle-cluster-agent, and establishes the tunnel back to Rancher."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each downstream cluster type in SUSE Rancher Prime with its corresponding operational model.",
        pairs: [
            { term: "Imported (Registered)", def: "Existing Kubernetes cluster managed via cattle-cluster-agent without infrastructure provisioning" },
            { term: "Custom Cluster", def: "RKE2 or K3s installed onto user-supplied Linux hosts via a registration command" },
            { term: "Node Driver Cluster", def: "VMs and Kubernetes automatically provisioned and scaled via CAPI Machine Pools" },
            { term: "Hosted Kubernetes", def: "Cloud-managed control plane such as EKS, AKS, or GKE integrated via provider APIs" }
        ],
        rationale: "Rancher supports four distinct downstream models depending on whether Rancher manages infrastructure, only Kubernetes, or registers an existing/cloud-hosted cluster."
    },
    {
        type: "MATCHING",
        text: "Match each downstream node role or agent with its primary responsibility.",
        pairs: [
            { term: "etcd role", def: "Stores persistent Kubernetes cluster state using Raft consensus" },
            { term: "Control Plane role", def: "Runs kube-apiserver, kube-controller-manager, and kube-scheduler" },
            { term: "Worker role", def: "Executes user application pods, Ingress controllers, and workloads" },
            { term: "rancher-system-agent", def: "Host-level systemd agent that executes RKE2 installation and upgrade plans" }
        ],
        rationale: "Separating etcd, Control Plane, and Worker responsibilities ensures HA and performance, while rancher-system-agent orchestrates node-level provisioning."
    },
    {
        type: "MATCHING",
        text: "Match each etcd cluster size with its fault tolerance and quorum requirement.",
        pairs: [
            { term: "1 etcd node", def: "Quorum of 1; tolerates 0 node failures (non-HA development only)" },
            { term: "3 etcd nodes", def: "Quorum of 2; tolerates 1 node failure (standard production HA)" },
            { term: "5 etcd nodes", def: "Quorum of 3; tolerates 2 simultaneous node failures (high resilience)" },
            { term: "4 etcd nodes", def: "Quorum of 3; tolerates only 1 node failure and is discouraged" }
        ],
        rationale: "Raft consensus requires floor(N/2) + 1 healthy nodes for quorum, which is why odd counts (3 or 5) are standard for production."
    },
    {
        type: "MATCHING",
        text: "Match each node lifecycle or cluster feature with its exact behavior in SUSE Rancher Prime.",
        pairs: [
            { term: "Cordon", def: "Prevents new pods from scheduling on a node without evicting running pods" },
            { term: "Drain", def: "Cordons a node and gracefully evicts running pods to other healthy nodes" },
            { term: "Uncordon", def: "Clears SchedulingDisabled so the Kubernetes scheduler can place pods on the node again" },
            { term: "Authorized Cluster Endpoint", def: "Enables direct kubectl access to the downstream API bypassing Rancher Server" }
        ],
        rationale: "Understanding cordon, drain, uncordon, and ACE is fundamental for day-2 maintenance and resilient operations in SUSE Rancher Prime."
    },
    {
        type: "MATCHING",
        text: "Match each RKE2 etcd snapshot restore mode or component with its scope.",
        pairs: [
            { term: "Only etcd", def: "Restores Kubernetes API objects and cluster state without changing cluster spec or version" },
            { term: "Kubernetes version and etcd", def: "Restores etcd state and rolls back the downstream Kubernetes version" },
            { term: "Cluster config, K8s version, and etcd", def: "Performs a full rollback of cluster configuration, Kubernetes version, and etcd state" },
            { term: "S3 Snapshot Target", def: "Stores recurring and manual etcd backups in external object storage for disaster recovery" }
        ],
        rationale: "Rancher offers granular etcd snapshot restore modes and S3 integration so administrators can recover cleanly from accidental deletions or failed upgrades."
    }
]);
