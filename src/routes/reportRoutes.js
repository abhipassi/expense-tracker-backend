import { Router } from 'express';
import { generateCsvReport, generatePdfReport } from '../services/reportService.js';
import { requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { listTransactionsSchema } from '../validators/transactionValidators.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(requireAuth);

// Reuses the same query schema as GET /transactions: without it, an
// Express query-string like `?type[$ne]=null` parses to an object and
// flows straight into the Mongo filter unvalidated (verified: it reached
// the database and ran rather than being rejected). The userId scope can't
// be escaped this way, but filters could be — validation closes that off.
router.get(
  '/export.csv',
  validate(listTransactionsSchema),
  asyncHandler(async (req, res) => {
    // req.user._id scopes this — a user can only ever export their own data.
    const csv = await generateCsvReport(req.user._id, req.query);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');
    res.send(csv);
  })
);

router.get(
  '/export.pdf',
  validate(listTransactionsSchema),
  asyncHandler(async (req, res) => {
    const pdf = await generatePdfReport(req.user._id, req.query);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="transactions.pdf"');
    res.send(pdf);
  })
);

export default router;
