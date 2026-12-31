import { expect, test } from '@playwright/test';

test('admin girer ve ürün ekler', async ({ page }) => {
  test.setTimeout(60_000);
  const sku = `E2E-${Date.now()}`;
  const name = `E2E Kahve ${sku}`;

  await page.goto('/login');
  // SSR sayfası hydrate olurken React alanları sıfırlar, gönderim boş alanla kalır: giriş sayfasından çıkana dek yinele.
  await expect(async () => {
    if (new URL(page.url()).pathname === '/login') {
      await page.getByLabel('E-posta').fill('admin@ako.local', { timeout: 1_000 });
      await page.getByRole('textbox', { name: 'Şifre' }).fill('Admin123!', { timeout: 1_000 });
      await page.getByRole('button', { name: 'Giriş yap' }).click({ timeout: 1_000 });
    }
    await expect(page).not.toHaveURL(/\/login/, { timeout: 3_000 });
  }).toPass({ timeout: 30_000 });

  await page.goto('/products');
  await page.getByRole('button', { name: 'Yeni ürün' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: 'SKU' }).fill(sku);
  await dialog.getByRole('textbox', { name: 'Ad', exact: true }).fill(name);
  await dialog.getByRole('spinbutton', { name: 'Fiyat' }).fill('199');
  await dialog.getByRole('spinbutton', { name: 'Stok' }).fill('5');
  await dialog.getByRole('button', { name: 'Kaydet' }).click();

  await page.getByRole('textbox', { name: 'Ürünlerde ara' }).fill(sku);
  await page.keyboard.press('Enter');
  try {
    await expect(page.getByText(name)).toBeVisible();
  } finally {
    // Test verisi geride kalmasın (geliştirme veritabanında "E2E Kahve" ürünleri birikiyordu). Oturum çerezi
    // sayfayla aynı olduğundan BFF üzerinden silinir.
    const found = await page.request.get(`/api/products?search=${encodeURIComponent(sku)}`);
    const items = ((await found.json()) as { items?: { id: string; sku: string }[] }).items ?? [];
    for (const product of items.filter((p) => p.sku === sku)) {
      await page.request.delete(`/api/admin/products/${product.id}`);
    }
  }
});
