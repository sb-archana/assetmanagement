'use strict';

const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Employee, Branch, Asset } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const { status = 'active', q = '' } = req.query;
    const where = {};
    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;
    if (q) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${q}%` } },
        { employeeCode: { [Op.iLike]: `%${q}%` } },
        { department: { [Op.iLike]: `%${q}%` } },
      ];
    }
    const employees = await Employee.findAll({
      where,
      include: [{ model: Branch }],
      order: [['name', 'ASC']],
    });
    res.render('employees/list', { title: 'Employees', employees, status, q });
  } catch (err) {
    next(err);
  }
});

router.get('/new', async (req, res, next) => {
  try {
    const branches = await Branch.findAll({ order: [['name', 'ASC']] });
    res.render('employees/form', { title: 'New Employee', employee: {}, branches });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { employeeCode, name, email, phone, department, designation, branchId, dateOfJoining } = req.body;
    await Employee.create({
      employeeCode,
      name,
      email,
      phone,
      department,
      designation,
      branchId,
      dateOfJoining: dateOfJoining || null,
      isActive: true,
    });
    req.flash('success', 'Employee created successfully.');
    res.redirect('/employees');
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const employee = await Employee.findByPk(req.params.id, {
      include: [Branch, { model: Asset, as: 'assetsHeld' }],
    });
    if (!employee) return res.status(404).render('error', { title: 'Not Found', message: 'Employee not found', error: {} });
    res.render('employees/show', { title: employee.name, employee });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const [employee, branches] = await Promise.all([
      Employee.findByPk(req.params.id),
      Branch.findAll({ order: [['name', 'ASC']] }),
    ]);
    if (!employee) return res.status(404).render('error', { title: 'Not Found', message: 'Employee not found', error: {} });
    res.render('employees/form', { title: 'Edit Employee', employee, branches });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) return res.status(404).render('error', { title: 'Not Found', message: 'Employee not found', error: {} });
    const { employeeCode, name, email, phone, department, designation, branchId, dateOfJoining, isActive } = req.body;
    await employee.update({
      employeeCode,
      name,
      email,
      phone,
      department,
      designation,
      branchId,
      dateOfJoining: dateOfJoining || null,
      isActive: isActive === 'on' || isActive === 'true',
    });
    req.flash('success', 'Employee updated successfully.');
    res.redirect('/employees');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
