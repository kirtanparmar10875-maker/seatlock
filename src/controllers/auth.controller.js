// const prisma = require("../config/prisma");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");

// const sendTokenResponse = (user, statusCode, res, message) => {
//   const token = jwt.sign(
//     { id: user.id, role: user.role },
//     process.env.JWT_SECRET,
//     { expiresIn: "7d" }
//   );

//   res.status(statusCode)
//     .cookie("token", token, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "strict",
//       maxAge: 7 * 24 * 60 * 60 * 1000
//     })
//     .json({
//       success: true,
//       message,
//       data: { id: user.id, name: user.name, email: user.email, role: user.role }
//     });
// };

// async function registerUser(req, res) {
//   try {
//     const { name, email, password } = req.body;

//     if (!name || !email || !password) {
//       return res.status(400).json({ success: false, message: "All fields are required" });
//     }

//     const userExists = await prisma.user.findUnique({ where: { email } });
//     if (userExists) {
//       return res.status(400).json({ success: false, message: "Email already registered" });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);

//     const newUser = await prisma.user.create({
//       data: { name, email, password: hashedPassword }
//     });

//     sendTokenResponse(newUser, 201, res, "Registration successful");
//   } catch (error) {
//     res.status(500).json({ success: false, message: "Server error", error: error.message });
//   }
// }

// async function loginUser(req, res) {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({ success: false, message: "Email and password required" });
//     }

//     const user = await prisma.user.findUnique({ where: { email } });
//     if (!user) {
//       return res.status(401).json({ success: false, message: "Invalid credentials" });
//     }

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ success: false, message: "Invalid credentials" });
//     }

//     sendTokenResponse(user, 200, res, "Login successful");
//   } catch (error) {
//     res.status(500).json({ success: false, message: "Server error", error: error.message });
//   }
// }

// module.exports = { registerUser, loginUser };


// ---------------------------------------------------------------------------------------------------------------------------------------------------------
const prisma = require("../config/prisma");
const bcrypt = require("../../node_modules/bcryptjs/umd");
const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const sendTokenResponse = (user, statusCode, res, message) => {
  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.status(statusCode)
    .cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    })
    .json({
      success: true,
      message,
      data: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
};

// registerUser માંથી try/catch અને મેન્યુઅલ ઇફ-ચેક્સ હટાવ્યા
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // ઈમેઈલ પહેલેથી રજીસ્ટર્ડ છે કે નહીં તે ચેક કરો
  const userExists = await prisma.user.findUnique({ where: { email } });
  if (userExists) {
    throw new AppError("Email already registered", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: { name, email, password: hashedPassword }
  });

  sendTokenResponse(newUser, 201, res, "Registration successful");
});

// loginUser માંથી પણ બધું ક્લીન કરી દીધું
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("Invalid credentials", 401);
  }

  sendTokenResponse(user, 200, res, "Login successful");
});

module.exports = { registerUser, loginUser };