'use strict';

const express = require('express');
const router = express.Router();
const { Asset, Employee, AssetTransaction, AssetCategory, Branch, sequelize } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const [availableAssets, activeEmployees, issuedAssets] = await Promise.all([
      Asset.findAll({ where: { status: 'in_stock' }, include: [AssetCategory], order: [['make', 'ASC']] }),
      Employee.findAll({ where: { isActive: true }, order: [['name', 'ASC']] }),
      Asset.findAll({
        where: { status: 'issued' },
        include: [AssetCategory, { model: Employee, as: 'currentEmployee' }],
        order: [['id', 'DESC']],
      }),
    ]);
    res.render('issue/index', {
      title: 'Issue Asset',
      availableAssets,
      activeEmployees,
      issuedAssets,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { assetId, employeeId, transactionDate, remarks } = req.body;
    const asset = await Asset.findByPk(assetId, { transaction: t });
    if (!asset || asset.status !== 'in_stock') {
      await t.rollback();
      req.flash('error', 'Selected asset is not available in stock.');
      return res.redirect('/issue');
    }
    await asset.update({ status: 'issued', currentEmployeeId: employeeId }, { transaction: t });
    await AssetTransaction.create(
      {
        assetId: asset.id,
        employeeId,
        type: 'issue',
        transactionDate,
        remarks,
      },
      { transaction: t }
    );
    await t.commit();
    req.flash('success', 'Asset issued successfully.');
    res.redirect('/issue');
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

module.exports = router;
