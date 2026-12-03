// [M4] HTTP layer for medicine endpoints.
const asyncHandler = require('../../../SHARED/Backend/Utils/asyncHandler');
const { success, paginated } = require('../../../SHARED/Backend/Utils/apiResponse');
const ApiError = require('../../../SHARED/Backend/Utils/ApiError');
const service = require('../Services/medicines.service');

const list = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const search = typeof req.query.search === 'string' ? req.query.search : '';

  const result = await service.list({ search, page, limit });
  return paginated(res, result.items, result.pagination, 'Medicines fetched.');
});

const get = asyncHandler(async (req, res) => {
  const medicine = await service.getById(Number(req.params.id));
  if (!medicine) {
    throw new ApiError(404, 'Medicine not found.');
  }
  return success(res, medicine, 'Medicine fetched.');
});

const create = asyncHandler(async (req, res) => {
  const medicine = await service.create(req.body);
  return success(res, medicine, 'Medicine created.', 201);
});

const update = asyncHandler(async (req, res) => {
  const medicine = await service.update(Number(req.params.id), req.body);
  if (!medicine) {
    throw new ApiError(404, 'Medicine not found.');
  }
  return success(res, medicine, 'Medicine updated.');
});

const remove = asyncHandler(async (req, res) => {
  const deleted = await service.remove(Number(req.params.id));
  if (!deleted) {
    throw new ApiError(404, 'Medicine not found.');
  }
  return success(res, null, 'Medicine deleted.');
});

const updateStock = asyncHandler(async (req, res) => {
  const medicine = await service.updateStock(Number(req.params.id), req.body.quantity);
  if (!medicine) {
    throw new ApiError(404, 'Medicine not found.');
  }
  return success(res, medicine, 'Stock quantity updated.');
});

const listMovements = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || 20;
  const movements = await service.listMovements(Number(req.params.id), limit);
  if (!movements) {
    throw new ApiError(404, 'Medicine not found.');
  }
  return success(res, movements, 'Stock movements fetched.');
});

module.exports = { list, get, create, update, remove, updateStock, listMovements };
