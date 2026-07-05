'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const morgan = require('morgan');
const methodOverride = require('method-override');
const session = require('express-session');
const flash = require('connect-flash');
const moment = require('moment');

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret',
    resave: false,
    saveUninitialized: false,
  })
);
app.use(flash());

app.use((req, res, next) => {
  res.locals.successMessages = req.flash('success');
  res.locals.errorMessages = req.flash('error');
  res.locals.currentPath = req.path;
  res.locals.currentUser = req.session.userId ? { name: req.session.userName } : null;
  res.locals.formatDate = (date) => (date ? moment(date).format('DD-MMM-YYYY') : '-');
  res.locals.formatMoney = (value) =>
    Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  next();
});

app.use('/', require('./routes/auth'));

app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  if (!req.session.userId) return res.redirect('/login');
  next();
});

app.use('/', require('./routes/index'));
app.use('/branches', require('./routes/branches'));
app.use('/employees', require('./routes/employees'));
app.use('/categories', require('./routes/categories'));
app.use('/assets', require('./routes/assets'));
app.use('/stock', require('./routes/stock'));
app.use('/issue', require('./routes/issue'));
app.use('/return', require('./routes/returnAsset'));
app.use('/scrap', require('./routes/scrap'));
app.use('/history', require('./routes/history'));

app.use((req, res) => {
  res.status(404).render('error', { title: 'Not Found', message: 'Page not found', error: {} });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).render('error', {
    title: 'Error',
    message: err.message,
    error: process.env.NODE_ENV === 'development' ? err : {},
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Asset Management app listening on http://localhost:${PORT}`);
});

module.exports = app;
