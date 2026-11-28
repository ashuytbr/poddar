import { Link, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Building2,
  Images,
  Upload,
  Users,
  UsersRound,
  CreditCard,
  HardDrive,
  Settings,
  CircleHelp,
  ChevronDown,
  ChevronRight,
  Bell,
  Search,
  Menu,
  X,
  ArrowUpRight,
  LogOut,
  ShieldCheck,
  Camera,
  Plug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, configured } from "@/lib/api/client";
import { useAuth } from "@/features/auth";
import { Brand, ErrorNotice, Loading, Modal } from "./shared";
const nav = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "My Studio", to: "/studio", icon: Building2 },
  { label: "Events", to: "/events", icon: Images },
  { label: "Upload Photos", to: "/uploads", icon: Upload },
  { label: "Guest Activity", to: "/guests", icon: Users },
  { label: "Team", to: "/team", icon: UsersRound },
] as const;
const secondary = [
  { label: "Subscription", to: "/subscription", icon: CreditCard },
  { label: "Storage", to: "/storage", icon: HardDrive },
  { label: "Settings", to: "/settings", icon: Settings },
] as const;
export function Workspace({
  children,
  title = "Overview",
}: {
  children: ReactNode;
  title?: string;
}) {
  const { user, loading, error, refresh } = useAuth();
  const location = useLocation();
  const [mobile, setMobile] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [search, setSearch] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [account, setAccount] = useState(false);
  if (loading) return <Loading />;
  if (configured && !user)
    return (
      <div className="auth-gate">
        <Brand />
        {error && <ErrorNotice message={error} />}
        <h1>Your studio awaits.</h1>
        <p>Sign in to your PODDAR PIX account.</p>
        <Button asChild>
          <Link to="/login">
            Sign in <ArrowUpRight />
          </Link>
        </Button>
      </div>
    );
  if (user?.suspended)
    return (
      <div className="auth-gate">
        <Brand />
        <h1>Account suspended</h1>
        <p>Please contact your platform administrator.</p>
      </div>
    );
  const permitted =
    user?.role === "event_manager"
      ? nav.filter((item) => ["/", "/events", "/uploads", "/guests"].includes(item.to))
      : nav;
  return (
    <div className="workspace">
      <aside className={`sidebar ${mobile ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Link to="/" aria-label="PODDAR PIX home">
            <Brand />
          </Link>
          <Button
            className="mobile-close"
            size="icon"
            variant="ghost"
            onClick={() => setMobile(false)}
            aria-label="Close navigation"
          >
            <X />
          </Button>
        </div>
        <div className="workspace-picker">
          <div className="studio-avatar">
            <Camera size={18} />
          </div>
          <div>
            <strong>{user ? "Your workspace" : "Your photography studio"}</strong>
            <span>{user ? user.role.replace("_", " ") : "Workspace setup"}</span>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {permitted.map((item) => (
            <Button
              key={item.to}
              asChild
              variant="ghost"
              className={`nav-item ${location.pathname === item.to ? "nav-active" : ""}`}
            >
              <Link to={item.to} onClick={() => setMobile(false)}>
                <item.icon size={18} />
                {item.label}
                {item.to === "/uploads" && <span className="nav-new">NEW</span>}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="nav-label management-label">MANAGEMENT</div>
        <nav>
          {secondary.map((item) => (
            <Button
              key={item.to}
              asChild
              variant="ghost"
              className={`nav-item ${location.pathname === item.to ? "nav-active" : ""}`}
            >
              <Link to={item.to} onClick={() => setMobile(false)}>
                <item.icon size={18} />
                {item.label}
              </Link>
            </Button>
          ))}
          {user?.role === "super_admin" && (
            <Button asChild variant="ghost" className="nav-item">
              <Link to="/admin">
                <ShieldCheck />
                Administration
              </Link>
            </Button>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-summary">
            <div>
              <span className="plan-symbol">✦</span>
              <strong>A home for your best work</strong>
            </div>
            <p>Make every moment a connection.</p>
            <Button variant="outline" asChild>
              <Link to="/subscription">
                Explore plans <ArrowUpRight size={15} />
              </Link>
            </Button>
          </div>
          <Button asChild variant="ghost" className="nav-item">
            <Link to="/help">
              <CircleHelp size={18} />
              Help & Support
              <ArrowUpRight className="ml-auto" size={15} />
            </Link>
          </Button>
          <div className="sidebar-signature">
            <span className="connection-dot" />
            PODDAR PIX <span>© 2026</span>
          </div>
        </div>
      </aside>
      {mobile && <div className="sidebar-backdrop" onClick={() => setMobile(false)} />}
      <div className="workspace-main">
        <header className="topbar">
          <div className="breadcrumbs">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </Button>
            <span>Workspace</span>
            <ChevronRight size={13} />
            <strong>{title}</strong>
          </div>
          <div className="topbar-actions">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Search workspace"
              title="Search workspace"
              onClick={() => setSearch(true)}
            >
              <Search size={19} />
            </Button>
            <span className="topbar-separator" />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => setNotifications(true)}
            >
              <Bell size={18} />
            </Button>
            <Button
              variant="ghost"
              className="account-button"
              aria-label="Account menu"
              onClick={() => setAccount(true)}
            >
              <span className="account-avatar">
                {user?.display_name?.slice(0, 2).toUpperCase() ?? "PX"}
              </span>
              <ChevronDown size={13} />
            </Button>
          </div>
        </header>
        <main className="page-content">
          {!configured && (
            <div className="setup-strip">
              <span>
                <Plug size={14} />
                <strong>Workspace setup</strong>
                <span className="setup-copy">Your external service isn’t connected yet.</span>
              </span>
              <Link to="/settings">
                Connect API <ArrowUpRight size={13} />
              </Link>
            </div>
          )}
          {children}
        </main>
        <footer className="workspace-footer">
          <span>Thoughtfully captured. Beautifully delivered.</span>
          <span>
            <ShieldCheck size={12} />
            Private by design
          </span>
        </footer>
      </div>
      <Modal open={notifications} onClose={() => setNotifications(false)} title="Notifications">
        <div className="empty-state">
          <Bell size={28} />
          <h3>You’re all caught up</h3>
          <p>
            {configured
              ? "No new notifications."
              : "Notifications will appear once your service is connected."}
          </p>
        </div>
      </Modal>
      <Modal open={search} onClose={() => setSearch(false)} title="Search workspace">
        <input
          autoFocus
          className="pix-input"
          placeholder="Search pages…"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <div className="search-results">
          {[...permitted, ...secondary]
            .filter((item) => item.label.toLowerCase().includes(searchText.toLowerCase()))
            .map((item) => (
              <Button key={item.to} variant="ghost" asChild>
                <Link to={item.to} onClick={() => setSearch(false)}>
                  <item.icon />
                  {item.label}
                  <ChevronRight className="ml-auto" />
                </Link>
              </Button>
            ))}
        </div>
      </Modal>
      <Modal
        open={account}
        onClose={() => setAccount(false)}
        title={user?.display_name ?? "Your account"}
      >
        <p className="text-muted-foreground">
          {user?.email ?? "Connect your API and sign in to manage your account."}
        </p>
        <Button asChild variant="outline">
          <Link to="/settings" onClick={() => setAccount(false)}>
            <Settings />
            Account settings
          </Link>
        </Button>
        {user ? (
          <Button
            variant="outline"
            onClick={async () => {
              try {
                await api.logout();
                await refresh();
                setAccount(false);
              } catch {
                setAccount(false);
              }
            }}
          >
            <LogOut />
            Sign out
          </Button>
        ) : (
          <Button asChild>
            <Link to="/login">
              <LogOut />
              Sign in
            </Link>
          </Button>
        )}
      </Modal>
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
