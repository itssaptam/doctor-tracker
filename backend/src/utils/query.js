/** Shared helpers to turn validated query params into MongoDB filters/options. */

export function dateRangeFilter(from, to, field = 'createdAt') {
  if (!from && !to) return {};
  const range = {};
  if (from) range.$gte = from;
  if (to) range.$lte = to;
  return { [field]: range };
}

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  name: { name: 1, _id: 1 },
};

export const sortOptions = Object.keys(SORTS);
export const resolveSort = (key) => SORTS[key] ?? SORTS.newest;

export function paginationMeta(page, limit, total) {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

/** Runs the page query and the count in parallel. */
export async function paginate(Model, filter, { page, limit, sort, projection, populate }) {
  let query = Model.find(filter, projection)
    .sort(resolveSort(sort))
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();
  if (populate) query = query.populate(populate);

  const [items, total] = await Promise.all([query, Model.countDocuments(filter)]);
  return { data: items, pagination: paginationMeta(page, limit, total) };
}
