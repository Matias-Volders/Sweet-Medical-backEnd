const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'sweet_medical_secret';

const verificarToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token requerido'});
    }

    const token = authHeader.split(' ')[1];

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.usuario = payload;
        next();
    } catch {
        res.status(401).json({ error: 'Token inválido o expirado'});
    }

};

module.exports = { verificarToken }