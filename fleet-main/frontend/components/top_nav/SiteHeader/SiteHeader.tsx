import React, { useContext } from "react";
import { Link } from "react-router";

import CustomLink from "components/CustomLink";
import Icon from "components/Icon";
// @ts-ignore
import OrgLogoIcon from "components/icons/OrgLogoIcon";
import TooltipWrapper from "components/TooltipWrapper";
import UserMenu from "components/top_nav/UserMenu";
import { AppContext } from "context/app";
import { IConfig } from "interfaces/config";
import { IUser } from "interfaces/user";
import PATHS from "router/paths";
import { LEARN_MORE_ABOUT_BASE_LINK } from "utilities/constants";

interface ISiteHeaderProps {
  config: IConfig;
  currentUser: IUser;
  onLogoutUser: () => void;
  onUserMenuItemClick: (path: string) => void;
}

const GitOpsModeIndicator = ({
  isGlobalAdmin,
}: {
  isGlobalAdmin?: boolean;
}) => {
  const baseClass = "gitops-mode-indicator";
  const tipContent = (
    <>
      Items managed in YAML are read-only.
      <br />
      <CustomLink
        newTab
        text="Learn more"
        variant="tooltip-link"
        url={`${LEARN_MORE_ABOUT_BASE_LINK}/ui-gitops-mode`}
      />
    </>
  );
  const content = (
    <div className={`${baseClass}__content`}>
      <Icon name="gitops-mode" />
      GitOps mode
    </div>
  );

  return (
    <TooltipWrapper
      position="bottom"
      underline={false}
      showArrow
      tipContent={tipContent}
      tipOffset={2}
    >
      {isGlobalAdmin ? (
        <Link
          className={`${baseClass}__link`}
          to={PATHS.ADMIN_INTEGRATIONS_CHANGE_MANAGEMENT}
        >
          {content}
        </Link>
      ) : (
        content
      )}
    </TooltipWrapper>
  );
};

const SiteHeader = ({
  config,
  currentUser,
  onLogoutUser,
  onUserMenuItemClick,
}: ISiteHeaderProps): JSX.Element => {
  const { currentTeam, isAnyTeamAdmin, isGlobalAdmin } =
    useContext(AppContext);

  return (
    <header className="site-header-container">
      <Link className="site-header__brand" to={PATHS.DASHBOARD}>
        <span className="site-header__logos">
          <OrgLogoIcon
            className="site-header__logo site-header__logo--light"
            src={config.org_info.org_logo_url_light_mode}
          />
          <OrgLogoIcon
            className="site-header__logo site-header__logo--dark"
            src={
              config.org_info.org_logo_url_dark_mode ||
              config.org_info.org_logo_url_light_mode
            }
          />
        </span>
        <span className="site-header__name">AZCENTRIX</span>
      </Link>
      <div className="site-header__actions">
        {config.gitops.gitops_mode_enabled && (
          <GitOpsModeIndicator isGlobalAdmin={isGlobalAdmin} />
        )}
        <UserMenu
          onLogout={onLogoutUser}
          onUserMenuItemClick={onUserMenuItemClick}
          currentUser={currentUser}
          currentTeam={currentTeam}
          isAnyTeamAdmin={isAnyTeamAdmin}
          isGlobalAdmin={isGlobalAdmin}
        />
      </div>
    </header>
  );
};

export default SiteHeader;
