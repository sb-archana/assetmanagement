'use strict';

const express = require('express');
const router = express.Router();
const { Branch } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const branches = await Branch.findAll({ order: [['name', 'ASC']] });
    res.render('branches/list', { title: 'Branches', branches });
  } catch (err) {
    next(err);
  }
});

router.get('/new', (req, res) => {
  res.render('branches/form', { title: 'New Branch', branch: {} });
});

router.post('/', async (req, res, next) => {
  try {
    await Branch.create({ name: req.body.name, location: req.body.location });
    req.flash('success', 'Branch created successfully.');
    res.redirect('/branches');
  } catch (err) {
    next(err);
  }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const branch = await Branch.findByPk(req.params.id);
    if (!branch) return res.status(404).render('error', { title: 'Not Found', message: 'Branch not found', error: {} });
    res.render('branches/form', { title: 'Edit Branch', branch });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const branch = await Branch.findByPk(req.params.id);
    if (!branch) return res.status(404).render('error', { title: 'Not Found', message: 'Branch not found', error: {} });
    await branch.update({ name: req.body.name, location: req.body.location });
    req.flash('success', 'Branch updated successfully.');
    res.redirect('/branches');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
