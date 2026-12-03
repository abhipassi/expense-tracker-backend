import {
  listItemsForCategory,
  createPersonalItem,
  archivePersonalItem,
} from '../services/categoryItemService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listItems = asyncHandler(async (req, res) => {
  const items = await listItemsForCategory(req.user._id, req.params.categoryId);
  sendSuccess(res, { data: items });
});

export const createItemHandler = asyncHandler(async (req, res) => {
  const item = await createPersonalItem(req.user._id, req.body);
  sendSuccess(res, { message: 'Item saved', data: { item }, statusCode: 201 });
});

export const archiveItemHandler = asyncHandler(async (req, res) => {
  const item = await archivePersonalItem(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Item archived', data: { item } });
});
