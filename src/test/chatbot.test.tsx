import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ChatBot from "@/components/site/ChatBot";

describe("chat assistant widget", () => {
  it("opens, sends a question and answers locally when the API is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(
      <MemoryRouter>
        <ChatBot />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByLabelText("Open PESPL assistant"));
    expect(screen.getByRole("dialog", { name: "PESPL assistant" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "25 KLD module" } });
    fireEvent.click(screen.getByLabelText("Send message"));
    await waitFor(() => expect(screen.getAllByText(/PESPLBIO-25/).length).toBeGreaterThan(0));
    vi.unstubAllGlobals();
  });

  it("uses the AI reply when the API returns one", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ mode: "llm", reply: "Hello from the model" }) }),
    );
    render(
      <MemoryRouter>
        <ChatBot />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByLabelText("Open PESPL assistant"));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "tell me about biodrum" } });
    fireEvent.click(screen.getByLabelText("Send message"));
    await waitFor(() => expect(screen.getByText("Hello from the model")).toBeInTheDocument());
    vi.unstubAllGlobals();
  });
});
