import type { ReactNode } from "react";

export const estiloCampo =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 disabled:bg-slate-100";

export default function Campo({
  etiqueta,
  ayuda,
  errores,
  htmlFor,
  children,
}: {
  etiqueta: string;
  ayuda?: string;
  errores?: string[];
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {etiqueta}
      </label>
      {children}
      {ayuda && !errores?.length && <p className="mt-1 text-xs text-slate-500">{ayuda}</p>}
      {errores?.map((e) => (
        <p key={e} id={`${htmlFor}-error`} role="alert" className="mt-1 text-sm text-red-700">
          {e}
        </p>
      ))}
    </div>
  );
}
