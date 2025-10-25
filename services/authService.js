const UserAuth = require('../models/authModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

class AuthService {
    async register(data) {
        data.password = bcrypt.hashSync(data.password, 10);
        if (!data.role) data.role = "user";

        const user = new UserAuth(data);
        const savedUser = await user.save();
        console.log('Usuario guardado:', savedUser);
        return savedUser;
    }

    async filterByEmail(email) {
        return await UserAuth.findOne({ email });
    }

    generateToken(user) {
        const payload = { id: user._id, email: user.email, role: user.role };
        return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
    }

    verifyToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch {
            return null;
        }
    }
}

module.exports = AuthService;
