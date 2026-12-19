import { describe, expect, it } from "vitest";
import { slugify, SLUG_REGEX } from "./slug";

describe("slugify", () => {
  it("normaliza texto con acentos y caracteres especiales", () => {
    expect(slugify("Sistema de Órdenes & Ventas")).toBe("sistema-de-ordenes-ventas");
  });

  it("limita el resultado a 80 caracteres", () => {
    expect(slugify("a".repeat(100)).length).toBe(80);
  });

  it("valida únicamente slugs seguros", () => {
    expect(SLUG_REGEX.test("inventario-erp")).toBe(true);
    expect(SLUG_REGEX.test("Inventario ERP")).toBe(false);
  });
});
