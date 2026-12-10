import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '../../src/app/api/admin/products/route';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  createProduct: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: mocks.getSession } },
}));

vi.mock('@/lib/prisma', () => ({
  default: { produkMakanan: { create: mocks.createProduct } },
}));

const produkValid = {
  namaProduk: 'Oatmeal Pisang',
  kategori: 'Sarapan',
  harga: '25000',
  stok: '5',
};

function buatRequest(produk: typeof produkValid) {
  return new Request('http://localhost/api/admin/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(produk),
  });
}

describe('Admin menambah produk Marketplace', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('AI_ENGINE_URL', '');
    mocks.getSession.mockResolvedValue({ user: { role: 'admin' } });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('berhasil menambah produk ketika admin memberi data valid', async () => {
    const produkTersimpan = {
      id: 'produk-1',
      namaProduk: 'Oatmeal Pisang',
      harga: 25000,
      stok: 5,
    };
    mocks.createProduct.mockResolvedValue(produkTersimpan);

    const respons = await POST(buatRequest(produkValid));

    expect(respons.status).toBe(200);
    expect(await respons.json()).toEqual(produkTersimpan);
    expect(mocks.createProduct).toHaveBeenCalledWith({
      data: expect.objectContaining({
        namaProduk: 'Oatmeal Pisang',
        harga: 25000,
        stok: 5,
      }),
    });
  });

  it('menolak input tidak valid ketika admin tidak mengisi nama', async () => {
    const respons = await POST(buatRequest({ ...produkValid, namaProduk: '' }));

    expect(respons.status).toBe(400);
    expect(await respons.json()).toEqual({
      error: 'Nama dan Harga wajib diisi',
    });
    expect(mocks.createProduct).not.toHaveBeenCalled();
  });

  it('menolak pengguna biasa yang login tetapi tidak punya hak admin', async () => {
    mocks.getSession.mockResolvedValue({ user: { role: 'user' } });

    const respons = await POST(buatRequest(produkValid));

    expect(respons.status).toBe(401);
    expect(await respons.json()).toEqual({ error: 'Unauthorized' });
    expect(mocks.createProduct).not.toHaveBeenCalled();
  });
});
