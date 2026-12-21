import classNames from "classnames";
import React, { useContext } from "react";
import { InjectedRouter } from "react-router";

import CommandPalette from "components/CommandPalette";
import SiteHeader from "components/top_nav/SiteHeader";
import SiteTopNav from "components/top_nav/SiteTopNav";
import { AppContext } from "context/app";
import UnsupportedScreenSize from "layouts/UnsupportedScreenSize";
import shouldShowUnsupportedScreen from "layouts/UnsupportedScreenSize/helpers";
import paths from "router/paths";
import { QueryParams } from "utilities/url";

interface ICoreLayoutProps {
  children: React.ReactNode;
  router: InjectedRouter; // v3
  // TODO: standardize typing and usage of location across app components
  location: {
    pathname: string;
    search: string;
    hash?: string;
    query: QueryParams;
  };
}

const CoreLayout = ({ children, router, location }: ICoreLayoutProps) => {
  const { config, currentUser } = useContext(AppContext);

  const onLogoutUser = async () => {
    const { LOGOUT } = paths;
    router.push(LOGOUT);
  };

  const onUserMenuItemClick = (path: string) => {
    router.push(path);
  };

  if (!currentUser || !config) {
    return null;
  }

  const coreWrapperClassnames = classNames("core-wrapper", {
    "low-width-supported": !shouldShowUnsupportedScreen(location.pathname),
  });

  return (
    <div className="app-wrap">
      <CommandPalette />
      {shouldShowUnsupportedScreen(location.pathname) && (
        <UnsupportedScreenSize />
      )}
      <SiteHeader
        config={config}
        currentUser={currentUser}
        onLogoutUser={onLogoutUser}
        onUserMenuItemClick={onUserMenuItemClick}
      />
      <div className="app-content-layout">
        <nav className="site-sidebar-container" aria-label="Primary navigation">
          <SiteTopNav
            currentUser={currentUser}
            location={location}
          />
        </nav>
        <main className={coreWrapperClassnames}>{children}</main>
      </div>
    </div>
  );
};

export default CoreLayout;
