## Cambios principales

- **Abandono de misiones.** Cuando la misión lo permita, escribí `/destiny abandonar ID confirmar` con el número de misión. Se borra el progreso de esa misión en tu personaje actual y se conservan las entregas anteriores. Las misiones existentes siguen con el abandono desactivado por defecto.
- **Caminos alternativos.** Al aceptar una misión que excluye otra, tenés que completarla o abandonarla antes de elegir la otra ruta.
- **Actualización en el launcher.** Cerrá el juego y pulsá **Jugar** en Destiny, Destiny Lite o Destiny Staff para actualizar el cliente a la versión del servidor.

## Requisitos para compilar

Compilado desde el commit `663db84d7ee0822288dce543c2445bcb0333e14d` del repositorio privado con JDK 25, Gradle 9.7.1, Fabric Loom 1.18.4 y ProGuard 7.10.0. El entorno de compilación usa Fabric Loader 0.19.5 y Fabric API 0.92.12 para Minecraft 1.20.1, CustomNPCs Unofficial, CNPC Gecko Addon, GeckoLib, las API de permisos, voz y Distant Horizons y las dependencias fijadas en `tools/libs-lock.json`.

## Contenido de la release

- `destiny-dynasty-0.24.8.jar` es el cliente firmado para Minecraft 1.20.1 con Java 17 o superior, Fabric Loader 0.15.11 o superior y Fabric API. Usá los complementos incluidos en el modpack para jugar en el servidor. Evitá instalar una segunda copia del mod.
- SHA-256 del cliente `d4c3493035103abd7ec5a4845ffccf76c7a513c5665a555690b00517e7f95c60`
- © 2026 Ángel M. Todos los derechos reservados. Licencia incluida en `META-INF/LICENSE.md`. Las bibliotecas incluidas mantienen sus propias licencias.
