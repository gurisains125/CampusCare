const express = require('express');
const router = express.Router();
const { getAnalytics, exportCSV } = require('../controllers/analyticsController');

router.get('/analytics', getAnalytics);
router.get('/export', exportCSV);

module.exports = router;
