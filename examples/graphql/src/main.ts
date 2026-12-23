import { createServer } from "node:http";
import { createYoga } from "graphql-yoga";
import { dataset } from "./dataset.js";
import { $ObjectSets, graphqlSchema } from "./graphql.shaclmate.js";

const yoga = createYoga({
  context: {
    objectSets: $ObjectSets.fromRdfjsDataset(dataset),
  },
  schema: graphqlSchema,
});

const server = createServer(yoga);

const port = 3000;
server.listen(port);
