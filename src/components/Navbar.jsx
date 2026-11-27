import { Bell, ChevronDown, Command, Menu, Search } from "lucide-react";

export default function Navbar({ onMenuClick, onHome }) {
  return (
    <header className="navbar">
      <button className="icon-button mobile-menu" onClick={onMenuClick} aria-label="Open navigation">
        <Menu size={20} />
      </button>
      <a className="brand" href="#overview" onClick={(event) => { event.preventDefault(); onHome(); }} aria-label="PulseWorks AI home">
        <span className="brand-mark"><span /></span>
        <span>pulseworks<span className="brand-ai">.ai</span></span>
      </a>
      <button className="workspace-switcher">
        <span className="workspace-avatar">A</span>
        <span className="workspace-name">Acme Studio</span>
        <ChevronDown size={15} />
      </button>
      <div className="navbar-spacer" />
      <button className="search-trigger" aria-label="Search">
        <Search size={16} />
        <span>Search anything...</span>
        <kbd><Command size={11} /> K</kbd>
      </button>
      <button className="icon-button notification-button" aria-label="Notifications">
        <Bell size={19} />
        <span className="notification-dot" />
      </button>
      <button className="profile-button">
        <span className="avatar avatar--profile">JD</span>
        <ChevronDown size={14} />
      </button>
    </header>
  );
}
