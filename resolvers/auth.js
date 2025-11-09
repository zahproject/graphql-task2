import User from "../models/user.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "SUPERSECRETKEY";

export default {
  Mutation: {
 
    signup: async (_, { email, password }) => {

      if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
        throw new Error("Invalid email");
      }
      if (password.length < 6) {
        throw new Error("Password must be at least 6 characters");
      }


      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) throw new Error("Email already in use");


      const hashedPassword = await bcrypt.hash(password, 10);

      const user = new User({ email: email.toLowerCase(), password: hashedPassword });
      await user.save();

      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

      return {
        token,
        user,
      };
    },


    login: async (_, { email, password }) => {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) throw new Error("Invalid credentials");

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) throw new Error("Invalid credentials");

      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

      return {
        token,
        user,
      };
    },
  },
};