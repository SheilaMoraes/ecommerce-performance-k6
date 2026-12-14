
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { BASE_URL } from './config.js';

export const searchDuration = new Trend('search_duration');

export function searchTest() {
  const response = http.get(
    `${BASE_URL}/search/products?q=notebook`
  );

  searchDuration.add(response.timings.duration);

  check(response, {
    'Busca retorna status 200': (r) => r.status === 200,
    'Busca retorna lista de produtos': (r) => {
      try {
        return Array.isArray(r.json('items'));
      } catch (e) {
        return false;
      }
    },
  });

  sleep(1);
}
