'use strict';

module.exports = (sequelize, DataTypes) => {
  const Branch = sequelize.define('Branch', {
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    location: DataTypes.STRING,
  });

  Branch.associate = (models) => {
    Branch.hasMany(models.Employee, { foreignKey: 'branchId' });
    Branch.hasMany(models.Asset, { foreignKey: 'branchId' });
  };

  return Branch;
};
