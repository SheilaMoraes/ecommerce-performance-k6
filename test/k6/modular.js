
import { productsTest } from './products.js';
import { searchTest } from './search.js';
import { registerTest } from './register.js';

export const options = {
  scenarios: {
    products: {
      executor: 'constant-vus',
      vus: 2,
      duration: '30s',
      exec: 'products',
    },
    search: {
      executor: 'constant-vus',
      vus: 2,
      duration: '30s',
      exec: 'search',
    },
    register: {
      executor: 'constant-vus',
      vus: 1,
      duration: '30s',
      exec: 'register',
    },
  },
};

export function products() {
  productsTest();
}

export function search() {
  searchTest();
}

export function register() {
  registerTest();
}

