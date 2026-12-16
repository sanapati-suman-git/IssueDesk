import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';

const pages = [
  { path: '/', title: 'Overview', description: 'Your workspace at a glance.' },
  { path: '/issues', title: 'My issues', description: 'Issues assigned to you will appear here.' },
  { path: '/projects', title: 'Projects', description: 'Your projects will appear here.' },
  { path: '/settings', title: 'Settings', description: 'Workspace settings will appear here.' }
];

function PlaceholderPage({ title, description }) {
  return (
    <section className="page-content" aria-labelledby="page-title">
      <p className="eyebrow">WORKSPACE</p>
      <h1 id="page-title">{title}</h1>
      <p className="page-description">{description}</p>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          {pages.map((page) => (
            <Route
              key={page.path}
              path={page.path}
              element={<PlaceholderPage title={page.title} description={page.description} />}
            />
          ))}
          <Route
            path="*"
            element={<PlaceholderPage title="Page not found" description="This page does not exist." />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
