// =============================================================================
// SECTION 7: CONTINUOUS DELIVERY WITH FLEET & APP CATALOGS
// =============================================================================
// [Topic Overview]
// This section covers Rancher Apps & Marketplace (Helm v3 chart repositories,
// OCI/HTTP/Git repos, lifecycle management) and SUSE Rancher Fleet GitOps
// architecture, multi-cluster delivery, targetCustomizations, drift detection,
// and private Git authentication.
// -----------------------------------------------------------------------------
//
// Apps & Marketplace (Helm v3)
//    - ClusterRepo CRD, HTTP(S), Git, and OCI chart repositories
//    - Installing, upgrading, diffing, and rolling back Helm releases
//    - values.yaml customization, questions.yaml, and air-gapped catalogs
//
// Fleet GitOps Architecture
//    - fleet-controller, gitjob, and fleet-agent pull-based reconciliation
//    - GitRepo, Bundle, BundleDeployment, Cluster, and ClusterGroup CRDs
//    - fleet-local vs fleet-default workspaces and RBAC isolation
//
// Multi-Cluster Customization & Drift Control
//    - fleet.yaml syntax for Helm, Kustomize, and raw YAML deployments
//    - ClusterGroup label selectors and targetCustomizations precedence
//    - Drift detection, correctDrift self-healing, and diff.comparePatches
//
// Private Git & Helm Authentication
//    - SSH and HTTPS Secrets (clientSecretName, helmSecretName, caBundle)
//    - Webhooks, pollingInterval, and rolloutStrategy partitions
// =============================================================================

