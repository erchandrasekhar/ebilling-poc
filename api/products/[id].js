import { handleResource } from '../_resource.js';

export default function handler(req, res) {
  return handleResource(req, res, 'products', req.query.id);
}
