export const imageUrl = (path) => {
  if (typeof path !== 'string' || !path.trim()) return null;

  const value = path.trim();
  if (/^https?:\/\//i.test(value)) return value;

  const base = (process.env.REACT_APP_API_BASE_URL || '').replace(/\/+$/, '');
  return `${base}/${value.replace(/^\/+/, '')}`;
};
