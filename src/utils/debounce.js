export default function debounce(func, delay) {
  let timeout;
  const debounced = (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      func(...args);
    }, delay);
  };
  debounced.cancel = () => clearTimeout(timeout);
  return debounced;
}
