// =============================================================================
// SECTION 4: AUTHENTICATION, RBAC, PROJECTS & NAMESPACES
// =============================================================================
// [Topic Overview]
// This section covers external authentication providers, Global/Cluster/Project
// RBAC, Rancher Projects and Namespaces, Resource Quotas, Pod Security
// Admission (PSA), and kubeconfig tokens / API keys in SUSE Rancher Prime.
// -----------------------------------------------------------------------------
//
// Authentication Providers
//    - Local Auth, Active Directory, OpenLDAP, SAML, OIDC, GitHub, Azure AD
//
// Global, Cluster & Project RBAC
//    - Administrator, Restricted Admin, Standard User, User-Base, RoleTemplates
//
// Rancher Projects & Namespaces
//    - Logical grouping, Resource Quotas, Container Default Limits, Isolation
//
// Pod Security Admission (PSA)
//    - privileged, baseline, restricted profiles; enforce/audit/warn; PSACT
//
// Kubeconfig Tokens & API Keys
//    - Scoped API keys, token TTL, kubeconfig-generate-token, revocation
//
// =============================================================================
window.loadTopic("Authentication, RBAC, Projects & Namespaces", [
    // =========================================================================
    // SINGLE CHOICE QUESTIONS (35)
    // =========================================================================
    {
        type: "SINGLE",
        text: "How many external authentication providers (such as Active Directory, Okta SAML, or Keycloak OIDC) can be actively enabled simultaneously in a single SUSE Rancher Prime instance?",
        options: [
            { text: "Only one external authentication provider at a time, while Local authentication always remains enabled as a fallback", correct: true },
            { text: "Up to three external providers simultaneously, and Local authentication is automatically disabled", correct: false },
            { text: "Unlimited external providers can be active concurrently for multi-IdP federation", correct: false },
            { text: "One external provider per downstream Kubernetes cluster", correct: false }
        ],
        rationale: "SUSE Rancher Prime supports only one active external authentication provider per Rancher instance at a time. Local authentication always remains enabled so administrators retain break-glass access if the external IdP fails."
    },
    {
        type: "SINGLE",
        text: "An enterprise configures Keycloak SAML as the external authentication provider in SUSE Rancher Prime, and the Keycloak server later experiences an outage. How can an administrator still log in to Rancher?",
        options: [
            { text: "By selecting 'Use a Local User' on the Rancher login page and authenticating with a local Administrator account", correct: true },
            { text: "By editing /etc/passwd inside the cattle-cluster-agent pod", correct: false },
            { text: "By disabling TLS on the Rancher Ingress controller", correct: false },
            { text: "Login is completely impossible until the external SAML IdP comes back online", correct: false }
        ],
        rationale: "Local authentication always remains active alongside any configured external provider, allowing administrators to sign in using a local break-glass account during an IdP outage."
    },
    {
        type: "SINGLE",
        text: "Which SUSE Rancher Prime Global Role grants full administrative control over all downstream clusters, users, and roles, while intentionally restricting administrative access to the Rancher 'local' management cluster?",
        options: [
            { text: "Restricted Admin", correct: true },
            { text: "Administrator", correct: false },
            { text: "Standard User", correct: false },
            { text: "User-Base", correct: false }
        ],
        rationale: "Restricted Admin can manage downstream clusters, create clusters, and administer users/roles, but cannot access or modify workloads and secrets inside the Rancher local management cluster."
    },
    {
        type: "SINGLE",
        text: "What is the key difference between the 'Standard User' Global Role and the 'User-Base' Global Role in SUSE Rancher Prime?",
        options: [
            { text: "Standard User can log in and create new downstream clusters, whereas User-Base can only log in and access clusters or projects explicitly assigned to them", correct: true },
            { text: "User-Base has full administrative control over the local cluster, whereas Standard User does not", correct: false },
            { text: "Standard User cannot access any downstream clusters, whereas User-Base has Cluster Owner rights on all clusters", correct: false },
            { text: "User-Base is reserved exclusively for ServiceAccounts and cannot log into the UI", correct: false }
        ],
        rationale: "Standard User includes the permission to provision new downstream clusters (becoming Cluster Owner of clusters they create). User-Base provides minimal login-only access without cluster creation privileges."
    },
    {
        type: "SINGLE",
        text: "An organization wants all newly authenticated Active Directory users to be able to sign in to Rancher without being able to create new downstream clusters until an administrator assigns them to specific projects. Which Global Role should be configured as 'New User Default'?",
        options: [
            { text: "User-Base", correct: true },
            { text: "Standard User", correct: false },
            { text: "Administrator", correct: false },
            { text: "Restricted Admin", correct: false }
        ],
        rationale: "By default, Rancher assigns Standard User to new users. Changing the New User Default to User-Base prevents newly authenticated users from provisioning clusters while allowing login to assigned projects."
    },
    {
        type: "SINGLE",
        text: "Which Cluster Role allows a user to view a downstream cluster and create new Rancher Projects within it, without granting administrative access to projects created by other users?",
        options: [
            { text: "Cluster Member", correct: true },
            { text: "Cluster Owner", correct: false },
            { text: "Project Owner", correct: false },
            { text: "Read-only", correct: false }
        ],
        rationale: "Cluster Member grants read access to cluster-level information and permission to create new Projects (becoming Project Owner of projects they create), without granting access to other users' projects."
    },
    {
        type: "SINGLE",
        text: "Which Cluster Role grants full administrative control over a downstream cluster, including managing nodes, storage, all Projects, all Namespaces, and cluster membership?",
        options: [
            { text: "Cluster Owner", correct: true },
            { text: "Cluster Member", correct: false },
            { text: "Project Owner", correct: false },
            { text: "Standard User", correct: false }
        ],
        rationale: "Cluster Owner maps to full cluster-admin level control within that specific downstream cluster, including managing all projects, namespaces, nodes, and members."
    },
    {
        type: "SINGLE",
        text: "Within a Rancher Project, what can a 'Project Owner' do that a 'Project Member' cannot do by default?",
        options: [
            { text: "Manage project membership (add/remove users and groups) and create or delete Namespaces inside the Project", correct: true },
            { text: "Deploy Deployments, Services, and ConfigMaps inside existing Namespaces", correct: false },
            { text: "View Pod logs and execute a shell inside running containers", correct: false },
            { text: "Upgrade the downstream cluster's Kubernetes version", correct: false }
        ],
        rationale: "Project Owners can manage project membership, resource quotas, and create/delete namespaces within the project. Project Members can manage workloads and resources inside existing namespaces of the project."
    },
    {
        type: "SINGLE",
        text: "How does SUSE Rancher Prime enforce Cluster Roles and Project Roles inside a downstream Kubernetes cluster?",
        options: [
            { text: "Rancher translates ClusterRoleTemplateBindings and ProjectRoleTemplateBindings into native Kubernetes ClusterRoles, ClusterRoleBindings, Roles, and RoleBindings", correct: true },
            { text: "Rancher replaces kube-apiserver with a proprietary Rancher binary that ignores Kubernetes RBAC", correct: false },
            { text: "Rancher writes UNIX ACLs onto every worker node's /var/lib/kubelet directory", correct: false },
            { text: "Rancher enforces RBAC solely in the browser UI while granting every user cluster-admin via kubectl", correct: false }
        ],
        rationale: "Rancher's RBAC controllers dynamically reconcile Cluster and Project role bindings into standard Kubernetes RBAC objects (ClusterRoles, Roles, and bindings) inside each downstream cluster so enforcement applies consistently across UI, API, and kubectl."
    },
    {
        type: "SINGLE",
        text: "What is a Rancher Project in SUSE Rancher Prime?",
        options: [
            { text: "A Rancher-specific logical grouping of one or more Kubernetes Namespaces within a single cluster for shared RBAC, resource quotas, and network isolation", correct: true },
            { text: "A native upstream Kubernetes API object that spans multiple clusters simultaneously", correct: false },
            { text: "A replacement for Kubernetes Namespaces that eliminates the need for namespaces", correct: false },
            { text: "A Git repository synchronized by Fleet across all clusters", correct: false }
        ],
        rationale: "A Rancher Project is a Rancher management abstraction scoped to a single cluster that groups one or more Kubernetes Namespaces to apply unified RBAC, Resource Quotas, Container Default Resource Limits, and Network Isolation."
    },
    {
        type: "SINGLE",
        text: "Can a single Kubernetes Namespace belong to two different Rancher Projects at the same time?",
        options: [
            { text: "No; a Kubernetes Namespace can belong to at most one Rancher Project (or remain unassigned to any Project)", correct: true },
            { text: "Yes; a Namespace can belong to unlimited Projects to merge their RBAC rules", correct: false },
            { text: "Yes, but only if the Namespace is named default", correct: false },
            { text: "Only when Pod Security Admission is set to privileged", correct: false }
        ],
        rationale: "Each Kubernetes Namespace has a single field.cattle.io/projectId annotation pointing to at most one Rancher Project, preventing conflicting quotas and RBAC boundaries."
    },
    {
        type: "SINGLE",
        text: "Can a single Rancher Project span across two different downstream Kubernetes clusters?",
        options: [
            { text: "No; Rancher Projects are strictly scoped to a single Kubernetes cluster", correct: true },
            { text: "Yes; Projects automatically federate Namespaces across all clusters in Rancher", correct: false },
            { text: "Yes, if both clusters run the same RKE2 version", correct: false },
            { text: "Yes, when Authorized Cluster Endpoint (ACE) is enabled", correct: false }
        ],
        rationale: "Projects exist within the boundary of a single cluster. Multi-cluster application deployment is handled by Fleet (Continuous Delivery), not cross-cluster Projects."
    },
    {
        type: "SINGLE",
        text: "Which two default Rancher Projects are automatically created inside every cluster managed by SUSE Rancher Prime?",
        options: [
            { text: "Default and System", correct: true },
            { text: "Admin and Production", correct: false },
            { text: "Global and Local", correct: false },
            { text: "Public and Private", correct: false }
        ],
        rationale: "Every cluster managed by Rancher includes the Default project (containing the default namespace) and the System project (containing system namespaces such as kube-system, cattle-system, and kube-public)."
    },
    {
        type: "SINGLE",
        text: "When configuring Resource Quotas on a Rancher Project, what are the two quota values an administrator must define for each resource type (such as CPU Limit or Memory Limit)?",
        options: [
            { text: "Project Limit (total allowed across all namespaces in the Project) and Namespace Default Limit (default quota automatically applied to each namespace in the Project)", correct: true },
            { text: "Cluster Minimum and Node Maximum", correct: false },
            { text: "Ingress Bandwidth and Egress Bandwidth", correct: false },
            { text: "Soft Warning Threshold and etcd Snapshot Quota", correct: false }
        ],
        rationale: "Rancher Project Resource Quotas specify both a Project Limit (aggregate cap across the project) and a Namespace Default Limit (creating a Kubernetes ResourceQuota in each namespace so no single namespace exhausts the project quota)."
    },
    {
        type: "SINGLE",
        text: "What happens if a Rancher Project has a CPU or Memory Resource Quota enabled, and a developer attempts to deploy a Pod that does NOT specify resource requests or limits, AND no Container Default Resource Limit is configured?",
        options: [
            { text: "Kubernetes rejects the Pod creation because a ResourceQuota requires every container to declare requests/limits (or receive them from a LimitRange)", correct: true },
            { text: "Kubernetes automatically assigns unlimited CPU and memory to the Pod", correct: false },
            { text: "Rancher disables the Project Resource Quota automatically", correct: false },
            { text: "The Pod is scheduled exclusively onto etcd nodes", correct: false }
        ],
        rationale: "In Kubernetes, when a ResourceQuota restricts CPU/memory, every container must specify requests/limits. Configuring Container Default Resource Limits in the Rancher Project creates a LimitRange in every namespace so pods without explicit values get defaults automatically."
    },
    {
        type: "SINGLE",
        text: "When you configure 'Container Default Resource Limits' on a Rancher Project, which native Kubernetes object does Rancher create inside each Namespace belonging to that Project?",
        options: [
            { text: "LimitRange", correct: true },
            { text: "NetworkPolicy", correct: false },
            { text: "PodDisruptionBudget", correct: false },
            { text: "HorizontalPodAutoscaler", correct: false }
        ],
        rationale: "Rancher translates Project Container Default Resource Limits into a native Kubernetes LimitRange object in every namespace assigned to the Project."
    },
    {
        type: "SINGLE",
        text: "What is the immediate effect of moving an existing Namespace from Project A to Project B in SUSE Rancher Prime?",
        options: [
            { text: "The Namespace inherits Project B's RBAC bindings, Resource Quotas, and Container Default Resource Limits while losing Project A's bindings", correct: true },
            { text: "All running Pods in the Namespace are immediately deleted and recreated", correct: false },
            { text: "The Namespace is renamed to match Project B", correct: false },
            { text: "RBAC bindings from both Project A and Project B remain permanently merged", correct: false }
        ],
        rationale: "Moving a namespace updates its field.cattle.io/projectId annotation. Rancher immediately reconciles RoleBindings, ResourceQuotas, and LimitRanges to match the destination Project without restarting running pods."
    },
    {
        type: "SINGLE",
        text: "In Kubernetes 1.25 and later managed by SUSE Rancher Prime, which built-in admission controller replaces the deprecated and removed PodSecurityPolicy (PSP) mechanism?",
        options: [
            { text: "Pod Security Admission (PSA)", correct: true },
            { text: "Gatekeeper Mutating Webhook", correct: false },
            { text: "AppArmor Admission Proxy", correct: false },
            { text: "Rancher Legacy PSP Engine", correct: false }
        ],
        rationale: "PodSecurityPolicy was removed in Kubernetes 1.25 and replaced by the built-in Pod Security Admission (PSA) controller enforcing Pod Security Standards."
    },
    {
        type: "SINGLE",
        text: "Which Pod Security Standards (PSS) profile is the most restrictive, enforcing hardening best practices such as requiring containers to run as non-root, dropping ALL Linux capabilities, setting allowPrivilegeEscalation: false, and using an approved seccompProfile?",
        options: [
            { text: "restricted", correct: true },
            { text: "baseline", correct: false },
            { text: "privileged", correct: false },
            { text: "audit-only", correct: false }
        ],
        rationale: "The 'restricted' Pod Security Standards profile enforces current Kubernetes pod hardening best practices, including non-root execution, dropping ALL capabilities, disallowing privilege escalation, and requiring RuntimeDefault or Localhost seccomp profiles."
    },
    {
        type: "SINGLE",
        text: "Which Pod Security Standards (PSS) profile is minimally restrictive, preventing known privilege escalations (such as hostNetwork, hostPID, hostPath, and privileged containers) while remaining compatible with most default container workloads?",
        options: [
            { text: "baseline", correct: true },
            { text: "privileged", correct: false },
            { text: "restricted", correct: false },
            { text: "isolated", correct: false }
        ],
        rationale: "The 'baseline' profile blocks known privilege escalations without requiring strict non-root or seccomp configurations, making it easy to adopt for standard workloads."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to test how existing application workloads in a namespace behave against the 'restricted' Pod Security Standard without blocking any pod creations yet. Which PSA modes should they configure for 'restricted'?",
        options: [
            { text: "warn and audit (while leaving enforce at baseline or privileged)", correct: true },
            { text: "enforce only", correct: false },
            { text: "privileged only", correct: false },
            { text: "block and evict", correct: false }
        ],
        rationale: "Setting warn and audit to 'restricted' notifies users via CLI warnings and records violations in the Kubernetes audit log without rejecting pod creation, enabling safe dry-run migration before enabling enforce."
    },
    {
        type: "SINGLE",
        text: "What is the purpose of a Pod Security Admission Configuration Template (PSACT) in SUSE Rancher Prime?",
        options: [
            { text: "To define reusable cluster-wide PSA defaults (enforce/audit/warn levels) and exemptions (namespaces, usernames, runtimeClasses) that can be attached to downstream RKE2/K3s clusters", correct: true },
            { text: "To encrypt etcd snapshots with AES-256 keys", correct: false },
            { text: "To automatically create Active Directory security groups for every namespace", correct: false },
            { text: "To replace Kubernetes NetworkPolicies for east-west traffic filtering", correct: false }
        ],
        rationale: "Rancher PSACTs (such as built-in rancher-privileged and rancher-restricted, or custom templates) configure kube-apiserver's AdmissionConfiguration for PodSecurity across downstream clusters, including system namespace exemptions."
    },
    {
        type: "SINGLE",
        text: "Why do Rancher's built-in 'rancher-restricted' Pod Security Admission Configuration Template (PSACT) definitions include namespace exemptions for cattle-system, kube-system, and fleet-system?",
        options: [
            { text: "Because system infrastructure pods (CNI, monitoring agents, storage drivers) legitimately require host networking or elevated privileges that would be blocked by the restricted profile", correct: true },
            { text: "Because Pod Security Admission cannot evaluate pods inside namespaces containing hyphens", correct: false },
            { text: "Because those namespaces run exclusively on Windows nodes", correct: false },
            { text: "Because Rancher disables kube-apiserver admission webhooks in system namespaces", correct: false }
        ],
        rationale: "System components like CNI plugins, CSI drivers, and node exporters require privileged capabilities or hostPath mounts. Exempting system namespaces prevents cluster breakage when enforcing restricted PSA defaults."
    },
    {
        type: "SINGLE",
        text: "When configuring Active Directory or OpenLDAP authentication in SUSE Rancher Prime, what is the purpose of the Service Account (Bind DN) and password?",
        options: [
            { text: "To allow Rancher to authenticate to the LDAP directory and perform user and group lookup searches", correct: true },
            { text: "To serve as the root Linux password on all downstream RKE2 worker nodes", correct: false },
            { text: "To sign TLS certificates issued by cert-manager", correct: false },
            { text: "To authenticate kubectl sessions when ACE is enabled", correct: false }
        ],
        rationale: "Rancher uses the configured Service Account (Bind DN) to bind to Active Directory or OpenLDAP so it can query user attributes and group memberships during login and periodic resyncs."
    },
    {
        type: "SINGLE",
        text: "In SUSE Rancher Prime, after enabling an external authentication provider (such as GitHub or Active Directory), which Access Control setting restricts Rancher login strictly to explicitly listed users and groups?",
        options: [
            { text: "Restrict access to only the authorized users and groups", correct: true },
            { text: "Allow any valid user", correct: false },
            { text: "Allow anonymous guest browsing", correct: false },
            { text: "Allow all local and external users unconditionally", correct: false }
        ],
        rationale: "Selecting 'Restrict access to only the authorized users and groups' prevents any external IdP user from logging into Rancher unless they or their group appear in the Authorized Users and Groups list."
    },
    {
        type: "SINGLE",
        text: "What is the difference between a Global-scoped API Key and a Cluster-scoped API Key in SUSE Rancher Prime?",
        options: [
            { text: "A Global-scoped API Key works across the Rancher API and all clusters the user can access, whereas a Cluster-scoped API Key is restricted to a single specified cluster", correct: true },
            { text: "A Cluster-scoped API Key grants Administrator privileges on that cluster regardless of the user's actual RBAC roles", correct: false },
            { text: "A Global-scoped API Key never expires and cannot be revoked", correct: false },
            { text: "A Cluster-scoped API Key only works for SAML authentication setup", correct: false }
        ],
        rationale: "API Keys always inherit the creating user's permissions, and scoping an API Key to a single cluster limits its blast radius to only that cluster rather than all clusters the user can access."
    },
    {
        type: "SINGLE",
        text: "How does the Rancher global setting 'kubeconfig-default-token-ttl-minutes' affect downloaded kubeconfig files?",
        options: [
            { text: "It sets the default expiration lifetime (in minutes) of bearer tokens automatically created when users download a cluster kubeconfig", correct: true },
            { text: "It controls how frequently etcd snapshots are taken on downstream clusters", correct: false },
            { text: "It limits the maximum duration of a kubectl exec session in seconds", correct: false },
            { text: "It sets the DNS TTL of the Authorized Cluster Endpoint FQDN", correct: false }
        ],
        rationale: "kubeconfig-default-token-ttl-minutes defines how long a downloaded kubeconfig token remains valid before expiring, helping organizations enforce credential rotation policies."
    },
    {
        type: "SINGLE",
        text: "An organization wants to prohibit static bearer tokens from being embedded inside downloaded kubeconfig files and instead require users to authenticate interactively via the Rancher CLI exec credential plugin. Which global Rancher setting should be set to false?",
        options: [
            { text: "kubeconfig-generate-token", correct: true },
            { text: "auth-user-session-ttl-minutes", correct: false },
            { text: "hide-local-cluster", correct: false },
            { text: "ui-pl", correct: false }
        ],
        rationale: "Setting kubeconfig-generate-token to false removes static bearer tokens from downloaded kubeconfig files and configures kubectl to invoke the rancher CLI token command for on-demand authentication."
    },
    {
        type: "SINGLE",
        text: "When creating a Custom Cluster or Project RoleTemplate in SUSE Rancher Prime, what does setting the 'Locked' option to Yes accomplish?",
        options: [
            { text: "It prevents new users or groups from being assigned that RoleTemplate while preserving existing assignments", correct: true },
            { text: "It permanently deletes the RoleTemplate from etcd", correct: false },
            { text: "It encrypts the RoleTemplate using S3 KMS", correct: false },
            { text: "It grants every user in the cluster automatic membership in that role", correct: false }
        ],
        rationale: "Locking a RoleTemplate stops administrators from assigning it to new users/groups (useful when deprecating a custom role) without disrupting existing role bindings."
    },
    {
        type: "SINGLE",
        text: "If a user is removed from an Active Directory security group that granted them Project Member access in Rancher, how does Rancher learn about the group membership change?",
        options: [
            { text: "During the user's next login or during Rancher's background user-info resync cycle (controlled by auth-user-info-resync-cron and auth-user-info-max-age-seconds)", correct: true },
            { text: "Active Directory pushes a webhook directly to kubelet on every worker node", correct: false },
            { text: "Only after restarting the entire Rancher local Kubernetes cluster", correct: false },
            { text: "Rancher never revokes group-based permissions once granted", correct: false }
        ],
        rationale: "Rancher refreshes external group memberships on login and periodically in the background according to auth-user-info-resync-cron and auth-user-info-max-age-seconds, or immediately when an administrator triggers 'Refresh Group Memberships'."
    },
    {
        type: "SINGLE",
        text: "Which Kubernetes Namespace label enforces the 'baseline' Pod Security Standard on all newly created pods inside that specific namespace?",
        options: [
            { text: "pod-security.kubernetes.io/enforce: baseline", correct: true },
            { text: "rancher.io/psa-mode: baseline", correct: false },
            { text: "security.k8s.io/psp: baseline", correct: false },
            { text: "field.cattle.io/project-psa: baseline", correct: false }
        ],
        rationale: "Kubernetes Pod Security Admission uses standard namespace labels in the format pod-security.kubernetes.io/<mode>: <level> (for example, pod-security.kubernetes.io/enforce: baseline)."
    },
    {
        type: "SINGLE",
        text: "What happens to pods that are ALREADY running in a namespace if an administrator adds the label pod-security.kubernetes.io/enforce: restricted to that namespace?",
        options: [
            { text: "Existing running pods continue running uninterrupted, while any newly created pods that violate the restricted profile are rejected at admission time", correct: true },
            { text: "All existing non-compliant pods are immediately terminated by kube-controller-manager", correct: false },
            { text: "All existing pods are automatically mutated to run as UID 65534", correct: false },
            { text: "The namespace is immediately deleted and recreated", correct: false }
        ],
        rationale: "Pod Security Admission is a validating admission controller evaluated at pod creation (and namespace label validation) time; it does not evict already-running pods, though recreating pods (e.g., via a Deployment rollout) will enforce the new policy."
    },
    {
        type: "SINGLE",
        text: "An administrator wants to create a custom Project Role that has all the permissions of 'Project Member' plus the ability to manage Project Secrets. What is the cleanest way to build this in SUSE Rancher Prime?",
        options: [
            { text: "Create a custom Project RoleTemplate that inherits from 'Project Member' and adds the additional Secret resource rules", correct: true },
            { text: "Assign the user Global Administrator and manually revoke every other cluster", correct: false },
            { text: "Edit the Kubernetes kube-apiserver static pod manifest to hardcode the username", correct: false },
            { text: "Create a new downstream cluster solely for that user", correct: false }
        ],
        rationale: "Rancher RoleTemplates support inheritance, allowing administrators to compose custom Cluster or Project roles cleanly by inheriting from built-in roles and appending specific API group/resource verbs."
    },
    {
        type: "SINGLE",
        text: "Which built-in Project Role allows a user to inspect workloads, pods, services, and configurations inside a Project's namespaces without creating, modifying, or deleting any resources?",
        options: [
            { text: "Read-only", correct: true },
            { text: "Project Member", correct: false },
            { text: "Project Owner", correct: false },
            { text: "Cluster Member", correct: false }
        ],
        rationale: "The Read-only Project Role provides view-only permissions across resources within the assigned Project's namespaces."
    },
    {
        type: "SINGLE",
        text: "When a developer creates an API Key in the Rancher UI under Account & API Keys, what happens if that developer's Rancher user account is later deactivated or deleted?",
        options: [
            { text: "All API Keys and kubeconfig tokens owned by that user immediately become invalid", correct: true },
            { text: "Global-scoped API Keys continue working until their original expiration date", correct: false },
            { text: "Cluster-scoped API Keys are automatically transferred to the local admin user", correct: false },
            { text: "API Keys remain active for 30 additional days as a grace period", correct: false }
        ],
        rationale: "Every API Key and kubeconfig token is bound to its owning user principal; deactivating or deleting the user immediately invalidates all tokens associated with that account."
    },

    // =========================================================================
    // MULTIPLE CHOICE QUESTIONS (11)
    // =========================================================================
    {
        type: "MULTI",
        text: "Which THREE external authentication protocols or identity providers are natively supported by SUSE Rancher Prime? (Select 3 options)",
        options: [
            { text: "Active Directory and OpenLDAP", correct: true },
            { text: "SAML 2.0 providers such as Keycloak, Okta, ADFS, and PingIdentity", correct: true },
            { text: "OIDC (Keycloak OIDC / Generic OIDC), GitHub, and Microsoft Entra ID (Azure AD)", correct: true },
            { text: "RADIUS hardware switch authentication", correct: false },
            { text: "Linux NIS (Yellow Pages) ypbind domains", correct: false }
        ],
        rationale: "SUSE Rancher Prime natively integrates with Active Directory, OpenLDAP, FreeIPA, SAML 2.0 (Keycloak, Okta, ADFS, PingIdentity, Shibboleth), OIDC, GitHub, Google, and Azure AD / Microsoft Entra ID."
    },
    {
        type: "MULTI",
        text: "Which TWO capabilities are included in the 'Restricted Admin' Global Role in SUSE Rancher Prime? (Select 2 options)",
        options: [
            { text: "Full administrative control over all downstream clusters, including creating new downstream clusters", correct: true },
            { text: "Ability to manage Rancher users, global roles, and authentication settings", correct: true },
            { text: "Full cluster-admin access to workloads and secrets inside the Rancher 'local' cluster", correct: false },
            { text: "Direct SSH root access to the Rancher Server operating system", correct: false }
        ],
        rationale: "Restricted Admin provides full Rancher administration across downstream clusters and users while intentionally blocking administrative access to the Rancher local management cluster."
    },
    {
        type: "MULTI",
        text: "Which THREE benefits are provided by grouping Kubernetes Namespaces into a Rancher Project? (Select 3 options)",
        options: [
            { text: "Assigning unified RBAC permissions to users and groups across all Namespaces in the Project", correct: true },
            { text: "Enforcing aggregate Project Resource Quotas and Container Default Resource Limits across member Namespaces", correct: true },
            { text: "Isolating pod network traffic between Projects when Project Network Isolation is enabled", correct: true },
            { text: "Spanning a single Namespace simultaneously across multiple downstream clusters", correct: false },
            { text: "Replacing etcd with a per-project SQLite database", correct: false }
        ],
        rationale: "Rancher Projects provide shared RBAC, aggregate Resource Quotas, Container Default Resource Limits (LimitRanges), and Project Network Isolation across grouped namespaces within a single cluster."
    },
    {
        type: "MULTI",
        text: "Which THREE Pod Security Standards (PSS) profiles are defined by Kubernetes and supported in SUSE Rancher Prime's Pod Security Admission? (Select 3 options)",
        options: [
            { text: "privileged", correct: true },
            { text: "baseline", correct: true },
            { text: "restricted", correct: true },
            { text: "permissive", correct: false },
            { text: "enforced-root", correct: false }
        ],
        rationale: "Kubernetes Pod Security Standards define exactly three cumulative levels: privileged, baseline, and restricted."
    },
    {
        type: "MULTI",
        text: "Which THREE enforcement modes can be configured independently for Pod Security Admission (PSA) on a namespace or in a PSACT? (Select 3 options)",
        options: [
            { text: "enforce", correct: true },
            { text: "audit", correct: true },
            { text: "warn", correct: true },
            { text: "mutate", correct: false },
            { text: "quarantine", correct: false }
        ],
        rationale: "PSA supports three modes: enforce (rejects violating pods), audit (records violations in audit logs), and warn (returns user-facing warnings to the client)."
    },
    {
        type: "MULTI",
        text: "Which TWO types of exemptions can be defined inside a Rancher Pod Security Admission Configuration Template (PSACT)? (Select 2 options)",
        options: [
            { text: "Exempted Kubernetes Namespaces (such as kube-system and cattle-system)", correct: true },
            { text: "Exempted Kubernetes Usernames and RuntimeClasses", correct: true },
            { text: "Exempted AWS S3 snapshot buckets", correct: false },
            { text: "Exempted Active Directory LDAP Bind DNs", correct: false }
        ],
        rationale: "Kubernetes PodSecurity AdmissionConfiguration (and Rancher PSACTs) supports exemptions by usernames, runtimeClasses, and namespaces."
    },
    {
        type: "MULTI",
        text: "Which TWO statements accurately describe Project Member vs. Project Owner permissions in SUSE Rancher Prime? (Select 2 options)",
        options: [
            { text: "Both Project Owner and Project Member can create and manage workloads (Deployments, Pods, Services) inside the Project's namespaces", correct: true },
            { text: "Only Project Owner can add or remove members of the Project and create new Namespaces inside the Project by default", correct: true },
            { text: "Project Member can delete the entire downstream Kubernetes cluster", correct: false },
            { text: "Project Owner automatically receives Administrator access to the Rancher local cluster", correct: false }
        ],
        rationale: "Project Owners control project membership and namespace lifecycle within the project, while both Project Owners and Project Members can manage workloads in the project's namespaces."
    },
    {
        type: "MULTI",
        text: "Which TWO security best practices should be followed when managing Rancher API Keys and kubeconfig tokens in production? (Select 2 options)",
        options: [
            { text: "Configure finite token expiration TTLs (kubeconfig-default-token-ttl-minutes / auth-token-max-ttl-minutes) rather than never-expiring tokens", correct: true },
            { text: "Use Cluster-scoped API Keys for automation pipelines that only need access to a single cluster", correct: true },
            { text: "Share the local admin user's never-expiring Global API Key across all CI/CD repositories", correct: false },
            { text: "Disable TLS verification in all kubeconfig files", correct: false }
        ],
        rationale: "Enforcing finite token TTLs and scoping API keys to the minimum required cluster follows the principle of least privilege and reduces credential exposure."
    },
    {
        type: "MULTI",
        text: "When configuring Active Directory authentication in SUSE Rancher Prime, which TWO features help align enterprise directory structures with Rancher RBAC? (Select 2 options)",
        options: [
            { text: "Enabling Nested Group Membership so users inherit Rancher roles granted to parent AD groups", correct: true },
            { text: "Binding Active Directory security groups directly to Cluster Roles and Project Roles instead of individual users", correct: true },
            { text: "Storing plaintext user passwords inside Kubernetes ConfigMaps", correct: false },
            { text: "Disabling Local authentication completely so no local users exist", correct: false }
        ],
        rationale: "Assigning RBAC to AD security groups and enabling Nested Group Membership simplifies access management and ensures permissions stay synchronized with directory changes."
    },
    {
        type: "MULTI",
        text: "Which TWO statements are true regarding the Rancher 'System' Project created automatically in every downstream cluster? (Select 2 options)",
        options: [
            { text: "It groups critical cluster infrastructure namespaces such as kube-system and cattle-system", correct: true },
            { text: "Regular application developers should generally NOT be granted Project Member or Project Owner access to the System Project", correct: true },
            { text: "It must be deleted before deploying any user applications", correct: false },
            { text: "It is shared globally across all clusters in Rancher", correct: false }
        ],
        rationale: "The System project holds core Kubernetes and Rancher agent namespaces (kube-system, cattle-system, etc.) and should be restricted to cluster administrators."
    },
    {
        type: "MULTI",
        text: "Which TWO requirements must a Pod satisfy to pass the Kubernetes 'restricted' Pod Security Standards profile? (Select 2 options)",
        options: [
            { text: "Containers must run as non-root (runAsNonRoot: true) and disallow privilege escalation (allowPrivilegeEscalation: false)", correct: true },
            { text: "Containers must drop ALL Linux capabilities (capabilities.drop: [ALL]) and use an approved seccompProfile (RuntimeDefault or Localhost)", correct: true },
            { text: "Containers must enable hostNetwork: true and privileged: true", correct: false },
            { text: "Containers must mount /var/run/docker.sock via hostPath", correct: false }
        ],
        rationale: "The restricted profile enforces non-root execution, allowPrivilegeEscalation: false, dropping ALL capabilities (only NET_BIND_SERVICE may be added back), and setting seccompProfile to RuntimeDefault or Localhost."
    },

    // =========================================================================
    // FILL-IN-THE-BLANK QUESTIONS (8)
    // =========================================================================
    {
        type: "FILL",
        text: "What is the exact name of the Rancher Global Role that grants minimal login-only access without allowing the user to create new downstream clusters?",
        answer: "User-Base",
        validAnswers: ["User-Base", "user-base"],
        rationale: "User-Base grants only the ability to log in to Rancher and access clusters or projects explicitly assigned to the user."
    },
    {
        type: "FILL",
        text: "What is the exact name of the Rancher Global Role that provides full administrative control over downstream clusters and users while blocking administrative access to the Rancher 'local' cluster?",
        answer: "Restricted Admin",
        validAnswers: ["Restricted Admin", "restricted-admin", "restricted admin"],
        rationale: "Restricted Admin separates downstream cluster administration from control over the Rancher local management cluster."
    },
    {
        type: "FILL",
        text: "Name the native Kubernetes resource that Rancher automatically creates inside each Namespace of a Project when 'Container Default Resource Limits' are configured on the Project.",
        answer: "LimitRange",
        validAnswers: ["LimitRange", "limitrange"],
        rationale: "Rancher enforces Project Container Default Resource Limits by creating a Kubernetes LimitRange object in each member namespace."
    },
    {
        type: "FILL",
        text: "What is the exact name of the most restrictive Pod Security Standards (PSS) profile that requires non-root execution, dropping ALL capabilities, and a valid seccompProfile?",
        answer: "restricted",
        validAnswers: ["restricted", "Restricted"],
        rationale: "The 'restricted' profile enforces the highest level of Pod Security Standards hardening in Kubernetes."
    },
    {
        type: "FILL",
        text: "What is the exact acronym used in SUSE Rancher Prime for reusable Pod Security Admission Configuration Templates applied to downstream RKE2/K3s clusters?",
        answer: "PSACT",
        validAnswers: ["PSACT", "psact", "Pod Security Admission Configuration Template"],
        rationale: "PSACT stands for Pod Security Admission Configuration Template, used in Rancher to apply consistent PSA defaults and exemptions across clusters."
    },
    {
        type: "FILL",
        text: "Enter the exact Kubernetes namespace label key used to enforce a Pod Security Standards profile on pods created in that namespace.",
        answer: "pod-security.kubernetes.io/enforce",
        validAnswers: ["pod-security.kubernetes.io/enforce"],
        rationale: "Kubernetes Pod Security Admission reads the pod-security.kubernetes.io/enforce label on a namespace to reject pods violating the specified profile."
    },
    {
        type: "FILL",
        text: "Which Rancher global setting (boolean) can be set to false to prevent static bearer tokens from being embedded inside downloaded kubeconfig files?",
        answer: "kubeconfig-generate-token",
        validAnswers: ["kubeconfig-generate-token"],
        rationale: "Disabling kubeconfig-generate-token forces downloaded kubeconfigs to use the Rancher CLI exec credential plugin instead of embedding static bearer tokens."
    },
    {
        type: "FILL",
        text: "What is the name of the default Rancher Project in every downstream cluster that contains system namespaces such as kube-system and cattle-system?",
        answer: "System",
        validAnswers: ["System", "system"],
        rationale: "Every Rancher-managed cluster includes the System project to group core Kubernetes and Rancher infrastructure namespaces."
    },

    // =========================================================================
    // ORDERING QUESTIONS (4)
    // =========================================================================
    {
        type: "ORDER",
        text: "Order the steps to configure Active Directory authentication and restrict Rancher access to approved AD groups.",
        items: [
            "Navigate to Users & Authentication -> Auth Provider and select Active Directory",
            "Enter AD server hostnames, TLS/LDAPS certificate, Service Account (Bind DN), and user/group search base",
            "Test and enable authentication using a valid Active Directory administrator account",
            "Set Access Control to 'Restrict access to only the authorized users and groups' and add approved AD security groups"
        ],
        correct: [
            "Navigate to Users & Authentication -> Auth Provider and select Active Directory",
            "Enter AD server hostnames, TLS/LDAPS certificate, Service Account (Bind DN), and user/group search base",
            "Test and enable authentication using a valid Active Directory administrator account",
            "Set Access Control to 'Restrict access to only the authorized users and groups' and add approved AD security groups"
        ],
        rationale: "Configuring AD requires selecting the provider, supplying server/TLS/Bind DN search parameters, validating connectivity with a test login to enable it, and then locking down Access Control to authorized groups."
    },
    {
        type: "ORDER",
        text: "Order the steps to onboard a new development team into a downstream cluster using a Rancher Project with quotas and group-based RBAC.",
        items: [
            "Create a new Rancher Project inside the target downstream cluster",
            "Configure Project Resource Quotas and Container Default Resource Limits on the Project",
            "Assign the team's external security group as Project Member (or Project Owner)",
            "Create or move the team's Kubernetes Namespaces into the new Project"
        ],
        correct: [
            "Create a new Rancher Project inside the target downstream cluster",
            "Configure Project Resource Quotas and Container Default Resource Limits on the Project",
            "Assign the team's external security group as Project Member (or Project Owner)",
            "Create or move the team's Kubernetes Namespaces into the new Project"
        ],
        rationale: "Setting up the Project, defining its quotas/default limits, binding the team's RBAC group, and placing namespaces inside the Project ensures workloads inherit all guardrails from the moment they are deployed."
    },
    {
        type: "ORDER",
        text: "Order the recommended phased rollout for adopting the 'restricted' Pod Security Standards profile on an existing production namespace without causing sudden outages.",
        items: [
            "Apply pod-security.kubernetes.io/warn: restricted and audit: restricted labels to the namespace",
            "Review CLI warnings and Kubernetes audit logs to identify non-compliant Deployments and Pods",
            "Update workload manifests to run as non-root, drop ALL capabilities, and set seccompProfile",
            "Apply pod-security.kubernetes.io/enforce: restricted to block future non-compliant pods"
        ],
        correct: [
            "Apply pod-security.kubernetes.io/warn: restricted and audit: restricted labels to the namespace",
            "Review CLI warnings and Kubernetes audit logs to identify non-compliant Deployments and Pods",
            "Update workload manifests to run as non-root, drop ALL capabilities, and set seccompProfile",
            "Apply pod-security.kubernetes.io/enforce: restricted to block future non-compliant pods"
        ],
        rationale: "A safe PSA rollout starts in warn/audit mode to surface violations, remediates workload securityContexts, and finally switches enforce to restricted."
    },
    {
        type: "ORDER",
        text: "Order the RBAC permission hierarchy in SUSE Rancher Prime from broadest scope (top) to narrowest scope (bottom).",
        items: [
            "Global Role (applies across the entire Rancher management plane and all clusters)",
            "Cluster Role (applies to a single downstream Kubernetes cluster)",
            "Project Role (applies to a logical group of Namespaces within a single cluster)",
            "Kubernetes Namespace RoleBinding (applies strictly to a single Namespace)"
        ],
        correct: [
            "Global Role (applies across the entire Rancher management plane and all clusters)",
            "Cluster Role (applies to a single downstream Kubernetes cluster)",
            "Project Role (applies to a logical group of Namespaces within a single cluster)",
            "Kubernetes Namespace RoleBinding (applies strictly to a single Namespace)"
        ],
        rationale: "Rancher's RBAC scopes cascade from Global -> Cluster -> Project -> individual Kubernetes Namespace."
    },

    // =========================================================================
    // MATCHING QUESTIONS (5)
    // =========================================================================
    {
        type: "MATCHING",
        text: "Match each SUSE Rancher Prime Global Role with its exact permission scope.",
        pairs: [
            { term: "Administrator", def: "Unrestricted full control over Rancher, the local cluster, and all downstream clusters" },
            { term: "Restricted Admin", def: "Full control over downstream clusters and users, but no admin access to the local cluster" },
            { term: "Standard User", def: "Can log in, provision new downstream clusters, and access assigned clusters or projects" },
            { term: "User-Base", def: "Minimal login-only access with no permission to create new downstream clusters" }
        ],
        rationale: "Selecting the right Global Role enforces least privilege across platform administrators, cluster operators, and application developers."
    },
    {
        type: "MATCHING",
        text: "Match each Cluster or Project Role in SUSE Rancher Prime with its primary capability.",
        pairs: [
            { term: "Cluster Owner", def: "Full administrative control over a downstream cluster, its nodes, and all projects inside it" },
            { term: "Cluster Member", def: "Can view cluster details and create new Projects without accessing others' Projects" },
            { term: "Project Owner", def: "Manages Project membership, quotas, namespaces, and all workloads within the Project" },
            { term: "Project Member", def: "Creates and manages workloads inside existing namespaces of the assigned Project" }
        ],
        rationale: "Cluster and Project roles map cleanly to operational boundaries between cluster operators, team leads, and application developers."
    },
    {
        type: "MATCHING",
        text: "Match each Pod Security Standards (PSS) profile or PSA mode with its behavior.",
        pairs: [
            { term: "privileged profile", def: "Unrestricted policy allowing known privilege escalations for system workloads" },
            { term: "baseline profile", def: "Minimally restrictive policy preventing known privilege escalations with broad compatibility" },
            { term: "restricted profile", def: "Heavily hardened policy requiring non-root execution, dropped capabilities, and seccomp" },
            { term: "warn mode", def: "Triggers a user-facing client warning without rejecting pod creation" }
        ],
        rationale: "Pod Security Standards combine three security profiles (privileged, baseline, restricted) with three modes (enforce, audit, warn)."
    },
    {
        type: "MATCHING",
        text: "Match each Rancher Project governance feature with the underlying Kubernetes mechanism or effect.",
        pairs: [
            { term: "Project Resource Quota", def: "Creates ResourceQuota objects per namespace capped by an aggregate Project Limit" },
            { term: "Container Default Resource Limits", def: "Creates LimitRange objects to assign default CPU and memory requests or limits" },
            { term: "Project Network Isolation", def: "Enforces NetworkPolicies blocking pod traffic across different Rancher Projects" },
            { term: "Project RBAC Binding", def: "Reconciles native Kubernetes RoleBindings automatically across all member namespaces" }
        ],
        rationale: "Rancher Projects automate multi-namespace governance by reconciling native Kubernetes ResourceQuota, LimitRange, NetworkPolicy, and RoleBinding objects."
    },
    {
        type: "MATCHING",
        text: "Match each authentication or token feature in SUSE Rancher Prime with its security purpose.",
        pairs: [
            { term: "Local Authentication", def: "Always-enabled fallback allowing break-glass admin login if an external IdP is down" },
            { term: "Cluster-Scoped API Key", def: "Limits automation bearer token access to a single specified downstream cluster" },
            { term: "kubeconfig-generate-token=false", def: "Eliminates static bearer tokens in kubeconfig by requiring Rancher CLI exec login" },
            { term: "Bind DN Service Account", def: "Authenticates Rancher to Active Directory or OpenLDAP for user and group searches" }
        ],
        rationale: "Combining external identity providers, fallback local auth, scoped API keys, and short-lived or exec-based kubeconfig tokens hardens Rancher access."
    }
]);
