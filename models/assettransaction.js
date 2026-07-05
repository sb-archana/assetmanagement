'use strict';

module.exports = (sequelize, DataTypes) => {
  const AssetTransaction = sequelize.define('AssetTransaction', {
    assetId: { type: DataTypes.INTEGER, allowNull: false },
    employeeId: { type: DataTypes.INTEGER, allowNull: true },
    type: {
      type: DataTypes.ENUM('purchase', 'issue', 'return', 'scrap'),
      allowNull: false,
    },
    transactionDate: { type: DataTypes.DATEONLY, allowNull: false },
    reason: DataTypes.STRING,
    remarks: DataTypes.TEXT,
  });

  AssetTransaction.associate = (models) => {
    AssetTransaction.belongsTo(models.Asset, { foreignKey: 'assetId' });
    AssetTransaction.belongsTo(models.Employee, { foreignKey: 'employeeId' });
  };

  return AssetTransaction;
};
