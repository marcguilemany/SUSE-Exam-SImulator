// =============================================================================
// SECTION 8: MONITORING, LOGGING, BACKUP/RESTORE & TROUBLESHOOTING
// =============================================================================
// [Topic Overview]
// This section covers observability with Rancher Monitoring (Prometheus,
// Grafana, Alertmanager) and Rancher Logging (Banzai Cloud Logging Operator,
// Fluent Bit, Fluentd), CIS Benchmark compliance scanning, Rancher Backup
// Operator, RKE2 etcd snapshot/restore, and enterprise troubleshooting.
// -----------------------------------------------------------------------------
//
// Rancher Monitoring (rancher-monitoring)
//    - Prometheus Operator, Grafana, Alertmanager, node-exporter, kube-state-metrics
//    - ServiceMonitor, PodMonitor, PrometheusRule, Receivers, and Routes
//
// Rancher Logging (rancher-logging)
//    - Fluent Bit DaemonSet & Fluentd StatefulSet architecture
//    - Flow, ClusterFlow, Output, and ClusterOutput CRDs
//
// Security Compliance & Disaster Recovery
//    - CIS Benchmark Scans (rancher-cis-benchmark, ClusterScan, Profiles)
//    - Rancher Backup Operator (Backup, Restore, S3/PV, EncryptionConfiguration)
//    - RKE2 etcd snapshot & cluster-reset restore workflows
//
// Troubleshooting Rancher & Downstream Clusters
//    - kubectl logs/describe/events, journalctl, and crictl
//    - cattle-cluster-agent disconnects, cert-manager, webhook timeouts, loglevel
// =============================================================================

