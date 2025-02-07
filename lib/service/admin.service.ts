import { adminRepoitory } from '@/lib/repository/admin.repo';

export const userService = {
  getAdminById: async (id: string) => {
    const admin = await adminRepoitory.findById(id);
    // Add business logic here
    return admin;
  }
};
