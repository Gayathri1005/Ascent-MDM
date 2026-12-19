import { screen, within } from "@testing-library/react";
import React from "react";

import createMockConfig from "__mocks__/configMock";
import createMockUser from "__mocks__/userMock";
import PATHS from "router/paths";
import { createCustomRenderer, createMockRouter } from "test/test-utils";

import CoreLayout from "./CoreLayout";

jest.mock("react-router", () => ({
  Link: ({
    to,
    children,
    ...props
  }: {
    to: string;
    children: React.ReactNode;
  } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

describe("CoreLayout", () => {
  it("renders the profile menu in the header and preserves its actions", async () => {
    const currentUser = createMockUser();
    const router = createMockRouter();
    const render = createCustomRenderer({
      context: {
        app: {
          config: createMockConfig(),
          currentUser,
          isGlobalAdmin: true,
        },
      },
    });

    const { user } = render(
      <CoreLayout
        router={router}
        location={{ pathname: "/dashboard", search: "", query: {} }}
      >
        <div>Page content</div>
      </CoreLayout>
    );

    const header = screen.getByRole("banner");
    const navigation = screen.getByRole("navigation");
    const userMenu = screen.getByTestId("user-menu");

    expect(header).toContainElement(userMenu);
    expect(
      within(navigation).queryByTestId("user-menu")
    ).not.toBeInTheDocument();

    await user.click(screen.getByTestId("user-avatar"));

    expect(
      screen.getByRole("menuitem", { name: /my account/i })
    ).toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: /sign out/i }));
    expect(router.push).toHaveBeenCalledWith(PATHS.LOGOUT);
  });
});
