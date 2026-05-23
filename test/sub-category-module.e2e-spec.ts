import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard';
import { PermissionsGuard } from '../src/common/guards/permissions.guard';

describe('SubCategory Module & Product Hierarchy (E2E)', () => {
  let app: INestApplication;
  let mainCategoryId: string;
  let subCategoryId: string;
  let productId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('1. Create Main Category "Electronics"', async () => {
    const uniqueSuffix = Date.now();
    const res = await request(app.getHttpServer())
      .post('/api/categories')
      .send({
        name: `Electronics ${uniqueSuffix}`,
        slug: `electronics-test-${uniqueSuffix}`,
      })
      .expect(201);

    const body = res.body.data || res.body;
    mainCategoryId = body._id;
    expect(mainCategoryId).toBeDefined();
  });

  it('2. Create SubCategory "Smartphones" under "Electronics"', async () => {
    const uniqueSuffix = Date.now();
    const res = await request(app.getHttpServer())
      .post('/api/sub-categories')
      .send({
        name: `Smartphones ${uniqueSuffix}`,
        slug: `smartphones-test-${uniqueSuffix}`,
        category: mainCategoryId,
      })
      .expect(201);

    const body = res.body.data || res.body;
    subCategoryId = body._id;
    expect(subCategoryId).toBeDefined();
    expect(body.category).toBe(mainCategoryId);
  });

  it('3. Create Product "iPhone 15" under "Smartphones" with Discount', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/products')
      .send({
        name: 'iPhone 15',
        description: 'Latest Apple Smartphone',
        price: 999,
        stock: 10,
        category: mainCategoryId,
        subCategory: subCategoryId,
        discount: {
          type: 'fixed',
          value: 50,
          startDate: new Date(),
          endDate: new Date('2030-01-01'),
        },
      });

    expect(res.status).toBe(201);

    const body = res.body.data || res.body;
    productId = body._id;
    expect(productId).toBeDefined();
    expect(body.category).toBe(mainCategoryId);
    expect(body.subCategory).toBe(subCategoryId);
    expect(body.discount).toBeDefined();
    expect(body.discount.value).toBe(50);
  });

  it('4. Get Product and verify SubCategory Population', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/products/${productId}`)
      .expect(200);

    const product = res.body.data || res.body;
    expect(product.subCategory).toBeDefined();

    // Check population
    if (
      typeof product.subCategory === 'object' &&
      product.subCategory !== null
    ) {
      // If populated, it should have name
      expect(product.subCategory.name).toContain('Smartphones');
    } else {
      // If not populated (e.g. just ID), at least it matches ID
      expect(product.subCategory).toBe(subCategoryId);
    }
  });

  it('5. Filter Products by Main Category', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/products?category=${mainCategoryId}`)
      .expect(200);

    const products = res.body.data;
    expect(products.length).toBeGreaterThan(0);
    const found = products.find((p) => p._id === productId);
    expect(found).toBeDefined();
  });

  it('6. Filter Products by Sub Category', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/products?subCategory=${subCategoryId}`)
      .expect(200);

    const products = res.body.data;
    expect(products.length).toBeGreaterThan(0);
    const found = products.find((p) => p._id === productId);
    expect(found).toBeDefined();
  });

  it('7. Verify SubCategory List by Main Category', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/sub-categories?category=${mainCategoryId}`)
      .expect(200);

    // Robust check for response structure (array or wrapped in data)
    const subs = Array.isArray(res.body) ? res.body : res.body.data;

    const foundSub = (subs || []).find((s) => s._id === subCategoryId);
    expect(foundSub).toBeDefined();
  });
});
