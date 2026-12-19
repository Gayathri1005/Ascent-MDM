import classNames from "classnames";
import React, { useContext, useEffect, useState } from "react";
import { InjectedRouter, Link } from "react-router";

import CommandPalette from "components/CommandPalette";
// @ts-ignore
import OrgLogoIcon from "components/icons/OrgLogoIcon";
import SiteTopNav from "components/top_nav/SiteTopNav";
import UserMenu from "components/top_nav/UserMenu";
import { AppContext } from "context/app";
import UnsupportedScreenSize from "layouts/UnsupportedScreenSize";
import shouldShowUnsupportedScreen from "layouts/UnsupportedScreenSize/helpers";
import paths from "router/paths";
import { isDarkMode } from "utilities/theme";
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
  const {
    config,
    currentUser,
    currentTeam,
    isAnyTeamAdmin,
    isGlobalAdmin,
  } = useContext(AppContext);
  const [darkMode, setDarkMode] = useState(() => isDarkMode());

  useEffect(() => {
    const onThemeChange = (e: Event) => {
      setDarkMode((e as CustomEvent).detail.dark);
    };
    window.addEventListener("fleet-theme-change", onThemeChange);
    return () =>
      window.removeEventListener("fleet-theme-change", onThemeChange);
  }, []);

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
  const orgLogoURL = darkMode
    ? config.org_info.org_logo_url_dark_mode
    : config.org_info.org_logo_url_light_mode;

  return (
    <div className="app-wrap core-layout">
      <CommandPalette />
      {shouldShowUnsupportedScreen(location.pathname) && (
        <UnsupportedScreenSize />
      )}
      <header className="core-layout__header">
        <Link
          aria-label="Dashboard"
          className="core-layout__brand-link"
          to={paths.DASHBOARD}
        >
          <OrgLogoIcon className="core-layout__logo" src={orgLogoURL} />
          <span className="core-layout__brand">AZCENTRIX</span>
        </Link>
        <div className="core-layout__header-user-menu">
          <UserMenu
            onLogout={onLogoutUser}
            onUserMenuItemClick={onUserMenuItemClick}
            currentUser={currentUser}
            currentTeam={currentTeam}
            isAnyTeamAdmin={isAnyTeamAdmin}
            isGlobalAdmin={isGlobalAdmin}
            alignMenuRight
          />
        </div>
      </header>
      <div className="core-layout__body">
        <nav className="site-nav-container">
          <SiteTopNav
            config={config}
            currentUser={currentUser}
            location={location}
            onLogoutUser={onLogoutUser}
            onUserMenuItemClick={onUserMenuItemClick}
            showUserMenu={false}
          />
        </nav>
        <div className={coreWrapperClassnames}>{children}</div>
      </div>
    </div>
  );
};

export default CoreLayout;
