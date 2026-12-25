-- Ejecutar DESPUÉS de registrarte en la guía. Cambiá el correo por el tuyo.
update public.guia_perfiles set rol='admin', activo=true where email='TU-CORREO@ejemplo.com';
select nombre,email,rol,activo from public.guia_perfiles;
