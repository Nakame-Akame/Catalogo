export const CATEGORIAS = ["Inventario", "OCR", "ERP", "Facturación", "Otro"] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export type Sistema = {
  id: string;
  slug: string;
  nombre: string;
  categoria: Categoria;
  resumen: string;
  descripcion: string;
  funciones: string[];
  imagen_portada: string | null;
  galeria: string[];
  video_url: string | null;
  demo_url: string | null;
  publicado: boolean;
  created_by: string | null;
  created_at: string;
};

export type Consulta = {
  id: string;
  sistema_id: string | null;
  nombre: string;
  empresa: string | null;
  telefono: string;
  mensaje: string;
  estado: "pendiente" | "atendida" | "archivada";
  created_at: string;
  sistemas: { nombre: string; slug: string } | null;
};
