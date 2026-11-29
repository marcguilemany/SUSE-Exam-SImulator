// SCA_RANCHER - SUSE Certified Administrator in SUSE Rancher Prime
if (!window.availableExams) window.availableExams = [];

window.availableExams.push({
    id: "SCA_RANCHER",
    title: "SUSE Certified Administrator in Rancher Prime",
    subtitle: "SCA in SUSE Rancher Prime / Rancher Manager (RAN201)",
    description: "Gestión multi-clúster de Kubernetes con Rancher Prime, RKE2/K3s, despliegue HA con Helm, aprovisionamiento downstream, RBAC/Projects, cargas de trabajo, almacenamiento, Fleet GitOps y observabilidad.",
    color: "#0075a8",
    questions: 70,
    time: "90 min",
    passingScore: "70%",
    folder: "db/rancher/",
    files: [
        "section1.js", "section2.js", "section3.js", "section4.js",
        "section5.js", "section6.js", "section7.js", "section8.js"
    ]
});
