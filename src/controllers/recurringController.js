import { listRecurring, createRecurring, setRecurringStatus, updateRecurring } from '../services/recurringService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listRecurringHandler = asyncHandler(async (req, res) => {
  const recurring = await listRecurring(req.user._id);
  sendSuccess(res, { data: { recurring } });
});

export const createRecurringHandler = asyncHandler(async (req, res) => {
  const recurring = await createRecurring(req.user._id, req.body);
  sendSuccess(res, { message: 'Recurring transaction created', data: { recurring }, statusCode: 201 });
});

export const updateRecurringHandler = asyncHandler(async (req, res) => {
  const recurring = await updateRecurring(req.user._id, req.params.id, req.body);
  sendSuccess(res, { message: 'Recurring transaction updated', data: { recurring } });
});

export const pauseRecurringHandler = asyncHandler(async (req, res) => {
  const recurring = await setRecurringStatus(req.user._id, req.params.id, 'paused');
  sendSuccess(res, { message: 'Paused', data: { recurring } });
});

export const resumeRecurringHandler = asyncHandler(async (req, res) => {
  const recurring = await setRecurringStatus(req.user._id, req.params.id, 'active');
  sendSuccess(res, { message: 'Resumed', data: { recurring } });
});

export const cancelRecurringHandler = asyncHandler(async (req, res) => {
  const recurring = await setRecurringStatus(req.user._id, req.params.id, 'cancelled');
  sendSuccess(res, { message: 'Cancelled', data: { recurring } });
});
