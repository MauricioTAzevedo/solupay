// src/@types/nativewind.d.ts
/// <reference types="nativewind/types" />

// Se preferir, adicione ao env.d.ts existente:
declare module "*.css" {
    const content: any;
    export default content;
  }