import { adminRepoitory } from '@/lib/repository/admin.repo';
import bcrypt from 'bcryptjs';

export const authService = {
  async validateCredentials(phone: string, password: string) {
    const admin = await adminRepoitory.findOneByFilter({ phone });

    if (!admin) {
      return null;
    }

    const isValid = await bcrypt.compare(password, admin.password);

    if (!isValid) {
      return null;
    }

    await adminRepoitory.updateOneByFilter({ phone }, { lastLogin: new Date() });

    return {
      id: admin._id,
      phone: admin.phone,
      name: admin.name,
      role: admin.role
    };
  }
};
