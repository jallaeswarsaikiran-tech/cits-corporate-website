export function parsePagination(query = {}, defaults = { page: 1, limit: 50, maxLimit: 100 }) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || defaults.page);
  const requestedLimit = Number.parseInt(query.limit, 10) || defaults.limit;
  const limit = Math.min(Math.max(1, requestedLimit), defaults.maxLimit);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
