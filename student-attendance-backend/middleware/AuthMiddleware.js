const jwt = require("jsonwebtoken");
require("dotenv").config();

const generateToken = async (userId, name, role) => {
  const token = await jwt.sign(
    { id: userId, user_name: name, user_role: role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  return token;
};

const verifyToken = async (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) {
    return res.status(403).send("Token is not provided");
  }
  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decodedToken;
  } catch (err) {
    return res.status(401).send("Unauthorized Access - Token is Invalid");
  }
  return next();
};

module.exports = { generateToken, verifyToken };
