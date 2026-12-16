import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import type { Sistema } from "@/lib/types";
import Aviso from "@/components/Aviso";
import SistemaForm from "../../SistemaForm";

export const metadata: Metadata = { title: "Editar sistema" };

export default async function EditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("sistemas").select("*").eq("id", id).maybeSingle();

  if (error) return <Aviso tipo="error">No se pudo cargar el sistema. Inténtalo de nuevo.</Aviso>;
  if (!data) notFound();

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Editar: {(data as Sistema).nombre}</h1>
      <SistemaForm sistema={data as Sistema} />
    </>
  );
}
