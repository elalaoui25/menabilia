import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { MODULES, hasModuleAccess } from "../modules";
import { Logo } from "../components/Logo";
import {
  MODULE_ICONS,
  IconDashboard,
  IconPersonnel,
  IconHome,
  IconChevronRight,
  IconMenu,
  IconSearch,
  IconExpand,
  IconGlobe,
  IconBell,
  IconMail,
} from "../components/icons";

const DASHBOARD_ITEM = { key: "dashboard", label: "Tableau de bord", path: "/dashboard" };
const PERSONNEL_ITEM = { key: "personnel", label: "Gestion du personnel", path: "/personnel" };

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const accessibleModules = MODULES.filter((m) => hasModuleAccess(user, m.key));
  const canSeePersonnel = hasModuleAccess(user, "USINE");
  const currentModule = location.pathname.startsWith(DASHBOARD_ITEM.path)
    ? DASHBOARD_ITEM
    : location.pathname.startsWith(PERSONNEL_ITEM.path)
      ? PERSONNEL_ITEM
      : MODULES.find((m) => location.pathname.startsWith(m.path));
  const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <button className="topbar-icon-btn" aria-label="Menu">
            <IconMenu />
          </button>
          <div className="topbar-brand">
            <Logo size={30} />
            <span className="topbar-wordmark">Menabilia</span>
          </div>
          <button className="topbar-icon-btn topbar-search-btn" aria-label="Rechercher">
            <IconSearch />
          </button>
        </div>
        <div className="topbar-right">
          <button className="topbar-icon-btn" aria-label="Plein écran">
            <IconExpand />
          </button>
          <button className="topbar-icon-btn" aria-label="Langue">
            <IconGlobe />
          </button>
          <button className="topbar-icon-btn" aria-label="Notifications">
            <IconBell />
            <span className="topbar-dot" />
          </button>
          <button className="topbar-icon-btn" aria-label="Messages">
            <IconMail />
          </button>
          <div className="topbar-avatar" title={`${user?.firstName ?? ""} ${user?.lastName ?? ""}`}>
            {initials || "?"}
          </div>
        </div>
      </header>

      <div className="app-body">
        <aside className="sidebar">
          <div className="sidebar-section-label">Navigation</div>
          <nav className="sidebar-nav">
            <NavLink
              to={DASHBOARD_ITEM.path}
              className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
            >
              <span className="sidebar-link-icon">
                <IconDashboard />
              </span>
              <span className="sidebar-link-label">{DASHBOARD_ITEM.label}</span>
              <IconChevronRight className="sidebar-link-chevron" />
            </NavLink>
            {accessibleModules.map((m) => {
              const Icon = MODULE_ICONS[m.key];
              return (
                <NavLink
                  key={m.key}
                  to={m.path}
                  className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
                >
                  <span className="sidebar-link-icon">
                    <Icon />
                  </span>
                  <span className="sidebar-link-label">{m.label}</span>
                  <IconChevronRight className="sidebar-link-chevron" />
                </NavLink>
              );
            })}
            {canSeePersonnel && (
              <NavLink
                to={PERSONNEL_ITEM.path}
                className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
              >
                <span className="sidebar-link-icon">
                  <IconPersonnel />
                </span>
                <span className="sidebar-link-label">{PERSONNEL_ITEM.label}</span>
                <IconChevronRight className="sidebar-link-chevron" />
              </NavLink>
            )}
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-user">
              <div className="sidebar-user-avatar">{initials || "?"}</div>
              <div className="sidebar-user-info">
                <div className="sidebar-user-name">
                  {user?.firstName} {user?.lastName}
                </div>
                <button className="sidebar-logout" onClick={handleLogout}>
                  Déconnexion
                </button>
              </div>
            </div>
          </div>
        </aside>

        <main className="content">
          {currentModule && (
            <div className="page-header">
              <h1>{currentModule.label}</h1>
              <div className="breadcrumb">
                <IconHome />
                <span className="breadcrumb-sep">/</span>
                <span className="breadcrumb-current">{currentModule.label}</span>
              </div>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
