import { NavLink } from 'react-router-dom';

const navigation = [
  { to: '/', label: 'Overview', icon: '⌂', end: true },
  { to: '/issues', label: 'My issues', icon: '▤' },
  { to: '/projects', label: 'Projects', icon: '▦' }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <a className="brand" href="/" aria-label="IssueDesk home">
        <span className="brand-mark" aria-hidden="true">I</span>
        <span>IssueDesk</span>
      </a>
      <div className="nav-section">
        <p className="nav-heading">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navigation.map(({ to, label, icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon" aria-hidden="true">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="sidebar-footer">
        <NavLink to="/settings" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <span className="nav-icon" aria-hidden="true">⚙</span>
          <span>Settings</span>
        </NavLink>
        <span className="version-label">IssueDesk · Starter</span>
      </div>
    </aside>
  );
}
