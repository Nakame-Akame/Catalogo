import { describe, expect, it } from "vitest";
import { embedDeVideo } from "./video";

describe("embedDeVideo", () => {
  it("convierte enlaces válidos de YouTube", () => {
    expect(embedDeVideo("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
  });

  it("convierte enlaces válidos de Vimeo", () => {
    expect(embedDeVideo("https://vimeo.com/123456")).toBe(
      "https://player.vimeo.com/video/123456",
    );
  });

  it("rechaza host falsos, HTTP y enlaces inválidos", () => {
    expect(embedDeVideo("http://youtu.be/dQw4w9WgXcQ")).toBeNull();
    expect(embedDeVideo("https://youtu.be.ejemplo.com/dQw4w9WgXcQ")).toBeNull();
    expect(embedDeVideo("no es una url")).toBeNull();
  });
});
