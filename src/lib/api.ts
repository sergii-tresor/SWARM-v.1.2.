const BASE_URL = 'http://localhost:4312/api/v1';

export const api = {
  get: async (url: string) => fetch(`${BASE_URL}${url}`).then(r => r.json()),
  post: async (url: string, data: any) => fetch(`${BASE_URL}${url}`, { 
    method: 'POST', 
    body: JSON.stringify(data), 
    headers: { 'Content-Type': 'application/json' } 
  }).then(r => r.json()),
  
  leads: {
    getAll: async () => fetch(`${BASE_URL}/leads`).then(r => r.json()),
    contact: async (id: string) => {},
    archive: async (id: string) => {}
  },
  
  metrics: {
    get: async () => fetch(`${BASE_URL}/metrics`).then(r => r.json())
  }
};
