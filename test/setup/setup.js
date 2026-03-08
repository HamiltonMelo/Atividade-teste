const bodyParser = require('body-parser');
const express = require('express');
const { buildRouter } = require('../../api/routes/router');

const config = require('../../config/');
const database = require('../../config/database');
const auth = require('../../api/policies/auth.policy');

const beforeAction = async () => {
    const testapp = express();

    const mappedOpenRoutes = buildRouter(config.publicRoutes);
    const mappedAuthRoutes = buildRouter(config.privateRoutes);

    testapp.use(bodyParser.urlencoded({ extended: false }));
    testapp.use(bodyParser.json());

    // protege rotas privadas com JWT
    testapp.all('/private/*', (req, res, next) => auth(req, res,
        next));
    testapp.use('/public', mappedOpenRoutes);
    testapp.use('/private', mappedAuthRoutes);

    // Banco de teste: conecta, dropa e sincroniza do zero
    await database.authenticate();
    await database.drop();
    await database.sync();

    return testapp;
};

const afterAction = async () => {
    await database.close();

};

module.exports = { beforeAction, afterAction };