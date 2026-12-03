// [M4] Medicine routes. Mounted at /api/v1/medicines by SHARED/Backend/Routes/index.js.
const router = require('express').Router();
const validate = require('../../../SHARED/Backend/Middleware/validate');
const stockGuard = require('../Middleware/stockGuard');
const validation = require('../Validation/medicines.validation');
const controller = require('../Controllers/medicines.controller');

router
  .route('/')
  .get(validate(validation.listQuery), controller.list)
  .post(validate(validation.create), controller.create);

router.patch(
  '/:id/stock',
  validate(validation.idParam),
  stockGuard,
  controller.updateStock
);

router.get(
  '/:id/movements',
  validate(validation.idParam),
  controller.listMovements
);

router
  .route('/:id')
  .get(validate(validation.idParam), controller.get)
  .patch(validate(validation.idParam), validate(validation.update), controller.update)
  .delete(validate(validation.idParam), controller.remove);

module.exports = router;
