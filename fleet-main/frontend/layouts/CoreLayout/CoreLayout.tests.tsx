import { screen } from "@testing-library/react";
import React from "react";

import createMockConfig from "__mocks__/configMock";
import createMockUser from "__mocks__/userMock";
import { createCustomRenderer, createMockRouter } from "test/test-utils";

import CoreLayout from "./CoreLayout";

jest.mock("components/CommandPalette", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("components/top_nav/SiteHeader", () => ({
  __esModule: true,
  default: () => <header className="site-header-container" />,
}));
jest.mock("components/top_nav/SiteTopNav", () => ({
  __esModule: true,
  default: () => <div data-testid="sidebar-navigation" />,
}));
jest.mock("layouts/UnsupportedScreenSize", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("layouts/UnsupportedScreenSize/helpers", () => ({
  __esModule: true,
  default: () => false,
}));

describe("CoreLayout", () => {
  it("places the branded header above vertical navigation and page content", () => {
    const render = createCustomRenderer({
      context: {
        app: {
          config: createMockConfig(),
          currentUser: createMockUser(),
        },
      },
    });

    const { container } = render(
      <CoreLayout
        router={createMockRouter()}
        location={{ pathname: "/dashboard", search: "", query: {} }}
      >
        <div>dashboard content</div>
      </CoreLayout>
    );

    const appShell = container.querySelector(".app-wrap");
    const header = appShell?.querySelector(".site-header-container");
    const contentLayout = appShell?.querySelector(".app-content-layout");
    const sidebar = contentLayout?.querySelector(".site-sidebar-container");
    const main = contentLayout?.querySelector("main.core-wrapper");

    expect(header).toBeInTheDocument();
    expect(sidebar).toBeInTheDocument();
    expect(screen.getByTestId("sidebar-navigation")).toBeInTheDocument();
    expect(main?.contains(screen.getByText("dashboard content"))).toBe(true);
    expect(container.querySelector(".site-nav-container")).toBeNull();
  });
});
