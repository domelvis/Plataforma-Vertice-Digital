import { describe, expect, it } from "vitest";
import { errorMessage } from "@/lib/client";
import { BadPathError, buildUpstreamUrl, isSameOrigin } from "@/lib/proxy";
import { cn, formatCurrency, formatDate, initials } from "@/lib/utils";

describe("buildUpstreamUrl", () => {
  it("monta URL com barra final e query", () => {
    expect(buildUpstreamUrl("http://api:8000/", ["leads", "abc"], "?page=2")).toBe("http://api:8000/api/v1/leads/abc/?page=2");
  });
  it.each([[[".."]], [["leads", ".."]], [["a/b"]], [[""]], [[]]])("rejeita caminho suspeito %j", (segs) => {
    expect(() => buildUpstreamUrl("http://api", segs as string[])).toThrow(BadPathError);
  });
});

describe("isSameOrigin", () => {
  it("aceita mesma origem e ausência de Origin", () => {
    expect(isSameOrigin("http://localhost:3000", "localhost:3000")).toBe(true);
    expect(isSameOrigin(null, "x")).toBe(true);
  });
  it("rejeita origem diferente ou inválida", () => {
    expect(isSameOrigin("http://evil.com", "localhost:3000")).toBe(false);
    expect(isSameOrigin("lixo", "localhost:3000")).toBe(false);
  });
});

describe("errorMessage", () => {
  it("extrai erro de campo e detail", () => {
    expect(errorMessage({ error: { detail: { email: ["Inválido"] } } })).toBe("Inválido");
    expect(errorMessage({ error: { detail: "Falhou" } })).toBe("Falhou");
    expect(errorMessage(null)).toMatch(/Não foi possível/);
  });
});

describe("utils", () => {
  it("formata", () => {
    expect(cn("a", false && "b", "c")).toBe("a c");
    expect(formatDate(null)).toBe("—");
    expect(formatCurrency("85000")).toContain("85.000");
    expect(initials("Ana Maria Souza")).toBe("AM");
  });
});
