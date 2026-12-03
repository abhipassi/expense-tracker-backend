import { ApiError } from './apiResponse.js';

// Fetches a document by id and verifies it belongs to userId before any
// update/delete — the single place that prevents IDOR across resources.
export async function findOwnedOrFail(Model, id, userId, notFoundMessage = 'Resource not found') {
  const doc = await Model.findOne({ _id: id, userId });
  if (!doc) throw new ApiError(404, notFoundMessage);
  return doc;
}
