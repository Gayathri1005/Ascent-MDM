import classnames from "classnames";
import React, { useContext } from "react";
import { Link } from "react-router";

import Icon from "components/Icon";
import LinkWithContext from "components/LinkWithContext";
import { AppContext } from "context/app";
import { API_ALL_TEAMS_ID, APP_CONTEXT_ALL_TEAMS_ID } from "interfaces/team";
import { IUser } from "interfaces/user";
import { getPathWithQueryParams, QueryParams } from "utilities/url";

import getNavItems, { INavItem } from "./navItems";

interface ISiteTopNavProps {
  currentUser: IUser;
  location: {
    pathname: string;
    query: QueryParams;
  };
}

const REGEX_DETAIL_PAGES = {
  // Not numeric-only: an invalid ID (e.g. /hosts/abc) still renders under host details as a 404
  HOST_DETAILS: /\/hosts\/(?!manage(?:\/|$))[^/]+/i,
  LABEL_EDIT: /\/labels\/\d+/i,
  LABEL_NEW: /\/labels\/new/i,
  QUERIES_EDIT: /\/queries\/\d+/i,
  QUERIES_NEW: /\/queries\/new/i,
  POLICY_EDIT: /\/policies\/\d+/i,
  POLICY_NEW: /\/policies\/new/i,
  SOFTWARE_TITLES_DETAILS: /\/software\/titles\/\d+/i,
  SOFTWARE_VERSIONS_DETAILS: /\/software\/versions\/\d+/i,
};

const REGEX_GLOBAL_PAGES = {
  ORGANIZATION: /\/settings\/organization/i,
  USERS: /\/settings\/users/i,
  INTEGRATIONS: /\/settings\/integrations/i,
  TEAMS: /\/settings\/teams$/i, // Note: we want this to only match if it is the end of the path
  PROFILE: /\/profile/i,
};

const testDetailPage = (path: string, re: RegExp) => {
  if (re === REGEX_DETAIL_PAGES.LABEL_EDIT) {
    // we want to match "/labels/10" but not "/hosts/manage/labels/10"
    return path.match(re) && !path.match(/\/hosts\/manage\/labels\/\d+/); // we're using this approach because some browsers don't support regexp negative lookbehind
  }
  return path.match(re);
};

const isDetailPage = (path: string) => {
  return Object.values(REGEX_DETAIL_PAGES).some((re) =>
    testDetailPage(path, re)
  );
};

const isGlobalPage = (path: string) => {
  return Object.values(REGEX_GLOBAL_PAGES).some((re) => path.match(re));
};

const SiteTopNav = ({
  currentUser,
  location: { pathname: currentPath, query },
}: ISiteTopNavProps): JSX.Element => {
  const {
    currentTeam,
    isAnyTeamAdmin,
    isGlobalAdmin,
    isGlobalMaintainer,
    isAnyTeamMaintainer,
    isGlobalTechnician,
    isAnyTeamTechnician,
    isNoAccess,
  } = useContext(AppContext);

  const isActiveDetailPage = isDetailPage(currentPath);
  const isActiveGlobalPage = isGlobalPage(currentPath);

  const currentQueryParams = { ...query };
  if (isActiveGlobalPage || isActiveDetailPage) {
    // detail pages (e.g., host details) and some manage pages (e.g., queries) aren't guaranteed to
    // have a fleet_id in the URL that we can simply append to the top nav links so instead we need grab the team
    // id from context
    currentQueryParams.fleet_id =
      currentTeam?.id === APP_CONTEXT_ALL_TEAMS_ID
        ? API_ALL_TEAMS_ID
        : currentTeam?.id;
  }

  const renderNavItem = (navItem: INavItem) => {
    const { name, iconName, withParams } = navItem;
    const active = navItem.location.regex.test(currentPath);

    const navItemBaseClass = "site-sidebar-item";

    const navItemClasses = classnames(`${navItemBaseClass}`, {
      [`${navItemBaseClass}--active`]: active,
    });

    const navItemContent = (
      <>
        <Icon
          name={iconName}
          color="site-nav-icon"
          size="large"
          className={`${navItemBaseClass}__icon`}
        />
        <span className={`${navItemBaseClass}__name`} data-text={name}>
          {name}
        </span>
      </>
    );

    if (active && !isActiveDetailPage) {
      let path = navItem.alwaysToPathname
        ? navItem.location.pathname
        : currentPath;

      if (currentQueryParams.fleet_id !== API_ALL_TEAMS_ID) {
        path = getPathWithQueryParams(path, {
          fleet_id: currentQueryParams.fleet_id,
        });
      }

      // Clicking an active link returns user to default page
      // Resetting all filters except team ID
      // TODO: Find best pattern(one that doesn't dispatch a
      // replace to the same url, which triggers a re-render)
      return (
        <li className={navItemClasses} key={`nav-item-${name}`}>
          <Link to={path} className={`${navItemBaseClass}__link`}>
            {navItemContent}
          </Link>
        </li>
      );
    }

    return (
      <li className={navItemClasses} key={`nav-item-${name}`}>
        {withParams ? (
          <LinkWithContext
            className={`${navItemBaseClass}__link`}
            withParams={withParams}
            currentQueryParams={{ fleet_id: currentQueryParams.fleet_id }}
            to={navItem.location.pathname}
          >
            {navItemContent}
          </LinkWithContext>
        ) : (
          <Link
            className={`${navItemBaseClass}__link`}
            to={navItem.location.pathname}
          >
            {navItemContent}
          </Link>
        )}
      </li>
    );
  };

  const userNavItems = getNavItems(
    currentUser,
    isGlobalAdmin,
    isAnyTeamAdmin,
    isAnyTeamMaintainer,
    isGlobalMaintainer,
    isNoAccess,
    isGlobalTechnician,
    isAnyTeamTechnician
  );

  return (
    <ul className="site-sidebar-nav">
      {userNavItems.map((navItem) => renderNavItem(navItem))}
    </ul>
  );
};

export default SiteTopNav;
