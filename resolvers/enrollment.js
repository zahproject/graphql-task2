import Enrollment from "../models/enrollment.js";
import Student from "../models/student.js";
import Course from "../models/course.js";

export default {
  Query: {
    enrollments: async () =>
      await Enrollment.find().populate("student").populate("course"),
    enrollment: async (_, { id }) =>
      await Enrollment.findById(id).populate("student").populate("course"),
  },

  Mutation: {

    enrollStudent: async (_, { studentId, courseId }, context) => {
      if (!context.user) throw new Error("UNAUTHENTICATED");

      const student = await Student.findById(studentId);
      const course = await Course.findById(courseId);
      if (!student || !course) throw new Error("Student or Course not found");

      const enrollment = new Enrollment({ student, course });
      return await enrollment.save();
    },

  
    unenrollStudent: async (_, { id }, context) => {
      if (!context.user) throw new Error("UNAUTHENTICATED");

      const enrollment = await Enrollment.findByIdAndDelete(id)
        .populate("student")
        .populate("course");
      if (!enrollment) throw new Error("Enrollment not found");

      return enrollment;
    },
  },
};