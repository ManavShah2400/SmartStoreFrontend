import { render, screen } from '@testing-library/react';
import App from './App';

// Smoke tests: the app mounts, public pages render, and protected pages
// send signed-out visitors to the login page.

const visit = (path) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

beforeEach(() => {
  localStorage.clear();
});

test('renders the login page', async () => {
  visit('/login');
  expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/email id/i)).toBeInTheDocument();
});

test.each(['/dashboard', '/customer'])(
  'redirects signed-out visitors from %s to the login page',
  async (path) => {
    visit(path);
    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  }
);
