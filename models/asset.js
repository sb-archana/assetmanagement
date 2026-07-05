'use strict';

module.exports = (sequelize, DataTypes) => {
  const Asset = sequelize.define('Asset', {
    serialNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
    make: { type: DataTypes.STRING, allowNull: false },
    model: { type: DataTypes.STRING, allowNull: false },
    categoryId: { type: DataTypes.INTEGER, allowNull: false },
    branchId: { type: DataTypes.INTEGER, allowNull: false },
    currentEmployeeId: { type: DataTypes.INTEGER, allowNull: true },
    purchaseDate: { type: DataTypes.DATEONLY, allowNull: false },
    purchaseValue: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    status: {
      type: DataTypes.ENUM('in_stock', 'issued', 'repair', 'scrapped'),
      allowNull: false,
      defaultValue: 'in_stock',
    },
    notes: DataTypes.TEXT,
  });

  Asset.associate = (models) => {
    Asset.belongsTo(models.AssetCategory, { foreignKey: 'categoryId' });
    Asset.belongsTo(models.Branch, { foreignKey: 'branchId' });
    Asset.belongsTo(models.Employee, { foreignKey: 'currentEmployeeId', as: 'currentEmployee' });
    Asset.hasMany(models.AssetTransaction, { foreignKey: 'assetId', as: 'transactions' });
  };

  return Asset;
};
