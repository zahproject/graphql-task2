import Student from "../models/student.js";

export default {
  Query: {
    students: async () => await Student.find(),
    student: async (_, { id }) => await Student.findById(id),
  },

  Mutation: {
    addStudent: async (_, { name, email }, context) => {
      if (!context.user) throw new Error("UNAUTHENTICATED");
      const newStudent = new Student({ name, email });
      return await newStudent.save();
    },

    updateStudent: async (_, { id, name, email }, context) => {
      if (!context.user) throw new Error("UNAUTHENTICATED");
      return await Student.findByIdAndUpdate(id, { name, email }, { new: true });
    },

    deleteStudent: async (_, { id }, context) => {
      if (!context.user) throw new Error("UNAUTHENTICATED");
      return await Student.findByIdAndDelete(id);
    },
  },
};