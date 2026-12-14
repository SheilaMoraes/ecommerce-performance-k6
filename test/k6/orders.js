
import http from 'k6/http';
import { check } from 'k6';
import { Trend } from 'k6/metrics';
import { BASE_URL, EMAIL, PASSWORD } from './config.js';

export const ordersDuration = new Trend('orders_duration');

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '30s', target: 40 },
    { duration: '30s', target: 0 },
  ],

  thresholds: {
    http_req_duration: ['avg<=400'],
    http_req_failed: ['rate<=0.01'],
    orders_duration: ['avg<=400'],
  },
};

export function setup() {
  const payload = JSON.stringify({
    email: EMAIL,
    password: PASSWORD,
  });

  const response = http.post(
    `${BASE_URL}/auth/login`,
    payload,
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  if (response.status !== 200) {
    throw new Error(`Falha no login: ${response.status}`);
  }

  return {
    token: response.json('token'),
  };
}

export default function (data) {
  const response = http.get(
    `${BASE_URL}/orders`,
    {
      headers: {
        Authorization: `Bearer ${data.token}`,
      },
    }
  );

  ordersDuration.add(response.timings.duration);

  check(response, {
    'Consulta de pedidos retorna status 200': (r) => r.status === 200,
    'Resposta contém lista de pedidos': (r) => {
      try {
        return Array.isArray(r.json('items'));
      } catch (e) {
        return false;
      }
    },
  });
}
