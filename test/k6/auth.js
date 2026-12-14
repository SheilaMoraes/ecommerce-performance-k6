
import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL, EMAIL, PASSWORD } from './config.js';

export function login() {
  const payload = JSON.stringify({
    email: EMAIL,
    password: PASSWORD,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = http.post(
    `${BASE_URL}/auth/login`,
    payload,
    params
  );

  const sucesso = check(response, {
    'Login retorna status 200': (r) => r.status === 200,
    'Login retorna token JWT': (r) => {
      try {
        return Boolean(r.json('token'));
      } catch (e) {
        return false;
      }
    },
  });

  if (!sucesso) {
    throw new Error(
      `Falha no login. Status recebido: ${response.status}`
    );
  }

  return response.json('token');
}
