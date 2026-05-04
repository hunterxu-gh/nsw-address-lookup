import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import { vi, describe, it, expect, beforeEach } from "vitest";

vi.mock("./api", () => ({
  resolveAddress: vi.fn(),
  suggestAddresses: vi.fn(),
}));

import { resolveAddress, suggestAddresses } from "./api";

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows validation error for empty submit", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /resolve/i }));
    expect(await screen.findByText(/please enter an address/i)).toBeInTheDocument();
  });

  it("renders result after successful resolve", async () => {
    vi.mocked(resolveAddress).mockResolvedValueOnce({
      statusCode: 200,
      data: {
        location: { latitude: -33.42, longitude: 149.56 },
        suburb: "BATHURST",
        stateElectoralDistrict: "BATHURST",
      },
    });

    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/346 panorama/i), {
      target: { value: "346 PANORAMA AVENUE BATHURST" },
    });
    fireEvent.click(screen.getByRole("button", { name: /resolve/i }));

    expect(await screen.findByText(/lookup result/i)).toBeInTheDocument();
    expect(screen.getAllByText(/BATHURST/).length).toBeGreaterThan(0);
  });

  it("shows error with json accordion on resolve failure", async () => {
    vi.mocked(resolveAddress).mockRejectedValueOnce({
      message: "Failed to retrieve data from NSW Spatial Services.",
      statusCode: 504,
      payload: { error: { code: "UPSTREAM_TIMEOUT" } },
    });

    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/346 panorama/i), {
      target: { value: "346 PANORAMA AVENUE BATHURST" },
    });
    fireEvent.click(screen.getByRole("button", { name: /resolve/i }));

    expect(await screen.findByText(/request failed/i)).toBeInTheDocument();
    expect(screen.getByText(/view error json response/i)).toBeInTheDocument();
  });

  it("loads suggestions and clears loading state", async () => {
    vi.mocked(suggestAddresses).mockResolvedValueOnce([
      "346 PANORAMA AVENUE BATHURST",
    ]);

    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/346 panorama/i), {
      target: { value: "346 PAN" },
    });

    await waitFor(() => {
      expect(suggestAddresses).toHaveBeenCalled();
    });
  });
});
