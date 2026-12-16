export default function Aviso({
  tipo,
  children,
}: {
  tipo: "exito" | "error" | "info";
  children: React.ReactNode;
}) {
  const estilos = {
    exito: "bg-green-50 text-green-800 border-green-200",
    error: "bg-red-50 text-red-800 border-red-200",
    info: "bg-slate-50 text-slate-700 border-slate-200",
  }[tipo];
  return (
    <div role={tipo === "error" ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm ${estilos}`}>
      {children}
    </div>
  );
}
