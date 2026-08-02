const prisma = require("../../config/prisma");
const bcrypt = require("../../../node_modules/bcryptjs/umd");
const jwt = require("jsonwebtoken");

async function createTestUser(role = "ATTENDEE") {
    const hashedPassword = await bcrypt.hash("password123", 10);

    const user = await prisma.user.create({
        data: {
            name: `test ${role}`,
            email: `${role.toLowerCase()}_${Date.now()}_${Math.random()}@test.com`,
            password: hashedPassword,
            role,
        },
    });

    const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    return { ...user, token };
}

module.exports = { createTestUser };