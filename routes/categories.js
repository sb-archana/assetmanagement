'use strict';

const express = require('express');
const router = express.Router();
const { AssetCategory } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const categories = await AssetCategory.findAll({ order: [['name', 'ASC']] });
    res.render('categories/list', { title: 'Asset Categories', categories });
  } catch (err) {
    next(err);
  }
});

router.get('/new', (req, res) => {
  res.render('categories/form', { title: 'New Category', category: {} });
});

router.post('/', async (req, res, next) => {
  try {
    await AssetCategory.create({ name: req.body.name, description: req.body.description });
    req.flash('success', 'Category created successfully.');
    res.redirect('/categories');
  } catch (err) {
    next(err);
  }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const category = await AssetCategory.findByPk(req.params.id);
    if (!category) return res.status(404).render('error', { title: 'Not Found', message: 'Category not found', error: {} });
    res.render('categories/form', { title: 'Edit Category', category });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const category = await AssetCategory.findByPk(req.params.id);
    if (!category) return res.status(404).render('error', { title: 'Not Found', message: 'Category not found', error: {} });
    await category.update({ name: req.body.name, description: req.body.description });
    req.flash('success', 'Category updated successfully.');
    res.redirect('/categories');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
