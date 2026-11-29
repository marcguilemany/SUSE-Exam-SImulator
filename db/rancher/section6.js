// =============================================================================
// SECTION 6: STORAGE, SECRETS & CONFIGMAPS MANAGEMENT
// =============================================================================
// [Topic Overview]
// This section covers persistent and ephemeral storage architecture in SUSE
// Rancher Prime, dynamic provisioning with StorageClasses and CSI drivers
// (including Longhorn), ConfigMap and Secret lifecycle management, etcd
// encryption at rest, and Rancher Project-scoped vs Namespace-scoped resources.
// -----------------------------------------------------------------------------
//
// * Persistent Storage & StorageClasses
//   - PVs, PVCs, Dynamic vs Static Provisioning, Reclaim Policies, Access Modes
//   - VolumeBindingMode (Immediate vs WaitForFirstConsumer), Volume Expansion
//
// * CSI Drivers & Ephemeral Volumes
//   - Longhorn, vSphere CSI, AWS EBS CSI, NFS, emptyDir, hostPath
//
// * ConfigMaps Management
//   - Environment Variables, Volume Mounts, subPath, Immutable ConfigMaps
//
// * Secrets Management & Security
//   - Opaque, TLS, dockerconfigjson (Image Pull Secrets), Base64, etcd Encryption
//
// * Resource Scoping in SUSE Rancher
//   - Cluster-scoped vs Project-scoped vs Namespace-scoped Resources
//
// =============================================================================
window.loadTopic("Storage, Secrets & ConfigMaps Management", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (1 - 35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "What is the scope of a PersistentVolume (PV) compared to a PersistentVolumeClaim (PVC) in Kubernetes?",
        options: [
            { text: "PersistentVolumes are cluster-scoped resources, whereas PersistentVolumeClaims are namespace-scoped resources.", correct: true },
            { text: "Both PersistentVolumes and PersistentVolumeClaims are namespace-scoped resources.", correct: false },
            { text: "PersistentVolumes are namespace-scoped, whereas PersistentVolumeClaims are cluster-scoped.", correct: false },
            { text: "Both PersistentVolumes and PersistentVolumeClaims are Rancher Project-scoped resources.", correct: false }
        ],
        rationale: "PersistentVolumes represent cluster-wide storage capacity and are not bound to any namespace, while PersistentVolumeClaims are created within a specific namespace and bind 1-to-1 to a PV."
    },
    {
        type: "SINGLE",
        text: "A StatefulSet running a database requires a volume that can be mounted as read-write by only a single node at a time. Which Kubernetes Access Mode should be specified in the PVC?",
        options: [
            { text: "ReadWriteOnce (RWO)", correct: true },
            { text: "ReadWriteMany (RWX)", correct: false },
            { text: "ReadOnlyMany (ROX)", correct: false },
            { text: "ReadWriteOncePod (RWOP) exclusively for NFS shares", correct: false }
        ],
        rationale: "ReadWriteOnce (RWO) allows the volume to be mounted as read-write by a single node, which is the standard access mode for block storage used by databases."
    },
    {
        type: "SINGLE",
        text: "Multiple Pods running across different worker nodes need to concurrently read from and write to the same shared content directory. Which PersistentVolume Access Mode is required?",
        options: [
            { text: "ReadWriteMany (RWX)", correct: true },
            { text: "ReadWriteOnce (RWO)", correct: false },
            { text: "ReadOnlyMany (ROX)", correct: false },
            { text: "ReadWriteOncePod (RWOP)", correct: false }
        ],
        rationale: "ReadWriteMany (RWX) allows a volume to be mounted simultaneously as read-write by multiple nodes (commonly backed by NFS, CephFS, or Longhorn RWX share-manager)."
    },
    {
        type: "SINGLE",
        text: "A StorageClass has 'reclaimPolicy: Retain'. What happens to the dynamically provisioned PersistentVolume and its underlying storage asset when a user deletes the bound PersistentVolumeClaim?",
        options: [
            { text: "The PV moves to the 'Released' phase and the underlying storage data is preserved for manual administrator recovery.", correct: true },
            { text: "The PV and underlying cloud/Longhorn volume are immediately deleted.", correct: false },
            { text: "The PV automatically transitions back to 'Available' so another PVC can bind to it immediately.", correct: false },
            { text: "Kubernetes refuses to delete the PVC until the StorageClass is deleted.", correct: false }
        ],
        rationale: "With Reclaim Policy set to Retain, deleting the PVC leaves the PV in the 'Released' state so data is not lost. An administrator must manually clean up or reclaim it."
    },
    {
        type: "SINGLE",
        text: "What is the default Reclaim Policy for dynamically provisioned PersistentVolumes if 'reclaimPolicy' is omitted from a StorageClass manifest?",
        options: [
            { text: "Delete", correct: true },
            { text: "Retain", correct: false },
            { text: "Recycle", correct: false },
            { text: "Archive", correct: false }
        ],
        rationale: "When reclaimPolicy is not explicitly specified in a StorageClass, Kubernetes defaults to 'Delete', meaning deleting the PVC also deletes the dynamically created PV and backing storage."
    },
    {
        type: "SINGLE",
        text: "In a multi-availability-zone AWS EKS or RKE2 cluster using the AWS EBS CSI driver, a Pod fails to schedule with 'volume node affinity conflict' because the EBS volume was provisioned in us-east-1a while the Pod was scheduled in us-east-1b. Which StorageClass setting prevents this issue?",
        options: [
            { text: "volumeBindingMode: WaitForFirstConsumer", correct: true },
            { text: "volumeBindingMode: Immediate", correct: false },
            { text: "reclaimPolicy: Retain", correct: false },
            { text: "allowVolumeExpansion: true", correct: false }
        ],
        rationale: "Setting volumeBindingMode to WaitForFirstConsumer delays PVC binding and PV provisioning until a Pod using the PVC is scheduled, ensuring the volume is created in the same availability zone as the chosen node."
    },
    {
        type: "SINGLE",
        text: "Which annotation must be added to a StorageClass so that PVCs without an explicit 'storageClassName' automatically use it for dynamic provisioning?",
        options: [
            { text: "storageclass.kubernetes.io/is-default-class: \"true\"", correct: true },
            { text: "rancher.io/default-storage: \"true\"", correct: false },
            { text: "csi.kubernetes.io/default: \"true\"", correct: false },
            { text: "kubernetes.io/storage-default: \"enabled\"", correct: false }
        ],
        rationale: "Kubernetes identifies the default StorageClass via the metadata annotation 'storageclass.kubernetes.io/is-default-class: \"true\"'."
    },
    {
        type: "SINGLE",
        text: "An application needs its PersistentVolumeClaim expanded from 20Gi to 50Gi without recreating the PVC. What prerequisite must be enabled on the StorageClass?",
        options: [
            { text: "allowVolumeExpansion: true", correct: true },
            { text: "volumeBindingMode: Immediate", correct: false },
            { text: "reclaimPolicy: Retain", correct: false },
            { text: "mountOptions: [resize]", correct: false }
        ],
        rationale: "Online or offline PVC resizing requires 'allowVolumeExpansion: true' in the StorageClass and a CSI driver that supports volume expansion."
    },
    {
        type: "SINGLE",
        text: "What is SUSE Longhorn in the context of SUSE Rancher Prime?",
        options: [
            { text: "A cloud-native, lightweight, distributed block storage system for Kubernetes that integrates via CSI and provides snapshots and backups.", correct: true },
            { text: "A container image registry bundled with RKE2.", correct: false },
            { text: "A Linux kernel eBPF firewall replacing iptables.", correct: false },
            { text: "An external LDAP identity provider for Rancher RBAC.", correct: false }
        ],
        rationale: "Longhorn is a CNCF project originally created by Rancher Labs that turns local node storage into highly available replicated block storage for Kubernetes via CSI, with built-in snapshots, recurring backups, and RWX support."
    },
    {
        type: "SINGLE",
        text: "How does SUSE Longhorn support ReadWriteMany (RWX) volumes natively on top of its replicated block storage engine?",
        options: [
            { text: "By automatically spinning up a dedicated share-manager Pod that exports the Longhorn block volume over NFSv4.", correct: true },
            { text: "By formatting the raw block device with ext4 on all worker nodes simultaneously.", correct: false },
            { text: "By using hostPath mounts synchronized with rsync.", correct: false },
            { text: "Longhorn strictly supports RWO and cannot provide RWX volumes.", correct: false }
        ],
        rationale: "For RWX PVCs, Longhorn deploys a share-manager Pod that mounts the block volume and exports it via an internal NFSv4 server to all consumer Pods."
    },
    {
        type: "SINGLE",
        text: "What happens to the data stored inside an 'emptyDir' volume when a container inside the Pod crashes and is restarted by the kubelet?",
        options: [
            { text: "The data is preserved across container restarts as long as the Pod remains on the node.", correct: true },
            { text: "The data is immediately wiped whenever any container in the Pod restarts.", correct: false },
            { text: "The data is automatically backed up to etcd.", correct: false },
            { text: "The emptyDir volume is converted into a PersistentVolume.", correct: false }
        ],
        rationale: "An emptyDir volume's lifecycle is tied to the Pod, not individual containers. Container crashes do not delete emptyDir data; data is only erased when the Pod is removed from the node."
    },
    {
        type: "SINGLE",
        text: "If you configure an 'emptyDir' volume with 'medium: Memory', where does Kubernetes store the volume's files?",
        options: [
            { text: "In a tmpfs (RAM-backed) filesystem on the host node, which counts toward the container's memory limit.", correct: true },
            { text: "On the node's local SSD under /var/lib/kubelet.", correct: false },
            { text: "In the Kubernetes etcd database.", correct: false },
            { text: "In an encrypted Longhorn replica.", correct: false }
        ],
        rationale: "Setting emptyDir.medium to Memory mounts a tmpfs filesystem in RAM. Because it uses RAM, any files written to it count against the container's memory limit."
    },
    {
        type: "SINGLE",
        text: "Why is using 'hostPath' volumes generally discouraged for general application workloads in production Rancher clusters?",
        options: [
            { text: "It ties the Pod to a specific node's local filesystem, breaks portability across nodes, and poses significant host security risks.", correct: true },
            { text: "hostPath volumes can only be mounted as read-only.", correct: false },
            { text: "hostPath volumes cannot be used with DaemonSets.", correct: false },
            { text: "Kubernetes deprecated and removed hostPath in version 1.25.", correct: false }
        ],
        rationale: "hostPath mounts files or directories from the host node directly into a Pod. If the Pod reschedules to another node, data is not there, and broad hostPath access can allow container escape."
    },
    {
        type: "SINGLE",
        text: "You mount a ConfigMap as a volume into a Pod at '/etc/app/config' WITHOUT using 'subPath'. If an administrator later updates a key in the ConfigMap, what happens inside the running container?",
        options: [
            { text: "Kubelet eventually updates the projected files in '/etc/app/config' automatically after its sync period.", correct: true },
            { text: "The Pod is immediately killed and recreated by the Deployment controller.", correct: false },
            { text: "The mounted files never update until the Pod is manually deleted.", correct: false },
            { text: "Kubernetes rejects updates to any ConfigMap currently mounted by a Pod.", correct: false }
        ],
        rationale: "ConfigMaps mounted as normal volumes (without subPath) are periodically synchronized by kubelet using atomic symlink swaps, so file contents update automatically."
    },
    {
        type: "SINGLE",
        text: "What is a well-known behavioral limitation when mounting a single file from a ConfigMap or Secret into an existing directory using 'volumeMounts[].subPath'?",
        options: [
            { text: "The mounted file will NOT receive automatic live updates when the underlying ConfigMap or Secret is modified.", correct: true },
            { text: "The container cannot read the file unless it runs as UID 0 (root).", correct: false },
            { text: "All other existing files in the target directory are deleted.", correct: false },
            { text: "subPath only works with Secrets and is unsupported for ConfigMaps.", correct: false }
        ],
        rationale: "Using subPath preserves other files in the target directory, but because it bind-mounts a specific file rather than the symlinked directory, kubelet cannot atomically update it when the ConfigMap/Secret changes."
    },
    {
        type: "SINGLE",
        text: "When a ConfigMap is injected into a container as environment variables (using 'envFrom' or 'valueFrom.configMapKeyRef'), what happens when the ConfigMap is modified?",
        options: [
            { text: "Running containers keep the old environment variable values until the Pod is restarted or recreated.", correct: true },
            { text: "Kubelet dynamically injects the new environment variables into the running Linux process.", correct: false },
            { text: "The Deployment controller automatically triggers a rolling restart.", correct: false },
            { text: "The container crashes with an OOMKilled error.", correct: false }
        ],
        rationale: "Linux process environment variables are set at process startup and cannot be updated externally by kubelet. A Pod restart or rollout is required to pick up changed ConfigMap env values."
    },
    {
        type: "SINGLE",
        text: "What are the two primary benefits of setting 'immutable: true' on a ConfigMap or Secret in a large Rancher-managed cluster?",
        options: [
            { text: "It protects against accidental modifications and reduces kube-apiserver load by disabling kubelet watches on those objects.", correct: true },
            { text: "It automatically encrypts the ConfigMap with AES-256 and replicates it to all clusters.", correct: false },
            { text: "It prevents the ConfigMap from ever being deleted, even by a cluster-admin.", correct: false },
            { text: "It allows the ConfigMap to be mounted across different namespaces.", correct: false }
        ],
        rationale: "Marking ConfigMaps or Secrets as immutable prevents accidental edits that could cause outages and stops kubelets from keeping watches open, significantly improving API server scalability."
    },
    {
        type: "SINGLE",
        text: "Which Secret type is required by Kubernetes to store credentials for pulling container images from a private container registry via 'imagePullSecrets'?",
        options: [
            { text: "kubernetes.io/dockerconfigjson", correct: true },
            { text: "Opaque", correct: false },
            { text: "kubernetes.io/tls", correct: false },
            { text: "kubernetes.io/basic-auth", correct: false }
        ],
        rationale: "Image pull secrets use type 'kubernetes.io/dockerconfigjson' (created with 'kubectl create secret docker-registry' or via Rancher UI's Registry secret type)."
    },
    {
        type: "SINGLE",
        text: "Which Secret type is specifically designed to store an X.509 certificate ('tls.crt') and private key ('tls.key') for Ingress HTTPS termination?",
        options: [
            { text: "kubernetes.io/tls", correct: true },
            { text: "kubernetes.io/ssh-auth", correct: false },
            { text: "kubernetes.io/dockerconfigjson", correct: false },
            { text: "kubernetes.io/service-account-token", correct: false }
        ],
        rationale: "The 'kubernetes.io/tls' Secret type standardizes storing TLS certificates under the required keys 'tls.crt' and 'tls.key'."
    },
    {
        type: "SINGLE",
        text: "How are values inside the 'data' field of a Kubernetes Secret stored in YAML manifests by default?",
        options: [
            { text: "Base64-encoded strings (encoding, NOT encryption)", correct: true },
            { text: "SHA-256 one-way hashes", correct: false },
            { text: "AES-256-GCM encrypted ciphertext automatically generated by kubectl", correct: false },
            { text: "Plaintext JSON only, never Base64", correct: false }
        ],
        rationale: "Kubernetes Secret 'data' fields use Base64 encoding, which is trivial to decode and provides no cryptographic security on its own. True security requires RBAC and etcd encryption at rest."
    },
    {
        type: "SINGLE",
        text: "When writing a Secret YAML manifest manually, which field can you use instead of 'data' so that Kubernetes automatically Base64-encodes plaintext values when the Secret is created?",
        options: [
            { text: "stringData", correct: true },
            { text: "plainData", correct: false },
            { text: "rawData", correct: false },
            { text: "textData", correct: false }
        ],
        rationale: "The write-only 'stringData' field accepts non-encoded UTF-8 strings; the API server automatically Base64-encodes and merges them into the 'data' field upon creation or update."
    },
    {
        type: "SINGLE",
        text: "By default in upstream Kubernetes, how are Secret objects stored inside etcd unless encryption at rest is explicitly configured?",
        options: [
            { text: "Unencrypted (Base64-encoded plaintext) inside etcd", correct: true },
            { text: "Encrypted with the cluster's root CA private key", correct: false },
            { text: "Encrypted with KMS v2 automatically", correct: false },
            { text: "Stored only in memory on worker nodes and never written to etcd", correct: false }
        ],
        rationale: "Unless an EncryptionConfiguration is configured on kube-apiserver (which RKE2 supports via secrets-encryption), Secrets are stored unencrypted in etcd."
    },
    {
        type: "SINGLE",
        text: "In an RKE2 cluster managed by SUSE Rancher, which server configuration option enables automatic AES-CBC encryption of Kubernetes Secrets at rest in etcd?",
        options: [
            { text: "secrets-encryption: true", correct: true },
            { text: "etcd-encrypt-all: true", correct: false },
            { text: "kube-apiserver-aes: enabled", correct: false },
            { text: "protect-secrets: true", correct: false }
        ],
        rationale: "Enabling 'secrets-encryption: true' in RKE2 (or checking 'Secrets Encryption' in the Rancher cluster provisioning UI) configures kube-apiserver with an EncryptionConfiguration to encrypt Secrets at rest in etcd."
    },
    {
        type: "SINGLE",
        text: "In SUSE Rancher, what is a 'Project' and how does it relate to Kubernetes Namespaces?",
        options: [
            { text: "A Rancher-specific logical grouping of one or more Kubernetes Namespaces used to apply unified RBAC, Resource Quotas, and Pod Security policies.", correct: true },
            { text: "A native upstream Kubernetes API object that replaces Namespaces.", correct: false },
            { text: "A dedicated etcd cluster created per application team.", correct: false },
            { text: "A Git repository synced exclusively by Helm.", correct: false }
        ],
        rationale: "A Project is a Rancher construct that groups multiple Kubernetes Namespaces so administrators can manage team permissions, quotas, and network isolation at the Project level."
    },
    {
        type: "SINGLE",
        text: "Can a single Kubernetes Namespace belong to more than one Rancher Project at the same time?",
        options: [
            { text: "No, a Namespace can belong to at most one Project (or no Project at all).", correct: true },
            { text: "Yes, a Namespace can be shared across up to five Projects.", correct: false },
            { text: "Yes, if both Projects are in the same RKE2 cluster.", correct: false },
            { text: "Only the 'default' namespace can belong to multiple Projects.", correct: false }
        ],
        rationale: "In SUSE Rancher, each Namespace can be assigned to zero or one Project; it cannot simultaneously belong to multiple Projects."
    },
    {
        type: "SINGLE",
        text: "If you create a Secret in namespace 'app-a' within Rancher Project 'Retail', can a Pod in namespace 'app-b' (also in Project 'Retail') directly mount that Secret by name?",
        options: [
            { text: "No, Secrets are strictly namespace-scoped in Kubernetes; a Pod can only mount Secrets residing in its own namespace.", correct: true },
            { text: "Yes, because both namespaces share the same Rancher Project.", correct: false },
            { text: "Yes, as long as the Secret type is Opaque.", correct: false },
            { text: "Yes, if the Pod specifies 'secretNamespace: app-a' in its volume spec.", correct: false }
        ],
        rationale: "Kubernetes enforces strict namespace isolation for Secrets and ConfigMaps. Pods can only reference Secrets and ConfigMaps located in the exact same namespace."
    },
    {
        type: "SINGLE",
        text: "When a Rancher administrator configures a Resource Quota at the Rancher Project level (for example, 100Gi of storage and 16 CPU cores), how does Rancher enforce it in the downstream cluster?",
        options: [
            { text: "Rancher sets Project-level limits and automatically creates/syncs corresponding Kubernetes ResourceQuota and LimitRange objects in each Namespace within the Project.", correct: true },
            { text: "Rancher modifies the Linux kernel cgroups directly on worker nodes via SSH.", correct: false },
            { text: "Rancher only displays warnings in the UI without blocking Pod creation.", correct: false },
            { text: "Rancher replaces kube-scheduler with a custom Rancher scheduler.", correct: false }
        ],
        rationale: "Rancher translates Project Resource Quotas and Container Default Resource Limits into standard Kubernetes ResourceQuota and LimitRange objects inside each member Namespace."
    },
    {
        type: "SINGLE",
        text: "What happens if a PersistentVolumeClaim (PVC) specifies 'storageClassName: \"\"' (an empty string)?",
        options: [
            { text: "Dynamic provisioning is disabled for that PVC, and it will only bind to an existing statically provisioned PV that also has no StorageClass.", correct: true },
            { text: "Kubernetes automatically assigns the cluster's default StorageClass.", correct: false },
            { text: "The API server rejects the PVC manifest with a validation error.", correct: false },
            { text: "The PVC automatically creates a local hostPath volume.", correct: false }
        ],
        rationale: "Explicitly setting storageClassName to an empty string ('') opts out of dynamic provisioning and forces static binding to a matching pre-created PV. Omitting the field entirely uses the default StorageClass."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes API resource allows an administrator to take a point-in-time copy of a CSI-backed PersistentVolumeClaim (such as a Longhorn or vSphere CSI volume)?",
        options: [
            { text: "VolumeSnapshot", correct: true },
            { text: "PersistentVolumeBackup", correct: false },
            { text: "StorageClone", correct: false },
            { text: "StatefulBackup", correct: false }
        ],
        rationale: "The CSI VolumeSnapshot API (VolumeSnapshot, VolumeSnapshotContent, VolumeSnapshotClass) provides standardized point-in-time snapshots of PVCs."
    },
    {
        type: "SINGLE",
        text: "A Pod is configured with a projected volume combining a ConfigMap, a Secret, and a DownwardAPI source into a single mount path '/etc/projected'. What is the purpose of a Projected Volume?",
        options: [
            { text: "To map several existing volume sources (Secret, ConfigMap, downwardAPI, serviceAccountToken) into the same directory inside a container.", correct: true },
            { text: "To replicate local emptyDir data across multiple worker nodes.", correct: false },
            { text: "To dynamically expand a PVC when disk usage exceeds 80%.", correct: false },
            { text: "To share a single RWO block volume simultaneously across 10 nodes.", correct: false }
        ],
        rationale: "A projected volume consolidates multiple Kubernetes metadata/config sources (Secrets, ConfigMaps, downwardAPI, serviceAccountToken) into one unified directory mount."
    },
    {
        type: "SINGLE",
        text: "What is the maximum recommended size limit for a single ConfigMap or Secret object in Kubernetes?",
        options: [
            { text: "1 MiB (due to etcd object size limits)", correct: true },
            { text: "64 KiB", correct: false },
            { text: "100 MiB", correct: false },
            { text: "1 GiB", correct: false }
        ],
        rationale: "ConfigMaps and Secrets are stored in etcd and are limited to 1 MiB in size. Larger datasets should be stored in PersistentVolumes or external object storage."
    },
    {
        type: "SINGLE",
        text: "How can you prevent a Pod from having to specify 'imagePullSecrets' in every Deployment manifest within a namespace when pulling from a private registry?",
        options: [
            { text: "Attach the imagePullSecret to the namespace's ServiceAccount (such as the 'default' ServiceAccount).", correct: true },
            { text: "Store the registry password inside a ConfigMap named 'docker-auth'.", correct: false },
            { text: "Set 'imagePullPolicy: Never' on all Deployments.", correct: false },
            { text: "Mount the Secret into '/etc/hosts' of every Pod.", correct: false }
        ],
        rationale: "When an imagePullSecret is added to a ServiceAccount, Kubernetes automatically injects that imagePullSecret into any Pod created using that ServiceAccount."
    },
    {
        type: "SINGLE",
        text: "When a PVC is deleted while a Pod is still actively mounting it, what status does the PVC enter due to the 'kubernetes.io/pvc-protection' finalizer?",
        options: [
            { text: "Terminating (until all Pods using the PVC are deleted)", correct: true },
            { text: "Released", correct: false },
            { text: "Failed", correct: false },
            { text: "Available", correct: false }
        ],
        rationale: "The Storage Object in Use Protection feature adds the kubernetes.io/pvc-protection finalizer, keeping the PVC in Terminating state until no active Pods reference it, preventing data corruption."
    },
    {
        type: "SINGLE",
        text: "Which CSI driver is used when provisioning dynamic block volumes on VMware vSphere datastores from a SUSE Rancher-managed RKE2 cluster?",
        options: [
            { text: "vSphere CSI Driver (csi.vsphere.vmware.com)", correct: true },
            { text: "AWS EBS CSI Driver (ebs.csi.aws.com)", correct: false },
            { text: "Longhorn CSI Driver (driver.longhorn.io)", correct: false },
            { text: "Local Path Provisioner (rancher.io/local-path)", correct: false }
        ],
        rationale: "VMware vSphere integration uses the out-of-tree vSphere Cloud Provider (CPI) and vSphere CSI driver (csi.vsphere.vmware.com) to dynamically provision VMDK/FCD volumes on vSphere datastores."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of the 'binaryData' field in a Kubernetes ConfigMap?",
        options: [
            { text: "To store non-UTF-8 binary files as Base64-encoded values inside a ConfigMap.", correct: true },
            { text: "To encrypt ConfigMap contents in etcd.", correct: false },
            { text: "To compile container binaries during Pod startup.", correct: false },
            { text: "To store executable kernel modules for DaemonSets.", correct: false }
        ],
        rationale: "While ConfigMap 'data' holds UTF-8 text strings, 'binaryData' allows storing Base64-encoded binary payloads (such as small keystores or binary configs) up to the 1 MiB limit."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (36 - 46)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe Dynamic Volume Provisioning in Kubernetes? (Select 2 options)",
        options: [
            { text: "An administrator does not need to pre-create PersistentVolumes manually; the CSI provisioner creates them on demand when a PVC is submitted.", correct: true },
            { text: "It relies on a StorageClass resource that defines the provisioner, parameters, reclaimPolicy, and volumeBindingMode.", correct: true },
            { text: "It requires setting storageClassName to an empty string ('') in the PVC.", correct: false },
            { text: "It only supports ReadOnlyMany (ROX) access mode.", correct: false }
        ],
        rationale: "Dynamic provisioning uses a StorageClass and CSI driver to automatically create a matching PV and backing storage volume whenever a PVC is created."
    },
    {
        type: "MULTI",
        text: "Which THREE Access Modes are supported by Kubernetes PersistentVolumes? (Select 3 options)",
        options: [
            { text: "ReadWriteOnce (RWO)", correct: true },
            { text: "ReadOnlyMany (ROX)", correct: true },
            { text: "ReadWriteMany (RWX)", correct: true },
            { text: "WriteOnlyOnce (WOO)", correct: false },
            { text: "ExecuteOnlyMany (EOX)", correct: false }
        ],
        rationale: "Standard Kubernetes PersistentVolume Access Modes are ReadWriteOnce (RWO), ReadOnlyMany (ROX), ReadWriteMany (RWX), and ReadWriteOncePod (RWOP)."
    },
    {
        type: "MULTI",
        text: "Which TWO ways can a Pod consume data stored in a Kubernetes ConfigMap? (Select 2 options)",
        options: [
            { text: "As environment variables inside a container via 'env' or 'envFrom'.", correct: true },
            { text: "As files mounted into a directory inside a container via a 'configMap' volume.", correct: true },
            { text: "As a kernel sysctl parameter applied directly to the worker node.", correct: false },
            { text: "As a ClusterIP Service Endpoint.", correct: false }
        ],
        rationale: "Containers can consume ConfigMaps as environment variables (env/envFrom), command-line arguments referencing those env vars, or files mounted via a configMap volume."
    },
    {
        type: "MULTI",
        text: "Which TWO features are built directly into SUSE Longhorn when deployed in a Rancher-managed cluster? (Select 2 options)",
        options: [
            { text: "Synchronous block-level replication across multiple nodes for high availability.", correct: true },
            { text: "Scheduled recurring snapshots and off-cluster backups to S3 or NFS targets.", correct: true },
            { text: "Replacement of CoreDNS for cluster service discovery.", correct: false },
            { text: "Automatic TLS certificate issuance from Let's Encrypt.", correct: false }
        ],
        rationale: "Longhorn provides distributed block storage with cross-node replication, point-in-time snapshots, disaster recovery volumes, and scheduled backups to S3 or NFS."
    },
    {
        type: "MULTI",
        text: "Which TWO statements are true regarding Kubernetes Secrets and security best practices? (Select 2 options)",
        options: [
            { text: "Enabling etcd encryption at rest protects Secret data stored on disk on control-plane nodes.", correct: true },
            { text: "RBAC should be strictly scoped so only authorized users and ServiceAccounts have 'get', 'list', or 'watch' permissions on Secrets.", correct: true },
            { text: "Base64 encoding in Secret manifests provides strong cryptographic protection against unauthorized readers.", correct: false },
            { text: "Secrets can be safely committed to public Git repositories because Kubernetes hashes them.", correct: false }
        ],
        rationale: "Because Base64 is only encoding, securing Secrets requires strict RBAC, etcd encryption at rest, and never committing plaintext or Base64 Secrets to Git."
    },
    {
        type: "MULTI",
        text: "Which TWO resources are cluster-scoped (not tied to a specific Kubernetes Namespace)? (Select 2 options)",
        options: [
            { text: "PersistentVolume (PV)", correct: true },
            { text: "StorageClass", correct: true },
            { text: "PersistentVolumeClaim (PVC)", correct: false },
            { text: "ConfigMap", correct: false }
        ],
        rationale: "PersistentVolumes and StorageClasses are cluster-scoped resources. PVCs, ConfigMaps, and Secrets are namespace-scoped."
    },
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe Static Volume Provisioning? (Select 2 options)",
        options: [
            { text: "A cluster administrator manually creates PersistentVolume objects representing pre-existing storage.", correct: true },
            { text: "A user creates a PVC that binds to an available PV matching its capacity, accessModes, and storageClassName.", correct: true },
            { text: "The CSI driver automatically provisions a brand-new cloud disk when the PVC is created.", correct: false },
            { text: "Static provisioning requires setting volumeBindingMode: WaitForFirstConsumer.", correct: false }
        ],
        rationale: "In static provisioning, admins pre-create PVs for existing storage (such as an existing NFS share or LUN), and PVCs bind to matching available PVs."
    },
    {
        type: "MULTI",
        text: "Which THREE built-in Secret types are commonly used in Kubernetes and selectable in the SUSE Rancher UI? (Select 3 options)",
        options: [
            { text: "Opaque", correct: true },
            { text: "kubernetes.io/tls", correct: true },
            { text: "kubernetes.io/dockerconfigjson", correct: true },
            { text: "kubernetes.io/configmap", correct: false },
            { text: "kubernetes.io/persistentvolume", correct: false }
        ],
        rationale: "Opaque (generic key-value), kubernetes.io/tls (certificates), and kubernetes.io/dockerconfigjson (private registry credentials) are standard Kubernetes Secret types."
    },
    {
        type: "MULTI",
        text: "Which TWO statements are true about 'emptyDir' volumes in Kubernetes? (Select 2 options)",
        options: [
            { text: "All containers within the same Pod can mount and share files through the same emptyDir volume.", correct: true },
            { text: "The emptyDir volume is deleted permanently when the Pod is deleted or evicted from the node.", correct: true },
            { text: "Two different Pods on different nodes can share the same emptyDir volume.", correct: false },
            { text: "An emptyDir volume requires a StorageClass to be provisioned.", correct: false }
        ],
        rationale: "emptyDir is an ephemeral Pod-scoped volume ideal for scratch space or sharing files between sidecar and main containers in the same Pod."
    },
    {
        type: "MULTI",
        text: "When managing resources in SUSE Rancher Projects, which TWO configurations can be managed centrally at the Project level across all member Namespaces? (Select 2 options)",
        options: [
            { text: "Project-level RBAC role bindings (Project Owner, Project Member, Read-Only).", correct: true },
            { text: "Project Resource Quotas and Default Container Resource Limits.", correct: true },
            { text: "Node-level Linux kernel sysctl parameters.", correct: false },
            { text: "Cluster-wide etcd snapshot schedules.", correct: false }
        ],
        rationale: "Rancher Projects allow grouping Namespaces to centrally assign user/group RBAC roles, Resource Quotas, and container default limits. Node sysctls and etcd snapshots are cluster-level operations."
    },
    {
        type: "MULTI",
        text: "Which TWO fields must match (or be satisfied) for a PersistentVolumeClaim to bind to a statically provisioned PersistentVolume? (Select 2 options)",
        options: [
            { text: "The PV's storage capacity must be greater than or equal to the PVC's requested storage.", correct: true },
            { text: "The PV must support the Access Modes and match the storageClassName requested by the PVC.", correct: true },
            { text: "The PV and PVC must have the exact same metadata.name.", correct: false },
            { text: "The PV must be created in the same namespace as the PVC.", correct: false }
        ],
        rationale: "Kubernetes binds a PVC to an Available PV that satisfies capacity (>= requested), accessModes, storageClassName, and optional label selectors. Names do not need to match, and PVs are cluster-scoped."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (47 - 54)
    // =========================================================================
    {
        type: "FILL",
        text: "Enter the exact kubectl command to create an Opaque Secret named 'db-creds' with literal key 'password' set to 'suse123' in the current namespace.",
        answer: "kubectl create secret generic db-creds --from-literal=password=suse123",
        validAnswers: [
            "kubectl create secret generic db-creds --from-literal=password=suse123",
            "kubectl create secret generic db-creds --from-literal=password='suse123'",
            "kubectl create secret generic db-creds --from-literal=password=\"suse123\""
        ],
        rationale: "Generic (Opaque) Secrets are created imperatively using 'kubectl create secret generic <name> --from-literal=<key>=<value>'."
    },
    {
        type: "FILL",
        text: "Enter the exact kubectl command to create a ConfigMap named 'app-config' from a local file named 'settings.properties'.",
        answer: "kubectl create configmap app-config --from-file=settings.properties",
        validAnswers: [
            "kubectl create configmap app-config --from-file=settings.properties",
            "kubectl create cm app-config --from-file=settings.properties"
        ],
        rationale: "The 'kubectl create configmap <name> --from-file=<path>' command populates a ConfigMap key with the contents of a file."
    },
    {
        type: "FILL",
        text: "What is the exact value of 'volumeBindingMode' in a StorageClass that delays volume provisioning until a Pod referencing the PVC is scheduled?",
        answer: "WaitForFirstConsumer",
        validAnswers: ["WaitForFirstConsumer"],
        rationale: "Setting 'volumeBindingMode: WaitForFirstConsumer' ensures topology-aware volume provisioning in the same zone/node where the Pod is scheduled."
    },
    {
        type: "FILL",
        text: "Enter the exact Kubernetes Secret type string used for storing TLS certificates and private keys.",
        answer: "kubernetes.io/tls",
        validAnswers: ["kubernetes.io/tls"],
        rationale: "TLS Secrets use type 'kubernetes.io/tls' and store 'tls.crt' and 'tls.key'."
    },
    {
        type: "FILL",
        text: "What PersistentVolume Reclaim Policy keeps the PV in the 'Released' state and preserves the underlying storage data after the PVC is deleted?",
        answer: "Retain",
        validAnswers: ["Retain"],
        rationale: "The 'Retain' reclaimPolicy prevents automatic deletion of the PV and backing storage when a PVC is removed."
    },
    {
        type: "FILL",
        text: "Enter the exact kubectl command to list all StorageClasses in the cluster.",
        answer: "kubectl get storageclasses",
        validAnswers: [
            "kubectl get storageclasses",
            "kubectl get storageclass",
            "kubectl get sc"
        ],
        rationale: "StorageClasses are cluster-scoped resources listed via 'kubectl get storageclasses' (or shortname 'kubectl get sc')."
    },
    {
        type: "FILL",
        text: "What boolean field can be set to 'true' in a ConfigMap or Secret manifest to prevent modifications and reduce kube-apiserver watch overhead?",
        answer: "immutable",
        validAnswers: ["immutable"],
        rationale: "Setting 'immutable: true' at the top level of a ConfigMap or Secret locks its data and disables kubelet watches."
    },
    {
        type: "FILL",
        text: "Enter the exact kubectl command to create a TLS Secret named 'web-tls' using certificate file 'server.crt' and private key file 'server.key'.",
        answer: "kubectl create secret tls web-tls --cert=server.crt --key=server.key",
        validAnswers: [
            "kubectl create secret tls web-tls --cert=server.crt --key=server.key",
            "kubectl create secret tls web-tls --key=server.key --cert=server.crt"
        ],
        rationale: "The 'kubectl create secret tls <name> --cert=<cert-file> --key=<key-file>' command creates a kubernetes.io/tls Secret."
    },

    // =========================================================================
    // ORDERING QUESTIONS (55 - 58)
    // =========================================================================
    {
        type: "ORDER",
        text: "Place the steps of Dynamic Volume Provisioning with 'volumeBindingMode: WaitForFirstConsumer' in the correct chronological order.",
        items: [
            "The CSI driver provisions the backing volume in the chosen node's zone and creates a bound PV.",
            "A user creates a PVC referencing a StorageClass configured with WaitForFirstConsumer.",
            "The Pod is created referencing the PVC, and kube-scheduler selects an appropriate worker node.",
            "The kubelet attaches and mounts the volume into the Pod's container filesystem."
        ],
        correct: [
            "A user creates a PVC referencing a StorageClass configured with WaitForFirstConsumer.",
            "The Pod is created referencing the PVC, and kube-scheduler selects an appropriate worker node.",
            "The CSI driver provisions the backing volume in the chosen node's zone and creates a bound PV.",
            "The kubelet attaches and mounts the volume into the Pod's container filesystem."
        ],
        rationale: "With WaitForFirstConsumer, the PVC remains Pending until a Pod is scheduled onto a node, after which the CSI driver provisions the volume in that node's topology and kubelet mounts it."
    },
    {
        type: "ORDER",
        text: "Order the lifecycle phases of a statically provisioned PersistentVolume with 'reclaimPolicy: Retain' from creation to manual cleanup.",
        items: [
            "Released (the PVC is deleted, but the PV retains its previous claimRef and data).",
            "Available (the PV is created and ready to be claimed).",
            "Bound (a matching PVC claims the PV and a Pod uses it).",
            "Administrator backs up/cleans the underlying storage and deletes or resets the PV."
        ],
        correct: [
            "Available (the PV is created and ready to be claimed).",
            "Bound (a matching PVC claims the PV and a Pod uses it).",
            "Released (the PVC is deleted, but the PV retains its previous claimRef and data).",
            "Administrator backs up/cleans the underlying storage and deletes or resets the PV."
        ],
        rationale: "A Retain-policy PV progresses from Available to Bound when claimed, then to Released upon PVC deletion until an administrator manually reclaims or deletes it."
    },
    {
        type: "ORDER",
        text: "Order the steps required to pull a container image from a private registry into a Namespace using a Kubernetes Image Pull Secret.",
        items: [
            "Deploy a Pod or Deployment referencing the Secret via spec.imagePullSecrets (or via its ServiceAccount).",
            "Obtain registry server URL, username, and password/token credentials.",
            "Create a kubernetes.io/dockerconfigjson Secret in the target Namespace.",
            "The kubelet/containerd authenticates to the private registry and pulls the container image."
        ],
        correct: [
            "Obtain registry server URL, username, and password/token credentials.",
            "Create a kubernetes.io/dockerconfigjson Secret in the target Namespace.",
            "Deploy a Pod or Deployment referencing the Secret via spec.imagePullSecrets (or via its ServiceAccount).",
            "The kubelet/containerd authenticates to the private registry and pulls the container image."
        ],
        rationale: "First obtain credentials, create the dockerconfigjson Secret in the same namespace, reference it in the Pod or ServiceAccount, and containerd will authenticate during image pull."
    },
    {
        type: "ORDER",
        text: "Place the steps to safely expand a Longhorn-backed PersistentVolumeClaim from 10Gi to 30Gi in the correct order.",
        items: [
            "Verify the PVC status conditions and confirm the expanded filesystem capacity inside the Pod.",
            "Ensure the StorageClass has allowVolumeExpansion set to true.",
            "Edit the PVC manifest to increase spec.resources.requests.storage from 10Gi to 30Gi.",
            "The Longhorn CSI driver expands the backing volume and resizes the filesystem."
        ],
        correct: [
            "Ensure the StorageClass has allowVolumeExpansion set to true.",
            "Edit the PVC manifest to increase spec.resources.requests.storage from 10Gi to 30Gi.",
            "The Longhorn CSI driver expands the backing volume and resizes the filesystem.",
            "Verify the PVC status conditions and confirm the expanded filesystem capacity inside the Pod."
        ],
        rationale: "Volume expansion requires allowVolumeExpansion: true on the StorageClass, updating the PVC storage request, allowing the CSI driver to expand the volume/filesystem, and verifying the new capacity."
    },

    // =========================================================================
    // MATCHING QUESTIONS (59 - 63)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each Kubernetes PersistentVolume Access Mode to its mounting capability.",
        pairs: [
            { term: "ReadWriteOnce (RWO)", def: "Volume can be mounted as read-write by a single node" },
            { term: "ReadOnlyMany (ROX)", def: "Volume can be mounted as read-only by many nodes simultaneously" },
            { term: "ReadWriteMany (RWX)", def: "Volume can be mounted as read-write by many nodes simultaneously" },
            { term: "ReadWriteOncePod (RWOP)", def: "Volume can be mounted as read-write by only a single Pod across the entire cluster" }
        ],
        rationale: "Access Modes define whether storage can be mounted by one Pod, one node, or multiple nodes concurrently in read-only or read-write mode."
    },
    {
        type: "MATCHING",
        text: "Match each Kubernetes Secret type to its intended purpose.",
        pairs: [
            { term: "Opaque", def: "Default generic Secret type for arbitrary user-defined key-value pairs" },
            { term: "kubernetes.io/tls", def: "Stores an X.509 certificate and private key for HTTPS termination" },
            { term: "kubernetes.io/dockerconfigjson", def: "Stores private container registry authentication credentials for image pulls" },
            { term: "kubernetes.io/basic-auth", def: "Stores a username and password pair for basic HTTP authentication" }
        ],
        rationale: "Kubernetes defines specialized Secret types to standardize required keys and validation for TLS, registry auth, and basic authentication."
    },
    {
        type: "MATCHING",
        text: "Match each Kubernetes volume type to its storage behavior.",
        pairs: [
            { term: "emptyDir", def: "Ephemeral Pod-scoped directory created empty and erased when the Pod is deleted" },
            { term: "hostPath", def: "Mounts a file or directory directly from the host worker node filesystem" },
            { term: "persistentVolumeClaim", def: "Mounts durable storage provisioned statically or dynamically via a PV" },
            { term: "projected", def: "Combines multiple sources such as Secrets, ConfigMaps, and downwardAPI into one directory" }
        ],
        rationale: "Understanding ephemeral versus persistent and projected volume types ensures proper data durability and security for workloads."
    },
    {
        type: "MATCHING",
        text: "Match each StorageClass field to its function in dynamic volume provisioning.",
        pairs: [
            { term: "provisioner", def: "Identifies the CSI driver or volume plugin responsible for creating volumes" },
            { term: "reclaimPolicy", def: "Controls whether dynamically provisioned PVs are deleted or retained after PVC deletion" },
            { term: "volumeBindingMode", def: "Determines whether provisioning occurs immediately or waits for Pod scheduling" },
            { term: "allowVolumeExpansion", def: "Enables users to increase PVC storage capacity after initial creation" }
        ],
        rationale: "StorageClass parameters govern which CSI driver provisions storage, when binding happens, whether volumes can grow, and what happens upon deletion."
    },
    {
        type: "MATCHING",
        text: "Match each resource in SUSE Rancher and Kubernetes to its correct scope.",
        pairs: [
            { term: "StorageClass", def: "Cluster-scoped resource defining storage provisioning classes for all namespaces" },
            { term: "PersistentVolumeClaim", def: "Namespace-scoped storage request consumed by Pods in the same namespace" },
            { term: "Rancher Project", def: "Rancher logical construct grouping one or more Namespaces for shared RBAC and quotas" },
            { term: "Secret", def: "Namespace-scoped object holding sensitive data accessible only to Pods in that namespace" }
        ],
        rationale: "Recognizing cluster-scoped, Project-scoped, and namespace-scoped boundaries is essential for designing secure multi-tenant Rancher environments."
    }
]);
