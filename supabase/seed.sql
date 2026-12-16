-- Opcional: 4 fichas de ejemplo en BORRADOR (no se ven en el sitio público hasta que las publiques).
insert into public.sistemas (slug, nombre, categoria, resumen, descripcion, funciones, publicado) values
  ('sistema-de-inventario', 'Sistema de Inventario', 'Inventario',
   'Controla tu stock y evita quedarte sin productos.',
   'Registra entradas y salidas, recibe alertas y consulta reportes en tiempo real.',
   array['Entradas y salidas', 'Alertas de stock mínimo', 'Reportes'], false),
  ('sistema-ocr', 'Sistema OCR', 'OCR',
   'Convierte documentos escaneados en datos editables.',
   'Lee facturas y documentos y extrae los datos para exportarlos a Excel.',
   array['Lectura de facturas', 'Extracción de datos', 'Exportación a Excel'], false),
  ('sistema-erp', 'Sistema ERP', 'ERP',
   'Une las áreas de tu negocio en un solo lugar.',
   'Ventas, compras, usuarios con roles y un panel de indicadores.',
   array['Ventas y compras', 'Usuarios y roles', 'Panel de indicadores'], false),
  ('sistema-de-facturacion', 'Sistema de Facturación', 'Facturación',
   'Emite y organiza tus comprobantes de venta.',
   'Boletas y facturas, registro de clientes e historial de ventas.',
   array['Boletas y facturas', 'Registro de clientes', 'Historial de ventas'], false)
on conflict (slug) do nothing;
