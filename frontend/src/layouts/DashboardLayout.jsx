import { Sidebar } from '../components/Sidebar.jsx';

export const DashboardLayout = ({ children }) => (
  <div className="app-shell">
    <Sidebar />
    <main className="main-content">{children}</main>
  </div>
);
