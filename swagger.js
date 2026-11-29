import swaggerAutogen from "swagger-autogen";

const doc = {
  info: {
    title: "Delivery Project API",
    description: "API do sistema de delivery",
    version: "1.0.0",
  },
  host: "localhost:3000",
  schemes: ["http"],
  openapi: "3.0.0",
};

const outputFile = "./swagger-output.json";
const endpointsFiles = ["./index.js"];

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
  console.log("Swagger gerado com sucesso!");
});
