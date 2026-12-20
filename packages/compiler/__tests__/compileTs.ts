import path from "node:path";
import { fileURLToPath } from "node:url";
import { ScriptTarget } from "typescript/ast";
import { createFileSystemLayer } from "typescript/fs";
import {
  API,
  type CompilerOptions,
  type Diagnostic,
  ModuleKind,
  ModuleResolutionKind,
} from "typescript/sync";

// import { createFileSystemLayer } from "typescript/fs";
// import { API, type Diagnostic } from "typescript/sync";

const compilerOptions: CompilerOptions = {
  // @tsconfig/node22
  lib: ["es2024", "ESNext.Array", "ESNext.Collection", "ESNext.Iterator"],
  module: ModuleKind.NodeNext,
  moduleResolution: ModuleResolutionKind.Node16,
  target: ScriptTarget.ES2022,
  types: ["node"],

  // @tsconfig/strictest
  strict: true,
  allowUnusedLabels: false,
  allowUnreachableCode: false,
  // exactOptionalPropertyTypes: true,
  noFallthroughCasesInSwitch: true,
  noImplicitOverride: true,
  noImplicitReturns: true,
  noPropertyAccessFromIndexSignature: true,
  // noUncheckedIndexedAccess: true,
  noUnusedLocals: true,
  noUnusedParameters: true,
  isolatedModules: true,
  skipLibCheck: true,
};

const thisDirectoryPath = path.dirname(fileURLToPath(import.meta.url));

export function compileTs(
  source: string,
  sourceDirectoryPath?: string,
): Diagnostic[] {
  const generatedFilePath = path.join(
    sourceDirectoryPath ?? thisDirectoryPath,
    "generated.ts",
  );

  using api = new API();
  using snapshot = api.createSnapshot({
    fileSystem: createFileSystemLayer([[generatedFilePath, source]]),
    createPrograms: [{ rootFiles: [generatedFilePath], compilerOptions }],
  });
  using program = snapshot.operation.createdPrograms[0]!;

  const diagnostics = [
    ...program.getGlobalDiagnostics(),
    ...program.getProgramDiagnostics(),
    ...program.getSyntacticDiagnostics(),
    ...program.getSemanticDiagnostics(),
  ];

  const emitOutput = program.emitToString();
  diagnostics.push(...emitOutput.diagnostics);

  return diagnostics.filter(
    (diagnostic) => diagnostic.category !== 1 || diagnostic.code !== 6133,
  ); // Ignore unused code
}
