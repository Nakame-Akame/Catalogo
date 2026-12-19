"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";

const uuid = z.string().uuid();
const estadoSchema = z.enum(["pendiente", "atendida", "archivada"]);

export async function cambiarEstadoConsulta(id: string, estado: "pendiente" | "atendida" | "archivada") {
  const { supabase } = await requireUser();
  if (!uuid.safeParse(id).success || !estadoSchema.safeParse(estado).success) {
    redirect("/admin/consultas?msg=error");
  }

  const { error } = await supabase.from("consultas").update({ estado }).eq("id", id);
  if (error) {
    console.error("cambiarEstadoConsulta:", error.message);
    redirect("/admin/consultas?msg=error");
  }
  revalidatePath("/admin/consultas");
  redirect("/admin/consultas?msg=actualizada");
}

export async function eliminarConsulta(id: string) {
  const { supabase } = await requireUser();
  if (!uuid.safeParse(id).success) redirect("/admin/consultas?msg=error");

  const { error } = await supabase.from("consultas").delete().eq("id", id);
  if (error) {
    console.error("eliminarConsulta:", error.message);
    redirect("/admin/consultas?msg=error");
  }
  revalidatePath("/admin/consultas");
  redirect("/admin/consultas?msg=eliminada");
}
