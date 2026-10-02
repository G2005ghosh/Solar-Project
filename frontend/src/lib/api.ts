export const fetchApi = async (endpoint, options = {}) => {
  const res = await fetch(\/api/\\, options);
  return res.json();
};
