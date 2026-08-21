const express = require('express');
const router = express.Router();
const { parseReceipt, parseQuickText, getFinancialAdvisory, getDeepReasoning } = require('../controller/ai.controller');

router.post('/parse-receipt', parseReceipt);
router.post('/scan-receipt', parseReceipt);
router.post('/quick-parse', parseQuickText);
router.post('/advisory', getFinancialAdvisory);
router.post('/deep-reasoning', getDeepReasoning);

module.exports = router;
