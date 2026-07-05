'use strict';

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();

    await queryInterface.bulkInsert('Branches', [
      { id: 1, name: 'Mumbai HQ', location: 'Mumbai, MH', createdAt: now, updatedAt: now },
      { id: 2, name: 'Bangalore Office', location: 'Bangalore, KA', createdAt: now, updatedAt: now },
    ]);

    await queryInterface.bulkInsert('AssetCategories', [
      { id: 1, name: 'Laptop', description: 'Laptops and notebooks', createdAt: now, updatedAt: now },
      { id: 2, name: 'Mobile Phone', description: 'Company issued mobile phones', createdAt: now, updatedAt: now },
      { id: 3, name: 'Modem', description: 'Internet modems and routers', createdAt: now, updatedAt: now },
      { id: 4, name: 'Tools', description: 'Hand tools such as screwdrivers, drills', createdAt: now, updatedAt: now },
    ]);

    await queryInterface.bulkInsert('Employees', [
      {
        id: 1,
        employeeCode: 'EMP001',
        name: 'Asha Rao',
        email: 'asha.rao@example.com',
        phone: '9876543210',
        department: 'Engineering',
        designation: 'Software Engineer',
        branchId: 1,
        dateOfJoining: '2022-03-01',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 2,
        employeeCode: 'EMP002',
        name: 'Rahul Mehta',
        email: 'rahul.mehta@example.com',
        phone: '9876543211',
        department: 'Sales',
        designation: 'Sales Executive',
        branchId: 2,
        dateOfJoining: '2021-07-15',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 3,
        employeeCode: 'EMP003',
        name: 'Priya Nair',
        email: 'priya.nair@example.com',
        phone: '9876543212',
        department: 'HR',
        designation: 'HR Manager',
        branchId: 1,
        dateOfJoining: '2020-01-10',
        isActive: false,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    await queryInterface.bulkInsert('Assets', [
      {
        id: 1,
        serialNumber: 'SN-LAP-1001',
        make: 'Dell',
        model: 'Latitude 5420',
        categoryId: 1,
        branchId: 1,
        currentEmployeeId: null,
        purchaseDate: '2023-01-15',
        purchaseValue: 65000.0,
        status: 'in_stock',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 2,
        serialNumber: 'SN-LAP-1002',
        make: 'HP',
        model: 'ProBook 440',
        categoryId: 1,
        branchId: 2,
        currentEmployeeId: 2,
        purchaseDate: '2023-02-20',
        purchaseValue: 58000.0,
        status: 'issued',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 3,
        serialNumber: 'SN-MOB-2001',
        make: 'Samsung',
        model: 'Galaxy A54',
        categoryId: 2,
        branchId: 1,
        currentEmployeeId: null,
        purchaseDate: '2023-05-10',
        purchaseValue: 32000.0,
        status: 'in_stock',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 4,
        serialNumber: 'SN-MOD-3001',
        make: 'TP-Link',
        model: 'Archer C6',
        categoryId: 3,
        branchId: 2,
        currentEmployeeId: null,
        purchaseDate: '2022-11-01',
        purchaseValue: 3500.0,
        status: 'in_stock',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 5,
        serialNumber: 'SN-TL-4001',
        make: 'Bosch',
        model: 'GSB 500W Drill',
        categoryId: 4,
        branchId: 1,
        currentEmployeeId: null,
        purchaseDate: '2021-08-18',
        purchaseValue: 4200.0,
        status: 'scrapped',
        createdAt: now,
        updatedAt: now,
      },
    ]);

    await queryInterface.bulkInsert('AssetTransactions', [
      { assetId: 1, employeeId: null, type: 'purchase', transactionDate: '2023-01-15', remarks: 'Asset purchased and added to stock.', createdAt: now, updatedAt: now },
      { assetId: 2, employeeId: null, type: 'purchase', transactionDate: '2023-02-20', remarks: 'Asset purchased and added to stock.', createdAt: now, updatedAt: now },
      { assetId: 2, employeeId: 2, type: 'issue', transactionDate: '2023-03-01', remarks: 'Issued for onboarding.', createdAt: now, updatedAt: now },
      { assetId: 3, employeeId: null, type: 'purchase', transactionDate: '2023-05-10', remarks: 'Asset purchased and added to stock.', createdAt: now, updatedAt: now },
      { assetId: 4, employeeId: null, type: 'purchase', transactionDate: '2022-11-01', remarks: 'Asset purchased and added to stock.', createdAt: now, updatedAt: now },
      { assetId: 5, employeeId: null, type: 'purchase', transactionDate: '2021-08-18', remarks: 'Asset purchased and added to stock.', createdAt: now, updatedAt: now },
      { assetId: 5, employeeId: 1, type: 'issue', transactionDate: '2021-09-01', remarks: 'Issued to field team.', createdAt: now, updatedAt: now },
      { assetId: 5, employeeId: 1, type: 'return', transactionDate: '2023-06-01', reason: 'repair', remarks: 'Motor stopped working.', createdAt: now, updatedAt: now },
      { assetId: 5, employeeId: null, type: 'scrap', transactionDate: '2023-06-15', reason: 'damaged_beyond_repair', remarks: 'Not economical to repair.', createdAt: now, updatedAt: now },
    ]);

    const sequences = ['Branches', 'AssetCategories', 'Employees', 'Assets'];
    for (const table of sequences) {
      await queryInterface.sequelize.query(
        `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 1));`
      );
    }
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('AssetTransactions', null, {});
    await queryInterface.bulkDelete('Assets', null, {});
    await queryInterface.bulkDelete('Employees', null, {});
    await queryInterface.bulkDelete('AssetCategories', null, {});
    await queryInterface.bulkDelete('Branches', null, {});
  },
};
