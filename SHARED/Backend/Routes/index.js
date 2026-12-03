// [SHARED] Route registry. Member routers are mounted here only.
const router = require('express').Router();

router.use(
  '/medicines',
  require('../../../M4-Medicine-Inventory/Backend/Routes/medicines.routes')
);

module.exports = router;
