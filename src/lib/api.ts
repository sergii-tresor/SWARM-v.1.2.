export const api = {
  get: async (url: string) => fetch(url).then(r => r.json()),
  post: async (url: string, data: any) => fetch(url, { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } }).then(r => r.json()),
  leads: {
    contact: async (id: string) => {},
    archive: async (id: string) => {}
  }
};
