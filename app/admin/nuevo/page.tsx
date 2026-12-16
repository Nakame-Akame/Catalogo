import type { Metadata } from "next";
import SistemaForm from "../SistemaForm";

export const metadata: Metadata = { title: "Nuevo sistema" };

export default function NuevoPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Nuevo sistema</h1>
      <SistemaForm />
    </>
  );
}
