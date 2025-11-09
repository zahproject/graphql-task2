import studentResolvers from "./student.js";
import courseResolvers from "./course.js";
import enrollmentResolvers from "./enrollment.js";

export default {
  Query: {
    ...studentResolvers.Query,
    ...courseResolvers.Query,
    ...enrollmentResolvers.Query,
  },
  Mutation: {
    ...studentResolvers.Mutation,
    ...courseResolvers.Mutation,
    ...enrollmentResolvers.Mutation,
  },
};