
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { SharedArray } from 'k6/data';
import { BASE_URL } from './config.js';

const searchData = new SharedArray('products search data', function () {
  return JSON.parse(open('./data/products.json'));
});

export const productsDuration = new Trend('products_duration');

export function productsTest() {
  const index = (__VU + __ITER) % searchData.length;
  const item = searchData[index];

  const response = http.get(
    `${BASE_URL}/products?search=${encodeURIComponent(item.search)}`
  );

  productsDuration.add(response.timings.duration);

  check(response, {
    'GET products retorna 200': (r) => r.status === 200,
    'Resposta contém lista de produtos': (r) => {
      try {
        return Array.isArray(r.json('items'));
      } catch (e) {
        return false;
      }
    },
    'Resposta contém paginação': (r) => {
      try {
        return r.json('total') !== undefined;
      } catch (e) {
        return false;
      }
    },
  });

  sleep(1);
}
