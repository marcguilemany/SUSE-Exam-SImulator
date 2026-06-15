// =============================================================================
// 📚 SECTION 1: ADVANCED SYSTEM ADMINISTRATION
// =============================================================================
// [💡 Topic Overview] 
// This section covers enterprise-grade system orchestration, proactive monitoring,
// kernel resource allocation (Cgroups), and advanced system recovery strategies.
// -----------------------------------------------------------------------------
//
// 🛡️ YaST Security Module
//    └─ Understand and use the YaST Security Module
//
// 🔄 Backup and Recovery
//    └─ Understand and Use Snapper (Btrfs snapshots & rollbacks)
//
// 📦 Software Libraries
//    └─ Understand Software Libraries in Linux (Shared objects, ldconfig, ldd)
//
// 🩺 General Server Health
//    └─ Gather Server Health and Performance Information
//
// 📊 Monitoring Overview
//    └─ Monitoring Methodology & Proactive Alerting Basics
//
// ⚙️ Optimization Tools
//    ├─ What are Optimization Tools?
//    ├─ The Optimization Process
//    └─ System Optimization Tools (Tuned profiles & Sysctl parameters)
//
// 🧠 Control Groups
//    └─ Understand Linux Control Groups (Cgroups v1 / v2 Resource Allocation)
//
// =============================================================================
window.loadTopic("Advanced System Administration", [
    {
        type: "SINGLE",
        text: "Se requiere auditar los cambios realizados en el sistema de archivos de un servidor SLES 15 mediante Snapper. ¿Cuál es el comando correcto para listar los archivos modificados, creados o eliminados entre dos snapshots específicos?",
        options: [
            { text: "snapper status status_id..status_id", correct: true },
            { text: "snapper diff status_id..status_id", correct: false },
            { text: "snapper file-changes snapshot_id", correct: false },
            { text: "snapper compare snapshot_id snapshot_id", correct: false }
        ],
        rationale: "El subcomando 'status' muestra qué archivos se crearon (+), modificaron (c) o eliminaron (-) entre dos snapshots utilizando un rango. El comando 'diff' muestra las diferencias de contenido de texto, no el estado del listado."
    },
    {
        type: "SINGLE",
        text: "Durante un análisis de rendimiento en SUSE Linux Enterprise Server 15 SP4, un administrador evalúa la asignación de recursos de CPU y memoria. ¿Qué versión de Control Groups (cgroups) utiliza por defecto el sistema operativo de forma nativa?",
        options: [
            { text: "cgroups v2", correct: true },
            { text: "cgroups v1", correct: false },
            { text: "cgroups hybrid mode", correct: false },
            { text: "cgroups legacy", correct: false }
        ],
        rationale: "A partir de las versiones modernas de SLES 15, SUSE adopta por defecto la jerarquía unificada de cgroups v2 para una gestión de recursos más consistente y eficiente en el kernel."
    },
    {
        type: "SINGLE",
        text: "Un ingeniero de sistemas necesita verificar qué librerías dinámicas (shared objects) requiere un binario específico antes de desplegarlo en producción. ¿Qué herramienta de línea de comandos proporciona esta información de dependencias directas?",
        options: [
            { text: "ldd", correct: true },
            { text: "ldconfig", correct: false },
            { text: "libpath", correct: false },
            { text: "readelf -s", correct: false }
        ],
        rationale: "El comando 'ldd' invoca al cargador dinámico en un entorno controlado para listar las librerías dinámicas requeridas por un archivo ejecutable junto con sus rutas de resolución."
    },
    {
        type: "SINGLE",
        text: "Estás configurando perfiles de rendimiento del sistema utilizando Tuned en un nodo de cómputo pesado de SLES 15. ¿Qué utilidad de línea de comandos te permite consultar el perfil activo actual y alternar de forma dinámica a otro perfil optimizado?",
        options: [
            { text: "tuned-adm", correct: true },
            { text: "tuned-control", correct: false },
            { text: "yast2 tuned", correct: false },
            { text: "sysctl -w tuned.profile", correct: false }
        ],
        rationale: "La herramienta 'tuned-adm' es la interfaz de administración del framework Tuned encargada de listar, consultar, verificar y aplicar perfiles de optimización del sistema."
    },
    {
        type: "SINGLE",
        text: "Un administrador de SLES 15 ha realizado cambios estructurales en el archivo de configuración global del cargador de librerías dinámicas (/etc/ld.so.conf). ¿Qué comando debe ejecutarse para reconstruir la caché binaria del sistema operativo (/etc/ld.so.cache)?",
        options: [
            { text: "ldconfig", correct: true },
            { text: "ldd -u", correct: false },
            { text: "systemctl restart systemd-ld", correct: false },
            { text: "zypper refresh-libs", correct: false }
        ],
        rationale: "La utilidad 'ldconfig' procesa los directorios declarados en '/etc/ld.so.conf' y reconstruye la caché binaria para acelerar drásticamente la resolución de enlaces dinámicos en tiempo de ejecución."
    },
    {
        type: "MULTI",
        text: "De acuerdo con el manual oficial de administración avanzada de SUSE, Snapper crea automáticamente snapshots basados en eventos del sistema. ¿Cuáles de los siguientes son tipos válidos de snapshots creados por Snapper? (Selecciona 2 opciones)",
        options: [
            { text: "timeline", correct: true },
            { text: "pre / post", correct: true },
            { text: "hourly-sync", correct: false },
            { text: "boot-archive", correct: false }
        ],
        rationale: "Snapper clasifica los snapshots en 'timeline' (creados periódicamente cada hora por un cron), 'pre/post' (envolviendo operaciones de YaST o Zypper) y 'single' (manuales)."
    },
    {
        type: "SINGLE",
        text: "Se ha detectado un fallo crítico tras actualizar una aplicación empresarial y se decide realizar un rollback completo del sistema de archivos raíz (/) en SLES 15 utilizando Snapper. ¿Qué acción posterior es obligatoria para consolidar el cambio de snapshot?",
        options: [
            { text: "Reiniciar el sistema (reboot)", correct: true },
            { text: "Ejecutar snapper commit", correct: false },
            { text: "Reinstalar el gestor de arranque GRUB2", correct: false },
            { text: "Ejecutar btrfs balance", correct: false }
        ],
        rationale: "Cuando snapper efectúa un 'rollback', clona el snapshot seleccionado como el nuevo subvolumen raíz por defecto de Btrfs, requiriendo obligatoriamente un reinicio del sistema para que el kernel lo monte como root real."
    },
    {
        type: "SINGLE",
        text: "Deseas monitorizar en tiempo real el consumo exacto de ancho de banda, CPU y E/S de disco que está provocando la jerarquía de Control Groups activa en systemd. ¿Qué herramienta interactiva nativa proporciona esta visualización?",
        options: [
            { text: "systemd-cgtop", correct: true },
            { text: "top -G", correct: false },
            { text: "cgmon", correct: false },
            { text: "procstat -c", correct: false }
        ],
        rationale: "El comando 'systemd-cgtop' muestra dinámicamente la jerarquía de control groups en tiempo de ejecución, ordenando los servicios del sistema y slices por su consumo de recursos real."
    },
    {
        type: "FILL",
        text: "Ingresa el nombre del archivo de configuración global (ruta absoluta completa) que lee el demonio de Tuned para determinar los parámetros por defecto de los perfiles dinámicos del sistema operativo en SLES 15:",
        answer: "/etc/tuned/tuned-main.conf",
        validAnswers: ["/etc/tuned/tuned-main.conf", "tuned-main.conf"],
        rationale: "El archivo '/etc/tuned/tuned-main.conf' contiene las directivas principales de configuración para el demonio Tuned, controlando la actualización dinámica de perfiles y los intervalos de monitorización."
    }
]);