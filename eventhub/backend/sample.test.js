import { describe, it, expect } from 'vitest';
import request from 'supertest';
import appPkg from './package.json' assert { type: 'json' };

describe('metadata', () => {
  it('has a name', () => {
    expect(appPkg.name).toBeDefined();
  });
});
