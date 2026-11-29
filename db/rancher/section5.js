// =============================================================================
// SECTION 5: WORKLOADS, NETWORKING & INGRESS
// =============================================================================
// [Topic Overview]
// This section covers Kubernetes workload orchestration in SUSE Rancher Prime,
// advanced pod scheduling, autoscaling, container health probes, Services,
// NGINX Ingress routing, CNI plugins, CoreDNS, and NetworkPolicy enforcement.
// -----------------------------------------------------------------------------
//
// * Kubernetes Workloads in Rancher UI & CLI
//   - Deployments, StatefulSets, DaemonSets, Jobs, CronJobs, ReplicaSets, Pods
//
// * Scheduling, Scaling & Updates
//   - nodeSelector, Node Affinity, Taints & Tolerations, HPA, Rolling Updates
//
// * Container Health Probes
//   - Liveness, Readiness, and Startup Probes
//
// * Services & Service Discovery
//   - ClusterIP, NodePort, LoadBalancer, Headless, ExternalName, CoreDNS
//
// * Ingress & NGINX Ingress Controller
//   - Host-based & Path-based Routing, TLS Termination, IngressClass
//
// * CNI Plugins & NetworkPolicies
//   - Canal, Calico, Cilium, Flannel, Multus, Ingress/Egress NetworkPolicies
//
// =============================================================================
window.loadTopic("Workloads, Networking & Ingress", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (1 - 35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "A cluster administrator in SUSE Rancher needs to deploy a log-collection agent that must run exactly one Pod on every worker node, including any new nodes added to the cluster later. Which workload controller should be used?",
        options: [
            { text: "DaemonSet", correct: true },
            { text: "StatefulSet", correct: false },
            { text: "Deployment", correct: false },
            { text: "ReplicaSet", correct: false }
        ],
        rationale: "A DaemonSet ensures that all (or a selected subset of) nodes run a copy of a Pod. As nodes are added to the cluster, Pods are automatically scheduled onto them, making it ideal for log collectors and monitoring agents."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes workload controller provides stable, unique network identifiers (such as web-0, web-1) and ordered, graceful deployment and scaling for stateful applications?",
        options: [
            { text: "StatefulSet", correct: true },
            { text: "Deployment", correct: false },
            { text: "DaemonSet", correct: false },
            { text: "Job", correct: false }
        ],
        rationale: "StatefulSets maintain sticky identities for each Pod (ordinal indices starting at 0), stable DNS names via a Headless Service, and ordered startup, scaling, and termination."
    },
    {
        type: "SINGLE",
        text: "You are configuring a Deployment in the Rancher UI and want to ensure zero downtime while updating container images, with at most 1 extra Pod created above the desired replica count and 0 Pods unavailable during the rollout. Which RollingUpdate settings achieve this?",
        options: [
            { text: "maxSurge: 1, maxUnavailable: 0", correct: true },
            { text: "maxSurge: 0, maxUnavailable: 1", correct: false },
            { text: "maxSurge: 1, maxUnavailable: 1", correct: false },
            { text: "maxSurge: 25%, maxUnavailable: 25%", correct: false }
        ],
        rationale: "Setting maxSurge to 1 and maxUnavailable to 0 instructs the Deployment controller to create one new Pod and wait until it becomes Ready before terminating an old Pod, guaranteeing full capacity throughout the update."
    },
    {
        type: "SINGLE",
        text: "A Deployment rollout introduced a broken application image in a downstream RKE2 cluster. Which kubectl command immediately reverts the Deployment named 'frontend' in namespace 'prod' to its previous revision?",
        options: [
            { text: "kubectl rollout undo deployment/frontend -n prod", correct: true },
            { text: "kubectl rollout revert deployment/frontend -n prod", correct: false },
            { text: "kubectl rollout restart deployment/frontend -n prod", correct: false },
            { text: "kubectl scale deployment/frontend --previous -n prod", correct: false }
        ],
        rationale: "The 'kubectl rollout undo' command rolls back a Deployment to the previous ReplicaSet revision stored in its revisionHistoryLimit."
    },
    {
        type: "SINGLE",
        text: "What happens when a container fails its Readiness Probe in Kubernetes?",
        options: [
            { text: "The Pod's IP address is removed from the Endpoints of all matching Services, but the container is not restarted.", correct: true },
            { text: "The kubelet immediately kills and restarts the failing container.", correct: false },
            { text: "The Pod is evicted from the node and rescheduled onto another node.", correct: false },
            { text: "The Deployment controller reduces the desired replica count by one.", correct: false }
        ],
        rationale: "A failed Readiness Probe signals that the container is not ready to serve traffic, so kube-proxy stops routing Service traffic to it by removing its IP from Service Endpoints without restarting the container."
    },
    {
        type: "SINGLE",
        text: "A legacy Java application running in a Rancher-managed cluster requires up to 90 seconds to initialize before responding to HTTP requests. Which probe should be configured to protect the container from being prematurely killed by a Liveness Probe during slow startup?",
        options: [
            { text: "Startup Probe", correct: true },
            { text: "Readiness Probe", correct: false },
            { text: "PreStop Hook", correct: false },
            { text: "PostStart Hook", correct: false }
        ],
        rationale: "A Startup Probe disables Liveness and Readiness checks until it succeeds. This allows slow-starting containers to initialize safely without weakening Liveness Probe thresholds for normal runtime."
    },
    {
        type: "SINGLE",
        text: "Which action does the kubelet take when a container repeatedly fails its Liveness Probe beyond the configured failureThreshold?",
        options: [
            { text: "It kills the container and subjects it to the Pod's restartPolicy.", correct: true },
            { text: "It marks the node as NotReady and cordons it.", correct: false },
            { text: "It only removes the Pod from Service Endpoints without restarting it.", correct: false },
            { text: "It triggers a HorizontalPodAutoscaler scale-up event.", correct: false }
        ],
        rationale: "Liveness Probes detect deadlocked or unresponsive containers. When failureThreshold is reached, the kubelet terminates the container and restarts it according to the Pod's restartPolicy (Always or OnFailure)."
    },
    {
        type: "SINGLE",
        text: "A Rancher administrator applies the taint 'dedicated=gpu:NoExecute' to a worker node. What happens to existing Pods running on that node that do NOT have a matching toleration?",
        options: [
            { text: "They are immediately evicted from the node.", correct: true },
            { text: "They continue running, but no new Pods without the toleration can be scheduled there.", correct: false },
            { text: "The scheduler prefers to avoid the node but allows existing Pods to stay.", correct: false },
            { text: "They are paused until a matching toleration is patched onto the Pod spec.", correct: false }
        ],
        rationale: "The NoExecute taint effect both prevents new Pods without a matching toleration from being scheduled and immediately evicts already-running Pods that do not tolerate the taint."
    },
    {
        type: "SINGLE",
        text: "What is the key difference between 'requiredDuringSchedulingIgnoredDuringExecution' and 'preferredDuringSchedulingIgnoredDuringExecution' in Node Affinity?",
        options: [
            { text: "Required acts as a hard constraint that prevents scheduling if unmet, whereas preferred acts as a soft preference weighted by the scheduler.", correct: true },
            { text: "Required evicts running Pods if node labels change, whereas preferred does not.", correct: false },
            { text: "Required applies only to DaemonSets, whereas preferred applies only to Deployments.", correct: false },
            { text: "Required evaluates Taints, whereas preferred evaluates nodeSelector labels.", correct: false }
        ],
        rationale: "Both rules ignore label changes during execution, but 'requiredDuringScheduling' is a mandatory rule (Pod stays Pending if no node matches), while 'preferredDuringScheduling' is a weighted soft rule."
    },
    {
        type: "SINGLE",
        text: "Which component must be deployed and functioning in a Kubernetes cluster for a HorizontalPodAutoscaler (HPA) to scale Pods based on CPU or memory utilization?",
        options: [
            { text: "Metrics Server", correct: true },
            { text: "CoreDNS", correct: false },
            { text: "NGINX Ingress Controller", correct: false },
            { text: "etcd", correct: false }
        ],
        rationale: "The HorizontalPodAutoscaler queries the resource metrics API (metrics.k8s.io), which is served by the Kubernetes Metrics Server. Without it, CPU and memory-based HPA scaling cannot compute utilization."
    },
    {
        type: "SINGLE",
        text: "In order for a HorizontalPodAutoscaler (HPA) to calculate percentage-based CPU utilization for a Deployment, what MUST be defined in the Pod container specification?",
        options: [
            { text: "CPU resource requests (resources.requests.cpu)", correct: true },
            { text: "CPU resource limits (resources.limits.cpu)", correct: false },
            { text: "A Startup Probe with cpuThreshold", correct: false },
            { text: "A PodDisruptionBudget", correct: false }
        ],
        rationale: "HPA calculates target CPU utilization as a percentage of each container's requested CPU (resources.requests.cpu). If requests are missing, HPA reports '<unknown>' for current utilization."
    },
    {
        type: "SINGLE",
        text: "You need to run a database cleanup script once every night at 02:00 UTC in a Rancher-managed cluster. Which Kubernetes workload resource is designed for this purpose?",
        options: [
            { text: "CronJob", correct: true },
            { text: "Job", correct: false },
            { text: "DaemonSet", correct: false },
            { text: "StatefulSet", correct: false }
        ],
        rationale: "A CronJob creates Job objects on a repeating schedule defined in standard cron format (such as '0 2 * * *')."
    },
    {
        type: "SINGLE",
        text: "In a CronJob specification, which concurrencyPolicy setting ensures that if a previous Job run has not finished yet, the new scheduled run is skipped?",
        options: [
            { text: "Forbid", correct: true },
            { text: "Replace", correct: false },
            { text: "Allow", correct: false },
            { text: "Deny", correct: false }
        ],
        rationale: "Setting spec.concurrencyPolicy to 'Forbid' prevents concurrent runs by skipping the new Job if the previous one is still running. 'Replace' cancels the running Job, and 'Allow' permits overlap."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes Service type exposes an application on a static port across every node's IP address within the default port range 30000-32767?",
        options: [
            { text: "NodePort", correct: true },
            { text: "ClusterIP", correct: false },
            { text: "ExternalName", correct: false },
            { text: "Headless", correct: false }
        ],
        rationale: "A NodePort Service builds on top of ClusterIP and opens a specific port (default range 30000-32767) on every cluster node, forwarding incoming traffic to the Service's ClusterIP."
    },
    {
        type: "SINGLE",
        text: "What is the default Service type created when you define a Kubernetes Service manifest without explicitly specifying 'spec.type'?",
        options: [
            { text: "ClusterIP", correct: true },
            { text: "NodePort", correct: false },
            { text: "LoadBalancer", correct: false },
            { text: "ExternalName", correct: false }
        ],
        rationale: "ClusterIP is the default Service type in Kubernetes. It allocates an internal virtual IP address reachable only from within the cluster."
    },
    {
        type: "SINGLE",
        text: "How is a Headless Service defined in a Kubernetes Service manifest so that CoreDNS returns individual Pod IP A/AAAA records instead of a single virtual ClusterIP?",
        options: [
            { text: "By setting spec.clusterIP: None", correct: true },
            { text: "By setting spec.type: Headless", correct: false },
            { text: "By omitting spec.ports", correct: false },
            { text: "By setting spec.publishNotReadyAddresses: false", correct: false }
        ],
        rationale: "Setting spec.clusterIP to 'None' creates a Headless Service. No virtual IP is allocated and no kube-proxy load balancing occurs; DNS queries return the individual Pod IPs directly."
    },
    {
        type: "SINGLE",
        text: "Which Service type maps a Kubernetes Service name to an external DNS hostname (such as db.example.com) by returning a DNS CNAME record rather than proxying traffic?",
        options: [
            { text: "ExternalName", correct: true },
            { text: "LoadBalancer", correct: false },
            { text: "ClusterIP", correct: false },
            { text: "NodePort", correct: false }
        ],
        rationale: "An ExternalName Service operates at the DNS level, returning a CNAME record pointing to spec.externalName without allocating a ClusterIP or using label selectors."
    },
    {
        type: "SINGLE",
        text: "In an RKE2 downstream cluster provisioned by SUSE Rancher, which CNI plugin is deployed by default?",
        options: [
            { text: "Canal (Flannel + Calico)", correct: true },
            { text: "Flannel only", correct: false },
            { text: "Weave Net", correct: false },
            { text: "OVN-Kubernetes", correct: false }
        ],
        rationale: "RKE2 deploys Canal by default, which combines Flannel for VXLAN overlay pod networking with Calico (Felix) for NetworkPolicy enforcement."
    },
    {
        type: "SINGLE",
        text: "Why is Canal preferred over standalone Flannel when security teams require Kubernetes NetworkPolicy enforcement in a Rancher-managed cluster?",
        options: [
            { text: "Flannel alone does not enforce NetworkPolicies, whereas Canal integrates Calico's policy engine to enforce them.", correct: true },
            { text: "Flannel does not support IPv4 Pod networking.", correct: false },
            { text: "Canal replaces CoreDNS with an encrypted DNS resolver.", correct: false },
            { text: "Flannel cannot run on SUSE Linux Enterprise Server nodes.", correct: false }
        ],
        rationale: "Flannel provides only Layer 3 overlay connectivity and ignores NetworkPolicy objects. Canal pairs Flannel's VXLAN overlay with Calico's policy controller to enforce NetworkPolicies."
    },
    {
        type: "SINGLE",
        text: "Which CNI plugin leverages eBPF in the Linux kernel to provide high-performance networking, NetworkPolicy enforcement, and optional kube-proxy replacement in RKE2 clusters?",
        options: [
            { text: "Cilium", correct: true },
            { text: "Flannel", correct: false },
            { text: "Multus", correct: false },
            { text: "Canal", correct: false }
        ],
        rationale: "Cilium uses Linux kernel eBPF programs for packet forwarding, Layer 3/4/7 NetworkPolicy enforcement, Hubble observability, and optional replacement of kube-proxy."
    },
    {
        type: "SINGLE",
        text: "A telecom workload in an RKE2 cluster requires attaching a secondary SR-IOV or VLAN network interface directly to Pods in addition to the default cluster Pod network. Which CNI meta-plugin enables multiple network interfaces per Pod?",
        options: [
            { text: "Multus", correct: true },
            { text: "Calico", correct: false },
            { text: "Flannel", correct: false },
            { text: "CoreDNS", correct: false }
        ],
        rationale: "Multus is a CNI meta-plugin that allows attaching multiple network interfaces to a single Pod using NetworkAttachmentDefinition custom resources alongside a primary CNI such as Canal, Calico, or Cilium."
    },
    {
        type: "SINGLE",
        text: "In an RKE2 cluster provisioned through SUSE Rancher, which Ingress Controller is installed by default?",
        options: [
            { text: "NGINX Ingress Controller", correct: true },
            { text: "Traefik", correct: false },
            { text: "HAProxy Ingress", correct: false },
            { text: "Envoy Gateway", correct: false }
        ],
        rationale: "RKE2 deploys the NGINX Ingress Controller (rke2-ingress-nginx) as a DaemonSet by default, whereas K3s uses Traefik by default."
    },
    {
        type: "SINGLE",
        text: "You configure an Ingress resource to terminate HTTPS traffic for 'app.suse-lab.local'. Where must the TLS certificate and private key be stored so the NGINX Ingress Controller can reference them in 'spec.tls.secretName'?",
        options: [
            { text: "In a kubernetes.io/tls Secret within the same namespace as the Ingress resource", correct: true },
            { text: "In a ConfigMap within the kube-system namespace", correct: false },
            { text: "In a PersistentVolume mounted on the worker nodes", correct: false },
            { text: "In the cattle-system namespace regardless of the Ingress namespace", correct: false }
        ],
        rationale: "Ingress TLS termination requires a Secret of type kubernetes.io/tls containing tls.crt and tls.key located in the exact same namespace as the Ingress object."
    },
    {
        type: "SINGLE",
        text: "In a Kubernetes Ingress rule, which pathType matches URL paths by element-wise prefix (for example, '/api' matches '/api' and '/api/v1' but NOT '/apiv2')?",
        options: [
            { text: "Prefix", correct: true },
            { text: "Exact", correct: false },
            { text: "ImplementationSpecific", correct: false },
            { text: "Wildcard", correct: false }
        ],
        rationale: "The 'Prefix' pathType matches based on a URL path prefix split by '/'. Thus '/api' matches '/api' and '/api/v1' but does not match '/apiv2'."
    },
    {
        type: "SINGLE",
        text: "A Pod in the 'payments' namespace needs to connect to a ClusterIP Service named 'ledger-svc' in the 'finance' namespace. What is the full FQDN resolved by CoreDNS?",
        options: [
            { text: "ledger-svc.finance.svc.cluster.local", correct: true },
            { text: "finance.ledger-svc.svc.cluster.local", correct: false },
            { text: "ledger-svc.finance.pod.cluster.local", correct: false },
            { text: "ledger-svc.payments.svc.cluster.local", correct: false }
        ],
        rationale: "Kubernetes DNS records for Services follow the format <service-name>.<namespace>.svc.<cluster-domain>, which by default is ledger-svc.finance.svc.cluster.local."
    },
    {
        type: "SINGLE",
        text: "Where is the CoreDNS configuration (Corefile) stored in a standard Rancher-managed Kubernetes cluster?",
        options: [
            { text: "In a ConfigMap named coredns (or rke2-coredns) in the kube-system namespace", correct: true },
            { text: "In /etc/coredns/Corefile on every worker node", correct: false },
            { text: "In a Secret named coredns-config in the cattle-system namespace", correct: false },
            { text: "In the kube-apiserver static Pod manifest", correct: false }
        ],
        rationale: "CoreDNS loads its Corefile from a ConfigMap in the kube-system namespace (rke2-coredns in RKE2 or coredns in standard clusters)."
    },
    {
        type: "SINGLE",
        text: "By default, before any NetworkPolicy objects are created in a namespace, how does Kubernetes handle Pod-to-Pod network traffic?",
        options: [
            { text: "All Pods are non-isolated and can freely send and receive traffic from all other Pods in the cluster.", correct: true },
            { text: "All Ingress traffic is denied while Egress traffic is allowed.", correct: false },
            { text: "Pods can only communicate with other Pods in the same namespace.", correct: false },
            { text: "All Pod-to-Pod traffic is blocked until an explicit allow policy is created.", correct: false }
        ],
        rationale: "Kubernetes networking is open by default. A Pod only becomes isolated for a given direction (Ingress or Egress) once at least one NetworkPolicy selects that Pod for that policyType."
    },
    {
        type: "SINGLE",
        text: "You apply a NetworkPolicy in namespace 'prod' with 'podSelector: {}' and 'policyTypes: [Ingress]' and no ingress rules defined. What is the effect?",
        options: [
            { text: "All incoming (Ingress) traffic to all Pods in the 'prod' namespace is denied by default.", correct: true },
            { text: "All incoming and outgoing traffic for the entire cluster is denied.", correct: false },
            { text: "All Pods in 'prod' are allowed to receive traffic from any namespace.", correct: false },
            { text: "Only outgoing (Egress) DNS traffic is blocked in the 'prod' namespace.", correct: false }
        ],
        rationale: "An empty podSelector ({}) selects all Pods in the namespace. Listing Ingress in policyTypes with no ingress allow rules creates a default-deny-all-ingress policy for that namespace."
    },
    {
        type: "SINGLE",
        text: "When writing a Kubernetes NetworkPolicy that restricts Egress traffic for Pods in a namespace, which service traffic is commonly broken if you forget to add an explicit Egress allow rule for UDP/TCP port 53?",
        options: [
            { text: "DNS resolution via CoreDNS", correct: true },
            { text: "Kubelet health probes", correct: false },
            { text: "Container image pulls by containerd", correct: false },
            { text: "etcd leader election", correct: false }
        ],
        rationale: "When a default-deny Egress NetworkPolicy is applied to Pods, DNS queries on UDP/TCP port 53 to CoreDNS in kube-system are blocked unless explicitly permitted."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes object protects a Deployment from losing too many replicas simultaneously during voluntary disruptions such as node drains or cluster upgrades in Rancher?",
        options: [
            { text: "PodDisruptionBudget (PDB)", correct: true },
            { text: "HorizontalPodAutoscaler (HPA)", correct: false },
            { text: "LimitRange", correct: false },
            { text: "NetworkPolicy", correct: false }
        ],
        rationale: "A PodDisruptionBudget specifies minAvailable or maxUnavailable replicas so voluntary evictions (like kubectl drain during RKE2 upgrades) do not violate application availability requirements."
    },
    {
        type: "SINGLE",
        text: "In a Pod specification, what is the purpose of an Init Container?",
        options: [
            { text: "To run to completion sequentially before any main application containers start.", correct: true },
            { text: "To run continuously alongside the main container to stream logs.", correct: false },
            { text: "To restart automatically whenever the main container crashes.", correct: false },
            { text: "To intercept and encrypt incoming Ingress TLS traffic.", correct: false }
        ],
        rationale: "Init Containers execute in order before app containers start. Each Init Container must exit with status 0 before the next one or the main containers are launched."
    },
    {
        type: "SINGLE",
        text: "When viewing a Deployment in the SUSE Rancher UI, which built-in action allows you to interactively execute commands inside a running Pod's container directly from your browser?",
        options: [
            { text: "Execute Shell", correct: true },
            { text: "View Logs", correct: false },
            { text: "Redeploy", correct: false },
            { text: "Download YAML", correct: false }
        ],
        rationale: "Rancher UI provides the 'Execute Shell' action on running Pods, which opens an interactive terminal session equivalent to 'kubectl exec -it <pod> -- /bin/sh'."
    },
    {
        type: "SINGLE",
        text: "Why should a cluster administrator generally avoid creating standalone ReplicaSets directly instead of Deployments?",
        options: [
            { text: "Deployments manage ReplicaSets automatically and provide declarative rolling updates, rollbacks, and revision history.", correct: true },
            { text: "ReplicaSets cannot scale Pods beyond 3 replicas.", correct: false },
            { text: "ReplicaSets do not support Readiness or Liveness Probes.", correct: false },
            { text: "ReplicaSets cannot be exposed by Kubernetes Services.", correct: false }
        ],
        rationale: "While ReplicaSets maintain a stable set of Pods, they do not support declarative rolling updates or rollbacks. Deployments are the recommended higher-level abstraction."
    },
    {
        type: "SINGLE",
        text: "In a Kubernetes Service manifest, which field determines which Pods receive traffic routed by the Service?",
        options: [
            { text: "spec.selector", correct: true },
            { text: "metadata.labels", correct: false },
            { text: "spec.nodeSelector", correct: false },
            { text: "spec.clusterIP", correct: false }
        ],
        rationale: "The Service's spec.selector matches labels on Pods in the same namespace. Matching Ready Pods are automatically added to the Service's Endpoints/EndpointSlices."
    },
    {
        type: "SINGLE",
        text: "You create a Deployment with 4 replicas, and you want to ensure that no two Pods of this Deployment are scheduled onto the same worker node for high availability. Which scheduling feature should you configure?",
        options: [
            { text: "Pod Anti-Affinity (podAntiAffinity) with topologyKey: kubernetes.io/hostname", correct: true },
            { text: "nodeSelector with kubernetes.io/hostname", correct: false },
            { text: "Node Affinity with preferredDuringScheduling", correct: false },
            { text: "Taints and Tolerations on the Deployment", correct: false }
        ],
        rationale: "Pod Anti-Affinity with topologyKey kubernetes.io/hostname instructs the scheduler to avoid placing Pods matching the same label selector on a node that already hosts one."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (36 - 46)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe differences between a Deployment and a StatefulSet in Kubernetes? (Select 2 options)",
        options: [
            { text: "StatefulSet Pods receive predictable, persistent ordinal names (e.g., app-0, app-1), whereas Deployment Pods receive random suffixes.", correct: true },
            { text: "StatefulSets can dynamically provision a dedicated PersistentVolumeClaim for each Pod via volumeClaimTemplates.", correct: true },
            { text: "Deployments cannot be scaled horizontally with kubectl scale.", correct: false },
            { text: "StatefulSets always run one Pod per node like a DaemonSet.", correct: false }
        ],
        rationale: "StatefulSets provide stable ordinal identities and per-Pod storage using volumeClaimTemplates, while Deployments treat all Pods as interchangeable stateless replicas with random hashes."
    },
    {
        type: "MULTI",
        text: "Which THREE probe mechanisms are supported by kubelet for Liveness, Readiness, and Startup Probes? (Select 3 options)",
        options: [
            { text: "httpGet (HTTP GET request against a container port and path)", correct: true },
            { text: "tcpSocket (TCP connection check against a container port)", correct: true },
            { text: "exec (executing a command inside the container and checking for exit code 0)", correct: true },
            { text: "icmpPing (sending an ICMP echo request to the Pod IP)", correct: false },
            { text: "sshExec (connecting to the container via SSH)", correct: false }
        ],
        rationale: "Kubelet supports httpGet, tcpSocket, exec, and grpc probes. ICMP ping and SSH are not supported Kubernetes probe mechanisms."
    },
    {
        type: "MULTI",
        text: "Which TWO fields are valid taint effects in Kubernetes node taints? (Select 2 options)",
        options: [
            { text: "NoSchedule", correct: true },
            { text: "PreferNoSchedule", correct: true },
            { text: "SoftEvict", correct: false },
            { text: "HardBlock", correct: false }
        ],
        rationale: "The three valid taint effects in Kubernetes are NoSchedule, PreferNoSchedule, and NoExecute. SoftEvict and HardBlock do not exist."
    },
    {
        type: "MULTI",
        text: "Which TWO CNI plugins natively support enforcing Kubernetes NetworkPolicy resources in SUSE Rancher RKE2 clusters? (Select 2 options)",
        options: [
            { text: "Calico", correct: true },
            { text: "Cilium", correct: true },
            { text: "Flannel (standalone)", correct: false },
            { text: "Multus (without a policy-enforcing primary CNI)", correct: false }
        ],
        rationale: "Calico, Canal (which embeds Calico), and Cilium enforce Kubernetes NetworkPolicies. Standalone Flannel and Multus alone do not enforce NetworkPolicies."
    },
    {
        type: "MULTI",
        text: "Which TWO routing capabilities are natively provided by a Kubernetes Ingress resource with the NGINX Ingress Controller? (Select 2 options)",
        options: [
            { text: "Host-based HTTP/HTTPS virtual hosting (e.g., api.example.com vs web.example.com)", correct: true },
            { text: "Path-based HTTP/HTTPS routing (e.g., /orders to orders-svc and /catalog to catalog-svc)", correct: true },
            { text: "Direct Layer 2 ARP load balancing for bare-metal nodes", correct: false },
            { text: "Automatic creation of Kubernetes worker nodes when traffic spikes", correct: false }
        ],
        rationale: "Ingress provides Layer 7 HTTP/HTTPS routing based on hostnames and URL paths, as well as TLS termination. Layer 2 load balancing is handled by tools like MetalLB."
    },
    {
        type: "MULTI",
        text: "Which TWO statements are true regarding a Kubernetes Job resource? (Select 2 options)",
        options: [
            { text: "Its spec.template.spec.restartPolicy must be set to Never or OnFailure.", correct: true },
            { text: "It tracks successful Pod completions until spec.completions is reached.", correct: true },
            { text: "Its Pods are automatically deleted immediately upon completion by default.", correct: false },
            { text: "Its restartPolicy defaults to Always.", correct: false }
        ],
        rationale: "Jobs run batch tasks to completion, requiring restartPolicy to be Never or OnFailure (not Always). Completed Pods remain for inspection/logs unless ttlSecondsAfterFinished is configured."
    },
    {
        type: "MULTI",
        text: "Which TWO selector types can be used inside a NetworkPolicy 'from' or 'to' peer block to allow traffic between Pods? (Select 2 options)",
        options: [
            { text: "podSelector", correct: true },
            { text: "namespaceSelector", correct: true },
            { text: "nodeSelector", correct: false },
            { text: "serviceSelector", correct: false }
        ],
        rationale: "NetworkPolicy rules allow filtering peers by podSelector, namespaceSelector, and ipBlock. nodeSelector and serviceSelector are not valid NetworkPolicy peer fields."
    },
    {
        type: "MULTI",
        text: "In a Rancher-managed cluster, which TWO statements accurately describe how a LoadBalancer Service operates? (Select 2 options)",
        options: [
            { text: "It automatically creates an underlying NodePort and ClusterIP Service.", correct: true },
            { text: "It requires a cloud provider controller (CCM) or a bare-metal solution like MetalLB/Klipper to assign an External IP.", correct: true },
            { text: "It performs Layer 7 URL path routing without an Ingress Controller.", correct: false },
            { text: "It only works with StatefulSets and cannot target Deployments.", correct: false }
        ],
        rationale: "A LoadBalancer Service builds upon NodePort and ClusterIP and relies on an external cloud load balancer or on-prem provider (such as MetalLB) to provision an External IP."
    },
    {
        type: "MULTI",
        text: "Which THREE fields can be configured in a HorizontalPodAutoscaler (HPA) manifest? (Select 3 options)",
        options: [
            { text: "scaleTargetRef", correct: true },
            { text: "minReplicas and maxReplicas", correct: true },
            { text: "metrics (such as Resource CPU/Memory or Custom metrics)", correct: true },
            { text: "nodeSelector", correct: false },
            { text: "ingressClassName", correct: false }
        ],
        rationale: "An HPA spec defines scaleTargetRef (the Deployment or StatefulSet to scale), minReplicas/maxReplicas bounds, and target metrics."
    },
    {
        type: "MULTI",
        text: "You notice a newly created Pod is stuck in the 'Pending' state in the Rancher UI. Which TWO issues are common root causes of a Pod remaining in Pending? (Select 2 options)",
        options: [
            { text: "No worker node has sufficient unallocated CPU or memory to satisfy the Pod's resource requests.", correct: true },
            { text: "The Pod's nodeSelector, Node Affinity, or missing Tolerations prevent it from matching any available node.", correct: true },
            { text: "The container image tag does not exist in the registry.", correct: false },
            { text: "The application inside the container exited with error code 1.", correct: false }
        ],
        rationale: "Pending indicates the kube-scheduler cannot place the Pod on a node (due to insufficient resources, taints, affinity/nodeSelector constraints, or unbound PVCs). Missing images cause ImagePullBackOff, and app exits cause CrashLoopBackOff."
    },
    {
        type: "MULTI",
        text: "Which TWO statements are true when a NetworkPolicy contains both a 'namespaceSelector' and a 'podSelector' inside the SAME list item (without a leading dash before the second selector)? (Select 2 options)",
        options: [
            { text: "The two selectors are combined with a logical AND condition.", correct: true },
            { text: "Only Pods matching the podSelector inside namespaces matching the namespaceSelector are allowed.", correct: true },
            { text: "The two selectors are combined with a logical OR condition.", correct: false },
            { text: "Kubernetes rejects the NetworkPolicy manifest as a syntax error.", correct: false }
        ],
        rationale: "In YAML, placing namespaceSelector and podSelector in the same array element evaluates them with logical AND. Separating them into two array items (each with a '-') evaluates them with logical OR."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (47 - 54)
    // =========================================================================
    {
        type: "FILL",
        text: "Enter the exact kubectl command to scale a Deployment named 'webapp' in the default namespace to 5 replicas.",
        answer: "kubectl scale deployment webapp --replicas=5",
        validAnswers: [
            "kubectl scale deployment webapp --replicas=5",
            "kubectl scale deployment/webapp --replicas=5",
            "kubectl scale deploy webapp --replicas=5",
            "kubectl scale deploy/webapp --replicas=5"
        ],
        rationale: "The 'kubectl scale deployment <name> --replicas=<count>' command imperatively updates the desired replica count of a Deployment."
    },
    {
        type: "FILL",
        text: "Enter the exact kubectl command to check the live rollout status of a Deployment named 'api-server' in the current namespace.",
        answer: "kubectl rollout status deployment/api-server",
        validAnswers: [
            "kubectl rollout status deployment/api-server",
            "kubectl rollout status deployment api-server",
            "kubectl rollout status deploy/api-server",
            "kubectl rollout status deploy api-server"
        ],
        rationale: "The 'kubectl rollout status' command watches a Deployment rollout until it completes or fails."
    },
    {
        type: "FILL",
        text: "What value must be assigned to 'spec.clusterIP' in a Service manifest to create a Headless Service?",
        answer: "None",
        validAnswers: ["None", "none"],
        rationale: "Setting 'spec.clusterIP: None' creates a Headless Service without a virtual IP, allowing CoreDNS to return individual Pod IP addresses."
    },
    {
        type: "FILL",
        text: "Enter the exact kubectl command to taint a node named 'worker-01' with key 'env', value 'prod', and effect 'NoSchedule'.",
        answer: "kubectl taint nodes worker-01 env=prod:NoSchedule",
        validAnswers: [
            "kubectl taint nodes worker-01 env=prod:NoSchedule",
            "kubectl taint node worker-01 env=prod:NoSchedule"
        ],
        rationale: "Node taints are applied using 'kubectl taint nodes <node-name> <key>=<value>:<effect>'."
    },
    {
        type: "FILL",
        text: "What is the default Kubernetes cluster DNS domain suffix appended to Services by CoreDNS (for example, my-svc.default.svc.<domain>)?",
        answer: "cluster.local",
        validAnswers: ["cluster.local"],
        rationale: "By default, Kubernetes clusters use 'cluster.local' as the internal DNS domain managed by CoreDNS."
    },
    {
        type: "FILL",
        text: "Enter the exact Ingress spec field name used in Kubernetes 1.18+ to specify which Ingress Controller should process an Ingress resource (replacing the deprecated kubernetes.io/ingress.class annotation).",
        answer: "ingressClassName",
        validAnswers: ["ingressClassName", "spec.ingressClassName"],
        rationale: "Modern Kubernetes Ingress manifests specify 'spec.ingressClassName' (for example, 'nginx') to bind the Ingress to a specific IngressClass."
    },
    {
        type: "FILL",
        text: "Enter the exact kubectl command to view the revision history of a Deployment named 'frontend'.",
        answer: "kubectl rollout history deployment/frontend",
        validAnswers: [
            "kubectl rollout history deployment/frontend",
            "kubectl rollout history deployment frontend",
            "kubectl rollout history deploy/frontend",
            "kubectl rollout history deploy frontend"
        ],
        rationale: "The 'kubectl rollout history' command lists stored revisions of a Deployment, DaemonSet, or StatefulSet."
    },
    {
        type: "FILL",
        text: "Enter the exact kubectl command to create a HorizontalPodAutoscaler for Deployment 'web' that maintains 70% average CPU utilization with a minimum of 2 and maximum of 10 replicas.",
        answer: "kubectl autoscale deployment web --cpu-percent=70 --min=2 --max=10",
        validAnswers: [
            "kubectl autoscale deployment web --cpu-percent=70 --min=2 --max=10",
            "kubectl autoscale deploy web --cpu-percent=70 --min=2 --max=10",
            "kubectl autoscale deployment/web --cpu-percent=70 --min=2 --max=10",
            "kubectl autoscale deployment web --min=2 --max=10 --cpu-percent=70"
        ],
        rationale: "The 'kubectl autoscale' command imperatively generates an HPA targeting a Deployment with specified CPU percentage and replica bounds."
    },

    // =========================================================================
    // ORDERING QUESTIONS (55 - 58)
    // =========================================================================
    {
        type: "ORDER",
        text: "Place the steps of a Kubernetes Deployment RollingUpdate (with maxSurge: 1, maxUnavailable: 0) in the correct chronological order.",
        items: [
            "The Deployment controller terminates one old Pod from the previous ReplicaSet.",
            "The Deployment controller creates a new ReplicaSet with the updated Pod template.",
            "The new Pod passes its Readiness Probe and is added to Service Endpoints.",
            "A new Pod is scheduled and started by the new ReplicaSet."
        ],
        correct: [
            "The Deployment controller creates a new ReplicaSet with the updated Pod template.",
            "A new Pod is scheduled and started by the new ReplicaSet.",
            "The new Pod passes its Readiness Probe and is added to Service Endpoints.",
            "The Deployment controller terminates one old Pod from the previous ReplicaSet."
        ],
        rationale: "During a zero-downtime RollingUpdate, a new ReplicaSet is created first, a new Pod starts and passes Readiness checks, and only then is an old Pod terminated."
    },
    {
        type: "ORDER",
        text: "Order the path of an external HTTPS request arriving at an application exposed via an NGINX Ingress Controller in an RKE2 cluster.",
        items: [
            "The NGINX Ingress Controller terminates TLS and evaluates host/path rules.",
            "The external client resolves the hostname and sends HTTPS traffic to the LoadBalancer or node port.",
            "The target Pod container processes the decrypted HTTP request.",
            "Traffic is forwarded to a Ready Pod IP listed in the matching Kubernetes Service Endpoints."
        ],
        correct: [
            "The external client resolves the hostname and sends HTTPS traffic to the LoadBalancer or node port.",
            "The NGINX Ingress Controller terminates TLS and evaluates host/path rules.",
            "Traffic is forwarded to a Ready Pod IP listed in the matching Kubernetes Service Endpoints.",
            "The target Pod container processes the decrypted HTTP request."
        ],
        rationale: "External traffic enters via the LoadBalancer/NodePort to NGINX Ingress, which terminates TLS, matches Ingress rules, routes directly to the Service's Ready Pod Endpoints, and delivers the request to the container."
    },
    {
        type: "ORDER",
        text: "Place the lifecycle stages of a Pod containing an Init Container and a main container with Startup and Liveness Probes in the correct execution order.",
        items: [
            "The kubelet begins periodic Liveness and Readiness Probes on the main container.",
            "The Init Container starts and runs to successful completion (exit code 0).",
            "The main application container starts and the Startup Probe begins checking it.",
            "The Startup Probe succeeds, signaling the application has finished initializing."
        ],
        correct: [
            "The Init Container starts and runs to successful completion (exit code 0).",
            "The main application container starts and the Startup Probe begins checking it.",
            "The Startup Probe succeeds, signaling the application has finished initializing.",
            "The kubelet begins periodic Liveness and Readiness Probes on the main container."
        ],
        rationale: "Init Containers must complete first. Then main containers start, Startup Probes run until successful, and only after Startup succeeds do Liveness and Readiness Probes take over."
    },
    {
        type: "ORDER",
        text: "Order the steps required to isolate a namespace with a default-deny Ingress NetworkPolicy while still allowing frontend Pods to reach backend Pods on TCP port 8080.",
        items: [
            "Verify connectivity from frontend Pods and confirm unauthorized Pods are blocked.",
            "Apply a default-deny Ingress NetworkPolicy with podSelector: {} in the target namespace.",
            "Label the frontend and backend Pods consistently (e.g., app=frontend, app=backend).",
            "Apply an allow Ingress NetworkPolicy targeting app=backend from app=frontend on TCP port 8080."
        ],
        correct: [
            "Label the frontend and backend Pods consistently (e.g., app=frontend, app=backend).",
            "Apply a default-deny Ingress NetworkPolicy with podSelector: {} in the target namespace.",
            "Apply an allow Ingress NetworkPolicy targeting app=backend from app=frontend on TCP port 8080.",
            "Verify connectivity from frontend Pods and confirm unauthorized Pods are blocked."
        ],
        rationale: "Proper labeling comes first, followed by establishing the default-deny baseline, adding explicit allow rules for required flows, and validating enforcement."
    },

    // =========================================================================
    // MATCHING QUESTIONS (59 - 63)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Kubernetes workload controller to its primary use case.",
        pairs: [
            { term: "Deployment", def: "Manages stateless replicated Pods with declarative rolling updates and rollbacks" },
            { term: "StatefulSet", def: "Manages stateful Pods requiring stable network identities and persistent per-Pod storage" },
            { term: "DaemonSet", def: "Ensures a copy of a Pod runs on every eligible node in the cluster" },
            { term: "CronJob", def: "Runs batch Pods to completion on a recurring time-based schedule" }
        ],
        rationale: "Choosing the right workload controller depends on whether the application is stateless (Deployment), stateful (StatefulSet), node-wide (DaemonSet), or scheduled batch (CronJob)."
    },
    {
        type: "MATCHING",
        text: "Match each Kubernetes Service type to its networking behavior.",
        pairs: [
            { term: "ClusterIP", def: "Exposes the Service on an internal virtual IP reachable only inside the cluster" },
            { term: "NodePort", def: "Exposes the Service on a static port across every cluster node IP address" },
            { term: "LoadBalancer", def: "Provisions an external cloud or bare-metal load balancer IP to route outside traffic" },
            { term: "ExternalName", def: "Returns a DNS CNAME record mapping the Service to an external hostname" }
        ],
        rationale: "Kubernetes Services provide four primary exposure patterns ranging from internal-only virtual IPs to external load balancers and DNS aliases."
    },
    {
        type: "MATCHING",
        text: "Match each CNI plugin supported in SUSE Rancher RKE2 clusters to its defining characteristic.",
        pairs: [
            { term: "Canal", def: "Default RKE2 CNI combining Flannel VXLAN overlay with Calico NetworkPolicy enforcement" },
            { term: "Cilium", def: "eBPF-based CNI offering high-performance networking, observability, and kube-proxy replacement" },
            { term: "Calico", def: "Layer 3 BGP or overlay CNI providing scalable routing and advanced NetworkPolicies" },
            { term: "Multus", def: "Meta-plugin enabling multiple network interfaces to be attached to a single Pod" }
        ],
        rationale: "RKE2 supports Canal (default), Calico, and Cilium as primary CNIs, with Multus available as an add-on meta-plugin for multi-homed Pods."
    },
    {
        type: "MATCHING",
        text: "Match each Kubernetes container probe or lifecycle hook to its exact purpose.",
        pairs: [
            { term: "Liveness Probe", def: "Restarts a container when it becomes deadlocked or unresponsive" },
            { term: "Readiness Probe", def: "Controls whether a Pod IP is included in Service Endpoints to receive traffic" },
            { term: "Startup Probe", def: "Delays Liveness and Readiness checks while a slow-starting application initializes" },
            { term: "PreStop Hook", def: "Executes a graceful shutdown command immediately before the container receives SIGTERM" }
        ],
        rationale: "Probes and lifecycle hooks work together to maintain application health, prevent traffic to unready Pods, and ensure graceful termination."
    },
    {
        type: "MATCHING",
        text: "Match each Kubernetes scheduling mechanism to how it controls Pod placement.",
        pairs: [
            { term: "nodeSelector", def: "Simple exact key-value label match constraining Pods to specific nodes" },
            { term: "Node Affinity", def: "Expressive hard or soft scheduling rules using operators like In, NotIn, and Exists" },
            { term: "Taints and Tolerations", def: "Allows nodes to repel Pods unless the Pod explicitly tolerates the node taint" },
            { term: "Pod Anti-Affinity", def: "Spreads Pods across different nodes or failure domains for high availability" }
        ],
        rationale: "Kubernetes provides complementary scheduling controls: nodeSelector and Node Affinity attract Pods to nodes, Taints repel Pods from nodes, and Pod Anti-Affinity separates Pods from each other."
    }
]);
