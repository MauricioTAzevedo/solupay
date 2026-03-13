export function parseDateStart(str) {
    if (!str) return null;
    const d = new Date(str);
    if (isNaN(d)) return null;
    d.setUTCHours(0, 0, 0, 0);
    return d;
  }
  
  export function parseDateEnd(str) {
    if (!str) return null;
    const d = new Date(str);
    if (isNaN(d)) return null;
    d.setUTCHours(23, 59, 59, 999);
    return d;
  }
  