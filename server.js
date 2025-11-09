import express from "express";
import { ApolloServer } from "@apollo/server";
import bodyParser from "body-parser";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { readFile } from "fs/promises";
import expressPlayground from "graphql-playground-middleware-express";
import jwt from "jsonwebtoken";


import studentResolvers from "./resolvers/student.js";
import courseResolvers from "./resolvers/course.js";
import enrollmentResolvers from "./resolvers/enrollment.js";
import authResolvers from "./resolvers/auth.js";

dotenv.config();

const app = express();


const JWT_SECRET = process.env.JWT_SECRET || "SUPERSECRETKEY";


mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));


const typeDefs = await readFile("./schema.graphql", "utf8");


const resolvers = {
  Query: {
    hello: () => "Hello GraphQL!",
    ...studentResolvers.Query,
    ...courseResolvers.Query,
    ...enrollmentResolvers.Query,
  },
  Mutation: {
    ...studentResolvers.Mutation,
    ...courseResolvers.Mutation,
    ...enrollmentResolvers.Mutation,
    ...authResolvers.Mutation,
  },
};


const server = new ApolloServer({
  typeDefs,
  resolvers,
});

await server.start();


app.use(cors());
app.use(bodyParser.json());


app.use("/graphql", async (req, res) => {
  try {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      headers.set(key, value);
    }


    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "");
    let user = null;
    if (token) {
      try {
        user = jwt.verify(token, JWT_SECRET); 
      } catch (err) {
        user = null;
      }
    }

    const httpGraphQLResponse = await server.executeHTTPGraphQLRequest({
      httpGraphQLRequest: {
        body: req.body,
        headers,
        method: req.method,
        search: req.url,
      },
      context: async () => ({ user }), 
    });

    res
      .status(httpGraphQLResponse.status || 200)
      .set(Object.fromEntries(httpGraphQLResponse.headers))
      .send(httpGraphQLResponse.body);
  } catch (err) {
    console.error("GraphQL request error:", err);
    res.status(500).send("Internal Server Error");
  }
});


app.get("/playground", expressPlayground.default({ endpoint: "/graphql" }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server ready at http://localhost:${PORT}/graphql`);
  console.log(`Playground available at http://localhost:${PORT}/playground`);
});