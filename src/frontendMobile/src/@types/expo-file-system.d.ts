declare module 'expo-file-system' {
    export const documentDirectory: string | null;
    export const cacheDirectory: string | null;
  
    export enum EncodingType {
      UTF8 = 'utf8',
      Base64 = 'base64',
    }
  
    export class File {
      constructor(uri: string);
      readonly uri: string;
      
      create(): Promise<void>;
      write(content: string, options?: { encoding?: EncodingType }): Promise<void>;
      text(): Promise<string>;
      base64(): Promise<string>;
      delete(): Promise<void>;
      exists(): Promise<boolean>;
      size(): Promise<number>;
      md5(): Promise<string>;
    }
  
    export class Directory {
      constructor(uri: string);
      readonly uri: string;
      
      create(): Promise<void>;
      delete(): Promise<void>;
      exists(): Promise<boolean>;
      list(): Promise<string[]>;
    }
  
    export interface FileSystemWriteOptions {
      encoding?: string;
    }
  
    export function writeAsStringAsync(
      fileUri: string,
      contents: string,
      options?: FileSystemWriteOptions
    ): Promise<void>;
  
    export function readAsStringAsync(
      fileUri: string,
      options?: { encoding?: string }
    ): Promise<string>;
  
    export function deleteAsync(
      fileUri: string,
      options?: { idempotent?: boolean }
    ): Promise<void>;
  
    export function getInfoAsync(
      fileUri: string,
      options?: { md5?: boolean; size?: boolean }
    ): Promise<{
      exists: boolean;
      isDirectory: boolean;
      modificationTime: number;
      size: number;
      uri: string;
      md5?: string;
    }>;
  
    export function makeDirectoryAsync(
      fileUri: string,
      options?: { intermediates?: boolean }
    ): Promise<void>;
  
    export function downloadAsync(
      uri: string,
      fileUri: string,
      options?: { md5?: boolean; cache?: boolean; headers?: Record<string, string> }
    ): Promise<{ 
      uri: string; 
      status: number; 
      headers: Record<string, string>; 
      md5?: string;
    }>;
  }