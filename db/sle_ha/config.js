// SCA_SLE_HA - SUSE Certified Administrator in SLES 15 High Availability (SLE321v15)
if (!window.availableExams) window.availableExams = [];

window.availableExams.push({
    id: "SCA_SLE_HA",
    title: "SUSE Certified Administrator in SLES 15 HA",
    subtitle: "SCA in SLES 15 High Availability (SLE321v15)",
    description: "Clústeres de alta disponibilidad enterprise con Pacemaker y Corosync, quórum y STONITH/SBD, recursos OCF, restricciones y failover, almacenamiento en clúster (OCFS2/DLM/lvmlockd/DRBD), crmsh y Hawk2.",
    color: "#7c2d12",
    questions: 70,
    time: "90 min",
    passingScore: "70%",
    folder: "db/sle_ha/",
    files: [
        "section1.js", "section2.js", "section3.js", "section4.js",
        "section5.js", "section6.js", "section7.js", "section8.js"
    ]
});
