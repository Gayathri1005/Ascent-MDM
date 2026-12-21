import { act, screen } from "@testing-library/react";
import React from "react";

import createMockConfig from "__mocks__/configMock";
import createMockUser from "__mocks__/userMock";
import { createCustomRenderer } from "test/test-utils";
import { setThemeMode } from "utilities/theme";

import SiteHeader from ".";

jest.mock("react-router", () => ({
  Link: ({
    to,
    children,
  }: {
    to: string;
    children: React.ReactNode;
  }) => <a href={to}>{children}</a>,
}));

describe("SiteHeader", () => {
  beforeEach(() => {
    document.body.className = "";
    localStorage.clear();
  });

  it("keeps the organization branding and profile menu in the header", () => {
    const config = createMockConfig();
    config.org_info.org_logo_url_light_mode = "/ascent-light.svg";
    config.org_info.org_logo_url_dark_mode = "/ascent-dark.svg";

    const render = createCustomRenderer();
    render(
      <SiteHeader
        config={config}
        currentUser={createMockUser()}
        onLogoutUser={jest.fn()}
        onUserMenuItemClick={jest.fn()}
      />
    );

    const header = screen.getByRole("banner");
    expect(header).toContainElement(screen.getByText("AZCENTRIX"));
    expect(screen.getByRole("link", { name: /AZCENTRIX/i })).toHaveAttribute(
      "href",
      "/dashboard"
    );
    const logos = screen.getAllByAltText("Organization Logo");
    expect(logos).toHaveLength(2);
    expect(logos[0]).toHaveAttribute("src", "/ascent-light.svg");
    expect(logos[1]).toHaveAttribute("src", "/ascent-dark.svg");
    expect(screen.getByTestId("user-menu")).toBeInTheDocument();

    act(() => {
      setThemeMode("dark");
    });

    expect(document.body.classList.contains("dark-mode")).toBe(true);
  });
});
