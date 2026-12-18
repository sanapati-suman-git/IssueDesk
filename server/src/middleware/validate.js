export function validate(schema, property = 'body') {
  return (request, _response, next) => {
    const parsed = schema.safeParse(request[property]);
    if (!parsed.success) {
      return next(parsed.error);
    }

    request.validated = request.validated || {};
    request.validated[property] = parsed.data;
    next();
  };
}
