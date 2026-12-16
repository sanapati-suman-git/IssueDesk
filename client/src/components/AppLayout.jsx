import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';

export default function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-panel">
        <header className="topbar">
          <span className="workspace-label">Personal workspace</span>
          <div className="profile-chip" aria-label="Profile">
            <span className="profile-avatar" aria-hidden="true">S</span>
            <span>Sam</span>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
