'use strict';

const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Asset, AssetCategory, Branch, Employee, AssetTransaction, sequelize } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const { categoryId = '', q = '' } = req.query;
    const where = { status: { [Op.ne]: 'scrapped' } };
    if (categoryId) where.categoryId = categoryId;
    if (q) {
      where[Op.or] = [
        { make: { [Op.iLike]: `%${q}%` } },
        { model: { [Op.iLike]: `%${q}%` } },
        { serialNumber: { [Op.iLike]: `%${q}%` } },
      ];
    }
    const [assets, categories] = await Promise.all([
      Asset.findAll({
        where,
        include: [AssetCategory, Branch, { model: Employee, as: 'currentEmployee' }],
        order: [['id', 'DESC']],
      }),
      AssetCategory.findAll({ order: [['name', 'ASC']] }),
    ]);
    res.render('assets/list', { title: 'Assets', assets, categories, categoryId, q });
  } catch (err) {
    next(err);
  }
});

router.get('/new', async (req, res, next) => {
  try {
    const [categories, branches] = await Promise.all([
      AssetCategory.findAll({ order: [['name', 'ASC']] }),
      Branch.findAll({ order: [['name', 'ASC']] }),
    ]);
    res.render('assets/form', { title: 'New Asset', asset: {}, categories, branches });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { serialNumber, make, model, categoryId, branchId, purchaseDate, purchaseValue, notes } = req.body;
    const asset = await Asset.create(
      {
        serialNumber,
        make,
        model,
        categoryId,
        branchId,
        purchaseDate,
        purchaseValue: purchaseValue || 0,
        notes,
        status: 'in_stock',
      },
      { transaction: t }
    );
    await AssetTransaction.create(
      {
        assetId: asset.id,
        type: 'purchase',
        transactionDate: purchaseDate,
        remarks: 'Asset purchased and added to stock.',
      },
      { transaction: t }
    );
    await t.commit();
    req.flash('success', 'Asset created successfully.');
    res.redirect('/assets');
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const asset = await Asset.findByPk(req.params.id, {
      include: [AssetCategory, Branch, { model: Employee, as: 'currentEmployee' }],
    });
    if (!asset) return res.status(404).render('error', { title: 'Not Found', message: 'Asset not found', error: {} });
    res.render('assets/show', { title: `${asset.make} ${asset.model}`, asset });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const [asset, categories, branches] = await Promise.all([
      Asset.findByPk(req.params.id),
      AssetCategory.findAll({ order: [['name', 'ASC']] }),
      Branch.findAll({ order: [['name', 'ASC']] }),
    ]);
    if (!asset) return res.status(404).render('error', { title: 'Not Found', message: 'Asset not found', error: {} });
    res.render('assets/form', { title: 'Edit Asset', asset, categories, branches });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const asset = await Asset.findByPk(req.params.id);
    if (!asset) return res.status(404).render('error', { title: 'Not Found', message: 'Asset not found', error: {} });
    const { serialNumber, make, model, categoryId, branchId, purchaseDate, purchaseValue, notes } = req.body;
    await asset.update({ serialNumber, make, model, categoryId, branchId, purchaseDate, purchaseValue: purchaseValue || 0, notes });
    req.flash('success', 'Asset updated successfully.');
    res.redirect('/assets');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
