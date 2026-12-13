
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { BASE_URL } from './config.js';
import { login } from './auth.js';

export const authDuration = new Trend('auth_duration');

export const options = {
  vus: 2,
  iterations: 3,
  thresholds: {
    http_req_duration: ['avg<=400'],
    http_req_failed: ['rate<=0.01'],
    auth_duration: ['avg<=400'],
  },
};

export function setup() {
  const token = login();
  return { token };
}

export default function (data) {
  const response = http.get(`${BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  authDuration.add(response.timings.duration);

  check(response, {
    'Consulta autenticada retorna 200': (r) => r.status === 200,
    'Resposta contém usuário': (r) => Boolean(r.json('user')),
  });

  sleep(1);
}
