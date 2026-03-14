/**
 * HTTP клиент для REST API
 * Использует относительные пути - работает с прокси Vite и nginx
 */
const getBaseUrl = () => {
  return import.meta.env.DEV ? '' : '';
};

export const api = {
  async request(method, path, data = null) {
    const url = `${getBaseUrl()}/api${path}`;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(localStorage.getItem('token') && {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        }),
      },
    };
    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }
    const res = await fetch(url, options);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json.error || 'Ошибка запроса');
      err.status = res.status;
      err.data = json;
      throw err;
    }
    return { data: json, status: res.status };
  },

  get(path) {
    return this.request('GET', path);
  },

  post(path, data) {
    return this.request('POST', path, data);
  },
};
