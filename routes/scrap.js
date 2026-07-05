'use strict';

const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Asset, AssetCategory, AssetTransaction, sequelize } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const eligibleAssets = await Asset.findAll({
      where: { status: { [Op.ne]: 'scrapped' } },
      include: [AssetCategory],
      order: [['make', 'ASC']],
    });
    const scrappedAssets = await Asset.findAll({
      where: { status: 'scrapped' },
      include: [AssetCategory],
      order: [['id', 'DESC']],
    });
    res.render('scrap/index', { title: 'Scrap Asset', eligibleAssets, scrappedAssets });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { assetId, reason, transactionDate, remarks } = req.body;
    const asset = await Asset.findByPk(assetId, { transaction: t });
    if (!asset || asset.status === 'scrapped') {
      await t.rollback();
      req.flash('error', 'Selected asset is not eligible to be scrapped.');
      return res.redirect('/scrap');
    }
    await asset.update({ status: 'scrapped', currentEmployeeId: null }, { transaction: t });
    await AssetTransaction.create(
      {
        assetId: asset.id,
        type: 'scrap',
        transactionDate,
        reason,
        remarks,
      },
      { transaction: t }
    );
    await t.commit();
    req.flash('success', 'Asset marked as scrapped.');
    res.redirect('/scrap');
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

module.exports = router;
