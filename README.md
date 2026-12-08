# Catálogo de Sistemas

Web que muestra los sistemas ofrecidos y recibe consultas. No contiene el código de esos sistemas.

## Ejecutar
```bash
npm install
npm run dev
```

## Configurar
- `src/data/config.js`: marca y número de WhatsApp
- `src/data/sistemas.js`: fichas de los sistemas

## Consultas (Supabase)
1. Ejecuta `supabase/consultas.sql` en el SQL Editor.
2. Copia `.env.example` como `.env` y completa la URL y la clave pública.
3. Reinicia `npm run dev`. Las consultas se ven en Table Editor > consultas.
