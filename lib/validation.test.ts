import { describe, expect, it } from "vitest";
import { consultaSchema } from "./validation";

describe("consultaSchema", () => {
  it("acepta una consulta válida", () => {
    const resultado = consultaSchema.safeParse({
      nombre: "Ana Pérez",
      empresa: "",
      telefono: "+51 999 999 999",
      mensaje: "Necesito información sobre el sistema.",
      sistema_id: "",
    });
    expect(resultado.success).toBe(true);
  });

  it("rechaza teléfonos con caracteres no permitidos", () => {
    const resultado = consultaSchema.safeParse({
      nombre: "Ana Pérez",
      empresa: null,
      telefono: "999 999 999@",
      mensaje: "Necesito información sobre el sistema.",
      sistema_id: "",
    });
    expect(resultado.success).toBe(false);
  });
});
