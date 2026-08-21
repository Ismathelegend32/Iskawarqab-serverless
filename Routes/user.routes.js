const express = require('express');
const router = express.Router();
const {
  GET,
  GETBYID,
  POST,
  PUT,
  LOGIN,
  APPROVE,
  SOFT_DELETE,
  RESTORE,
  PERMANENT_DELETE,
} = require('../controller/user.controller');

router.get('/', GET);
router.get('/:id', GETBYID);
router.post('/', POST);
router.post('/login', LOGIN);
router.put('/:id', PUT);
router.patch('/:id/approve', APPROVE);
router.delete('/:id', SOFT_DELETE);
router.patch('/:id/restore', RESTORE);
router.delete('/:id/permanent', PERMANENT_DELETE);

module.exports = router;