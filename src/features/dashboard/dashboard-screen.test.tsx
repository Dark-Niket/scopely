import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DashboardScreen } from "@/features/dashboard/dashboard-screen";
import { useWorkspaceStore } from "@/store/workspace";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/dashboard",
}));

beforeEach(() => {
  push.mockReset();
  useWorkspaceStore.getState().clearWorkspace();
  useWorkspaceStore.setState({ hydrated: true });
});

describe("DashboardScreen", () => {
  it("inserts an example request and updates the character counter", async () => {
    const user = userEvent.setup();
    render(<DashboardScreen />);

    const textarea = screen.getByLabelText("Client Project Request");
    expect(textarea).toHaveValue("");

    await user.click(screen.getByRole("button", { name: /Coffee Shop Website Request/i }));

    const value = (textarea as HTMLTextAreaElement).value;
    expect(value.length).toBeGreaterThan(20);
    expect(screen.getByText(new RegExp(`${value.length} / 4,000`))).toBeVisible();
    expect(screen.getByRole("button", { name: "Clear text" })).toBeVisible();
  });

  it("shows a validation error for an empty request and does not navigate", async () => {
    const user = userEvent.setup();
    render(<DashboardScreen />);

    await user.click(screen.getByRole("button", { name: /Analyse Request/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/at least 20 characters/i);
    expect(push).not.toHaveBeenCalled();
  });

  it("stores the request and navigates to the loading screen when valid", async () => {
    const user = userEvent.setup();
    render(<DashboardScreen />);

    const textarea = screen.getByLabelText("Client Project Request");
    await user.type(
      textarea,
      "Build a simple portfolio website for a photographer with a gallery and contact page.",
    );
    await user.click(screen.getByRole("button", { name: /Analyse Request/i }));

    expect(push).toHaveBeenCalledWith("/analysis/loading");
    expect(useWorkspaceStore.getState().pendingRequest).toContain("portfolio");
  });
});