window.loadTopic("Monitoring, Logging, Backup/Restore & Troubleshooting", [
  // ===========================================================================
  // SINGLE CHOICE QUESTIONS (35)
  // ===========================================================================
  {
    type: "SINGLE",
    text: "Which Kubernetes namespace does the official rancher-monitoring Helm chart deploy its core Prometheus, Grafana, and Alertmanager components into by default?",
    options: [
      { text: "cattle-monitoring-system", correct: true },
      { text: "monitoring", correct: false },
      { text: "cattle-prometheus-system", correct: false },
      { text: "kube-monitoring", correct: false }
    ],
    rationale: "Rancher deploys the rancher-monitoring stack (Prometheus Operator, Prometheus, Alertmanager, Grafana, kube-state-metrics, and node-exporter) into the cattle-monitoring-system namespace."
  },
  {
    type: "SINGLE",
    text: "Which Prometheus Operator Custom Resource should you create to instruct Prometheus to scrape metrics from a custom application that exposes an HTTP /metrics port via a Kubernetes Service?",
    options: [
      { text: "ServiceMonitor", correct: true },
      { text: "PrometheusRule", correct: false },
      { text: "AlertmanagerConfig", correct: false },
      { text: "MetricsEndpoint", correct: false }
    ],
    rationale: "A ServiceMonitor declaratively selects Kubernetes Services by labels and configures Prometheus scrape endpoints, ports, paths, and intervals."
  },
  {
    type: "SINGLE",
    text: "When should an administrator use a PodMonitor instead of a ServiceMonitor in Rancher Monitoring?",
    options: [
      { text: "When target pods expose metrics directly and do not have a Kubernetes Service fronting them", correct: true },
      { text: "When scraping external virtual machines outside the Kubernetes cluster", correct: false },
      { text: "When defining PromQL alerting thresholds for pod CPU throttling", correct: false },
      { text: "When configuring Alertmanager routing to Slack or PagerDuty", correct: false }
    ],
    rationale: "PodMonitor allows Prometheus to discover and scrape pods directly via pod label selectors without requiring an associated Kubernetes Service."
  },
  {
    type: "SINGLE",
    text: "Which component in the rancher-monitoring stack runs as a DaemonSet on every cluster node to expose host-level hardware and OS metrics such as CPU, memory, disk I/O, and filesystem usage?",
    options: [
      { text: "node-exporter", correct: true },
      { text: "kube-state-metrics", correct: false },
      { text: "prometheus-adapter", correct: false },
      { text: "alertmanager", correct: false }
    ],
    rationale: "prometheus-node-exporter runs as a DaemonSet on all nodes to collect Linux kernel and hardware metrics, whereas kube-state-metrics watches the Kubernetes API for object state metrics."
  },
  {
    type: "SINGLE",
    text: "What is the primary role of kube-state-metrics in Rancher Monitoring?",
    options: [
      { text: "It listens to the Kubernetes API server and generates metrics about the state of Kubernetes objects such as Deployments, Pods, Nodes, and CronJobs", correct: true },
      { text: "It scrapes Linux /proc filesystem statistics from worker nodes", correct: false },
      { text: "It deduplicates and routes firing alerts to external notification receivers", correct: false },
      { text: "It renders time-series dashboards for cluster administrators", correct: false }
    ],
    rationale: "kube-state-metrics translates Kubernetes API object metadata and status (e.g., desired vs. available replicas, pod phases, pending PVCs) into Prometheus-formatted metrics."
  },
  {
    type: "SINGLE",
    text: "In Rancher Monitoring, which CRD is used to define PromQL alerting expressions and pre-computed recording rules?",
    options: [
      { text: "PrometheusRule", correct: true },
      { text: "AlertRule", correct: false },
      { text: "ServiceMonitor", correct: false },
      { text: "MonitorRule", correct: false }
    ],
    rationale: "PrometheusRule objects (in monitoring.coreos.com/v1) define groups of recording rules and alerting rules evaluated periodically by Prometheus."
  },
  {
    type: "SINGLE",
    text: "In Alertmanager, what is the function of a Route?",
    options: [
      { text: "It matches alert labels to determine which Receiver gets notified, along with grouping and repeat intervals", correct: true },
      { text: "It defines the PromQL query that triggers an alert when a threshold is breached", correct: false },
      { text: "It configures the Kubernetes Ingress URL for the Grafana web interface", correct: false },
      { text: "It forwards container stdout logs from Fluent Bit to Fluentd", correct: false }
    ],
    rationale: "Alertmanager Routes form a matching tree that evaluates alert labels and dispatches notifications to configured Receivers (Slack, Email, PagerDuty, Webhook, etc.) with specified group_by, group_wait, and repeat_interval settings."
  },
  {
    type: "SINGLE",
    text: "How does Grafana in rancher-monitoring automatically discover and load custom dashboards stored in Kubernetes ConfigMaps?",
    options: [
      { text: "A Grafana sidecar watches ConfigMaps containing the label grafana_dashboard: \"1\" and mounts their JSON definitions", correct: true },
      { text: "An administrator must SSH into the Grafana pod and copy JSON files into /var/lib/grafana", correct: false },
      { text: "Prometheus scrapes the ConfigMaps and pushes dashboard JSON over the Grafana API", correct: false },
      { text: "Grafana reads dashboards only from a Fleet GitRepo in fleet-local", correct: false }
    ],
    rationale: "The k8s-sidecar container inside the Grafana pod watches ConfigMaps labeled with grafana_dashboard=1 and dynamically provisions them as Grafana dashboards."
  },
  {
    type: "SINGLE",
    text: "In the rancher-logging architecture (powered by Banzai Cloud Logging Operator), which component runs as a DaemonSet on every node to tail container log files and forward them?",
    options: [
      { text: "Fluent Bit", correct: true },
      { text: "Fluentd", correct: false },
      { text: "Logstash", correct: false },
      { text: "Promtail", correct: false }
    ],
    rationale: "Fluent Bit is deployed as a lightweight DaemonSet on every node to collect container logs from /var/log/containers and forward them to the Fluentd aggregator StatefulSet."
  },
  {
    type: "SINGLE",
    text: "What is the primary role of Fluentd in the rancher-logging stack?",
    options: [
      { text: "It acts as a centralized log aggregator (StatefulSet) that filters, transforms, buffers, and dispatches logs to external Outputs", correct: true },
      { text: "It runs on every worker node to tail /var/log/pods directly from the host filesystem", correct: false },
      { text: "It replaces Prometheus for scraping Kubernetes API server metrics", correct: false },
      { text: "It stores all cluster logs permanently inside etcd", correct: false }
    ],
    rationale: "Fluent Bit handles lightweight node-level log collection and forwards logs to Fluentd, which performs heavier parsing, filtering, buffering, and routing to destinations like Elasticsearch, Splunk, Loki, or S3."
  },
  {
    type: "SINGLE",
    text: "What is the key difference between a Flow and a ClusterFlow in rancher-logging?",
    options: [
      { text: "A Flow processes logs only from its own namespace, whereas a ClusterFlow can match and route logs from all namespaces in the cluster", correct: true },
      { text: "A Flow sends logs only to S3, whereas a ClusterFlow sends logs only to Elasticsearch", correct: false },
      { text: "A Flow configures Fluent Bit, whereas a ClusterFlow configures Prometheus Alertmanager", correct: false },
      { text: "A Flow requires cluster-admin privileges, whereas a ClusterFlow can be created by any Project Member", correct: false }
    ],
    rationale: "Flow and Output are namespace-scoped (restricted to logs within that namespace), while ClusterFlow and ClusterOutput operate across all namespaces in the cluster."
  },
  {
    type: "SINGLE",
    text: "Can a namespace-scoped Flow in rancher-logging send its matched logs to a ClusterOutput?",
    options: [
      { text: "Yes, a Flow can reference either a local Output in its namespace (localOutputRefs) or a ClusterOutput (globalOutputRefs)", correct: true },
      { text: "No, a Flow can only reference local Output resources in the same namespace", correct: false },
      { text: "No, ClusterOutputs can only be used by Fluent Bit directly", correct: false },
      { text: "Yes, but only if the Flow is created in the cattle-logging-system namespace", correct: false }
    ],
    rationale: "In the Banzai Cloud Logging Operator, a Flow supports both localOutputRefs (namespace-scoped Outputs) and globalOutputRefs (cluster-wide ClusterOutputs)."
  },
  {
    type: "SINGLE",
    text: "Which open-source compliance tool runs under the hood when executing a CIS Kubernetes Benchmark scan via the rancher-cis-benchmark chart?",
    options: [
      { text: "kube-bench", correct: true },
      { text: "kube-hunter", correct: false },
      { text: "Trivy", correct: false },
      { text: "OpenSCAP", correct: false }
    ],
    rationale: "The Rancher CIS Benchmark operator runs Sonobuoy/kube-bench jobs on cluster nodes to evaluate Kubernetes components against official CIS Benchmark profiles."
  },
  {
    type: "SINGLE",
    text: "In Rancher CIS Benchmark Scans, what is the difference between a Permissive scan profile and a Hardened scan profile?",
    options: [
      { text: "Permissive skips tests that are expected to fail on default cluster installations, whereas Hardened runs all applicable CIS checks for strict compliance", correct: true },
      { text: "Permissive automatically modifies node files to fix failures, whereas Hardened only reports them", correct: false },
      { text: "Permissive scans only worker nodes, whereas Hardened scans only etcd nodes", correct: false },
      { text: "Permissive runs once per week, whereas Hardened runs continuously every minute", correct: false }
    ],
    rationale: "Permissive profiles skip checks that do not pass out of the box on standard (non-hardened) clusters, while Hardened profiles validate full CIS compliance on hardened clusters."
  },
  {
    type: "SINGLE",
    text: "How can an administrator suppress a specific CIS Benchmark check that is intentionally waived by organizational security policy when running recurring scans?",
    options: [
      { text: "Clone the built-in ClusterScanProfile and add the test ID to its spec.skipTests list", correct: true },
      { text: "Delete the ClusterScanReport after each scan finishes", correct: false },
      { text: "Stop the cis-operator pod in cis-operator-system", correct: false },
      { text: "Add a skip annotation to the kube-apiserver static pod manifest", correct: false }
    ],
    rationale: "Creating a custom ClusterScanProfile with specific test IDs listed under skipTests cleanly documents and skips waived checks during CIS scans."
  },
  {
    type: "SINGLE",
    text: "What does the Rancher Backup Operator (rancher-backup chart) actually back up?",
    options: [
      { text: "Rancher application resources (CRDs, Secrets, RBAC, cluster metadata, Fleet GitRepos) from the local management cluster", correct: true },
      { text: "All PersistentVolume data from every downstream application cluster", correct: false },
      { text: "The complete Linux operating system image of every RKE2 server node", correct: false },
      { text: "Container images stored in the private corporate OCI registry", correct: false }
    ],
    rationale: "The rancher-backup operator backs up only Rancher's own Kubernetes resources (defined by a ResourceSet) on the local management cluster into a portable .tar.gz archive for disaster recovery or cluster migration."
  },
  {
    type: "SINGLE",
    text: "When configuring encrypted backups with the Rancher Backup Operator, what format must the Kubernetes Secret referenced by encryptionConfigSecretName contain?",
    options: [
      { text: "A standard Kubernetes EncryptionConfiguration manifest (apiserver.config.k8s.io/v1) defining a provider such as aescbc or secretbox", correct: true },
      { text: "A PGP ASCII-armored public key block", correct: false },
      { text: "An SSH private key of type kubernetes.io/ssh-auth", correct: false },
      { text: "A base64-encoded S3 IAM access key pair", correct: false }
    ],
    rationale: "rancher-backup uses Kubernetes' standard EncryptionConfiguration format (stored in a Secret key named encryption-provider-config.yaml) to encrypt backup archives (.tar.gz.enc)."
  },
  {
    type: "SINGLE",
    text: "During a Rancher migration to a brand-new Kubernetes management cluster using the rancher-backup operator, when should you install the Rancher Helm chart relative to applying the Restore resource?",
    options: [
      { text: "Install rancher-backup and complete the Restore on the new cluster BEFORE installing Rancher (or install Rancher after Restore completes)", correct: true },
      { text: "Install Rancher, register all downstream clusters manually, and then apply the Restore resource", correct: false },
      { text: "Run rke2 etcd-snapshot restore first, which automatically installs the rancher-backup operator", correct: false },
      { text: "Restore can only be performed on the exact same cluster where the Backup was created", correct: false }
    ],
    rationale: "For a clean migration to a new cluster, you install rancher-backup first, apply the Restore CR so Rancher's CRDs and resources are populated cleanly, and then install Rancher (matching the backed-up version) so it boots directly with the restored state."
  },
  {
    type: "SINGLE",
    text: "On an RKE2 server node, where are local automatic etcd snapshots stored by default?",
    options: [
      { text: "/var/lib/rancher/rke2/server/db/snapshots", correct: true },
      { text: "/etc/rancher/rke2/backups", correct: false },
      { text: "/var/log/rke2/etcd-snapshots", correct: false },
      { text: "/opt/rke2/snapshots", correct: false }
    ],
    rationale: "RKE2 writes automatic and on-demand local etcd snapshots to /var/lib/rancher/rke2/server/db/snapshots by default (configurable via etcd-snapshot-dir)."
  },
  {
    type: "SINGLE",
    text: "Which command takes an immediate on-demand etcd snapshot named 'pre-upgrade' on an RKE2 server node?",
    options: [
      { text: "rke2 etcd-snapshot save --name pre-upgrade", correct: true },
      { text: "rke2 server --snapshot-now pre-upgrade", correct: false },
      { text: "kubectl etcd snapshot pre-upgrade", correct: false },
      { text: "systemctl reload rke2-etcd-snapshot", correct: false }
    ],
    rationale: "The rke2 etcd-snapshot save --name <name> subcommand triggers an immediate local (and S3, if configured) etcd snapshot."
  },
  {
    type: "SINGLE",
    text: "In a 3-node HA RKE2 cluster, after stopping rke2-server on all server nodes and restoring an etcd snapshot on the first server node using --cluster-reset, what must be done on the other two server nodes before starting rke2-server on them?",
    options: [
      { text: "Remove the old /var/lib/rancher/rke2/server/db directory so they cleanly rejoin the newly reset etcd cluster", correct: true },
      { text: "Run --cluster-reset with the same snapshot on both remaining server nodes simultaneously", correct: false },
      { text: "Reinstall the Linux operating system on the other two server nodes", correct: false },
      { text: "Delete /etc/rancher/rke2/config.yaml on the other two server nodes", correct: false }
    ],
    rationale: "Because --cluster-reset creates a new single-member etcd cluster with a new cluster ID, the remaining server nodes must have their stale /var/lib/rancher/rke2/server/db directory removed before restarting rke2-server to rejoin cleanly."
  },
  {
    type: "SINGLE",
    text: "A downstream cluster in Rancher shows status 'Unavailable' with the message 'Cluster agent is not connected'. Which pod and namespace on the downstream cluster should you inspect first?",
    options: [
      { text: "cattle-cluster-agent in the cattle-system namespace", correct: true },
      { text: "rancher-webhook in the kube-system namespace", correct: false },
      { text: "fleet-controller in the fleet-default namespace", correct: false },
      { text: "coredns in the cattle-fleet-system namespace", correct: false }
    ],
    rationale: "cattle-cluster-agent (running in cattle-system on every downstream cluster) maintains the outbound tunnel connection to Rancher Manager. Inspecting its logs reveals TLS, DNS, proxy, or authentication failures."
  },
  {
    type: "SINGLE",
    text: "Logs from cattle-cluster-agent on a downstream cluster report 'x509: certificate signed by unknown authority' when connecting to Rancher Manager. What is the most likely root cause?",
    options: [
      { text: "Rancher Manager is using a private CA certificate that was not provided via the tls-ca / privateCA configuration or trusted by the agent", correct: true },
      { text: "The downstream cluster's etcd datastore has run out of disk space", correct: false },
      { text: "The rancher-monitoring Prometheus server is down", correct: false },
      { text: "The downstream worker nodes are missing the kube-proxy DaemonSet", correct: false }
    ],
    rationale: "When Rancher uses a private or self-signed CA, the CA certificate must be properly configured (e.g., tls-ca Secret / CATTLE_CA_CHECKSUM) so cattle-cluster-agent trusts the Rancher server TLS certificate."
  },
  {
    type: "SINGLE",
    text: "When troubleshooting a failing Let's Encrypt TLS certificate for Rancher Manager provisioned by cert-manager, which chain of Kubernetes resources in cattle-system should you inspect?",
    options: [
      { text: "Certificate -> CertificateRequest -> Order -> Challenge", correct: true },
      { text: "Ingress -> ServiceMonitor -> PrometheusRule -> Secret", correct: false },
      { text: "ClusterRepo -> Bundle -> BundleDeployment -> Secret", correct: false },
      { text: "Backup -> Restore -> ResourceSet -> Certificate", correct: false }
    ],
    rationale: "cert-manager tracks ACME certificate issuance through the hierarchy Certificate -> CertificateRequest -> Order -> Challenge; describing each resource pinpoints DNS-01 or HTTP-01 validation failures."
  },
  {
    type: "SINGLE",
    text: "Administrators suddenly receive 'Internal error occurred: failed calling webhook \"rancher.cattle.io...\": context deadline exceeded' when creating or modifying namespaces and projects in Rancher. What is the most likely cause?",
    options: [
      { text: "The rancher-webhook pod in cattle-system is unhealthy, crashed, or unreachable from the kube-apiserver", correct: true },
      { text: "Fluent Bit has filled the /var/log partition on a worker node", correct: false },
      { text: "The ClusterScanProfile for CIS benchmarks is set to Hardened", correct: false },
      { text: "Grafana dashboards failed to sync from ConfigMaps", correct: false }
    ],
    rationale: "rancher-webhook serves validating and mutating admission webhooks for Rancher resources; if its pod is down or network policies/firewalls block API server access to port 9443, API requests fail with webhook timeout errors."
  },
  {
    type: "SINGLE",
    text: "How can you dynamically increase the Rancher server pod log verbosity to 'debug' for troubleshooting without restarting the Rancher deployment?",
    options: [
      { text: "Execute 'loglevel --set debug' inside the Rancher pod via kubectl exec", correct: true },
      { text: "Edit /etc/rancher/rke2/config.yaml and reboot the management cluster nodes", correct: false },
      { text: "Create a PrometheusRule with severity: debug", correct: false },
      { text: "Scale the Rancher deployment to 0 replicas and back to 3", correct: false }
    ],
    rationale: "Rancher includes the built-in loglevel CLI utility inside its container image (kubectl -n cattle-system exec <rancher-pod> -- loglevel --set debug) to adjust log verbosity on the fly without restarting pods."
  },
  {
    type: "SINGLE",
    text: "A container in a Kubernetes pod is repeatedly crashing and restarting in CrashLoopBackOff. Which kubectl command retrieves the logs from the previous terminated container instance?",
    options: [
      { text: "kubectl logs <pod-name> -n <namespace> --previous", correct: true },
      { text: "kubectl logs <pod-name> -n <namespace> --tail=0", correct: false },
      { text: "kubectl describe pod <pod-name> -n <namespace> --history", correct: false },
      { text: "kubectl get events -n <namespace> --crashed", correct: false }
    ],
    rationale: "The --previous (or -p) flag with kubectl logs prints the stdout/stderr of the last terminated instance of a container, which is essential for diagnosing CrashLoopBackOff failures."
  },
  {
    type: "SINGLE",
    text: "Which command inspects systemd logs for the RKE2 control-plane service on a server node when the kube-apiserver fails to start?",
    options: [
      { text: "journalctl -u rke2-server -f", correct: true },
      { text: "journalctl -u kubelet-rke2 -f", correct: false },
      { text: "kubectl logs -n kube-system rke2-server", correct: false },
      { text: "dmesg --service rke2", correct: false }
    ],
    rationale: "RKE2 server nodes run as the rke2-server systemd unit (and agent nodes run rke2-agent), so journalctl -u rke2-server shows startup and control-plane lifecycle logs."
  },
  {
    type: "SINGLE",
    text: "On an RKE2 node where the kube-apiserver is down and kubectl is unresponsive, which CLI tool can you use directly on the node to inspect running static pods and container logs managed by containerd?",
    options: [
      { text: "crictl (using RKE2's containerd socket /run/k3s/containerd/containerd.sock)", correct: true },
      { text: "docker ps (using /var/run/docker.sock)", correct: false },
      { text: "helm status --local", correct: false },
      { text: "rancher-cli inspect", correct: false }
    ],
    rationale: "RKE2 uses containerd (not Docker) as its container runtime; crictl configured with CRI_CONFIG_FILE=/var/lib/rancher/rke2/agent/etc/crictl.yaml lets you inspect containers and logs even when kube-apiserver is unreachable."
  },
  {
    type: "SINGLE",
    text: "Which kubectl command lists all recent events in a namespace sorted chronologically with the most recent events at the bottom?",
    options: [
      { text: "kubectl get events -n <namespace> --sort-by='.lastTimestamp'", correct: true },
      { text: "kubectl describe events -n <namespace> --order=time", correct: false },
      { text: "kubectl logs events -n <namespace> --recent", correct: false },
      { text: "kubectl top events -n <namespace>", correct: false }
    ],
    rationale: "Sorting Kubernetes events by .lastTimestamp (or .metadata.creationTimestamp) reveals the exact timeline of scheduling failures, image pull errors, probe failures, and OOMKills."
  },
  {
    type: "SINGLE",
    text: "In Rancher Monitoring, what happens to historical Prometheus metrics if you leave Prometheus configured with ephemeral storage (emptyDir) and the Prometheus pod restarts or is rescheduled?",
    options: [
      { text: "All collected time-series metrics stored in memory/emptyDir are permanently lost", correct: true },
      { text: "Metrics are automatically restored from Grafana's internal SQLite database", correct: false },
      { text: "Prometheus automatically replays metrics from etcd snapshots", correct: false },
      { text: "Alertmanager caches all raw time-series metrics for 30 days", correct: false }
    ],
    rationale: "For production clusters, Prometheus must be configured with a PersistentVolumeClaim (storageSpec) so TSDB blocks survive pod restarts and node rescheduling."
  },
  {
    type: "SINGLE",
    text: "When restoring an RKE2 downstream cluster from an etcd snapshot via the Rancher UI, which three restore modes does Rancher offer?",
    options: [
      { text: "Only etcd, etcd + Kubernetes version, or etcd + Kubernetes version + cluster config", correct: true },
      { text: "Only worker nodes, only PersistentVolumes, or only Ingress controllers", correct: false },
      { text: "Only Helm releases, only Fleet Bundles, or only RBAC roles", correct: false },
      { text: "Cold restore, warm restore, or live memory snapshot", correct: false }
    ],
    rationale: "Rancher allows granular RKE2 snapshot restores: restoring etcd state alone, etcd plus reverting the Kubernetes version, or etcd plus Kubernetes version and cluster configuration."
  },
  {
    type: "SINGLE",
    text: "Which Alertmanager feature temporarily suppresses notifications for a specific set of alert labels during a planned maintenance window without deleting any PrometheusRules?",
    options: [
      { text: "Silence", correct: true },
      { text: "Inhibition", correct: false },
      { text: "Throttling", correct: false },
      { text: "Quarantine", correct: false }
    ],
    rationale: "Alertmanager Silences mute matching alerts for a defined time window (such as planned maintenance) based on label matchers, while Inhibition suppresses lower-severity alerts when a higher-severity alert is already firing."
  },
  {
    type: "SINGLE",
    text: "In rancher-logging, which filter plugin in a Flow or ClusterFlow is used to drop unwanted noisy log lines or keep only log records matching a regular expression?",
    options: [
      { text: "grep", correct: true },
      { text: "tag_normaliser", correct: false },
      { text: "detectExceptions", correct: false },
      { text: "concat", correct: false }
    ],
    rationale: "The Fluentd grep filter plugin includes (regexp) or excludes (exclude) log records matching specified regex patterns before forwarding them to external outputs."
  },
  {
    type: "SINGLE",
    text: "Which Rancher Backup Operator Custom Resource defines the list of Kubernetes API groups, resource types, and label selectors included in a Backup?",
    options: [
      { text: "ResourceSet", correct: true },
      { text: "BackupPolicy", correct: false },
      { text: "SnapshotPlan", correct: false },
      { text: "ClusterInventory", correct: false }
    ],
    rationale: "A Backup CR references a ResourceSet (by default, rancher-resource-set) that enumerates the exact Rancher CRDs, Secrets, RBAC objects, and namespaces to include in the backup archive."
  },

  // ===========================================================================
  // MULTIPLE CHOICE QUESTIONS (11)
  // ===========================================================================
  {
    type: "MULTI",
    text: "Which three components are installed as part of the rancher-monitoring Helm chart? (Select 3 options)",
    options: [
      { text: "Prometheus (with Prometheus Operator)", correct: true },
      { text: "Alertmanager", correct: true },
      { text: "Grafana", correct: true },
      { text: "Fluent Bit", correct: false },
      { text: "kube-bench", correct: false }
    ],
    rationale: "rancher-monitoring deploys Prometheus, Prometheus Operator, Alertmanager, Grafana, kube-state-metrics, and node-exporter."
  },
  {
    type: "MULTI",
    text: "Which two storage backends are supported by the Rancher Backup Operator (rancher-backup) for storing management cluster backup archives? (Select 2 options)",
    options: [
      { text: "S3-compatible object storage (such as AWS S3 or MinIO)", correct: true },
      { text: "A PersistentVolume (PV) backed by a StorageClass (such as NFS or Longhorn)", correct: true },
      { text: "Inside Kubernetes ConfigMaps in cattle-system", correct: false },
      { text: "Directly inside the Rancher Helm release Secret", correct: false }
    ],
    rationale: "rancher-backup supports storing .tar.gz / .tar.gz.enc archives in either an S3-compatible bucket or a mounted PersistentVolume."
  },
  {
    type: "MULTI",
    text: "Which two statements accurately describe Rancher Logging (rancher-logging)? (Select 2 options)",
    options: [
      { text: "Fluent Bit collects container logs on each node and forwards them to Fluentd", correct: true },
      { text: "ClusterFlow and ClusterOutput operate across all namespaces, whereas Flow and Output are namespace-scoped", correct: true },
      { text: "Rancher Logging includes a built-in Elasticsearch cluster for 90-day log retention by default", correct: false },
      { text: "Rancher Logging replaces the Kubernetes kube-apiserver audit log mechanism", correct: false }
    ],
    rationale: "rancher-logging ships logs from Fluent Bit to Fluentd and routes them via Flow/ClusterFlow to external Output/ClusterOutput backends; it does not bundle a long-term log storage database by default."
  },
  {
    type: "MULTI",
    text: "Which three notification receiver types are natively supported by Alertmanager in Rancher Monitoring? (Select 3 options)",
    options: [
      { text: "Slack", correct: true },
      { text: "Email (SMTP)", correct: true },
      { text: "PagerDuty and generic Webhook", correct: true },
      { text: "SNMP MIB Trap Generator built into kubelet", correct: false },
      { text: "Direct SSH command execution on worker nodes", correct: false }
    ],
    rationale: "Alertmanager natively integrates with Slack, Email (SMTP), PagerDuty, OpsGenie, Webhook, VictorOps, and Microsoft Teams (via webhook/proxy)."
  },
  {
    type: "MULTI",
    text: "Which two capabilities are provided by the Rancher CIS Benchmark (rancher-cis-benchmark) application? (Select 2 options)",
    options: [
      { text: "Running on-demand or cron-scheduled CIS compliance scans using Permissive or Hardened profiles", correct: true },
      { text: "Exporting scan results as downloadable CSV reports and triggering alerts via Rancher Monitoring", correct: true },
      { text: "Automatically patching Linux kernel CVEs on worker nodes via zypper", correct: false },
      { text: "Performing full etcd snapshot backups before every scan", correct: false }
    ],
    rationale: "rancher-cis-benchmark runs on-demand or recurring CIS scans, produces downloadable CSV reports, supports custom skip lists, and integrates with Alertmanager for scan failure alerts."
  },
  {
    type: "MULTI",
    text: "Which three RKE2 configuration parameters in /etc/rancher/rke2/config.yaml control automatic etcd snapshots and off-node S3 archival? (Select 3 options)",
    options: [
      { text: "etcd-snapshot-schedule-cron", correct: true },
      { text: "etcd-snapshot-retention", correct: true },
      { text: "etcd-s3 (along with etcd-s3-bucket, endpoint, access-key, secret-key)", correct: true },
      { text: "etcd-backup-operator-enabled", correct: false },
      { text: "etcd-fluentd-output", correct: false }
    ],
    rationale: "RKE2 natively configures scheduled etcd snapshots, local/S3 retention counts, and S3 upload parameters via etcd-snapshot-* and etcd-s3-* options."
  },
  {
    type: "MULTI",
    text: "When a pod is stuck in the Pending state in a downstream cluster, which two commands are most effective for identifying the exact scheduling failure reason? (Select 2 options)",
    options: [
      { text: "kubectl describe pod <pod-name> -n <namespace>", correct: true },
      { text: "kubectl get events -n <namespace> --sort-by='.lastTimestamp'", correct: true },
      { text: "kubectl logs <pod-name> -n <namespace> --previous", correct: false },
      { text: "kubectl exec -it <pod-name> -n <namespace> -- sh", correct: false }
    ],
    rationale: "Pending pods have not started running a container yet (so logs and exec will not work); kubectl describe pod and kubectl get events show scheduler messages like insufficient CPU/memory, taints, or unbound PVCs."
  },
  {
    type: "MULTI",
    text: "Which two factors can cause cattle-cluster-agent in a downstream cluster to lose connectivity to Rancher Manager? (Select 2 options)",
    options: [
      { text: "An expired or untrusted TLS certificate on the Rancher Manager ingress endpoint", correct: true },
      { text: "A firewall or proxy blocking outbound TCP port 443 from the downstream cluster to Rancher Manager", correct: true },
      { text: "Disabling Grafana anonymous login in cattle-monitoring-system", correct: false },
      { text: "Setting etcd-snapshot-retention to 10 on RKE2 server nodes", correct: false }
    ],
    rationale: "cattle-cluster-agent requires reliable outbound HTTPS (TCP 443) connectivity, DNS resolution, and a valid/trusted TLS certificate on the Rancher server URL."
  },
  {
    type: "MULTI",
    text: "Which two Kubernetes namespaces are used by Rancher's core observability and backup applications? (Select 2 options)",
    options: [
      { text: "cattle-logging-system for rancher-logging", correct: true },
      { text: "cattle-resources-system for rancher-backup", correct: true },
      { text: "cattle-etcd-system for RKE2 etcd snapshots", correct: false },
      { text: "cattle-grafana-system for standalone Grafana", correct: false }
    ],
    rationale: "Rancher deploys rancher-logging in cattle-logging-system, rancher-backup in cattle-resources-system, rancher-monitoring in cattle-monitoring-system, and rancher-cis-benchmark in cis-operator-system."
  },
  {
    type: "MULTI",
    text: "Which two checks should you perform when troubleshooting a Rancher cert-manager TLS certificate stuck in Ready=False? (Select 2 options)",
    options: [
      { text: "Inspect the CertificateRequest, Order, and Challenge resources in cattle-system with kubectl describe", correct: true },
      { text: "Check the cert-manager controller pod logs in the cert-manager namespace", correct: true },
      { text: "Restart the node-exporter DaemonSet in cattle-monitoring-system", correct: false },
      { text: "Delete the cattle-cluster-agent Deployment on the local cluster", correct: false }
    ],
    rationale: "Describing the Certificate -> CertificateRequest -> Order -> Challenge chain and reading cert-manager controller logs reveals ACME challenge, issuer, or DNS propagation errors."
  },
  {
    type: "MULTI",
    text: "What are two best practices when running Rancher Backup Operator in production? (Select 2 options)",
    options: [
      { text: "Store recurring backups off-cluster in S3-compatible object storage so backups survive total management cluster loss", correct: true },
      { text: "Enable EncryptionConfiguration and securely back up the encryption Secret outside the cluster", correct: true },
      { text: "Disable retentionCount so backups are deleted immediately after creation", correct: false },
      { text: "Install rancher-backup on every downstream worker cluster to back up user PersistentVolumes", correct: false }
    ],
    rationale: "Off-cluster S3 storage protects against full management cluster loss, and encrypting backups while safeguarding the EncryptionConfiguration Secret protects sensitive credentials stored in Rancher."
  },

  // ===========================================================================
  // FILL-IN-THE-BLANK QUESTIONS (8)
  // ===========================================================================
  {
    type: "FILL",
    text: "What is the default Kubernetes namespace where the rancher-monitoring chart is installed?",
    answer: "cattle-monitoring-system",
    validAnswers: ["cattle-monitoring-system"],
    rationale: "Rancher installs all rancher-monitoring components (Prometheus, Grafana, Alertmanager, exporters) into the cattle-monitoring-system namespace."
  },
  {
    type: "FILL",
    text: "What is the default Kubernetes namespace where the rancher-logging chart is installed?",
    answer: "cattle-logging-system",
    validAnswers: ["cattle-logging-system"],
    rationale: "The Banzai Cloud Logging Operator, Fluent Bit DaemonSet, and Fluentd StatefulSet are deployed into cattle-logging-system."
  },
  {
    type: "FILL",
    text: "What is the default Kubernetes namespace where the rancher-backup operator is installed?",
    answer: "cattle-resources-system",
    validAnswers: ["cattle-resources-system"],
    rationale: "The Rancher Backup Operator runs in the cattle-resources-system namespace on the local management cluster."
  },
  {
    type: "FILL",
    text: "Which Prometheus Operator CRD (singular kind name) is used to configure Prometheus scraping of a Kubernetes Service by label selector?",
    answer: "ServiceMonitor",
    validAnswers: ["ServiceMonitor", "servicemonitor"],
    rationale: "ServiceMonitor resources tell Prometheus Operator how to discover and scrape metrics endpoints exposed via Kubernetes Services."
  },
  {
    type: "FILL",
    text: "Which RKE2 CLI flag is passed to 'rke2 server' on the first server node to restore an etcd snapshot and initialize a new single-member etcd cluster?",
    answer: "--cluster-reset",
    validAnswers: ["--cluster-reset", "cluster-reset"],
    rationale: "Running 'rke2 server --cluster-reset --cluster-reset-restore-path=<snapshot>' restores the etcd database from a snapshot and resets cluster membership."
  },
  {
    type: "FILL",
    text: "What is the full default directory path on an RKE2 server node where local etcd snapshots are saved?",
    answer: "/var/lib/rancher/rke2/server/db/snapshots",
    validAnswers: [
      "/var/lib/rancher/rke2/server/db/snapshots",
      "/var/lib/rancher/rke2/server/db/snapshots/"
    ],
    rationale: "RKE2 stores local etcd snapshots in /var/lib/rancher/rke2/server/db/snapshots unless overridden by etcd-snapshot-dir."
  },
  {
    type: "FILL",
    text: "Which command executed inside a Rancher server pod dynamically switches the Rancher log verbosity to debug without restarting the pod?",
    answer: "loglevel --set debug",
    validAnswers: ["loglevel --set debug"],
    rationale: "The loglevel --set debug utility adjusts the running Rancher server's log level dynamically (and can be reverted with loglevel --set info)."
  },
  {
    type: "FILL",
    text: "Which Deployment in the cattle-system namespace on a downstream cluster maintains the connection back to Rancher Manager?",
    answer: "cattle-cluster-agent",
    validAnswers: ["cattle-cluster-agent"],
    rationale: "cattle-cluster-agent runs in cattle-system on every downstream cluster and establishes the outbound tunnel to Rancher Manager."
  },

  // ===========================================================================
  // ORDERING QUESTIONS (4)
  // ===========================================================================
  {
    type: "ORDER",
    text: "Place the steps to restore a 3-node HA RKE2 cluster from a local etcd snapshot in the correct operational sequence:",
    items: [
      "Stop the rke2-server service on all three server nodes",
      "Run rke2 server --cluster-reset --cluster-reset-restore-path=<snapshot> on the first server node",
      "Start rke2-server on the first server node and verify the single-node control plane is healthy",
      "Remove /var/lib/rancher/rke2/server/db on the remaining two server nodes and start rke2-server on them to rejoin"
    ],
    correct: [
      "Stop the rke2-server service on all three server nodes",
      "Run rke2 server --cluster-reset --cluster-reset-restore-path=<snapshot> on the first server node",
      "Start rke2-server on the first server node and verify the single-node control plane is healthy",
      "Remove /var/lib/rancher/rke2/server/db on the remaining two server nodes and start rke2-server on them to rejoin"
    ],
    rationale: "All server nodes must be stopped first, then one node resets and restores the snapshot, boots cleanly, and finally the other server nodes clear their stale etcd db directory and rejoin."
  },
  {
    type: "ORDER",
    text: "Order the steps to migrate Rancher Manager to a new Kubernetes management cluster using the Rancher Backup Operator:",
    items: [
      "Create a Backup CR on the original management cluster targeting an S3 bucket and verify Completed status",
      "Provision a new Kubernetes management cluster and install the rancher-backup Helm chart",
      "Create a Restore CR on the new cluster referencing the S3 backup file and encryption Secret (if encrypted)",
      "Install the matching Rancher Manager Helm chart version on the new cluster and update DNS to point to it"
    ],
    correct: [
      "Create a Backup CR on the original management cluster targeting an S3 bucket and verify Completed status",
      "Provision a new Kubernetes management cluster and install the rancher-backup Helm chart",
      "Create a Restore CR on the new cluster referencing the S3 backup file and encryption Secret (if encrypted)",
      "Install the matching Rancher Manager Helm chart version on the new cluster and update DNS to point to it"
    ],
    rationale: "Migrating Rancher requires taking an S3 backup, installing rancher-backup on the new cluster, restoring Rancher resources before starting Rancher, and then installing Rancher and switching DNS."
  },
  {
    type: "ORDER",
    text: "Place the end-to-end log pipeline in Rancher Logging in the correct data-flow order from container stdout to an external SIEM:",
    items: [
      "Application containers write logs to stdout/stderr, which containerd saves under /var/log/containers",
      "Fluent Bit DaemonSet tails node log files, enriches Kubernetes metadata, and forwards them",
      "Fluentd StatefulSet evaluates Flow/ClusterFlow match rules and executes parsing/grep filters",
      "Fluentd dispatches the processed log streams to the configured Output or ClusterOutput backend"
    ],
    correct: [
      "Application containers write logs to stdout/stderr, which containerd saves under /var/log/containers",
      "Fluent Bit DaemonSet tails node log files, enriches Kubernetes metadata, and forwards them",
      "Fluentd StatefulSet evaluates Flow/ClusterFlow match rules and executes parsing/grep filters",
      "Fluentd dispatches the processed log streams to the configured Output or ClusterOutput backend"
    ],
    rationale: "Logs flow from container runtime files -> Fluent Bit collector -> Fluentd aggregator/filter engine -> external Output/ClusterOutput destination."
  },
  {
    type: "ORDER",
    text: "Order the systematic troubleshooting workflow when a Prometheus alert is not reaching Slack in Rancher Monitoring:",
    items: [
      "Verify the target metrics are being scraped successfully on the Prometheus Targets page",
      "Confirm the PrometheusRule PromQL expression evaluates to Firing on the Prometheus Alerts page",
      "Check Alertmanager to ensure the firing alert is not muted by an active Silence or Inhibition rule",
      "Verify the Alertmanager Route label matchers and Slack Receiver webhook URL/credentials"
    ],
    correct: [
      "Verify the target metrics are being scraped successfully on the Prometheus Targets page",
      "Confirm the PrometheusRule PromQL expression evaluates to Firing on the Prometheus Alerts page",
      "Check Alertmanager to ensure the firing alert is not muted by an active Silence or Inhibition rule",
      "Verify the Alertmanager Route label matchers and Slack Receiver webhook URL/credentials"
    ],
    rationale: "Troubleshooting alerting follows the signal path: metric scrape -> PrometheusRule evaluation -> Alertmanager silence/inhibition check -> Route and Receiver delivery."
  },

  // ===========================================================================
  // MATCHING QUESTIONS (5)
  // ===========================================================================
  {
    type: "MATCHING",
    text: "Match each Rancher Monitoring component or CRD to its primary responsibility:",
    pairs: [
      { term: "ServiceMonitor", def: "Declaratively configures Prometheus to scrape metrics from Kubernetes Services" },
      { term: "PrometheusRule", def: "Defines PromQL alerting expressions and recording rules evaluated by Prometheus" },
      { term: "node-exporter", def: "DaemonSet exposing host Linux kernel, CPU, memory, and disk hardware metrics" },
      { term: "kube-state-metrics", def: "Generates metrics reflecting Kubernetes API object states like Deployments and Pods" }
    ],
    rationale: "Each monitoring component handles a distinct layer: ServiceMonitor discovers targets, PrometheusRule evaluates alerts, node-exporter collects host metrics, and kube-state-metrics exposes Kubernetes object states."
  },
  {
    type: "MATCHING",
    text: "Match each Rancher Logging component or CRD to its exact scope and function:",
    pairs: [
      { term: "Fluent Bit", def: "Lightweight node DaemonSet that tails container logs and forwards them to Fluentd" },
      { term: "Fluentd", def: "Centralized StatefulSet aggregator that filters, buffers, and ships logs to outputs" },
      { term: "Flow", def: "Namespace-scoped log routing and filtering rule matching logs in a single namespace" },
      { term: "ClusterOutput", def: "Cluster-wide log destination usable by both ClusterFlows and namespace Flows" }
    ],
    rationale: "Rancher Logging separates node collection (Fluent Bit), centralized processing (Fluentd), and namespace vs. cluster-wide routing/outputs."
  },
  {
    type: "MATCHING",
    text: "Match each Rancher feature application to its default installation namespace:",
    pairs: [
      { term: "rancher-monitoring", def: "cattle-monitoring-system" },
      { term: "rancher-logging", def: "cattle-logging-system" },
      { term: "rancher-backup", def: "cattle-resources-system" },
      { term: "rancher-cis-benchmark", def: "cis-operator-system" }
    ],
    rationale: "Knowing the default system namespaces for Rancher feature charts accelerates CLI inspection and troubleshooting."
  },
  {
    type: "MATCHING",
    text: "Match each backup and disaster recovery tool to what it protects:",
    pairs: [
      { term: "Rancher Backup Operator", def: "Backs up Rancher management cluster CRDs, Secrets, RBAC, and cluster definitions" },
      { term: "RKE2 etcd-snapshot", def: "Captures full Kubernetes control-plane etcd state for an RKE2 cluster" },
      { term: "EncryptionConfiguration", def: "Encrypts Rancher Backup Operator archives at rest using aescbc or secretbox" },
      { term: "ResourceSet", def: "Specifies which Kubernetes API groups and resource types a Rancher Backup includes" }
    ],
    rationale: "Rancher Backup Operator protects Rancher application resources portably, while RKE2 etcd snapshots protect full cluster etcd state."
  },
  {
    type: "MATCHING",
    text: "Match each troubleshooting symptom to its primary diagnostic command or target:",
    pairs: [
      { term: "Downstream cluster Unavailable", def: "Inspect cattle-cluster-agent logs in cattle-system on the downstream cluster" },
      { term: "Webhook context deadline exceeded", def: "Check rancher-webhook pod health and port 9443 connectivity in cattle-system" },
      { term: "ACME TLS certificate stuck Pending", def: "Describe Certificate, CertificateRequest, Order, and Challenge in cattle-system" },
      { term: "Pod stuck in CrashLoopBackOff", def: "Run kubectl logs with the --previous flag to inspect the crashed container output" }
    ],
    rationale: "Mapping common Rancher and Kubernetes failure symptoms to the right diagnostic entry point drastically reduces Mean Time to Resolution (MTTR)."
  }
]);
