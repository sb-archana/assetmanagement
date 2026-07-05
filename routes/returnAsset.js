'use strict';

const express = require('express');
const router = express.Router();
const { Asset, Employee, AssetTransaction, AssetCategory, sequelize } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const issuedAssets = await Asset.findAll({
      where: { status: 'issued' },
      include: [AssetCategory, { model: Employee, as: 'currentEmployee' }],
      order: [['make', 'ASC']],
    });
    res.render('return_asset/index', { title: 'Return Asset', issuedAssets });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { assetId, reason, transactionDate, remarks } = req.body;
    const asset = await Asset.findByPk(assetId, { transaction: t });
    if (!asset || asset.status !== 'issued') {
      await t.rollback();
      req.flash('error', 'Selected asset is not currently issued.');
      return res.redirect('/return');
    }
    const employeeId = asset.currentEmployeeId;
    const newStatus = reason === 'repair' ? 'repair' : 'in_stock';
    await asset.update({ status: newStatus, currentEmployeeId: null }, { transaction: t });
    await AssetTransaction.create(
      {
        assetId: asset.id,
        employeeId,
        type: 'return',
        transactionDate,
        reason,
        remarks,
      },
      { transaction: t }
    );
    await t.commit();
    req.flash('success', 'Asset returned successfully.');
    res.redirect('/return');
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

module.exports = router;
