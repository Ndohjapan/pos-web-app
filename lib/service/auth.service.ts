import { adminRepoitory } from "@/lib/repository/admin.repo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import CustomError from "@/lib/utils/customError";
import { getErrorMessage } from "@/lib/utils/errors";

const JWT_SECRET = process.env.JWT_SECRET || "";

export const authService = {
  async validateCredentials(phone: string, password: string) {
    try {
      const admin = await adminRepoitory.findOneByFilter({ phone });

      if (!admin) {
        throw new Error("Invalid credentials");
      }

      const isValid = await bcrypt.compare(password, admin.password);

      if (!isValid) {
        throw new Error("Invalid credentials");
      }

      await adminRepoitory.updateOneByFilter(
        { phone },
        { lastLogin: new Date() }
      );

      return {
        id: admin._id,
        phone: admin.phone,
        name: admin.name,
        role: admin.role,
      };
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  generateToken(user: any) {
    try {
      const token = jwt.sign(
        {
          userId: user?.id,
          phone: user?.phone,
          role: user?.role,
        },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      return token;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  async validateAuthToken(request: Request) {
    try {
      const token = request.headers.get("authorization")?.split(" ")[1];

      if (!token) {
        throw new Error("Authentication required");
      }
      const decoded = jwt.verify(token, JWT_SECRET!);
      const isValidToken = !!decoded;
      if (!isValidToken) {
        throw new Error("Invalid authentication token");
      }

      return null;
    } catch (error) {
      throw new CustomError(getErrorMessage(error), 401);
    }
  },
};
