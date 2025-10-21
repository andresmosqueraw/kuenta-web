# Instrucciones para Aplicar Migración en Supabase

## Problema
El campo `table_id` en la tabla `sales` sigue siendo de tipo UUID en Supabase, aunque la migración local se aplicó correctamente.

## Solución
Necesitas aplicar la siguiente migración directamente en Supabase:

### Paso 1: Ir al SQL Editor de Supabase
1. Ve a tu proyecto de Supabase: https://supabase.com/dashboard
2. Selecciona tu proyecto
3. Ve a "SQL Editor" en el menú lateral

### Paso 2: Ejecutar la Migración
Ejecuta los siguientes comandos SQL en el SQL Editor:

```sql
-- Paso 1: Eliminar la restricción de clave foránea
ALTER TABLE "sales" DROP CONSTRAINT IF EXISTS "sales_table_id_tables_id_fk";

-- Paso 2: Cambiar el tipo de columna
ALTER TABLE "sales" ALTER COLUMN "table_id" SET DATA TYPE varchar(100);
```

### Paso 3: Verificar la Migración
Después de ejecutar los comandos, puedes verificar que funcionó ejecutando:

```sql
-- Verificar el esquema de la tabla
SELECT column_name, data_type, character_maximum_length
FROM information_schema.columns
WHERE table_name = 'sales' AND column_name = 'table_id';
```

Deberías ver que `data_type` es `character varying` y `character_maximum_length` es `100`.

### Paso 4: Probar la Aplicación
Una vez aplicada la migración, prueba el procesamiento de pagos en la aplicación. Debería funcionar sin errores.

## Nota
Esta migración es necesaria porque:
1. La migración local solo afecta la base de datos local (PGLite)
2. Supabase tiene su propia base de datos que necesita ser actualizada manualmente
3. El campo `table_id` necesita cambiar de UUID a VARCHAR para aceptar strings como "1_6"
