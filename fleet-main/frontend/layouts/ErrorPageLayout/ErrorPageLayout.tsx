import React, { useContext } from "react";
import { InjectedRouter } from "react-router";

import LogoOnlyNav from "components/top_nav/LogoOnlyNav";
import SiteHeader from "components/top_nav/SiteHeader";
import SiteTopNav from "components/top_nav/SiteTopNav";
import { AppContext } from "context/app";
import paths from "router/paths";
import { QueryParams } from "utilities/url";

interface IErrorPageLayoutProps {
  children: React.ReactNode;
  router: InjectedRouter;
  location?: {
    pathname: string;
    search?: string;
    hash?: string;
    query: QueryParams;
  };
}

// Location is only used for nav active-link highlighting, which is irrelevant
// here, so an empty fallback is safe when no location is passed.
const FALLBACK_LOCATION = { pathname: "", query: {} };

const ErrorPageLayout = ({
  children,
  router,
  location,
}: IErrorPageLayoutProps) => {
  const { config, currentUser } = useContext(AppContext);

  const onLogoutUser = async () => {
    router.push(paths.LOGOUT);
  };

  const onUserMenuItemClick = (path: string) => {
    router.push(path);
  };

  const renderNav = () => {
    if (currentUser && config) {
      return (
        <>
          <SiteHeader
            config={config}
            currentUser={currentUser}
            onLogoutUser={onLogoutUser}
            onUserMenuItemClick={onUserMenuItemClick}
          />
          <div className="app-content-layout">
            <nav
              className="site-sidebar-container"
              aria-label="Primary navigation"
            >
              <SiteTopNav
                currentUser={currentUser}
                location={location ?? FALLBACK_LOCATION}
              />
            </nav>
            <div className="error-page">{children}</div>
          </div>
        </>
      );
    }

    return (
      <>
        <header className="site-header-container site-header-container--logo-only">
          <LogoOnlyNav to={paths.ROOT} />
        </header>
        <div className="error-page">{children}</div>
      </>
    );
  };

  return (
    <div className="app-wrap">{renderNav()}</div>
  );
};

export default ErrorPageLayout;
