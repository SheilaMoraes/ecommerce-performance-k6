
import http from 'k6/http';
import { check } from 'k6';
import { Trend } from 'k6/metrics';
import { BASE_URL } from './config.js';

export const openDuration = new Trend('open_duration');

export const options = {
  scenarios: {
    open_workload: {
      executor: 'ramping-arrival-rate',

      startRate: 1,
      timeUnit: '1s',

      preAllocatedVUs: 150,
      maxVUs: 180,

      stages: [
        { duration: '30s', target: 20 },
        { duration: '30s', target: 40 },
        { duration: '30s', target: 70 },
        { duration: '30s', target: 0 },
      ],
    },
  },

  thresholds: {
    http_req_duration: ['avg<=400'],
    http_req_failed: ['rate<=0.01'],
    open_duration: ['avg<=400'],
  },
};

export default function () {
  const response = http.get(
    `${BASE_URL}/search/products?q=notebook`
  );

  openDuration.add(response.timings.duration);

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
}
