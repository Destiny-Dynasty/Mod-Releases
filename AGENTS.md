# Publicación en Mod-Releases

Este repositorio distribuye JAR públicos. Compila en el repositorio de origen y conserva allí el código, las credenciales, los mappings, los archivos del mundo y la configuración privada.

1. Comprueba que la versión es nueva y compatible con la línea de Minecraft, loader y dependencias de su canal. Usa el tag `mod-<id>-<versión>`.
2. Compila desde un commit identificable, pasa las pruebas y verifica que el JAR sea apto para distribución. Si el mod produce una variante de servidor privada, verifica el contenido del JAR cliente antes de subirlo. Para Destiny Dynasty, firma ambas variantes y publica el servidor en el repositorio privado del mod.
3. Prepara la descripción antes de publicar. Usa las secciones **Cambios principales**, **Requisitos para compilar** y **Contenido de la release**. Incluye las novedades y correcciones relevantes, las versiones del JDK y la herramienta de build, las dependencias de compilación, y los nombres, requisitos de instalación y licencia de los archivos incluidos. Añade el commit de origen y el SHA-256 cuando corresponda.
4. Crea la release en borrador y sube un solo JAR de producción, `<id>-<versión>.jar`. Comprueba su nombre, SHA-256 y tamaño contra el archivo local. Conserva las versiones publicadas tal como están.
5. Publica como estable cuando el cliente sea compatible con el servidor que recibirá a los jugadores. Comprueba que `Update mod channel` actualice `channels/<id>.json` al tag, URL, SHA-256 y tamaño esperados. Las pre-releases y los borradores quedan fuera del canal estable.
6. Si también vas a sacar un modpack, genera y verifica sus manifiestos después de sincronizar el canal del mod. El modpack se publica en su propio repositorio.

El [README](README.md) recoge los comandos y el formato de la descripción.
