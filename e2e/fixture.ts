import fs from 'node:fs';
import path from 'node:path';

export const fixture = () => JSON.parse(fs.readFileSync(path.resolve('e2e', '.fixture.json'), 'utf8')) as { productName: string; slug: string; categorySlug: string };
export const ADMIN = { email: 'admin@example.com', password: 'Admin!Dev12345' };
export const uniquePhone = () => `017${String(Date.now()).slice(-8)}`;
