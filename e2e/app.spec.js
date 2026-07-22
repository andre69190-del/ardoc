import { test, expect } from '@playwright/test';

// Startet die App direkt im Demo-Modus (kein Onboarding), damit die Abläufe
// stabil sind.
async function openInDemo(page) {
  await page.addInitScript(() => {
    localStorage.setItem('ardoc-onboarding-done', 'true');
    localStorage.setItem('ardoc-auth-mode', 'demo');
  });
  await page.goto('/');
}

test.describe('ARDOC – Kernabläufe', () => {
  test('Landing-Seite zeigt den Demo-Einstieg', async ({ page }) => {
    await page.addInitScript(() => localStorage.clear());
    await page.goto('/');
    await expect(page.getByRole('button', { name: /Demo starten/i })).toBeVisible();
  });

  test('Demo-Modus lädt die App mit Navigation', async ({ page }) => {
    await openInDemo(page);
    // Navigation/App sichtbar (Desktop-Sidebar oder mobile Leiste)
    await expect(page.getByText('Dashboard').first()).toBeVisible();
  });

  test('Erfassungsformular ist erreichbar', async ({ page }) => {
    await openInDemo(page);
    await page.goto('/erfassen');
    await expect(page.getByText(/Grabungsname/i).first()).toBeVisible();
  });

  test('Sprachumschaltung auf Englisch wirkt', async ({ page }) => {
    await openInDemo(page);
    await page.goto('/settings');
    await page.getByRole('button', { name: 'English' }).click();
    // Navigation jetzt englisch
    await expect(page.getByText('Settings').first()).toBeVisible();
  });

  test('Öffentlicher Katalog ist ohne Login erreichbar', async ({ page }) => {
    await page.goto('/katalog');
    await expect(page.getByText(/Öffentlicher Fundkatalog/i)).toBeVisible();
  });

  test('Datenschutzseite lädt', async ({ page }) => {
    await page.goto('/datenschutz');
    await expect(page.getByText(/Datenschutz/i).first()).toBeVisible();
  });
});
