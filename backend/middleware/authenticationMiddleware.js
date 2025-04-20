import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
const secretKey = process.env.SECRET_KEY;

const authenticationMiddleware = (req, res, next) => {
  const cookie = req.cookies;
  console.log("inside auth middleware");
  if (!cookie) {
    return res.status(401).json({ message: "No Cookie provided" });
  }
  const token = cookie.token;
  if (!token) {
    return res.status(405).json({ message: "No token provided" });
  }

  jwt.verify(token, secretKey, (error, decoded) => {
    if (error) {
      return res.status(403).json({ message: "Invalid tokenv" });
    }

    req.user = decoded.user;
    next();
  });
};

export default authenticationMiddleware;
