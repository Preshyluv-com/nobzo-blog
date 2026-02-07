module.exports = function validate(schema) {
  return (req, res, next) => {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params
    });
    return next();
  };
};
