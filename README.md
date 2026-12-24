# Destiny Dynasty — Mod Releases

Distribución pública de JAR compilados de mods propios y versiones parcheadas.
El código privado permanece en sus repositorios de origen. No se suben fuentes,
credenciales, worlds ni configuraciones privadas del servidor.

## Publicar

Desde un checkout limpio y actualizado de este repositorio, PowerShell 7 y GitHub CLI:

```powershell
./tools/Publish-ModRelease.ps1 -RepositoryRoot . -ModId destiny-dynasty `
  -Version 0.1.1 -JarPath 'E:/destiny-realms/build/libs/destinydynasty-0.1.1.jar'
```

El ejemplo no representa una versión ya publicada. El script crea una release
`mod-destiny-dynasty-0.1.1`, publica un solo JAR y, tras verificar su SHA-256 y tamaño,
actualiza `channels/destiny-dynasty.json`. Nunca reemplaza una build publicada.

También se puede crear la release desde GitHub, con tag `mod-<id>-<versión>` y
un único JAR de producción llamado `<id>-<versión>.jar`. El workflow
`Update mod channel` verifica el asset y actualiza el canal automáticamente al
publicar una release estable. Drafts y pre-releases no cambian canales estables.
La versión del mod debe tener tres números, por ejemplo `0.1.1` o `0.3.0-studio.21`.
La sincronización también puede repetirse manualmente desde Actions; es idempotente.

Cada mod tiene su propio canal; no debe utilizarse `/releases/latest` de este
repositorio compartido para actualizar un mod individual.


### Qué poner en la descripción

- **Cambios principales.** Resume las novedades y correcciones de esta versión. Señala los cambios de compatibilidad o instalación que afecten a los jugadores.
- **Requisitos para compilar.** Indica el JDK, la herramienta de build y las dependencias necesarias con sus versiones. Añade el commit de origen y el comando de compilación si se pueden compartir.
- **Contenido de la release.** Enumera el nombre y la función de cada archivo, la versión de Minecraft, el loader y las dependencias para jugar. Incluye el SHA-256 del JAR y los avisos de licencia que correspondan.

Prepara las notas antes de publicar. Para Destiny Dynasty, usa el proceso de firma del repo del mod. Adjunta aquí únicamente el JAR cliente y guarda el JAR servidor en el repo privado. Verifica que el servidor y el cliente sean compatibles antes de actualizar el canal estable.

El paso a paso está en [AGENTS.md](AGENTS.md).

## Launcher

En una definición de variante del repositorio Modpack:

```json
{
  "path": "mods/destiny-dynasty.jar",
  "github": {
    "repository": "Destiny-Dynasty/Mod-Releases",
    "release": "latest",
    "channel": "destiny-dynasty",
    "asset": "destiny-dynasty-*.jar"
  }
}
```

El compositor añade la instantánea verificable al manifiesto schema 2. El launcher
consulta el canal al pulsar Jugar. Para fijar una build se usa su tag exacto en
`release`, sin `channel`. Publicar otro mod no cambia este canal.

## Automatización privada

Copiar `templates/publish-private-mod.yml` al repositorio privado y adaptar la
selección del JAR si el proyecto produce varios módulos. El secreto
`MOD_DISTRIBUTION_TOKEN` necesita Contents: write únicamente sobre Mod-Releases.
El token nunca se distribuye a jugadores. El workflow publica solo el binario.

## Compatibilidad y licencias

Publicar en un canal únicamente builds compatibles con su Minecraft, loader y
dependencias. Usar otro canal al mantener una línea incompatible. Los archivos
mantienen sus licencias y avisos originales. La licencia MIT de este repositorio
cubre las herramientas de publicación, no concede una licencia nueva a los JAR.

La primera build de Destiny Dynasty se importa del pack existente; no representa una
compilación nueva del HEAD privado.

## Anuncios opcionales en Discord

Al publicar una versión estable en este repositorio, GitHub Actions anuncia solo el texto situado entre estas dos líneas en la descripción de la release. Cada mod recibe su propia tarjeta con el nombre, la versión, los cambios y un enlace. Puedes incluir el bloque en **Cambios principales**.

```md
<!-- discord:start -->
### Novedades
- Ahora puedes guardar tus destinos favoritos.

### Correcciones
- Se conserva la selección al volver del mapa.
<!-- discord:end -->
```

Escribe la descripción en el borrador o pásala con `-NotesFile notas.md` a `tools/Publish-ModRelease.ps1`. Sin delimitadores se omite Discord. Todo el archivo de notas es público, incluso fuera del bloque. Nunca incluyas información privada. El nombre y el color de la tarjeta se deducen del ID del mod o de su entrada en `tools/discord-news.mjs`.

El anuncio se ejecuta tras sincronizar el canal en el evento `release.published`. Los borradores, las prereleases, las ediciones posteriores, las sincronizaciones manuales y las reejecuciones no envían mensajes. Si publicas desde otra automatización, usa credenciales autorizadas que generen el evento de publicación. Evita mantener un segundo envío local.

El administrador configura una vez el secreto de Actions `DISCORD_UPDATES_WEBHOOK` en Mod-Releases. La identidad se configura en Discord. **Check Discord integration** valida el webhook con una consulta de lectura. Para las pruebas locales usa `node --test tools/discord-news.test.mjs` con Node 22 o superior, sin credenciales.

Para incluir cambios privados en la misma tarjeta, genera el bloque en el repositorio privado del mod y usa allí las funciones `cards` y `deliver` de `tools/discord-news.mjs` desde Actions con el mismo secreto. El título `## Para el staff` añade una separación visual. Omite los delimitadores en la release pública para evitar duplicados. El candado es visual y no restringe quién lee el canal de Discord.
