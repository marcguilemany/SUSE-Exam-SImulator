export const availableExams = [
    {
        id: "SCA_SLES_15",
        title: "SUSE Certified Administrator",
        subtitle: "SCA in SLES 15 (050-754)",
        description: "Evaluación de administración básica, soporte del sistema, gestión de almacenamiento con Btrfs/XFS, red básica y resolución de problemas iniciales.",
        icon: "mdi-badge-account-horizontal",
        color: "teal-darken-2",
        stats: { questions: 60, time: "60 min", passingScore: "75%" }
    },
    {
        id: "SCE_SLES_15",
        title: "SUSE Certified Engineer",
        subtitle: "SCE in SLES 15 (050-755) - SLE301",
        description: "Examen de nivel profesional. Arquitectura avanzada, despliegues masivos desatendidos con AutoYaST, almacenamiento enterprise (Multipath/Thin Provisioning) y endurecimiento de seguridad (AppArmor/auditd).",
        icon: "mdi-shield-star",
        color: "blue-darken-3",
        stats: { questions: 70, time: "90 min", passingScore: "70%" }
    },
    {
        id: "SCA_RANCHER",
        title: "SUSE Rancher Specialist",
        subtitle: "SCA in Rancher Container Management",
        description: "Gestión de entornos Cloud Nativos e hiperconvergencia. Despliegue de clústeres Kubernetes, arquitectura de contenedores y bases operativas de Harvester.",
        icon: "mdi-kubernetes",
        color: "deep-purple-darken-2",
        stats: { questions: 60, time: "60 min", passingScore: "70%" }
    }
];
