'use strict';

const express = require('express');
const router = express.Router();
const { Asset, AssetCategory, Branch } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const assets = await Asset.findAll({
      where: { status: 'in_stock' },
      include: [AssetCategory, Branch],
      order: [[Branch, 'name', 'ASC'], ['make', 'ASC']],
    });

    const branchGroups = [];
    const groupsByBranch = new Map();
    let grandTotalCount = 0;
    let grandTotalValue = 0;

    assets.forEach((asset) => {
      const branchName = asset.Branch ? asset.Branch.name : 'Unassigned';
      if (!groupsByBranch.has(branchName)) {
        const group = { branchName, assets: [], totalCount: 0, totalValue: 0 };
        groupsByBranch.set(branchName, group);
        branchGroups.push(group);
      }
      const group = groupsByBranch.get(branchName);
      group.assets.push(asset);
      group.totalCount += 1;
      group.totalValue += Number(asset.purchaseValue);
      grandTotalCount += 1;
      grandTotalValue += Number(asset.purchaseValue);
    });

    res.render('stock/index', {
      title: 'Stock View',
      branchGroups,
      grandTotalCount,
      grandTotalValue,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
