# AGENTS.md — SUSE Exam Simulator Pro

## 1. Idioma y Estilo de Trabajo
- **Interacción con el usuario:** Responde siempre en **español**, de forma directa, técnica y sin rodeos.
- **Idioma de los exámenes:** Todo el contenido generado dentro de los archivos de preguntas (`text`, `options`, `rationale`, `answer`, `validAnswers` y nombres de `loadTopic`) debe estar **100% en inglés técnico oficial de SUSE**. Nunca generes preguntas ni explicaciones en español.

## 2. Arquitectura del Proyecto (Regla de Inmutabilidad del Motor)
El proyecto es una aplicación cliente-servidor estática sin backend diseñada para ejecutarse directamente en navegador (`file://` o HTTP local) sin errores de CORS.



```text
SUSE-Exam-Simulator/
├── suse_simulator.html     # Punto de entrada y motor (NO modificar lógica de renderizado ni CSS)
└── db/
    ├── 201/                # SCA in SLES 15 (050-754) - Completado
    │   └── topic_XX.js
    ├── 301/                # SCE in SLES 15 (050-755) - En curso
    │   └── section1.js
    └── <nuevo_examen>/     # Nuevas certificaciones (ej. suma, rancher, virtualization)
        └── sectionX.js