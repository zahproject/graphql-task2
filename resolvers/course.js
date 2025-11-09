import Course from "../models/course.js";

export default {
  Query: {
    courses: async () => await Course.find(),
    course: async (_, { id }) => await Course.findById(id),
  },

  Mutation: {
    addCourse: async (_, { title, description }, context) => {
      if (!context.user) throw new Error("UNAUTHENTICATED");
      const newCourse = new Course({ title, description });
      return await newCourse.save();
    },

    updateCourse: async (_, { id, title, description }, context) => {
      if (!context.user) throw new Error("UNAUTHENTICATED");
      return await Course.findByIdAndUpdate(
        id,
        { title, description },
        { new: true }
      );
    },

    deleteCourse: async (_, { id }, context) => {
      if (!context.user) throw new Error("UNAUTHENTICATED");
      return await Course.findByIdAndDelete(id);
    },
  },
};