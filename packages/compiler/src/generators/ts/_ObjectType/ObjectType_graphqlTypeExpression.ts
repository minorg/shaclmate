import type { ObjectType } from "../ObjectType.js";
import { type Code, code } from "../ts-poet-wrapper.js";

export function ObjectType_graphqlTypeExpression(this: ObjectType): Code {
  return code`\
new ${this.reusables.imports.GraphQLObjectType}<${this.expression}, { objectSets: ${this.configuration.syntheticNamePrefix}ObjectSets }>(${{
    description: this.description.alt(this.label).alt(this.comment).extract(),
    fields: code`() => (${this.properties.reduce(
      (fields, property) => {
        property.graphqlField.ifJust((field) => {
          fields[field.name] = {
            args: field.args
              .map((args) =>
                Object.entries(args).reduce(
                  (argObjects, [argName, arg]) => {
                    argObjects[argName] = arg;
                    return argObjects;
                  },
                  {} as Record<string, { type: Code }>,
                ),
              )
              .extract(),
            description: field.description.extract(),
            name: field.name,
            resolve: field.resolve,
            type: field.type,
          };
        });
        return fields;
      },
      {} as Record<string, object>,
    )})`,
    name: this.name.orDefault(this.shapeIdentifier.value),
  }})`;
}
