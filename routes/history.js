'use strict';

const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Asset, AssetCategory, AssetTransaction, Employee } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const { q = '' } = req.query;
    const where = {};
    if (q) {
      where[Op.or] = [
        { serialNumber: { [Op.iLike]: `%${q}%` } },
        { make: { [Op.iLike]: `%${q}%` } },
        { model: { [Op.iLike]: `%${q}%` } },
      ];
    }
    const assets = await Asset.findAll({ where, include: [AssetCategory], order: [['id', 'DESC']] });
    res.render('history/index', { title: 'Asset History', assets, q });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const asset = await Asset.findByPk(req.params.id, { include: [AssetCategory] });
    if (!asset) return res.status(404).render('error', { title: 'Not Found', message: 'Asset not found', error: {} });
    const transactions = await AssetTransaction.findAll({
      where: { assetId: asset.id },
      include: [Employee],
      order: [
        ['transactionDate', 'ASC'],
        ['id', 'ASC'],
      ],
    });
    res.render('history/show', { title: `History - ${asset.serialNumber}`, asset, transactions });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
