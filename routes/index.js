'use strict';

const express = require('express');
const router = express.Router();
const { Employee, Asset } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const [employees, inStock, issued, scrapped] = await Promise.all([
      Employee.count({ where: { isActive: true } }),
      Asset.count({ where: { status: 'in_stock' } }),
      Asset.count({ where: { status: 'issued' } }),
      Asset.count({ where: { status: 'scrapped' } }),
    ]);
    res.render('index', {
      title: 'Dashboard',
      counts: { employees, inStock, issued, scrapped },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
