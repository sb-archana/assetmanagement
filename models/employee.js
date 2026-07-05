'use strict';

module.exports = (sequelize, DataTypes) => {
  const Employee = sequelize.define('Employee', {
    employeeCode: { type: DataTypes.STRING, allowNull: false, unique: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: DataTypes.STRING,
    phone: DataTypes.STRING,
    department: DataTypes.STRING,
    designation: DataTypes.STRING,
    branchId: { type: DataTypes.INTEGER, allowNull: false },
    dateOfJoining: DataTypes.DATEONLY,
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  });

  Employee.associate = (models) => {
    Employee.belongsTo(models.Branch, { foreignKey: 'branchId' });
    Employee.hasMany(models.Asset, { foreignKey: 'currentEmployeeId', as: 'assetsHeld' });
    Employee.hasMany(models.AssetTransaction, { foreignKey: 'employeeId' });
  };

  return Employee;
};
