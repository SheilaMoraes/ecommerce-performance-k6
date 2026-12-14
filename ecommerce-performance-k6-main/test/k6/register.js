
import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL } from './config.js';

export function registerTest() {
  const uniqueEmail = `qa_${__VU}_${__ITER}@teste.com`;

  const payload = JSON.stringify({
    name: `Usuario QA ${__VU}_${__ITER}`,
    email: uniqueEmail,
    password: 'Teste123456',
  });

  const response = http.post(
    `${BASE_URL}/auth/register`,
    payload,
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  check(response, {
    'Cadastro retorna status 201': (r) => r.status === 201,
    'Cadastro retorna usuário': (r) => {
      try {
        return Boolean(r.json('user'));
      } catch (e) {
        return false;
      }
    },
  });

  sleep(1);
}
