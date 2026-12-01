import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/site/contact-form";

afterEach(() => vi.restoreAllMocks());

async function fill() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Nome"), "Maria");
  await user.type(screen.getByLabelText(/E-mail/), "maria@empresa.com");
  await user.type(screen.getByLabelText(/Como podemos/), "Quero um projeto");
  await user.click(screen.getByRole("button", { name: /Enviar mensagem/ }));
}

describe("ContactForm", () => {
  it("envia via BFF e mostra confirmação", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ id: "1" }), { status: 201 }));
    render(<ContactForm />);
    await fill();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Mensagem recebida"));
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/proxy/leads");
    expect(JSON.parse((init as RequestInit).body as string)).toMatchObject({ name: "Maria", email: "maria@empresa.com" });
  });

  it("mostra erro da API", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: { status: 400, detail: { email: ["E-mail inválido."] } } }), { status: 400 }),
    );
    render(<ContactForm />);
    await fill();
    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail inválido.");
  });
});
