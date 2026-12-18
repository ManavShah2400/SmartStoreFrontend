import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import Sidebar from './Component/Common/Sidebar/Sidebar';

// Smoke tests: the app mounts, public pages render, protected pages send
// signed-out visitors to the login page, and menus follow the user's role.

const visit = (path) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

beforeEach(() => {
  localStorage.clear();
});

test('renders the login page', async () => {
  visit('/login');
  expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
});

test.each(['/dashboard', '/customer', '/lottery', '/Reports/daily'])(
  'sends signed-out visitors from %s to the login page',
  async (path) => {
    visit(path);
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  }
);

test('an unknown address goes to the login page instead of a blank screen', async () => {
  visit('/no-such-page');
  expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
});

const sidebarLinks = (role) => {
  localStorage.setItem('role', role);
  render(<MemoryRouter><Sidebar isOpen closeSidebar={() => {}} /></MemoryRouter>);
  return screen.getAllByRole('link').map((a) => a.textContent.trim());
};

test('employees only see pages they can use', () => {
  const links = sidebarLinks('Employee');
  expect(links).toEqual(expect.arrayContaining(['Dashboard', 'Staff Scheduling', 'Tasks & To-do', 'Customers', 'Lottery']));
  ['Inventory', 'Sales & Profit', 'Expenses', 'Store Settings', 'Daily Sales'].forEach((l) => expect(links).not.toContain(l));
});

test('managers see inventory, finance and store settings', () => {
  const links = sidebarLinks('Manager');
  expect(links).toEqual(expect.arrayContaining(['Inventory', 'Scan Invoice', 'Sales & Profit', 'Expenses', 'Store Settings', 'Daily Sales']));
});

test('modules a store switched off are hidden from the menu', () => {
  localStorage.setItem('modules', JSON.stringify(['schedule', 'tasks', 'customers', 'sales', 'expenses']));
  const links = sidebarLinks('Owner');
  localStorage.removeItem('modules');
  expect(links).toEqual(expect.arrayContaining(['Daily Activity', 'Staff Scheduling', 'Sales & Profit', 'Expenses']));
  ['Inventory', 'Scan Invoice', 'Lottery', 'Daily Sales', 'Check Price'].forEach((l) => expect(links).not.toContain(l));
});

test('employees do not get the daily activity log', () => {
  expect(sidebarLinks('Employee')).not.toContain('Daily Activity');
});
