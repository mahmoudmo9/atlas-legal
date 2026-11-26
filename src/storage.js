// داشبوردها از window.storage استفاده می‌کنند (API محیط Claude).
// این لایه همان API را روی localStorage مرورگر پیاده می‌کند.
if (typeof window !== "undefined" && !window.storage) {
  window.storage = {
    async get(key) {
      try {
        const value = window.localStorage.getItem(key);
        return value === null ? null : { key, value };
      } catch {
        return null;
      }
    },
    async set(key, value) {
      try {
        window.localStorage.setItem(key, value);
        return { key, value };
      } catch {
        return null;
      }
    },
    async delete(key) {
      try {
        window.localStorage.removeItem(key);
      } catch {}
      return { key, deleted: true };
    },
  };
}
