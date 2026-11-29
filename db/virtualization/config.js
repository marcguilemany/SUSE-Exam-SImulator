// SCA_VIRTUALIZATION - SUSE Certified Administrator in SUSE Virtualization (Harvester)
if (!window.availableExams) window.availableExams = [];

window.availableExams.push({
    id: "SCA_VIRTUALIZATION",
    title: "SUSE Certified Administrator in SUSE Virtualization",
    subtitle: "SCA in SUSE Virtualization / Harvester HCI",
    description: "Infraestructura hiperconvergente (HCI) basada en KubeVirt, Longhorn y RKE2: despliegue de clústeres Harvester, ciclo de vida de VMs, almacenamiento distribuido, redes VLAN, Live Migration, backups y Rancher.",
    color: "#0f766e",
    questions: 70,
    time: "90 min",
    passingScore: "70%",
    folder: "db/virtualization/",
    files: [
        "section1.js", "section2.js", "section3.js", "section4.js",
        "section5.js", "section6.js", "section7.js", "section8.js"
    ]
});
