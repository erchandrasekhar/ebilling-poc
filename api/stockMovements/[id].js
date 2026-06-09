import { handleResource } from '../_resource.js';

export default function handler(req, res) {
  return handleResource(req, res, 'stockMovements', req.query.id);
}