window.loadTopic("Continuous Delivery with Fleet & App Catalogs", [
  // ===========================================================================
  // SINGLE CHOICE QUESTIONS (35)
  // ===========================================================================
  {
    type: "SINGLE",
    text: "Which Kubernetes Custom Resource Definition (CRD) does Rancher Manager use to store and manage Helm v3 chart repositories configured under Apps -> Repositories?",
    options: [
      { text: "ClusterRepo (catalog.cattle.io/v1)", correct: true },
      { text: "HelmRepository (source.toolkit.fluxcd.io/v1)", correct: false },
      { text: "CatalogSource (operators.coreos.com/v1alpha1)", correct: false },
      { text: "ChartRepo (management.cattle.io/v3)", correct: false }
    ],
    rationale: "Rancher's Apps & Marketplace uses the cluster-scoped ClusterRepo CRD in the catalog.cattle.io/v1 API group to define HTTP(S), Git, and OCI Helm chart repositories."
  },
  {
    type: "SINGLE",
    text: "Where does Helm v3 (used by Rancher Apps & Marketplace) store release metadata and revision history by default in a Kubernetes cluster?",
    options: [
      { text: "As Kubernetes Secrets of type helm.sh/release.v1 in the release namespace", correct: true },
      { text: "Inside the Tiller pod's local SQLite database in kube-system", correct: false },
      { text: "As ConfigMaps in the cattle-system namespace on the management cluster", correct: false },
      { text: "In the Rancher etcd datastore as ClusterApp custom resources", correct: false }
    ],
    rationale: "Helm v3 removed Tiller and stores release metadata directly in Kubernetes Secrets (type helm.sh/release.v1, named sh.helm.release.v1.<release>.v<rev>) within the namespace where the chart is installed."
  },
  {
    type: "SINGLE",
    text: "An administrator configures an OCI-based Helm chart repository in Rancher Apps -> Repositories. Which URL scheme must be used in the ClusterRepo specification?",
    options: [
      { text: "oci://", correct: true },
      { text: "https://", correct: false },
      { text: "helm+oci://", correct: false },
      { text: "registry://", correct: false }
    ],
    rationale: "OCI-compliant container registries serving Helm charts must be referenced using the oci:// scheme (for example, oci://registry.example.com/charts) when creating an OCI ClusterRepo."
  },
  {
    type: "SINGLE",
    text: "What is the purpose of the questions.yaml file included inside a Rancher-compatible Helm chart?",
    options: [
      { text: "It renders interactive form fields in the Rancher UI to populate Helm values.yaml parameters", correct: true },
      { text: "It defines pre-install validation hooks executed by the kube-apiserver", correct: false },
      { text: "It stores encrypted credentials required to pull private container images", correct: false },
      { text: "It maps Kubernetes RBAC roles to Rancher Project Members", correct: false }
    ],
    rationale: "Rancher parses questions.yaml (or questions.yml) inside a Helm chart to dynamically generate user-friendly UI form controls that override values in values.yaml during installation or upgrade."
  },
  {
    type: "SINGLE",
    text: "Which default Helm chart repository in Rancher contains official Rancher feature charts such as rancher-monitoring, rancher-logging, and rancher-backup?",
    options: [
      { text: "rancher-charts", correct: true },
      { text: "rancher-partner-charts", correct: false },
      { text: "rancher-rke2-charts", correct: false },
      { text: "rancher-system-charts", correct: false }
    ],
    rationale: "The built-in rancher-charts repository hosts official Rancher value-added feature charts including Monitoring, Logging, Backup, CIS Benchmark, and Istio."
  },
  {
    type: "SINGLE",
    text: "After upgrading a Helm application in Rancher Apps -> Installed Apps, pods enter CrashLoopBackOff due to an invalid configuration. What is the fastest built-in way to revert the application to its previous working state?",
    options: [
      { text: "Use the Rollback action in Apps -> Installed Apps (or run helm rollback <release> <revision>)", correct: true },
      { text: "Delete the ClusterRepo and re-add it with an older branch", correct: false },
      { text: "Restart the cattle-cluster-agent deployment in cattle-system", correct: false },
      { text: "Edit the sh.helm.release.v1 Secret directly with kubectl edit", correct: false }
    ],
    rationale: "Helm maintains revision history for each release, allowing administrators to immediately revert to a prior revision via the Rancher UI Rollback button or the helm rollback CLI command."
  },
  {
    type: "SINGLE",
    text: "In Rancher Fleet's architecture, which component runs on every downstream managed cluster to pull and apply BundleDeployment resources?",
    options: [
      { text: "fleet-agent", correct: true },
      { text: "fleet-controller", correct: false },
      { text: "gitjob", correct: false },
      { text: "cattle-node-agent", correct: false }
    ],
    rationale: "The fleet-agent runs inside each downstream cluster (in the cattle-fleet-system namespace) and continuously watches its assigned cluster namespace on the upstream management cluster for BundleDeployment updates."
  },
  {
    type: "SINGLE",
    text: "Which Fleet component runs in the upstream Rancher management cluster and is responsible for polling Git repositories and creating Bundle resources?",
    options: [
      { text: "gitjob and fleet-controller", correct: true },
      { text: "fleet-agent and kube-controller-manager", correct: false },
      { text: "rancher-webhook and helm-controller", correct: false },
      { text: "cattle-cluster-agent and fleet-agent", correct: false }
    ],
    rationale: "On the management cluster, gitjob monitors Git repositories (via polling or webhooks) and runs jobs to fetch manifests, while fleet-controller converts them into Bundles and schedules BundleDeployments for target clusters."
  },
  {
    type: "SINGLE",
    text: "What is the primary difference between the fleet-local and fleet-default workspaces in Rancher Continuous Delivery?",
    options: [
      { text: "fleet-local targets only the local management cluster, whereas fleet-default targets all downstream clusters registered in Rancher", correct: true },
      { text: "fleet-local stores Helm charts locally in etcd, whereas fleet-default requires an external OCI registry", correct: false },
      { text: "fleet-local only supports raw YAML manifests, whereas fleet-default only supports Helm charts", correct: false },
      { text: "fleet-local is read-only for all users, whereas fleet-default is writable by Project Members", correct: false }
    ],
    rationale: "The fleet-local workspace is reserved exclusively for deploying workloads to the Rancher local cluster itself, while fleet-default is the default workspace containing downstream managed clusters."
  },
  {
    type: "SINGLE",
    text: "How does Fleet apply Kubernetes manifests (including raw YAML and Kustomize outputs) inside a downstream cluster?",
    options: [
      { text: "fleet-agent packages the rendered manifests into a Helm chart internally and installs/upgrades it using an embedded Helm engine", correct: true },
      { text: "fleet-controller pushes manifests directly over SSH to each downstream control-plane node", correct: false },
      { text: "fleet-agent runs kubectl apply -f in a CronJob every five minutes", correct: false },
      { text: "cattle-cluster-agent writes static pod manifests to /var/lib/rancher/rke2/agent/pod-manifests", correct: false }
    ],
    rationale: "Even when deploying raw YAML or Kustomize directories, Fleet wraps the manifests into an internal Helm release so fleet-agent can track ownership, perform atomic upgrades, and cleanly prune deleted resources."
  },
  {
    type: "SINGLE",
    text: "Which Fleet Custom Resource represents a unit of deployment derived from a path in a GitRepo before it is specialized for individual clusters?",
    options: [
      { text: "Bundle", correct: true },
      { text: "BundleDeployment", correct: false },
      { text: "ClusterGroup", correct: false },
      { text: "GitJob", correct: false }
    ],
    rationale: "A GitRepo creates one or more Bundle resources (typically one per configured path). The fleet-controller then evaluates target selectors and generates a BundleDeployment per target cluster."
  },
  {
    type: "SINGLE",
    text: "In Fleet, what does a Bundle status of Modified indicate?",
    options: [
      { text: "One or more deployed Kubernetes resources in the downstream cluster have drifted from the desired state defined in Git", correct: true },
      { text: "A new commit was pushed to Git and is waiting for manual approval before deployment", correct: false },
      { text: "The fleet-agent pod is currently being upgraded to a newer version", correct: false },
      { text: "The GitRepo branch was renamed and polling has been paused", correct: false }
    ],
    rationale: "Modified means the live state of managed resources in the downstream cluster differs from the desired state tracked by Fleet (configuration drift)."
  },
  {
    type: "SINGLE",
    text: "What happens when correctDrift.enabled is set to true in a GitRepo or fleet.yaml configuration?",
    options: [
      { text: "Fleet automatically reconciles and reverts out-of-band manual changes made to managed resources in downstream clusters", correct: true },
      { text: "Fleet deletes the downstream cluster from its ClusterGroup whenever a resource is modified", correct: false },
      { text: "Fleet commits live cluster changes back to the upstream Git repository", correct: false },
      { text: "Fleet pauses all future Git commits until an administrator acknowledges the drift", correct: false }
    ],
    rationale: "Enabling correctDrift activates self-healing so fleet-agent detects drift on managed resources and automatically runs a Helm rollback/reconciliation to restore the Git-defined state."
  },
  {
    type: "SINGLE",
    text: "A webhook mutating controller in a downstream cluster adds an annotation to a Deployment managed by Fleet, causing the Bundle to stay permanently in the Modified state. How should you resolve this without disabling drift detection?",
    options: [
      { text: "Configure diff.comparePatches in fleet.yaml to ignore the specific JSON path of that annotation", correct: true },
      { text: "Set paused: true on the GitRepo resource", correct: false },
      { text: "Remove the fleet-agent ServiceAccount permissions to read Deployments", correct: false },
      { text: "Change the GitRepo workspace from fleet-default to fleet-local", correct: false }
    ],
    rationale: "The diff.comparePatches section in fleet.yaml lets you specify JSON Patch operations (such as removing or ignoring specific fields) during Fleet's state comparison so expected controller mutations do not trigger false Modified states."
  },
  {
    type: "SINGLE",
    text: "In a fleet.yaml file, what is the difference between the defaultNamespace and namespace fields?",
    options: [
      { text: "defaultNamespace sets the namespace only for resources that do not specify metadata.namespace, whereas namespace forces all resources into that namespace", correct: true },
      { text: "defaultNamespace is used only for Helm charts, whereas namespace is used only for Kustomize overlays", correct: false },
      { text: "defaultNamespace creates the namespace automatically, whereas namespace fails if the namespace does not exist", correct: false },
      { text: "defaultNamespace applies to the management cluster, whereas namespace applies to the downstream cluster", correct: false }
    ],
    rationale: "defaultNamespace acts as a fallback for namespaced objects lacking a hardcoded namespace, while namespace overrides metadata.namespace on every resource in the Bundle."
  },
  {
    type: "SINGLE",
    text: "When multiple entries in targetCustomizations within fleet.yaml match the same downstream cluster, how does Fleet resolve conflicting Helm values?",
    options: [
      { text: "Entries are evaluated in order and merged sequentially, with later matching entries overriding earlier ones", correct: true },
      { text: "Only the first matching entry is applied and all subsequent entries are ignored", correct: false },
      { text: "Fleet rejects the Bundle with an ErrApplied status due to overlapping selectors", correct: false },
      { text: "Entries are applied in alphabetical order by their name field", correct: false }
    ],
    rationale: "Fleet evaluates targetCustomizations from top to bottom and deep-merges all matching customizations so more specific overrides placed later in the list take precedence."
  },
  {
    type: "SINGLE",
    text: "How can you prevent a specific ClusterGroup from receiving a Bundle defined in fleet.yaml while still deploying it to all other clusters matched by the GitRepo?",
    options: [
      { text: "Add a targetCustomizations entry matching that ClusterGroup with doNotDeploy: true", correct: true },
      { text: "Set helm.releaseName: null for that ClusterGroup", correct: false },
      { text: "Delete the Cluster resource from the fleet-default namespace", correct: false },
      { text: "Add an empty paths: [] list to the targetCustomizations entry", correct: false }
    ],
    rationale: "Setting doNotDeploy: true inside a matching targetCustomizations block instructs Fleet to skip deploying that Bundle to the matched clusters or cluster groups."
  },
  {
    type: "SINGLE",
    text: "Which field in a GitRepo resource specifies the Kubernetes Secret containing SSH keys or HTTPS credentials used to clone a private Git repository?",
    options: [
      { text: "spec.clientSecretName", correct: true },
      { text: "spec.gitAuthSecret", correct: false },
      { text: "spec.pullSecretRef", correct: false },
      { text: "spec.registrySecretName", correct: false }
    ],
    rationale: "In the GitRepo CRD, spec.clientSecretName references the Kubernetes Secret (in the same workspace namespace) holding the SSH private key or HTTPS username/password used to access the Git repository."
  },
  {
    type: "SINGLE",
    text: "A Fleet Bundle references a Helm chart hosted in a private Helm repository (defined in fleet.yaml under helm.repo), while the fleet.yaml itself lives in a public Git repository. Which GitRepo field specifies the Secret for authenticating to that private Helm repository?",
    options: [
      { text: "spec.helmSecretName", correct: true },
      { text: "spec.clientSecretName", correct: false },
      { text: "spec.chartAuthSecret", correct: false },
      { text: "spec.ociSecretRef", correct: false }
    ],
    rationale: "spec.helmSecretName (or spec.helmSecretNameForPaths) provides credentials specifically for fetching private Helm charts referenced by fleet.yaml, separate from spec.clientSecretName which authenticates to Git."
  },
  {
    type: "SINGLE",
    text: "Which Kubernetes Secret type is required when configuring SSH key authentication for a private GitRepo in Fleet?",
    options: [
      { text: "kubernetes.io/ssh-auth", correct: true },
      { text: "kubernetes.io/basic-auth", correct: false },
      { text: "kubernetes.io/tls", correct: false },
      { text: "kubernetes.io/dockerconfigjson", correct: false }
    ],
    rationale: "Fleet expects a Secret of type kubernetes.io/ssh-auth containing the ssh-privatekey data key (and optionally ssh-publickey or known_hosts) for SSH-based Git authentication."
  },
  {
    type: "SINGLE",
    text: "In a GitRepo resource, which field restricts the target namespaces that a multi-tenant Git repository is permitted to deploy resources into on downstream clusters?",
    options: [
      { text: "spec.allowedTargetNamespaces", correct: true },
      { text: "spec.restrictedNamespaces", correct: false },
      { text: "spec.targetNamespacePolicy", correct: false },
      { text: "spec.namespaceWhitelist", correct: false }
    ],
    rationale: "Setting spec.allowedTargetNamespaces in a GitRepo (or GitRepoRestriction) enforces namespace boundaries so a Bundle cannot deploy resources outside its approved namespaces."
  },
  {
    type: "SINGLE",
    text: "If a GitRepo defines no spec.paths field, how does Fleet discover manifests in the repository?",
    options: [
      { text: "It scans the root directory of the repository as a single Bundle", correct: true },
      { text: "It deploys nothing until at least one path is explicitly listed", correct: false },
      { text: "It creates a separate Bundle for every subdirectory recursively", correct: false },
      { text: "It only looks inside a hardcoded /fleet directory", correct: false }
    ],
    rationale: "When spec.paths is omitted, Fleet treats the repository root (.) as a single Bundle path and automatically detects raw YAML, Kustomize, or Helm structures."
  },
  {
    type: "SINGLE",
    text: "When a Git repository contains both a kustomization.yaml file and a Chart.yaml file in the same Fleet Bundle directory without an explicit fleet.yaml override, which deployment method takes precedence or how should you control it?",
    options: [
      { text: "Fleet detects the type automatically, and you can explicitly configure helm or kustomize sections in fleet.yaml to control rendering", correct: true },
      { text: "Fleet always fails with a syntax error if both files exist anywhere in the repository", correct: false },
      { text: "Fleet ignores kustomization.yaml completely because Kustomize is not supported", correct: false },
      { text: "Fleet deploys both simultaneously as two conflicting Helm releases", correct: false }
    ],
    rationale: "Fleet supports raw YAML, Helm, and Kustomize; explicit configuration in fleet.yaml (such as helm.chart or kustomize.dir) determines exact rendering behavior, and Helm charts can also be post-processed with Kustomize."
  },
  {
    type: "SINGLE",
    text: "Which fleet.yaml field ensures that Bundle B is only deployed to a cluster after Bundle A has reached the Ready state on that cluster?",
    options: [
      { text: "dependsOn", correct: true },
      { text: "waitFor", correct: false },
      { text: "requiresBundles", correct: false },
      { text: "afterReady", correct: false }
    ],
    rationale: "The dependsOn list in fleet.yaml accepts Bundle names or label selectors and delays deployment of the dependent Bundle until all referenced Bundles report Ready."
  },
  {
    type: "SINGLE",
    text: "An administrator wants Fleet to deploy an update to 500 edge clusters in waves so that no more than 10% of clusters are updating or unavailable at the same time. Which fleet.yaml section controls this behavior?",
    options: [
      { text: "rolloutStrategy", correct: true },
      { text: "canaryPolicy", correct: false },
      { text: "clusterThrottle", correct: false },
      { text: "syncWave", correct: false }
    ],
    rationale: "rolloutStrategy configures maxUnavailable, maxUnavailablePartitions, autoPartitionSize, and partitions to safely roll out changes across large fleets of clusters."
  },
  {
    type: "SINGLE",
    text: "In Rancher Continuous Delivery, what does the Force Update action on a GitRepo do under the hood?",
    options: [
      { text: "It increments spec.forceSyncGeneration on the GitRepo to trigger an immediate re-fetch and redeployment of Bundles", correct: true },
      { text: "It deletes and recreates the fleet-agent Deployment on all downstream clusters", correct: false },
      { text: "It runs helm uninstall followed by helm install with --replace on all targets", correct: false },
      { text: "It bypasses RBAC checks on the downstream kube-apiserver", correct: false }
    ],
    rationale: "Incrementing spec.forceSyncGeneration forces Fleet to re-evaluate the GitRepo and redeploy BundleDeployments even if the Git commit SHA has not changed."
  },
  {
    type: "SINGLE",
    text: "Which Kubernetes namespace on a downstream cluster hosts the fleet-agent Deployment?",
    options: [
      { text: "cattle-fleet-system", correct: true },
      { text: "fleet-default", correct: false },
      { text: "cattle-system", correct: false },
      { text: "kube-fleet", correct: false }
    ],
    rationale: "On downstream clusters, Rancher deploys fleet-agent inside the cattle-fleet-system namespace (whereas on the local management cluster, the local agent runs in cattle-fleet-local-system)."
  },
  {
    type: "SINGLE",
    text: "When connecting a Fleet GitRepo to an internal GitLab server that uses a private corporate Certificate Authority, how should you configure TLS verification securely?",
    options: [
      { text: "Provide the base64-encoded PEM CA certificate in spec.caBundle (or via the CA Bundle field in the Rancher UI)", correct: true },
      { text: "Set spec.insecureSkipTLSverify: true in production", correct: false },
      { text: "Copy the CA certificate into /etc/ssl/certs on every downstream worker node", correct: false },
      { text: "Switch the Git URL from https:// to http://", correct: false }
    ],
    rationale: "Configuring spec.caBundle supplies the private CA certificate to gitjob so it can securely validate the internal Git server's TLS certificate without disabling TLS verification."
  },
  {
    type: "SINGLE",
    text: "What happens to existing Kubernetes resources in downstream clusters when a GitRepo is deleted in Fleet (assuming keepResources is not enabled)?",
    options: [
      { text: "Fleet deletes the associated Bundles and BundleDeployments, which causes fleet-agent to uninstall the Helm releases and remove the deployed resources", correct: true },
      { text: "All deployed resources remain orphaned permanently in downstream clusters", correct: false },
      { text: "The downstream clusters are automatically unregistered from Rancher", correct: false },
      { text: "Only ConfigMaps and Secrets are deleted while Deployments remain running", correct: false }
    ],
    rationale: "By default, deleting a GitRepo cascades deletion to its Bundles and BundleDeployments, prompting fleet-agent to cleanly uninstall the corresponding Helm releases from downstream clusters (unless keepResources: true is set)."
  },
  {
    type: "SINGLE",
    text: "How can an administrator adopt pre-existing Kubernetes resources in a downstream cluster into a Fleet Helm deployment without failing due to ownership conflicts?",
    options: [
      { text: "Set helm.takeOwnership: true in fleet.yaml", correct: true },
      { text: "Set correctDrift.force: true in the GitRepo spec", correct: false },
      { text: "Annotate the ClusterGroup with fleet.cattle.io/adopt: true", correct: false },
      { text: "Delete the sh.helm.release.v1 Secret in kube-system", correct: false }
    ],
    rationale: "Setting helm.takeOwnership: true instructs Fleet to skip ownership checks and adopt existing resources by updating their Helm ownership labels and annotations."
  },
  {
    type: "SINGLE",
    text: "What is the purpose of setting paused: true on a Fleet GitRepo resource?",
    options: [
      { text: "It stops Fleet from deploying new Git commits or updating Bundles until unpaused, while leaving existing workloads running", correct: true },
      { text: "It scales all Deployments managed by the GitRepo down to 0 replicas", correct: false },
      { text: "It stops the fleet-controller pod on the management cluster", correct: false },
      { text: "It deletes the GitRepo polling Secret temporarily", correct: false }
    ],
    rationale: "Pausing a GitRepo freezes reconciliation and prevents new Bundle changes from being rolled out while keeping currently deployed workloads intact."
  },
  {
    type: "SINGLE",
    text: "In Rancher Apps & Marketplace, how does a Git-based ClusterRepo differ from an HTTP(S)-based ClusterRepo?",
    options: [
      { text: "A Git-based ClusterRepo clones a Git repository branch containing unpacked chart directories, whereas an HTTP(S) ClusterRepo fetches an index.yaml file pointing to packaged .tgz chart archives", correct: true },
      { text: "A Git-based ClusterRepo can only be used by Fleet, whereas an HTTP(S) ClusterRepo can only be used by RKE2", correct: false },
      { text: "A Git-based ClusterRepo does not support authentication, whereas an HTTP(S) ClusterRepo supports SSH keys", correct: false },
      { text: "A Git-based ClusterRepo installs charts using Helm v2, whereas an HTTP(S) ClusterRepo uses Helm v3", correct: false }
    ],
    rationale: "HTTP(S) Helm repositories serve a standard index.yaml and packaged .tgz charts, while Rancher's Git ClusterRepo clones a Git repo branch directly to read chart directories."
  },
  {
    type: "SINGLE",
    text: "Which Fleet BundleDeployment state indicates that the downstream fleet-agent has received the BundleDeployment, applied the manifests, and is waiting for workloads (such as Deployments or StatefulSets) to become Ready?",
    options: [
      { text: "NotReady", correct: true },
      { text: "WaitApplied", correct: false },
      { text: "OutOfSync", correct: false },
      { text: "ErrApplied", correct: false }
    ],
    rationale: "NotReady indicates resources have been deployed to the cluster, but one or more Kubernetes objects (like Pods or Deployments) have not yet reached their Ready condition."
  },
  {
    type: "SINGLE",
    text: "Where are Fleet ClusterGroup resources created and scoped in Rancher Manager?",
    options: [
      { text: "Within a specific Fleet workspace namespace (such as fleet-default) on the management cluster", correct: true },
      { text: "Inside the kube-system namespace of every downstream cluster", correct: false },
      { text: "As cluster-scoped resources in the local cluster with no workspace association", correct: false },
      { text: "Inside the cattle-fleet-system namespace on the downstream cluster", correct: false }
    ],
    rationale: "ClusterGroups are namespaced resources in the management cluster, scoped to a Fleet workspace namespace (e.g., fleet-default or a custom workspace)."
  },
  {
    type: "SINGLE",
    text: "When using fleet.yaml with helm.valuesFrom, from which Kubernetes objects on the management cluster can Fleet dynamically inject Helm values into a Bundle?",
    options: [
      { text: "ConfigMaps and Secrets in the Bundle's workspace namespace", correct: true },
      { text: "PersistentVolumeClaims and StorageClasses", correct: false },
      { text: "ServiceAccounts and ClusterRoles", correct: false },
      { text: "CustomResourceDefinitions and ValidatingWebhookConfigurations", correct: false }
    ],
    rationale: "helm.valuesFrom supports referencing configMapKeyRef and secretKeyRef objects in the management cluster workspace to supply dynamic or sensitive Helm values without committing them to Git."
  },

  // ===========================================================================
  // MULTIPLE CHOICE QUESTIONS (11)
  // ===========================================================================
  {
    type: "MULTI",
    text: "Which three repository types are supported when creating a ClusterRepo in Rancher Apps -> Repositories? (Select 3 options)",
    options: [
      { text: "HTTP(S) Helm chart repository (index.yaml)", correct: true },
      { text: "Git repository containing Helm charts", correct: true },
      { text: "OCI-compliant container registry (oci://)", correct: true },
      { text: "FTP/SFTP archive server", correct: false },
      { text: "NFS shared volume mount", correct: false }
    ],
    rationale: "Rancher Apps & Marketplace natively supports HTTP(S) Helm repositories, Git repositories, and OCI container registries."
  },
  {
    type: "MULTI",
    text: "Which two statements accurately describe how Fleet's pull-based architecture operates across downstream clusters? (Select 2 options)",
    options: [
      { text: "The fleet-agent inside each downstream cluster initiates outbound connections to the management cluster to watch BundleDeployments", correct: true },
      { text: "Downstream clusters do not need inbound API server access from the Fleet controller to receive deployments", correct: true },
      { text: "The fleet-controller connects directly to every downstream node over SSH to execute helm upgrade", correct: false },
      { text: "Each downstream cluster must clone the upstream Git repository directly over the internet", correct: false }
    ],
    rationale: "Fleet uses an agent-initiated pull model: gitjob clones Git on the management cluster, and downstream fleet-agents pull rendered BundleDeployments over outbound connections without requiring inbound firewall rules or direct Git access from edge clusters."
  },
  {
    type: "MULTI",
    text: "Which three manifest formats can Fleet natively deploy from a GitRepo path? (Select 3 options)",
    options: [
      { text: "Raw Kubernetes YAML manifests", correct: true },
      { text: "Helm charts (local directory or remote chart reference in fleet.yaml)", correct: true },
      { text: "Kustomize directories (kustomization.yaml)", correct: true },
      { text: "Terraform HCL (.tf) state modules", correct: false },
      { text: "Ansible playbooks (playbook.yml)", correct: false }
    ],
    rationale: "Fleet natively supports raw Kubernetes YAML, Helm charts, and Kustomize overlays (as well as combining Helm with Kustomize)."
  },
  {
    type: "MULTI",
    text: "Which two authentication methods can be configured via spec.clientSecretName for a private Git repository in Fleet? (Select 2 options)",
    options: [
      { text: "SSH private key stored in a kubernetes.io/ssh-auth Secret", correct: true },
      { text: "HTTPS username and personal access token/password stored in a kubernetes.io/basic-auth Secret", correct: true },
      { text: "Kerberos keytab stored in a ConfigMap", correct: false },
      { text: "X.509 client certificate stored in a ServiceAccount annotation", correct: false }
    ],
    rationale: "Fleet supports private Git authentication using either SSH keys (kubernetes.io/ssh-auth) or HTTPS basic/token credentials (kubernetes.io/basic-auth)."
  },
  {
    type: "MULTI",
    text: "In a fleet.yaml file, which two selector mechanisms can be used inside targetCustomizations to match specific downstream clusters? (Select 2 options)",
    options: [
      { text: "clusterSelector (matching labels on Fleet Cluster resources)", correct: true },
      { text: "clusterGroup or clusterGroupSelector (matching Fleet ClusterGroup names or labels)", correct: true },
      { text: "nodeSelector (matching labels on worker nodes directly)", correct: false },
      { text: "namespaceSelector (matching namespaces inside the downstream cluster)", correct: false }
    ],
    rationale: "targetCustomizations targets clusters using clusterSelector, clusterGroup, or clusterGroupSelector evaluated against Fleet's Cluster and ClusterGroup resources."
  },
  {
    type: "MULTI",
    text: "Which two options can be configured under correctDrift in a GitRepo or fleet.yaml? (Select 2 options)",
    options: [
      { text: "enabled: true to automatically reconcile drifted resources", correct: true },
      { text: "force: true to force Helm rollback/recreation of immutable fields during drift correction", correct: true },
      { text: "autoCommit: true to push cluster edits back to Git", correct: false },
      { text: "deleteCluster: true to remove drifted clusters from Fleet", correct: false }
    ],
    rationale: "correctDrift supports enabled (activate self-healing), force (equivalent to helm rollback --force for immutable fields), and keepFailHistory."
  },
  {
    type: "MULTI",
    text: "When troubleshooting why a Fleet GitRepo is not deploying updates to a downstream cluster, which three Kubernetes resources on the management cluster should you inspect? (Select 3 options)",
    options: [
      { text: "GitRepo status and conditions in the workspace namespace", correct: true },
      { text: "Bundle status and summary in the workspace namespace", correct: true },
      { text: "BundleDeployment status in the cluster's dedicated registration namespace", correct: true },
      { text: "ClusterRepo status in the cattle-system namespace", correct: false },
      { text: "EtcdSnapshot resources in fleet-default", correct: false }
    ],
    rationale: "Tracing the Fleet pipeline from GitRepo -> Bundle -> BundleDeployment (and gitjob pods) on the management cluster pinpoints whether the failure occurred during Git polling, Bundle generation, or downstream deployment."
  },
  {
    type: "MULTI",
    text: "Which two features help improve Git synchronization responsiveness and reduce unnecessary Git server load in Fleet? (Select 2 options)",
    options: [
      { text: "Configuring Git provider webhooks to notify the gitjob webhook endpoint on push events", correct: true },
      { text: "Tuning spec.pollingInterval or setting spec.disablePolling: true when webhooks are active", correct: true },
      { text: "Deploying a separate fleet-controller pod per downstream cluster", correct: false },
      { text: "Converting all Helm charts into raw YAML ConfigMaps", correct: false }
    ],
    rationale: "Webhooks provide near-instant push-driven syncs while adjusting pollingInterval or setting disablePolling: true avoids redundant periodic Git polling."
  },
  {
    type: "MULTI",
    text: "Which two actions are performed when installing a chart from Rancher Apps & Marketplace with the Customize Helm options before install checkbox enabled? (Select 2 options)",
    options: [
      { text: "You can edit values.yaml directly or fill out form fields generated from questions.yaml", correct: true },
      { text: "You can configure Helm flags such as Wait, Atomic, Force, Cleanup on Fail, and Timeout", correct: true },
      { text: "Rancher automatically creates a Fleet GitRepo pointing to the chart repository", correct: false },
      { text: "Rancher disables Kubernetes RBAC for the target namespace during installation", correct: false }
    ],
    rationale: "Enabling Helm customization lets administrators adjust values.yaml/questions.yaml and configure standard Helm install options (wait, atomic, timeout, cleanupOnFail, etc.)."
  },
  {
    type: "MULTI",
    text: "Which two properties are true regarding Fleet's Helm integration inside fleet.yaml? (Select 2 options)",
    options: [
      { text: "helm.valuesFiles allows specifying multiple ordered values files to merge during chart rendering", correct: true },
      { text: "helm.chart and helm.repo can pull a chart from an external HTTP(S) or OCI Helm repository without storing chart templates in Git", correct: true },
      { text: "Helm lifecycle hooks (pre-install, post-upgrade) are completely unsupported in Fleet", correct: false },
      { text: "helm.releaseName must always match the downstream cluster name", correct: false }
    ],
    rationale: "Fleet's helm block supports external charts via repo/chart/version as well as multiple valuesFiles, values, and valuesFrom, and supports standard Helm hooks."
  },
  {
    type: "MULTI",
    text: "Which two capabilities are provided by Fleet's rolloutStrategy configuration in fleet.yaml? (Select 2 options)",
    options: [
      { text: "Limiting how many clusters can be unavailable simultaneously via maxUnavailable", correct: true },
      { text: "Grouping clusters into ordered rollout partitions (e.g., canary, staging, production) using clusterSelector", correct: true },
      { text: "Automatically provisioning new RKE2 worker nodes when CPU exceeds 80%", correct: false },
      { text: "Encrypting etcd snapshots before uploading them to S3", correct: false }
    ],
    rationale: "rolloutStrategy controls progressive delivery across fleets using maxUnavailable, maxUnavailablePartitions, autoPartitionSize, and named partitions with clusterSelectors."
  },

  // ===========================================================================
  // FILL-IN-THE-BLANK QUESTIONS (8)
  // ===========================================================================
  {
    type: "FILL",
    text: "What is the exact filename that Fleet reads inside a Git repository path to configure Helm options, Kustomize directories, targetCustomizations, and drift correction?",
    answer: "fleet.yaml",
    validAnswers: ["fleet.yaml"],
    rationale: "Fleet looks for fleet.yaml inside each configured GitRepo path to define deployment parameters, Helm/Kustomize settings, and per-cluster targetCustomizations."
  },
  {
    type: "FILL",
    text: "What is the name of the default Fleet workspace namespace in Rancher Manager that targets all downstream managed clusters?",
    answer: "fleet-default",
    validAnswers: ["fleet-default"],
    rationale: "All downstream clusters registered in Rancher are placed into the fleet-default workspace by default (whereas the management cluster itself is in fleet-local)."
  },
  {
    type: "FILL",
    text: "What is the name of the Fleet workspace namespace reserved exclusively for deploying GitOps workloads to the Rancher local management cluster?",
    answer: "fleet-local",
    validAnswers: ["fleet-local"],
    rationale: "The fleet-local workspace contains only the local management cluster and is used by Rancher itself and administrators targeting the local cluster."
  },
  {
    type: "FILL",
    text: "Which Fleet Custom Resource (singular kind name) is created per target cluster by the fleet-controller and watched by the downstream fleet-agent?",
    answer: "BundleDeployment",
    validAnswers: ["BundleDeployment", "bundledeployment"],
    rationale: "A Bundle is instantiated into one BundleDeployment resource per target cluster, containing the cluster-specific rendered values and deployment state."
  },
  {
    type: "FILL",
    text: "Which Rancher Custom Resource (singular kind name) represents a Helm v3 chart repository in Apps & Marketplace?",
    answer: "ClusterRepo",
    validAnswers: ["ClusterRepo", "clusterrepo"],
    rationale: "Rancher Apps & Marketplace stores Helm repository definitions as ClusterRepo objects in the catalog.cattle.io/v1 API group."
  },
  {
    type: "FILL",
    text: "Which Kubernetes namespace on a downstream cluster runs the fleet-agent pod?",
    answer: "cattle-fleet-system",
    validAnswers: ["cattle-fleet-system"],
    rationale: "The fleet-agent deployment runs in the cattle-fleet-system namespace on every downstream cluster managed by Rancher."
  },
  {
    type: "FILL",
    text: "Which Helm CLI command displays the revision history of an installed release named 'webapp' in the 'prod' namespace?",
    answer: "helm history webapp -n prod",
    validAnswers: [
      "helm history webapp -n prod",
      "helm history -n prod webapp",
      "helm history webapp --namespace prod",
      "helm history --namespace prod webapp"
    ],
    rationale: "helm history <release> -n <namespace> lists all revisions, timestamps, statuses, chart versions, and descriptions for a Helm release."
  },
  {
    type: "FILL",
    text: "In a Fleet GitRepo specification, which field name (without the 'spec.' prefix) enables automatic self-healing when cluster resources drift from Git?",
    answer: "correctDrift",
    validAnswers: ["correctDrift", "correctDrift.enabled"],
    rationale: "Setting correctDrift.enabled: true on a GitRepo (or in fleet.yaml) instructs Fleet to automatically revert manual drift on managed resources."
  },

  // ===========================================================================
  // ORDERING QUESTIONS (4)
  // ===========================================================================
  {
    type: "ORDER",
    text: "Place the end-to-end Fleet GitOps reconciliation workflow in the correct chronological order from Git commit to downstream workload deployment:",
    items: [
      "A developer pushes a new commit to the tracked branch of the Git repository",
      "The gitjob controller detects the commit (via poll or webhook) and creates/updates the Bundle resource",
      "The fleet-controller evaluates cluster selectors and generates per-cluster BundleDeployment resources",
      "The downstream fleet-agent pulls its BundleDeployment and applies the manifests using its embedded Helm engine"
    ],
    correct: [
      "A developer pushes a new commit to the tracked branch of the Git repository",
      "The gitjob controller detects the commit (via poll or webhook) and creates/updates the Bundle resource",
      "The fleet-controller evaluates cluster selectors and generates per-cluster BundleDeployment resources",
      "The downstream fleet-agent pulls its BundleDeployment and applies the manifests using its embedded Helm engine"
    ],
    rationale: "Fleet's pipeline flows sequentially: Git commit -> gitjob fetches & creates Bundle -> fleet-controller targets clusters & creates BundleDeployments -> downstream fleet-agent pulls & deploys via Helm."
  },
  {
    type: "ORDER",
    text: "Order the steps to deploy a customized application from a private HTTP(S) Helm chart repository using Rancher Apps & Marketplace:",
    items: [
      "Create a ClusterRepo in Apps -> Repositories with the repository URL, CA bundle, and Basic Auth credentials",
      "Wait for the ClusterRepo status to report Active after fetching index.yaml",
      "Select the desired chart in Apps -> Charts and choose the target namespace and chart version",
      "Override values.yaml parameters and click Install to create the Helm v3 release"
    ],
    correct: [
      "Create a ClusterRepo in Apps -> Repositories with the repository URL, CA bundle, and Basic Auth credentials",
      "Wait for the ClusterRepo status to report Active after fetching index.yaml",
      "Select the desired chart in Apps -> Charts and choose the target namespace and chart version",
      "Override values.yaml parameters and click Install to create the Helm v3 release"
    ],
    rationale: "You must first register and verify the ClusterRepo, then select the chart and version, customize values.yaml, and install the Helm release."
  },
  {
    type: "ORDER",
    text: "Order the steps to configure a Fleet GitRepo targeting only production clusters using a ClusterGroup and SSH authentication:",
    items: [
      "Label the production downstream Cluster resources with env=prod in the fleet-default workspace",
      "Create a ClusterGroup in fleet-default with a selector matching env=prod",
      "Create a kubernetes.io/ssh-auth Secret containing the SSH private key in fleet-default",
      "Create a GitRepo referencing the ClusterGroup in spec.targets and the Secret in spec.clientSecretName"
    ],
    correct: [
      "Label the production downstream Cluster resources with env=prod in the fleet-default workspace",
      "Create a ClusterGroup in fleet-default with a selector matching env=prod",
      "Create a kubernetes.io/ssh-auth Secret containing the SSH private key in fleet-default",
      "Create a GitRepo referencing the ClusterGroup in spec.targets and the Secret in spec.clientSecretName"
    ],
    rationale: "Clusters are labeled first, grouped via a ClusterGroup selector, authenticated via an SSH Secret in the same workspace, and finally referenced by the GitRepo."
  },
  {
    type: "ORDER",
    text: "Order the steps to safely roll back a failed Helm v3 application upgrade from the CLI and verify recovery:",
    items: [
      "Run helm history <release> -n <namespace> to identify the last known-good revision number",
      "Execute helm rollback <release> <revision> -n <namespace> to revert the release manifests",
      "Verify the new rollback revision status is deployed using helm status <release> -n <namespace>",
      "Confirm all application pods reach Running and Ready state with kubectl get pods -n <namespace>"
    ],
    correct: [
      "Run helm history <release> -n <namespace> to identify the last known-good revision number",
      "Execute helm rollback <release> <revision> -n <namespace> to revert the release manifests",
      "Verify the new rollback revision status is deployed using helm status <release> -n <namespace>",
      "Confirm all application pods reach Running and Ready state with kubectl get pods -n <namespace>"
    ],
    rationale: "Safe Helm rollback starts with inspecting revision history, executing the rollback to a known-good revision, checking Helm release status, and verifying pod readiness."
  },

  // ===========================================================================
  // MATCHING QUESTIONS (5)
  // ===========================================================================
  {
    type: "MATCHING",
    text: "Match each Fleet Custom Resource Definition (CRD) to its primary responsibility:",
    pairs: [
      { term: "GitRepo", def: "Defines a Git repository URL, branch, paths, authentication, and target clusters" },
      { term: "Bundle", def: "Represents a deployable set of manifests generated from a GitRepo path" },
      { term: "BundleDeployment", def: "Cluster-specific rendered instance of a Bundle consumed by fleet-agent" },
      { term: "ClusterGroup", def: "Logical grouping of clusters selected by label matchers within a workspace" }
    ],
    rationale: "GitRepo tracks Git sources, Bundle packages manifests per path, BundleDeployment delivers cluster-specific state, and ClusterGroup organizes target clusters via labels."
  },
  {
    type: "MATCHING",
    text: "Match each Fleet Bundle state to its exact meaning:",
    pairs: [
      { term: "Ready", def: "All target resources are deployed and report healthy status in downstream clusters" },
      { term: "Modified", def: "Deployed resources in a downstream cluster have drifted from the Git-defined state" },
      { term: "WaitApplied", def: "BundleDeployment has been created on management cluster and awaits fleet-agent sync" },
      { term: "ErrApplied", def: "Manifest application or Helm rendering failed with an error on the target cluster" }
    ],
    rationale: "Understanding Fleet Bundle states (Ready, Modified, WaitApplied, ErrApplied) is essential for monitoring and troubleshooting multi-cluster GitOps rollouts."
  },
  {
    type: "MATCHING",
    text: "Match each fleet.yaml configuration key to its function:",
    pairs: [
      { term: "targetCustomizations", def: "Overrides Helm values, Kustomize overlays, or deployment behavior per cluster selector" },
      { term: "diff.comparePatches", def: "Ignores specific JSON fields during drift comparison to avoid false Modified states" },
      { term: "dependsOn", def: "Enforces deployment ordering by waiting for referenced Bundles to become Ready" },
      { term: "rolloutStrategy", def: "Controls progressive multi-cluster updates using partitions and maxUnavailable limits" }
    ],
    rationale: "fleet.yaml provides declarative controls for per-cluster customization, drift ignore rules, Bundle dependencies, and progressive fleet rollouts."
  },
  {
    type: "MATCHING",
    text: "Match each GitRepo specification field to its security or synchronization role:",
    pairs: [
      { term: "clientSecretName", def: "References the Secret with SSH key or HTTPS credentials to clone the Git repository" },
      { term: "helmSecretName", def: "References the Secret used to authenticate against private remote Helm repositories" },
      { term: "caBundle", def: "Provides a base64-encoded PEM CA certificate to verify internal Git TLS servers" },
      { term: "allowedTargetNamespaces", def: "Restricts which downstream namespaces a GitRepo is permitted to deploy resources into" }
    ],
    rationale: "Each GitRepo field isolates a distinct security boundary: Git auth, Helm repo auth, custom TLS trust, and multi-tenant namespace scoping."
  },
  {
    type: "MATCHING",
    text: "Match each Rancher Apps & Marketplace component or file to its role:",
    pairs: [
      { term: "ClusterRepo", def: "Cluster-scoped CRD defining an HTTP, Git, or OCI Helm chart repository" },
      { term: "questions.yaml", def: "Chart metadata file that renders interactive configuration forms in the Rancher UI" },
      { term: "values.yaml", def: "Default configuration parameters passed to Helm chart templates during rendering" },
      { term: "sh.helm.release.v1", def: "Kubernetes Secret naming prefix storing Helm v3 release revisions in the target namespace" }
    ],
    rationale: "Rancher Apps & Marketplace combines ClusterRepo CRDs, Helm v3 Secrets, values.yaml defaults, and questions.yaml UI schemas."
  }
]);
