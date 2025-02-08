import { connectToDB } from "@/lib/db/connection";
import { Admin } from "@/lib/models/index";

export const adminRepoitory = {
  findById: async (id: string): Promise<InstanceType<typeof Admin> | null> => {
    await connectToDB();
    const admin = Admin.findById(id);
    return admin;
  },

  findByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Admin>[]> => {
    await connectToDB();
    const admin = Admin.find(filter);
    return admin;
  },

  findOneByFilter: async (
    filter: object
  ): Promise<InstanceType<typeof Admin> | null> => {
    await connectToDB();
    const admin = await Admin.findOne(filter);
    return admin;
  },

  updateOneByFilter: async (
    filter: object,
    updateData: object = {},
    increamentData: object = {},
    appendData: object = {}
  ): Promise<InstanceType<typeof Admin> | null> => {
    await connectToDB();
    const admin = await Admin.findOneAndUpdate(
      { ...filter },
      { $set: updateData, $inc: increamentData, $push: appendData },
      { new: true }
    );
    return admin;
  },
};
