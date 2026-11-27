import {
  Archive, BarChart3, Bot, ChevronDown, CircleHelp, FolderKanban, LayoutDashboard,
  Settings2, Users,
} from "lucide-react";

const primaryLinks = [
  { label: "Overview", icon: LayoutDashboard, id: "overview" },
  { label: "My tasks", icon: FolderKanban, id: "my-tasks" },
  { label: "Projects", icon: Archive, id: "projects" },
  { label: "AI workspace", icon: Bot, id: "ai-workspace", badge: "NEW" },
];

export const projects = [
  { name: "Website redesign", color: "lavender", initials: "WR" },
  { name: "Mobile app", color: "mint", initials: "MA" },
  { name: "Brand refresh", color: "peach", initials: "BR" },
];

export default function Sidebar({ open, onClose, activePage, onNavigate }) {
  return (
    <>
      {open && <button className="sidebar-backdrop" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${open ? "sidebar--open" : ""}`}>
        <div className="sidebar-scroll">
          <div className="sidebar-section-label">WORKSPACE</div>
          <nav className="nav-list" aria-label="Main navigation">
            {primaryLinks.map(({ label, icon: Icon, id, badge }) => (
              <button
                type="button"
                className={`nav-link nav-button ${activePage === id ? "nav-link--active" : ""}`}
                key={id}
                onClick={() => onNavigate(id)}
                aria-current={activePage === id ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {badge && <span className="nav-badge">{badge}</span>}
              </button>
            ))}
          </nav>

          <div className="sidebar-section-heading">
            <span className="sidebar-section-label">YOUR PROJECTS</span>
            <button className="icon-button tiny-button" onClick={() => onNavigate("projects")} aria-label="Open projects">+</button>
          </div>
          <nav className="nav-list project-list" aria-label="Projects">
            {projects.map((project) => (
              <button
                type="button"
                className={`nav-link nav-button project-link ${activePage === `project:${project.name}` ? "nav-link--active" : ""}`}
                key={project.name}
                onClick={() => onNavigate(`project:${project.name}`)}
                aria-current={activePage === `project:${project.name}` ? "page" : undefined}
              >
                <span className={`project-initials project-initials--${project.color}`}>{project.initials}</span>
                <span>{project.name}</span>
              </button>
            ))}
            <button type="button" className="nav-link nav-button add-project" onClick={() => onNavigate("projects")}><span className="add-project-plus">+</span> Add a project</button>
          </nav>

          <div className="sidebar-section-heading team-heading">
            <span className="sidebar-section-label">TEAM</span>
            <button className="icon-button tiny-button" onClick={() => onNavigate("invite")} aria-label="Invite team member">+</button>
          </div>
          <button className="team-switch" onClick={() => onNavigate("team")}>
            <span className="team-avatar-stack">
              <span className="team-avatar team-avatar--one">S</span>
              <span className="team-avatar team-avatar--two">M</span>
              <span className="team-avatar team-avatar--three">A</span>
            </span>
            <span>Design team</span>
            <ChevronDown size={14} />
          </button>
        </div>
        <div className="sidebar-footer">
          <button type="button" className={`nav-link nav-button ${activePage === "analytics" ? "nav-link--active" : ""}`} onClick={() => onNavigate("analytics")}><BarChart3 size={18} /><span>Analytics</span></button>
          <button type="button" className={`nav-link nav-button ${activePage === "invite" ? "nav-link--active" : ""}`} onClick={() => onNavigate("invite")}><Users size={18} /><span>Invite teammates</span></button>
          <button type="button" className={`nav-link nav-button ${activePage === "settings" ? "nav-link--active" : ""}`} onClick={() => onNavigate("settings")}><Settings2 size={18} /><span>Settings</span></button>
          <button type="button" className="help-card" onClick={() => onNavigate("help")}>
            <span className="help-icon"><CircleHelp size={17} /></span>
            <span><strong>Need a hand?</strong><small>Visit our help center</small></span>
            <ChevronDown size={14} className="help-chevron" />
          </button>
          <div className="sidebar-plan">
            <div className="plan-copy"><span>Free plan</span><strong>4 of 10 seats used</strong></div>
            <div className="plan-meter"><span /></div>
            <button onClick={() => onNavigate("billing")}>Upgrade plan <span>↗</span></button>
          </div>
        </div>
      </aside>
    </>
  );
}
