// [SHARED] Standard response envelope used by every module.
function success(res, data = null, message = 'OK', statusCode = 200) {
  return res.status(statusCode).json({ success: true, message, data });
}

function paginated(res, items, pagination, message = 'OK') {
  return res.status(200).json({
    success: true,
    message,
    data: { items, pagination },
  });
}

module.exports = { success, paginated };
