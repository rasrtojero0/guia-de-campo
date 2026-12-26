# Guía de campo para inspectores: puesta en marcha

## 1. Supabase
1. Creá un proyecto **nuevo** (no uses el de histórico, así los usuarios no se mezclan).
2. SQL Editor: pegá y ejecutá `base-de-datos.sql`, una sola vez, después `novedades.sql` y por último `metricas.sql`.
3. Authentication > Sign In / Providers > Email: desactivá **Confirm email**. El control de acceso lo hacés vos, habilitando a cada usuario.
4. Copiá la URL del proyecto y la clave **pública** (publishable o anon) en `config.js`. Nunca la secreta (secret o service_role).

## 2. GitHub
1. Creá un repositorio nuevo, por ejemplo `guia-inspectores`.
2. Subí todos los archivos. No hay subcarpetas: podés seleccionarlos todos juntos.
3. Settings > Pages: publicá desde la rama principal.
4. En Supabase > Authentication > URL Configuration, poné la dirección de la página en **Site URL** y agregala, terminada en `**`, en **Redirect URLs**.

Los archivos `.sql` y este instructivo no hace falta subirlos.

## 3. Primer administrador
1. Abrí la guía, entrá en **Consultas** y creá tu usuario.
2. En `primer-admin.sql` poné tu correo y ejecutalo en el SQL Editor.
3. Entrá a `admin.html` y tocá **Cargar contenido**.

## Uso diario
- Inspectores: crean su usuario en la guía. Vos los habilitás en **Usuarios**.
- Edición: lo que guardás en el panel se ve en la guía, sin tocar GitHub.
- **Novedades:** el supervisor envía el mensaje desde el panel y ve quién lo leyó y cuándo. El aviso aparece al abrir la guía con el usuario ingresado; no es una notificación del teléfono.
- **Métricas:** al responder una consulta elegís tema y motivo. Con eso se arma la solapa y los informes en PDF y Excel, sin nombres de inspectores.
- Las calculadoras, las categorías y la lista de defectos NAG 226 se cambian en los archivos, no en el panel.
- Si cambiás archivos en GitHub, subí el número de `V` en `sw.js`.

## Contraseñas olvidadas
El correo incluido en Supabase es solo para pruebas y no llega a cualquier destinatario. Para usar "Olvidé mi contraseña" con todo el equipo, configurá un servidor SMTP propio en Authentication. Mientras tanto, cambiala desde el SQL Editor:

    update auth.users
    set encrypted_password = extensions.crypt('ClaveNueva123', extensions.gen_salt('bf'))
    where email = 'inspector@ejemplo.com';

## Tené en cuenta
- La guía, sus imágenes y las fotos que subas son públicas para quien tenga el enlace. Las consultas y los usuarios, no.
- El plan gratuito de Supabase pausa los proyectos sin actividad. Si pasa, la guía sigue abriendo, pero no se pueden enviar consultas hasta reactivarlo.
